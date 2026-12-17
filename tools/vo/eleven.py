#!/usr/bin/env python3
"""ElevenLabs pro Výpravy vesmírem (3.0): výběr hlasu, zkušební poslech, kontrola řeči a intonace.

Klíč se nikdy nezapisuje do repa: bere se z proměnné ELEVEN_API_KEY nebo ze souboru ~/.eleven_key (mimo repo, práva 600).
Příkazy:
  kredit                              stav kreditů (spotřebováno / limit)
  hlasy [--jazyk cs] [--pohlavi female] [--n 60]
                                      knihovna sdílených hlasů → /tmp/el_hlasy.json a tabulka
  moje                                hlasy v účtu
  pridej <public_owner_id> <voice_id> <jméno>
                                      přidá hlas z knihovny do účtu (bez toho ho API nemusí pustit)
  zkouska --text <soubor> --hlasy id1,id2 --modely eleven_multilingual_v2,eleven_v3 --ven <složka> [--rychlost 0.95]
                                      namluví text každým hlasem a modelem; vypíše spotřebu kreditů (měřeno přes stav účtu)
  kontrola <složka> --text <soubor>   přepis (faster-whisper) → shoda slov; výška hlasu na konci každé věty (parselmouth):
                                      oznamovací věta a otázka s tázacím slovem mají klesat, otázka ano/ne stoupat.
"""
import argparse, json, os, re, subprocess, sys, time, urllib.request, urllib.error
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import cs_text

API = 'https://api.elevenlabs.io'


def klic():
    k = os.environ.get('ELEVEN_API_KEY')
    if not k:
        p = os.path.expanduser('~/.eleven_key')
        if os.path.exists(p):
            k = open(p).read().strip()
    if not k:
        sys.exit('chybí klíč: ELEVEN_API_KEY nebo ~/.eleven_key')
    return k


def req(method, path, body=None, accept='application/json', timeout=180):
    data = json.dumps(body).encode() if body is not None else None
    r = urllib.request.Request(API + path, data=data, method=method,
                               headers={'xi-api-key': klic(), 'Content-Type': 'application/json', 'Accept': accept})
    try:
        with urllib.request.urlopen(r, timeout=timeout) as o:
            return o.status, dict(o.headers), o.read()
    except urllib.error.HTTPError as e:
        return e.code, dict(e.headers), e.read()


def kredit():
    s, _, b = req('GET', '/v1/user/subscription')
    if s != 200:
        sys.exit(f'kredit: HTTP {s} {b[:300]!r}')
    d = json.loads(b)
    return d.get('character_count', 0), d.get('character_limit', 0), d


def cmd_kredit(a):
    u, l, d = kredit()
    print(f'spotřebováno {u} z {l} kreditů, zbývá {l - u}; tarif {d.get("tier")}, obnova {d.get("next_character_count_reset_unix")}')


def cmd_hlasy(a):
    out = []
    for sort in ('usage_character_count_1y', 'trending'):
        q = f'/v1/shared-voices?page_size={a.n}&language={a.jazyk}&gender={a.pohlavi}&sort={sort}'
        s, _, b = req('GET', q)
        if s != 200:
            print('hlasy: HTTP', s, b[:300]); continue
        for v in json.loads(b).get('voices', []):
            if not any(x['voice_id'] == v['voice_id'] for x in out):
                out.append(v)
    json.dump(out, open('/tmp/el_hlasy.json', 'w'), ensure_ascii=False, indent=1)
    for v in out:
        print(f"{v['voice_id']} | {v.get('public_owner_id')} | {v.get('name')} | {v.get('accent')} | {v.get('age')} | {v.get('use_case')} | "
              f"{v.get('descriptive')} | 1 rok {v.get('usage_character_count_1y')} zn. | {(v.get('description') or '')[:100]!r}")
    print('celkem', len(out))


def cmd_moje(a):
    s, _, b = req('GET', '/v1/voices')
    for v in json.loads(b).get('voices', []):
        print(v['voice_id'], '|', v['name'], '|', v.get('category'), '|', (v.get('labels') or {}))


def cmd_pridej(a):
    s, _, b = req('POST', f'/v1/voices/add/{a.owner}/{a.voice}', {'new_name': a.jmeno})
    print(s, b[:300])


def cmd_zkouska(a):
    text = open(a.text, encoding='utf8').read().strip()
    os.makedirs(a.ven, exist_ok=True)
    u0, lim, _ = kredit()
    print(f'před: {u0}/{lim}; text {len(text)} znaků; dávka nejvýš {len(text) * len(a.hlasy.split(",")) * len(a.modely.split(","))} kreditů')
    log = []
    for vid in a.hlasy.split(','):
        for mod in a.modely.split(','):
            f = os.path.join(a.ven, f'{vid}__{mod}.mp3')
            if os.path.exists(f):
                print('hotovo dřív', f); continue
            vs = {'stability': 0.5, 'similarity_boost': 0.75, 'use_speaker_boost': True, 'speed': a.rychlost}
            if mod == 'eleven_multilingual_v2':
                vs['style'] = 0.15
            body = {'text': text, 'model_id': mod, 'voice_settings': vs}
            if mod.startswith(('eleven_v3', 'eleven_v4', 'eleven_flash', 'eleven_turbo')):
                body['language_code'] = 'cs'
            t0 = time.time()
            s, h, b = req('POST', f'/v1/text-to-speech/{vid}?output_format=mp3_44100_128', body, accept='audio/mpeg')
            if s != 200 and 'language_code' in body:
                body.pop('language_code')
                s, h, b = req('POST', f'/v1/text-to-speech/{vid}?output_format=mp3_44100_128', body, accept='audio/mpeg')
            if s != 200:
                print('CHYBA', vid, mod, s, b[:400]); log.append({'hlas': vid, 'model': mod, 'chyba': s}); continue
            open(f, 'wb').write(b)
            u1, _, _ = kredit()
            print(f'{vid} {mod}: {len(b) // 1024} kB za {time.time() - t0:.1f} s, kredity {u1 - u0} (celkem {u1}/{lim})')
            log.append({'hlas': vid, 'model': mod, 'kredity': u1 - u0, 'soubor': f})
            u0 = u1
    json.dump(log, open(os.path.join(a.ven, 'log.json'), 'w'), ensure_ascii=False, indent=1)


def druh(v):
    """druh věty podle konce a prvního slova: '.' oznamovací, '!' zvolací, '?w' otázka s tázacím slovem, '?a' otázka ano/ne"""
    v = v.strip()
    if v.endswith('!'):
        return '!'
    if v.endswith('?'):
        w = re.sub(r'[^\wáčďéěíňóřšťúůýž ]', ' ', v.lower()).split()
        taz = {'proč', 'jak', 'kdy', 'kde', 'kam', 'kdo', 'co', 'čí', 'který', 'která', 'které', 'kolik', 'odkud', 'jaký', 'jaká', 'jaké'}
        # otázka s tázacím slovem: tázací slovo na začátku věty; po úvodní podmínce („Kdyby…, jak dlouho…?“) na začátku hlavní věty.
        # „Víš, proč…?“ je otázka ano/ne (stoupá), i když v ní tázací slovo je.
        if w and w[0] in taz:
            return '?w'
        if w and w[0] in {'kdyby', 'když', 'pokud', 'jestli', 'jestliže'} and ',' in v:
            hl = re.sub(r'[^\wáčďéěíňóřšťúůýž ]', ' ', v.split(',', 1)[1].lower()).split()
            if hl and hl[0] in taz:
                return '?w'
        return '?a'
    return '.'


def cmd_kontrola(a):
    import numpy as np, soundfile as sf, parselmouth
    from faster_whisper import WhisperModel
    from scipy.signal import resample_poly
    text = open(a.text, encoding='utf8').read().strip()
    V = cs_text.vety(text)
    model = WhisperModel('turbo', device='cpu', compute_type='int8')
    vysl = {}
    for f in sorted(x for x in os.listdir(a.slozka) if x.endswith('.mp3')):
        p = os.path.join(a.slozka, f)
        w = '/tmp/_k.wav'
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', p, '-ac', '1', '-ar', '16000', w], check=True)
        x, sr = sf.read(w)
        segs, _ = model.transcribe(x.astype('float32'), language='cs', word_timestamps=True, beam_size=5, vad_filter=False)
        slova = [ww for s in segs for ww in (s.words or [])]
        prepis = ' '.join(ww.word.strip() for ww in slova)
        import jiwer
        wer = jiwer.wer(cs_text.norm(text), cs_text.norm(prepis))
        snd = parselmouth.Sound(x, sampling_frequency=sr)
        pitch = snd.to_pitch_ac(time_step=0.01, pitch_floor=110, pitch_ceiling=420)
        ts = pitch.xs(); f0 = pitch.selected_array['frequency']
        # konec každé věty: poslední slovo věty podle pořadí slov v přepisu
        nv = [len(cs_text.norm(v).split()) for v in V]
        out = []
        k = 0
        for v, n in zip(V, nv):
            k = min(len(slova), k + n)
            if not slova:
                break
            last = slova[k - 1]
            t0 = max(last.start, last.end - 0.45)
            m = (ts >= t0) & (ts <= last.end) & (f0 > 0)
            if m.sum() >= 4:
                st = 12 * np.log2(f0[m] / np.median(f0[f0 > 0]))
                q = max(2, len(st) // 3)
                sklon = float(np.median(st[-q:]) - np.median(st[:q]))
            else:
                sklon = float('nan')
            d = druh(v)
            cil = 'stoupá' if d == '?a' else 'klesá'
            ok = (sklon > 0.8) if d == '?a' else (sklon < -0.5)
            out.append({'veta': v[-40:], 'druh': d, 'sklon_pt': round(sklon, 1), 'ma': cil, 'ok': bool(ok)})
        med = float(np.median(f0[f0 > 0])) if (f0 > 0).any() else 0
        rozsah = float(np.std(12 * np.log2(f0[f0 > 0] / med))) if med else 0
        vysl[f] = {'wer': round(wer, 3), 'f0_median': round(med), 'rozsah_pt': round(rozsah, 2), 'konce_ok': f"{sum(o['ok'] for o in out)}/{len(out)}", 'vety': out, 'prepis': prepis}
        print(f"{f}: shoda slov {100 * (1 - wer):.0f} %, výška {med:.0f} Hz, pohyb ±{rozsah:.1f} půltónu, konce vět {vysl[f]['konce_ok']}")
        for o in out:
            print(f"   {'✓' if o['ok'] else '✗'} {o['druh']:>2} {o['sklon_pt']:+5.1f} pt ({o['ma']})  …{o['veta']}")
    json.dump(vysl, open(os.path.join(a.slozka, 'kontrola.json'), 'w'), ensure_ascii=False, indent=1)


def main():
    ap = argparse.ArgumentParser()
    sp = ap.add_subparsers(dest='c', required=True)
    sp.add_parser('kredit').set_defaults(f=cmd_kredit)
    p = sp.add_parser('hlasy'); p.add_argument('--jazyk', default='cs'); p.add_argument('--pohlavi', default='female'); p.add_argument('--n', type=int, default=60); p.set_defaults(f=cmd_hlasy)
    sp.add_parser('moje').set_defaults(f=cmd_moje)
    p = sp.add_parser('pridej'); p.add_argument('owner'); p.add_argument('voice'); p.add_argument('jmeno'); p.set_defaults(f=cmd_pridej)
    p = sp.add_parser('zkouska'); p.add_argument('--text', required=True); p.add_argument('--hlasy', required=True); p.add_argument('--modely', default='eleven_multilingual_v2')
    p.add_argument('--ven', required=True); p.add_argument('--rychlost', type=float, default=0.95); p.set_defaults(f=cmd_zkouska)
    p = sp.add_parser('kontrola'); p.add_argument('slozka'); p.add_argument('--text', required=True); p.set_defaults(f=cmd_kontrola)
    a = ap.parse_args()
    a.f(a)


if __name__ == '__main__':
    main()
