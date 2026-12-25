"""Puts the course plans (docs/plan/<course>.md, "## Units") into content/map.json and numbers the lesson files to match.
Lessons that are planned but not written yet are left out of the map. Usage: python3 scripts/plan.py [--deep js,py]"""
import glob, json, os, re, sys
M = 'content/map.json'; m = json.load(open(M)); deep = set(sys.argv[sys.argv.index('--deep') + 1].split(',')) if '--deep' in sys.argv else set()
for l in m['lines']:
    p = f"docs/plan/{l['id']}.md"
    if not os.path.exists(p): continue
    src = open(p, encoding='utf8').read(); units = []
    for x in re.findall(r'^\d+\. (.+)$', src[src.index('## Units'):src.index('## Lessons')], re.M):
        name, about, slugs = [s.strip() for s in x.replace('`', '').split('|')[:3]]; about = about[0].upper() + about[1:]
        units.append((name[0].upper() + name[1:], about if about.endswith('.') else about + '.', [s.strip() for s in slugs.split(',')]))
    order = [s for u in units for s in u[2]]; have = {re.sub(r'^\d+-', '', os.path.basename(f)[:-3]): f for f in glob.glob(f"content/{l['id']}/*.md")}
    for s, f in have.items():
        if s not in order: print(f"  {l['id']}/{s} isn't in the plan"); continue
        want = f"content/{l['id']}/{order.index(s) + 1:02d}-{s}.md"
        if f != want: os.rename(f, want + '.tmp')
    for f in glob.glob(f"content/{l['id']}/*.tmp"): os.rename(f, f[:-4])
    l['units'] = [{'name': n, 'about': a, 'lessons': [s for s in ss if s in have]} for n, a, ss in units]; l['units'] = [u for u in l['units'] if u['lessons']]
    if l['id'] in deep: l['deep'] = True
    print(f"{l['id']}: {len(have)} of {len(order)} lessons" + (', missing ' + ' '.join(s for s in order if s not in have) if len(have) < len(order) and '-v' in sys.argv else ''))
json.dump(m, open(M, 'w'), indent=1, ensure_ascii=False); open(M, 'a').write('\n')
