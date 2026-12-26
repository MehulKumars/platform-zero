"""Writes src/ui/css/tokens.css. Colours are chosen in OKLCH, so all 23 course colours have the same lightness and strength.
Usage: python3 scripts/palette.py   (tests/tokens.test.ts checks the result against WCAG)"""
import math, json, re
def srgb(L, C, H):
    a, b = C * math.cos(math.radians(H)), C * math.sin(math.radians(H))
    l, m, s = (L + .3963377774*a + .2158037573*b)**3, (L - .1055613458*a - .0638541728*b)**3, (L - .0894841775*a - 1.2914855480*b)**3
    return [4.0767416621*l - 3.3077115913*m + .2309699292*s, -1.2684380046*l + 2.6097574011*m - .3413193965*s, -.0041960863*l - .7034186147*m + 1.7076147010*s]
def hexa(L, C, H):
    while True:
        r = srgb(L, C, H)
        if all(-.0005 <= x <= 1.0005 for x in r) or C <= 0: break
        C -= .002
    g = lambda x: 12.92*x if x <= .0031308 else 1.055*x**(1/2.4) - .055
    return '#' + ''.join(f'{round(max(0, min(1, g(max(0, min(1, x)))))*255):02x}' for x in r)
N = 268  # the hue of every neutral
LIGHT = dict(bg=(.978,.004,N), card=(1,0,0), field=(.952,.007,N), ink=(.23,.022,N), soft=(.44,.024,N), faint=(.505,.022,N), rule=(.905,.009,N), border=(.63,.02,N),
  act=(.49,.17,262), **{'act-ink': (1,0,0), 'act-soft': (.945,.025,262)}, btn=(.835,.155,82), **{'btn-ink': (.24,.04,75), 'btn-hi': (.79,.16,78)}, sign=(.85,.155,85), **{'sign-ink': (.24,.04,75)}, focus=(.52,.19,262),
  ok=(.46,.11,155), **{'ok-bg': (.955,.035,155)}, bad=(.50,.17,27), **{'bad-bg': (.955,.022,20)}, warn=(.49,.1,70), **{'warn-bg': (.96,.045,85)},
  code=(.965,.006,N), kw=(.48,.18,305), str=(.46,.1,165), num=(.50,.13,45), com=(.515,.018,N), fnc=(.48,.15,255), **{'on-line': (1,0,0)}, deep=(.24,.025,N), **{'deep-ink': (.95,.008,N), 'deep-soft': (.78,.016,N)})
DARK = dict(bg=(.187,.014,N), card=(.228,.017,N), field=(.17,.013,N), ink=(.945,.007,N), soft=(.785,.017,N), faint=(.685,.02,N), rule=(.305,.02,N), border=(.555,.024,N),
  act=(.79,.105,258), **{'act-ink': (.19,.03,262), 'act-soft': (.30,.05,262)}, btn=(.855,.14,84), **{'btn-ink': (.22,.035,75), 'btn-hi': (.89,.125,88)}, sign=(.855,.14,84), **{'sign-ink': (.22,.035,75)}, focus=(.78,.12,255),
  ok=(.82,.12,158), **{'ok-bg': (.29,.045,160)}, bad=(.77,.115,25), **{'bad-bg': (.29,.055,22)}, warn=(.83,.105,82), **{'warn-bg': (.29,.04,80)},
  code=(.17,.013,N), kw=(.79,.115,305), str=(.82,.1,165), num=(.82,.1,60), com=(.67,.02,N), fnc=(.81,.09,250), **{'on-line': (.187,.014,N)}, deep=(.15,.014,N), **{'deep-ink': (.945,.007,N), 'deep-soft': (.76,.017,N)})
# course: hue, and strength where it isn't the usual
HUE = dict(py=(250,), js=(92,), ts=(268,), sql=(190,), go=(218,), cpp=(292,), web=(38,), dom=(66,), react=(208,), next=(268,.25), frame=(158,), api=(128,), ux=(350,), ship=(52,.75), work=(240,.35), dsa=(18,), sys=(172,), ai=(318,), fde=(28,), quant=(105,.8), ml=(305,), sec=(4,), pair=(142,), lead=(88,.45), hire=(332,))
def theme(t, L, C):
    out = {k: hexa(*v) for k, v in t.items()}
    out |= {k: hexa(L, C*(v[1] if len(v) > 1 else 1), v[0]) for k, v in HUE.items()}
    return out
light, dark = theme(LIGHT, .515, .135), theme(DARK, .815, .105)
FIXED = open('scripts/tokens.fixed.txt').read()
body = lambda d, i: '\n'.join(f'{i}--{k}: {v};' for k, v in d.items())
D2 = "\n".join(['--line-a: 255 255 255;', '--lift: 0 1px 0 rgb(255 255 255 / 0.04) inset, 0 1px 2px rgb(0 0 0 / 0.3), 0 12px 32px -16px rgb(0 0 0 / 0.6);', '--float: 0 1px 0 rgb(255 255 255 / 0.06) inset, 0 30px 70px -12px rgb(0 0 0 / 0.75);', '--veil: rgb(6 8 14 / 0.6);', '--here: var(--sign);'])
ind = lambda s, i: '\n'.join(i + x for x in s.split('\n'))
css = f"""/* Written by scripts/palette.py. Change the colours there. Every pair is checked against WCAG AA by tests/tokens.test.ts. */
:root {{
  color-scheme: light;
{body(light,'  ')}
{FIXED.strip()}
}}
@media (prefers-color-scheme: dark) {{
  :root:not([data-theme='light']) {{
    color-scheme: dark;
{body(dark,'    ')}
{ind(D2,'    ')}
  }}
}}
:root[data-theme='dark'] {{
  color-scheme: dark;
{body(dark,'  ')}
{ind(D2,'  ')}
}}
""" + '\n'.join(f'.l-{k} {{\n  --line: var(--{k});\n}}' for k in HUE) + '\n'
open('src/ui/css/tokens.css','w').write(css)
m = json.load(open('content/map.json'))
for l in m['lines']: l['color'], l['dark'] = light[l['id']], dark[l['id']]
json.dump(m, open('content/map.json','w'), indent=1, ensure_ascii=False); open('content/map.json','a').write('\n')
