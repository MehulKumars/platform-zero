"""The film's sound: narration, music and effects. SOUNDFONT is GeneralUser GS, whose licence allows any use of the music made with it."""
import json, os, numpy as np, soundfile as sf, tinysoundfont
from scipy.signal import butter, sosfilt, sosfiltfilt, fftconvolve, resample_poly
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../.film'))
SR = 48000; B = .5; rng = np.random.default_rng(3)
SCENES = ['01-hook', '02-name', '03-touch', '04-path', '05-code', '06-design', '07-keep', '08-work', '09-end']
info = {k: json.load(open(k + '.json')) for k in SCENES}; at, t = {}, 0
for k in SCENES: at[k] = t; t += info[k]['len']
TOTAL = t; N = int(TOTAL * SR); T = lambda d: np.arange(int(d * SR)) / SR
flt = lambda x, c, kind='low', o=2: sosfilt(butter(o, c, kind, fs=SR, output='sos'), x, axis=0)
def put(bus, s, x, g=1., pan=0.):
    i = int(s * SR)
    if x.ndim == 1: x = np.stack([x * np.cos((pan + 1) * np.pi / 4), x * np.sin((pan + 1) * np.pi / 4)], 1) * 1.414
    if i < 0: x, i = x[-i:], 0
    x = x[:max(0, N - i)]; bus[i:i + len(x)] += x * g
# ---------- narration ----------
vo = np.zeros((N, 2)); said = []
for k in SCENES:
    for e in info[k]['events']:
        if e[1].startswith('vo:'):
            x, r = sf.read(e[1][3:] + '.wav'); x = resample_poly(x, SR, r); said.append((at[k] + e[0], len(x) / SR, e[1][3:])); x = flt(x, 85, 'high'); x = x + .22 * flt(x, 3200, 'high', 1); x /= np.sqrt((x[np.abs(x) > .02] ** 2).mean()); env = np.sqrt(sosfiltfilt(butter(1, 12, fs=SR, output='sos'), x ** 2).clip(1e-6)); x *= np.minimum(1, (env / 1.15) ** -.38) ; put(vo, at[k] + e[0], x, .160)
said.sort()
for (a, d, n), (b, _, m) in zip(said, said[1:]):
    if a + d > b + .02: print('  overlap', n, m, round(a + d - b, 2))
# ---------- instruments ----------
def band(notes, bank, preset, drums=False, vol=1.):
    """Plays (start, length, key, strength) on one sampled instrument."""
    s = tinysoundfont.Synth(gain=-6, samplerate=SR); f = s.sfload(os.environ['SOUNDFONT']); s.program_select(0, f, bank, preset, drums); ev = []
    for a, d, k, v in notes: ev += [(a, 1, k, v), (a + d, 0, k, 0)]
    ev.sort(key=lambda e: (e[0], e[1])); out, pos = [], 0
    def run(to):
        nonlocal pos
        while pos < to: n = min(4096, to - pos); out.append(np.frombuffer(bytes(s.generate(n)), np.float32).reshape(-1, 2)); pos += n
    for a, on, k, v in ev:
        run(max(pos, min(N, int(a * SR)))); s.noteon(0, k, int(max(1, min(127, v * 127)))) if on else s.noteoff(0, k)
    run(N); return np.concatenate(out)[:N].astype(float) * vol
h = lambda v, a=.006: max(0, a * rng.normal()) # nobody plays exactly on the beat
# A, E/G#, F#m7, Dadd9: one a bar
CH = [(33, [57, 61, 64, 69]), (32, [56, 59, 64, 71]), (30, [57, 61, 64, 66]), (26, [57, 62, 64, 66])]
ARP = [0, 2, 1, 3, 2, 3, 1, 2]
def level(t):   # how much is playing: 0 nearly nothing, 1 light, 2 groove, 3 full
    for a, b, l in [(0, 3, .5), (3, 7, 1), (7, 11, 2), (11, 23, 2), (23, 31, 2), (31, 44, 3), (44, 52, 2), (52, 62, 1), (62, 68.5, 3), (68.5, 99, 1)]:
        if a <= t < b: return l
pluck, ep, piano, bass, pad, strings, bell, kit = [], [], [], [], [], [], [], []
for b in range(int(TOTAL / 2) + 1):
    t0 = b * 2; root, ch = CH[b % 4]; l = level(t0 + .01); end = t0 >= 76
    if t0 >= TOTAL: break
    if end: root, ch = CH[0]
    pad += [(t0, 2.1, k, .34) for k in ch] + [(t0, 2.1, root + 12, .3)]
    if t0 >= 62 and not end: strings += [(t0, 2.05, k + 12, .42) for k in ch[1:]] + [(t0, 2.05, root + 24, .4)]
    for i in range(8):                                  # the pulse: short plucks on every half beat
        t = t0 + i * .25; q = level(t + .01)
        if end or (2.6 < t < 3): continue
        k = ch[ARP[(i + b) % 8]] + 12; pluck.append((t + h(1), .2, k, (.62 if i % 2 == 0 else .44) * (.8 if q < 1 else 1)))
        if q >= 3 and i % 2: bell.append((t + .125, .4, ch[(i + b) % 4] + 24, .30))
    if l >= 1:
        for o, v in ([(0, .62), (.75, .42), (1.25, .5)] if l >= 2 else [(0, .55)]):
            if not end or o == 0: ep += [(t0 + o + j * .008 + h(1), .7 if l >= 2 else 1.9, k, v) for j, k in enumerate(ch)]
        for o, d, a, v in ([(0, .62, 0, .8), (.75, .22, 0, .62), (1., .4, 12, .55), (1.5, .4, 7, .66)] if l >= 2 else [(0, 1.8, 0, .66)]):
            if not end or o == 0: bass.append((t0 + o, d, root + a, v))
    for i in range(16):
        t = t0 + i * .125; q = level(t + .01)
        if t >= TOTAL or end or 2.55 < t < 2.98 or 68.5 <= t: continue
        if q >= 1 and i % 4 == 0 and (q >= 2 or i % 8 == 0): kit.append((t, .2, 36, .86 if q >= 2 else .6))
        if q >= 2 and i % 8 == 4: kit.append((t, .2, 39, .60)); kit.append((t + .004, .2, 40, .34))
        if q >= 2: kit.append((t + h(1, .003), .1, 70, (.34 if i % 2 == 0 else .2) + (.1 if i % 4 == 2 else 0)))
        if q >= 3 and i % 4 == 2: kit.append((t, .1, 42, .5))
        if q >= 3 and i % 16 == 14: kit.append((t, .2, 46, .4))
for s in (3, 7, 11, 31, 44, 62): kit.append((s, 2, 49 if s in (7, 31, 62) else 57, .34 if s in (7, 31, 62) else .2))
for i, k in enumerate([81, 85, 88, 93]): piano.append((73.0 + i * .25, 2.6, k, .5 - i * .03))    # a small answer at the end
piano += [(68.5 + j * .012, 3.4, k, .62) for j, k in enumerate([45, 57, 61, 64, 69])] + [(76 + j * .02, 2, k, .5) for j, k in enumerate([45, 52, 57, 61, 64, 69])]; bass += [(68.5, 2.6, 33, .8), (76, 2, 33, .62)]
M = {'pluck': band(pluck, 0, 45, vol=1.35) + band([(a, d, k, v * .7) for a, d, k, v in pluck], 0, 12, vol=.95), 'ep': band(ep, 0, 4, vol=1.05), 'piano': band(piano, 0, 0, vol=.95), 'bass': band(bass, 0, 33, vol=.55), 'pad': band(pad, 0, 89, vol=.26), 'strings': band(strings, 0, 48, vol=.95), 'bell': band(bell, 0, 11, vol=.62), 'kit': band(kit, 128, 0, True, vol=.52)}
# a deep soft kick of our own under the sampled one
low = np.zeros((N, 2)); tt = T(.32); thud = np.sin(2 * np.pi * (47 * tt + (95 / 30) * (1 - np.exp(-tt * 30)))) * np.exp(-tt * 12) * np.minimum(1, tt / .002)
for a, d, k, v in kit:
    if k == 36: put(low, a, thud, .115 * v)
# ---------- effects ----------
fx = np.zeros((N, 2)); noise = lambda d: rng.normal(size=(int(d * SR), 2))
def whoosh(d=.85, peak=.62):
    t = T(d) / d; n = noise(d); a, b, c = flt(n, 500), flt(flt(n, 2200), 400, 'high'), flt(flt(n, 7000), 1800, 'high'); e = np.where(t < peak, (t / peak) ** 2.6, np.exp(-(t - peak) * 9)); k = np.clip(e, 0, 1); return ((a * .8 + b * 1.1 * k[:, None] + c * .5 * (k ** 2)[:, None]) * e[:, None]) * .5
def tick(v=1.): t = T(.03); f = 1500 + 26 * (v % 40); return np.sin(2 * np.pi * f * t) * np.exp(-t * 260) + .5 * flt(rng.normal(size=len(t)), 4000, 'high') * np.exp(-t * 700)
def click(): t = T(.09); return .7 * np.sin(2 * np.pi * (520 * t + 3 * (1 - np.exp(-t * 80)))) * np.exp(-t * 62) + .5 * flt(rng.normal(size=len(t)), 2600, 'high') * np.exp(-t * 480)
def key(): t = T(.05); return .5 * flt(rng.normal(size=len(t)), 1800 + 1400 * rng.random(), 'high') * np.exp(-t * 340) + .35 * np.sin(2 * np.pi * (210 + 60 * rng.random()) * t) * np.exp(-t * 110)
def pop(v=.5): t = T(.16); f = 380 + 420 * v; return np.sin(2 * np.pi * (f * t + (f * .5 / 40) * (1 - np.exp(-t * 40)))) * np.exp(-t * 34) * np.minimum(1, t / .002)
def boom(): t = T(2.2); return np.sin(2 * np.pi * (41 * t + (70 / 7) * (1 - np.exp(-t * 7)))) * np.exp(-t * 2.1) * np.minimum(1, t / .003) + .25 * flt(rng.normal(size=len(t)), 900) * np.exp(-t * 14)
def swell(d=1.1): t = T(d) / d; return flt(flt(noise(d), 5200), 700, 'high') * (np.sin(np.pi * t) ** 2)[:, None] * .3
chimes = []
for k in SCENES:
    for e in info[k]['events']:
        s, w = at[k] + e[0], e[1]
        if w == 'tick': put(fx, s, tick(e[2] if len(e) > 2 else 1), .050, .15)
        elif w == 'down': put(fx, s, click(), .13)
        elif w == 'key': put(fx, s, key(), .085, rng.uniform(-.2, .2))
        elif w == 'whoosh': put(fx, s, whoosh(), .17)
        elif w == 'pop': put(fx, s, pop(e[2] if len(e) > 2 else .5), .085, rng.uniform(-.5, .5))
        elif w == 'boom': put(fx, s, boom(), .34)
        elif w == 'swell': put(fx, s, swell(), .12)
        elif w == 'drop': put(fx, s, pop(.1), .14); put(fx, s, click(), .06)
        elif w == 'deal': [put(fx, s + .05 + i * .045, pop(.25 + i * .05), .045, -.5 + i * .12) for i in range(9)]
        elif w == 'alarm': [put(fx, s + i * .16, pop(.05), .06) for i in range(2)]
        elif w == 'chime': chimes += [(s + .02 + i * .075, 1.3, q, .5) for i, q in enumerate([81, 85, 88, 93])]
fx += band(chimes, 0, 11, vol=.42)
# ---------- the mix ----------
L = int(1.7 * SR); q = np.arange(L) / SR; ir = np.stack([flt(rng.normal(size=L), 6000) * np.exp(-q * 4.2) for _ in range(2)], 1); ir[:int(.014 * SR)] = 0; ir /= np.sqrt((ir ** 2).sum(0)); wet = lambda x, g: np.stack([fftconvolve(x[:, c], ir[:, c])[:N] for c in (0, 1)], 1) * g
pump = np.ones(N)
for a, d, k, v in kit:
    if k == 36: i, n = int(a * SR), int(.24 * SR); z = 1 - .30 * (1 - np.linspace(0, 1, n)) ** 1.5; m = min(n, N - i); pump[i:i + m] = np.minimum(pump[i:i + m], z[:m])
for k in ('ep', 'pad', 'strings', 'bass'): M[k] *= pump[:, None]
M['bass'] = flt(M['bass'], 1800); M['ep'] = flt(M['ep'], 160, 'high'); M['pad'] = flt(flt(M['pad'], 200, 'high'), 5200); M['pluck'] = flt(M['pluck'], 180, 'high')
music = sum(M.values()) + low + wet(M['pluck'], .30) + wet(M['ep'], .16) + wet(M['piano'], .34) + wet(M['bell'], .4) + wet(M['strings'], .3) + wet(M['kit'], .05)
speech = np.zeros(N)
for a, d, _ in said: speech[int((a - .12) * SR):int((a + d + .10) * SR)] = 1
speech = sosfiltfilt(butter(1, 3.4, fs=SR, output='sos'), speech).clip(0, 1); mid = sosfilt(butter(1, [900, 3800], 'band', fs=SR, output='sos'), music, axis=0); music = (music - .42 * mid * speech[:, None]) * (1 - .76 * speech)[:, None]   # step back, and out of the way of the voice
fx *= (1 - .45 * speech)[:, None]
music *= .070 / np.sqrt((music[int(31 * SR):int(44 * SR)] ** 2).mean()); mix = music + fx + wet(fx, .12) + vo + wet(vo, .035); e = np.ones(N); z = int(1.6 * SR); e[-z:] = np.linspace(1, 0, z) ** 1.3; mix = flt(mix, 30, 'high') * e[:, None]
mix = np.tanh(mix * 1.15) / 1.15; sf.write('mix.wav', mix, SR); sf.write('music-only.wav', music, SR); sf.write('voice-only.wav', vo, SR)
json.dump({'total': TOTAL, 'scenes': at, 'said': said}, open('timeline.json', 'w')); print('length', TOTAL, 's;', len(said), 'lines;', {k: round(float(np.sqrt((v ** 2).mean())), 4) for k, v in {**M, 'fx': fx, 'vo': vo, 'low': low}.items()})
