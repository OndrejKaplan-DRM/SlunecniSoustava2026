import subprocess, sys, numpy as np
from faster_whisper import WhisperModel
m=WhisperModel('small',device='cpu',compute_type='int8',cpu_threads=2)
for k in sys.argv[1:]:
    raw=subprocess.run(['ffmpeg','-loglevel','error','-i','/home/claude/slunecnisoustava2026/dist/vo/'+k+'.mp3','-ar','16000','-ac','1','-f','s16le','-'],capture_output=True).stdout
    a=np.frombuffer(raw,dtype=np.int16).astype(np.float32)/32768
    s,_=m.transcribe(a,language='cs',word_timestamps=True)
    print(k, ' '.join('%s[%.2f]'%(w.word.strip(),w.start) for x in s for w in x.words))
