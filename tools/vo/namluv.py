#!/usr/bin/env python3
"""Namlouvání výprav a tutoriálu (3.0): Pocket TTS Czech (CC-BY 4.0) + hlas z nahrávky se souhlasem.

Vstup: JSON [{"h": "<hash>", "s": "<mluvený text>"}, …] (vypisuje tools/vo/vypis.mjs). Výstup: <ven>/<hash>.mp3 a <ven>/index.json
({hash: {ms, wer, pokusy}}). Replika se namluví vcelku (po skupinách vět do ~26 s), zkontroluje Whisperem (čeština) a při chybě se zkusí znovu
(model občas spolkne první slovo nebo vynechá další větu – zjištěno 17. 12. 2026; po větách zvlášť chyboval víc). Lze přerušit a navázat (hotové se přeskočí).
Použití: python3 -I tools/vo/namluv.py --hlas <prompt.wav> --vstup radky.json --ven dist/vo [--limit N] [--kontrola turbo|none]
"""
import argparse, json, os, re, subprocess, sys, time, tempfile
import numpy as np, soundfile as sf, torch
from scipy.signal import resample_poly

CFG = "hf://vvolhejn/pocket-tts-czech/czech.yaml@7c1fbd0acba765617749dd17f3dbddc2be791cc7"
JEDN = 'nula jedna dva tři čtyři pět šest sedm osm devět'.split()
NAST = 'deset jedenáct dvanáct třináct čtrnáct patnáct šestnáct sedmnáct osmnáct devatenáct'.split()
DES = ['', '', 'dvacet', 'třicet', 'čtyřicet', 'padesát', 'šedesát', 'sedmdesát', 'osmdesát', 'devadesát']
STA = ['', 'sto', 'dvě stě', 'tři sta', 'čtyři sta', 'pět set', 'šest set', 'sedm set', 'osm set', 'devět set']


def cislo(n):
    """celé číslo slovy (jen pro porovnání přepisu – tvar nemusí sedět s pádem)"""
    if n < 10: return JEDN[n]
    if n < 20: return NAST[n - 10]
    if n < 100: return DES[n // 10] + ('' if n % 10 == 0 else ' ' + JEDN[n % 10])
    if n < 1000: return STA[n // 100] + ('' if n % 100 == 0 else ' ' + cislo(n % 100))
    if n < 10000:
        t = n // 1000
        return ('tisíc' if t == 1 else cislo(t) + (' tisíce' if t < 5 else ' tisíc')) + ('' if n % 1000 == 0 else ' ' + cislo(n % 1000))
    return str(n)


def norm(s):
    s = s.lower().replace('–', ' ').replace('-', ' ')
    s = re.sub(r'(\d+),(\d+)', lambda m: cislo(int(m.group(1))) + ' celé ' + ' '.join(cislo(int(c)) for c in m.group(2)), s)
    s = re.sub(r'\d+', lambda m: cislo(int(m.group(0))), s)
    s = re.sub(r'[^\w\s]', ' ', s)
    return re.sub(r'\s+', ' ', s).strip()


def vety(t):
    """rozdělí text na věty; dlouhé věty (> 34 slov) ještě u středníku, dvojtečky nebo pomlčky"""
    t = re.sub(r'\s+', ' ', t.strip())
    out = []
    for v in re.split(r'(?<=[.!?…])\s+(?=[A-ZÁČĎÉĚÍŇÓŘŠŤÚŮÝŽ„"(0-9])', t):
        if len(v.split()) > 34:
            out += [x.strip() for x in re.split(r'(?<=[;:])\s+|\s+–\s+', v) if x.strip()]
        else:
            out.append(v)
    return out


def orez(a, sr):
    fr = sr // 100
    e = np.array([np.mean(a[i:i + fr] ** 2) for i in range(0, len(a) - fr, fr)]) if len(a) > fr else np.array([0])
    if e.max() <= 0: return a
    th = max(1e-5, e.max() * 0.004)
    ix = np.where(e > th)[0]
    if not len(ix): return a
    a0 = max(0, (ix[0] - 4) * fr); a1 = min(len(a), (ix[-1] + 9) * fr)
    return a[a0:a1]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--hlas', required=True); ap.add_argument('--vstup', required=True); ap.add_argument('--ven', required=True)
    ap.add_argument('--limit', type=int, default=0); ap.add_argument('--kontrola', default='turbo')
    ap.add_argument('--pokusy', type=int, default=4); ap.add_argument('--teplota', type=float, default=0.3)
    ar = ap.parse_args()
    torch.set_num_threads(2)
    from pocket_tts import TTSModel
    m = TTSModel.load_model(config=CFG, temp=ar.teplota)
    st = m.get_state_for_audio_prompt(ar.hlas)
    sr = m.sample_rate
    W = None
    if ar.kontrola != 'none':
        from faster_whisper import WhisperModel
        W = WhisperModel(ar.kontrola, device='cpu', compute_type='int8', cpu_threads=2)
    import jiwer
    os.makedirs(ar.ven, exist_ok=True)
    ip = os.path.join(ar.ven, 'index.json')
    idx = json.load(open(ip, encoding='utf8')) if os.path.exists(ip) else {}
    radky = json.load(open(ar.vstup, encoding='utf8'))
    hotovo = 0; t0 = time.time(); zvuk_s = 0
    def asr(a):
        a16 = resample_poly(a, 16000, sr).astype('float32')
        segs = W.transcribe(a16, language='cs', beam_size=1, word_timestamps=True)[0]
        slova = [(w.word, w.start) for sg in segs for w in (sg.words or [])]
        return ' '.join(x[0] for x in slova), slova

    def kus(text, hh):
        """namluví text (1–4 věty) vcelku; model je uprostřed promluvy spolehlivější než na začátku každé věty zvlášť"""
        nejlepsi = None; pokusu = 0
        for k in range(ar.pokusy):
            torch.manual_seed(int(hh[:7], 16) + 7919 * k)
            a = m.generate_audio(st, text); a = a.numpy() if hasattr(a, 'numpy') else np.asarray(a)
            a = orez(a.reshape(-1).astype(np.float32), sr)
            pokusu += 1
            w, slova = 0.0, []
            if W is not None:
                hyp, slova = asr(a)
                w = jiwer.wer(norm(text), norm(hyp)) if norm(text) else 0.0
            spc = len(a) / sr / max(1, len(text))
            skore = w + (0.3 if not (0.04 < spc < 0.115) else 0)
            if nejlepsi is None or skore < nejlepsi[0]: nejlepsi = (skore, w, a, slova)
            if skore <= 0.06: break
        return nejlepsi, pokusu

    for r in radky:
        h, text = r['h'], r['s']
        if h in idx and os.path.exists(os.path.join(ar.ven, h + '.mp3')): continue
        vs = vety(text)
        # delší repliky (nad ~26 s řeči) po skupinách vět, aby se vešly do jednoho okna přepisu
        skup, cur = [], []
        for v in vs:
            if cur and len(' '.join(cur + [v])) > 330: skup.append(cur); cur = []
            cur.append(v)
        if cur: skup.append(cur)
        kusy = []; zac = []; pos = 0; wer_max = 0; pokusu = 0
        for gi, g in enumerate(skup):
            (sk, w, a, slova), p = kus(' '.join(g), h + str(gi)); pokusu += p; wer_max = max(wer_max, w)
            rms = np.sqrt(np.mean(a ** 2)) + 1e-9
            a = a * (0.1 / rms)
            pk = np.max(np.abs(a)) + 1e-9
            if pk > 0.89: a = a * (0.89 / pk)
            # začátky vět: podle časů slov z přepisu (poměrně k pořadí slova), jinak podle délky textu
            nw = [len(norm(v).split()) for v in g]; tot = max(1, sum(nw)); acc = 0
            for v, n in zip(g, nw):
                if slova:
                    j = min(len(slova) - 1, round(acc / tot * len(slova)))
                    t = slova[j][1] if acc else 0.0
                else:
                    t = acc / tot * len(a) / sr
                zac.append(round((pos / sr + max(0.0, t)) * 1000)); acc += n
            kusy.append(a); pos += len(a)
            if gi < len(skup) - 1:
                kusy.append(np.zeros(int(sr * 0.35), np.float32)); pos += int(sr * 0.35)
        a = np.concatenate(kusy) if kusy else np.zeros(int(sr * 0.2), np.float32)
        n = min(len(a) // 4, int(sr * 0.012))
        if n > 0:
            a[:n] *= np.linspace(0, 1, n); a[-n:] *= np.linspace(1, 0, n)
        with tempfile.NamedTemporaryFile(suffix='.wav', delete=False) as f: tmp = f.name
        sf.write(tmp, a, sr)
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', tmp, '-ac', '1', '-ar', '24000', '-c:a', 'libmp3lame', '-q:a', '6',
                        os.path.join(ar.ven, h + '.mp3')], check=True)
        os.unlink(tmp)
        idx[h] = {'ms': round(len(a) / sr * 1000), 'v': zac, 'wer': round(wer_max, 3), 'pokusy': pokusu}
        zvuk_s += len(a) / sr; hotovo += 1
        if hotovo % 5 == 0 or hotovo == 1:
            json.dump(idx, open(ip + '.tmp', 'w', encoding='utf8'), ensure_ascii=False, indent=0); os.replace(ip + '.tmp', ip)
            print(f'{hotovo} řádků, {zvuk_s/60:.1f} min zvuku, {(time.time()-t0)/60:.1f} min práce', flush=True)
        if ar.limit and hotovo >= ar.limit: break
    json.dump(idx, open(ip + '.tmp', 'w', encoding='utf8'), ensure_ascii=False, indent=0); os.replace(ip + '.tmp', ip)
    print(f'HOTOVO {hotovo} řádků, {zvuk_s/60:.1f} min zvuku, {(time.time()-t0)/60:.1f} min práce', flush=True)


if __name__ == '__main__':
    main()
