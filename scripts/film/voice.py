"""Speaks the film's lines, then transcribes them back to check every word. VOICE is a folder with kokoro.onnx, voices.bin and sherpa-onnx-whisper-base.en."""
import json, os, re, sys, numpy as np, soundfile as sf, sherpa_onnx
from kokoro_onnx import Kokoro
V=os.environ['VOICE']+'/'; os.makedirs(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../.film'),exist_ok=True); os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../.film')); k=Kokoro(V+'kokoro.onnx',V+'voices.bin'); R=V+'sherpa-onnx-whisper-base.en/base.en-'
asr=sherpa_onnx.OfflineRecognizer.from_whisper(encoder=R+'encoder.onnx',decoder=R+'decoder.onnx',tokens=R+'tokens.txt')
L=[('l1',"You don't learn to build software by watching.",.88),
('l2',"You learn by building it.",.86),
('l3',"This is Platform Zero.",.86),
('l4',"Every lesson is something you can touch.",.88),
('l5',"Watch an algorithm think.",.88),
('l6',"Send a crowd at a server.",.88),
('l6b',"And keep it standing.",.88),
('l7',"Pick a goal, and twenty courses line up into one clear path.",.88),
('l8',"Then write real code, with real compilers, right in your browser.",.88),
('l9',"Every answer is checked, so you know it works.",.88),
('l10',"Drag a page together.",.88),
('l10b',"And read the code behind it.",.88),
('l11',"Practise git where nothing can break.",.88),
('l12',"And what you learn comes back, just before you'd forget it.",.88),
('l13',"You finish with projects you can show.",.88),
('l14',"Platform Zero.",.86),
('l14b',"It's free.",.86),
('l14c',"It's open source.",.88),
('l14d',"And there's no account.",.88),
('l15',"Go build something.",.86)]
voice=sys.argv[1] if len(sys.argv)>1 else 'af_heart'; out={}
for i,t,s in L:
    a,sr=k.create(t,voice=voice,speed=s,lang='en-us'); a=np.asarray(a,float)
    e=np.convolve(np.abs(a),np.ones(480)/480,'same'); on=np.where(e>.012)[0]; a=a[max(0,on[0]-360):on[-1]+2400]; n=len(a); f=min(1200,n); a[-f:]*=np.linspace(1,0,f)
    sf.write(f'{i}.wav',a,sr); st=asr.create_stream(); st.accept_waveform(sr,a.astype(np.float32)); asr.decode_stream(st); h=st.result.text.strip(); n=lambda x:re.sub(r"[^a-z' ]",'',x.lower().replace('practice','practise').replace('20','twenty')).split()
    out[i]=round(len(a)/sr,3); print(i,out[i],'OK ' if n(h)==n(t) else 'DIFF',h)
json.dump(out,open('lines.json','w')); print('total',round(sum(out.values()),1))
