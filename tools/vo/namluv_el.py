#!/usr/bin/env python3
"""Namlouvání výprav a průvodce hlasem ElevenLabs (3.0).

Vstup: JSON [{"h": klíč, "s": mluvený text, "p": předchozí replika, "n": další replika}] (tools/vo/vypis.mjs).
Výstup: <ven>/<h>.mp3 (mono 24 kHz, hlasitost srovnaná na −18 LUFS) a <ven>/index.json {h: {ms, v: [začátky vět v ms], m}}.
Začátky vět jsou z časů znaků, které vrací ElevenLabs (/with-timestamps), dělení na věty stejné jako v aplikaci
(cs_text.vety = src/core/rec.js vety). Předchozí a další replika jdou jako previous_text / next_text (souvislost intonace).
Kredity se sčítají z hlavičky character-cost; po každé replice se index uloží (lze přerušit a navázat, hotové se přeskočí).
Klíč: ~/.eleven_key (mimo repo). Použití:
  python3 -I tools/vo/namluv_el.py --vstup radky.json --ven dist/vo [--hlas ULC9TU2vv6WOHN6tKxNv] [--model eleven_v4] [--limit-kreditu 30000]
"""
import argparse, base64, json, os, subprocess, sys, tempfile, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import cs_text, eleven

KATY = 'ULC9TU2vv6WOHN6tKxNv'


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--vstup', required=True)
    ap.add_argument('--ven', required=True)
    ap.add_argument('--hlas', default=KATY)
    ap.add_argument('--model', default='eleven_v4')
    ap.add_argument('--rychlost', type=float, default=0.95)
    ap.add_argument('--limit-kreditu', type=int, default=30000)
    a = ap.parse_args()
    L = json.load(open(a.vstup, encoding='utf8'))
    os.makedirs(a.ven, exist_ok=True)
    ip = os.path.join(a.ven, 'index.json')
    idx = json.load(open(ip)) if os.path.exists(ip) else {}
    kred = 0
    tmp = tempfile.mkdtemp()
    hotovo = 0
    for k, r in enumerate(L):
        h, s = r['h'], r['s'].strip()
        f = os.path.join(a.ven, h + '.mp3')
        if h in idx and os.path.exists(f):
            continue
        if kred >= a.limit_kreditu:
            print('limit kreditů – končím'); break
        body = {'text': s, 'model_id': a.model, 'language_code': 'cs',
                'voice_settings': {'stability': 0.5, 'similarity_boost': 0.75, 'use_speaker_boost': True, 'speed': a.rychlost}}
        if r.get('p'): body['previous_text'] = r['p'][-600:]
        if r.get('n'): body['next_text'] = r['n'][:600]
        for pokus in range(3):
            st, hd, b = eleven.req('POST', f'/v1/text-to-speech/{a.hlas}/with-timestamps?output_format=mp3_44100_128', body, timeout=240)
            if st == 200: break
            print('HTTP', st, b[:200]); time.sleep(5 * (pokus + 1))
        if st != 200:
            print('vynechávám', h); continue
        # cena repliky z hlavičky (velikost písmen se u HTTP/2 liší); bez ní se počítá 1 kredit na znak (horní odhad)
        cena = next((v for kk, v in hd.items() if kk.lower() == 'character-cost'), None)
        kred += int(cena) if cena else len(s)
        d = json.loads(b)
        raw = os.path.join(tmp, h + '.mp3')
        open(raw, 'wb').write(base64.b64decode(d['audio_base64']))
        al = d.get('alignment') or {}
        ch, t0 = al.get('characters') or [], al.get('character_start_times_seconds') or []
        # začátky vět: index prvního znaku věty v textu → čas znaku (časy jsou k původnímu textu)
        text = ''.join(ch) if ch else s
        v, pos = [], 0
        for veta in cs_text.vety(s):
            i = text.find(veta[:12], pos)
            if i < 0: i = pos
            v.append(int(round(1000 * (t0[i] if i < len(t0) else (t0[-1] if t0 else 0)))))
            pos = i + max(1, len(veta) - 2)
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', raw, '-af', 'loudnorm=I=-18:TP=-1.5:LRA=11', '-ar', '24000', '-ac', '1',
                        '-c:a', 'libmp3lame', '-q:a', '7', f], check=True)
        ms = int(1000 * float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f],
                                             capture_output=True, text=True).stdout))
        idx[h] = {'ms': ms, 'v': v, 'm': 'el:' + a.hlas[:6] + ':' + a.model}
        qc = d.get('quality_check')
        if qc: idx[h]['q'] = qc
        json.dump(idx, open(ip, 'w'), ensure_ascii=False, separators=(',', ':'))
        hotovo += 1
        print(f'{k + 1}/{len(L)} {h} {ms / 1000:.1f} s, vět {len(v)}, kredity celkem {kred}', flush=True)
    print(f'hotovo {hotovo}, kreditů {kred}, v indexu {len(idx)}')


if __name__ == '__main__':
    main()
