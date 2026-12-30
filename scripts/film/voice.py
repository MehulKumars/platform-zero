"""Speaks the film's lines, then transcribes them back to check every word. VOICE is a folder with kokoro.onnx, voices.bin and sherpa-onnx-whisper-base.en."""
import json, os, re, sys, numpy as np, soundfile as sf, sherpa_onnx
from kokoro_onnx import Kokoro
V=os.environ['VOICE']+'/'; os.makedirs(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../.film'),exist_ok=True); os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../.film')); k=Kokoro(V+'kokoro.onnx',V+'voices.bin'); R=V+'sherpa-onnx-whisper-base.en/base.en-'
asr=sherpa_onnx.OfflineRecognizer.from_whisper(encoder=R+'encoder.onnx',decoder=R+'decoder.onnx',tokens=R+'tokens.txt')
L=[('a',"You learn to build software by building it.",.92),
('b1',"Every idea comes with a drawing.",.92),
('b2',"You change the code yourself,",.92),
('b3',"and the page checks each requirement.",.92),
('c',"Watch your code run, line by line.",.92),
('d',"Python, Go and C plus plus run right in your browser.",.94),
('e',"The full-stack route has fourteen stages,",.94),
('f',"and most of them end with projects.",.92),
('k1',"Twenty three capstones,",.92),
('k2',"twenty five interview screens,",.92),
('k3',"and six portfolio pieces.",.92),
('g1',"Platform Zero.",.88),
('g2',"It's free and open source.",.9)]
voice=sys.argv[1] if len(sys.argv)>1 else 'af_heart'; out={}
for i,t,s in L:
    a,sr=k.create(t,voice=voice,speed=s,lang='en-us'); a=np.asarray(a,float)
    e=np.convolve(np.abs(a),np.ones(480)/480,'same'); on=np.where(e>.012)[0]; a=a[max(0,on[0]-360):on[-1]+2400]; n=len(a); f=min(1200,n); a[-f:]*=np.linspace(1,0,f)
    sf.write(f'{i}.wav',a,sr); st=asr.create_stream(); st.accept_waveform(sr,a.astype(np.float32)); asr.decode_stream(st); h=st.result.text.strip(); n=lambda x:re.sub(r"[^a-z' ]",'',x.lower()).split()
    out[i]=round(len(a)/sr,3); print(i,out[i],'OK ' if n(h)==n(t) else 'DIFF',h)
json.dump(out,open('lines.json','w')); print('total',round(sum(out.values()),1))
