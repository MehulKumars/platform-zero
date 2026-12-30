"""Writes the narration as subtitles, timed from the finished mix."""
import json, os, re
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../..'); said = json.load(open(f'{R}/.film/timeline.json'))['said']
text = dict(re.findall(r"\('(\w+)',\"(.*?)\",", open(f'{R}/scripts/film/voice.py').read())); f = lambda t: f'00:{int(t // 60):02}:{t % 60:06.3f}'
with open(f'{R}/public/film/demo.vtt', 'w') as o:
    o.write('WEBVTT\n')
    for i, (a, d, n) in enumerate(said): end = min(a + d + .5, said[i + 1][0] - .05 if i + 1 < len(said) else 1e9); o.write(f'\n{f(a)} --> {f(end)}\n{text[n].replace('C plus plus', 'C++')}\n')
