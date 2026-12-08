import subprocess, json, os, shutil
from loud import normalize, lufs_peak
OUT='/workspace/bombaclart-assets/sounds'; os.makedirs(OUT,exist_ok=True); os.makedirs('stage',exist_ok=True)
def ff(args): subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-y']+args,check=True)
def sx(args): subprocess.run(['sox']+args,check=True,stderr=subprocess.DEVNULL)
TRIM="silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.02,areverse,silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.06,areverse"
# airhorn blast generator
def horn(path,dur):
    sx(['-n','-r','24000','stage/h.wav','synth',str(dur),'sawtooth','440','sawtooth','444.5','sawtooth','659','sawtooth','880'])
    sx(['stage/h.wav',path,'gain','-8','tremolo','6','25','sinc','200-5000','equalizer','1600','1.2q','+4','overdrive','8','30','remix','-','fade','0.008',str(dur),'0.06'])
horn('stage/hs.wav',0.22); horn('stage/hl.wav',0.7)
sx(['-n','-r','24000','stage/gap.wav','trim','0','0.06'])
clips=[
 ('classic','trim/classic_puck.wav','','The standard bombaclart. Clean, punchy, everyday use.','am_puck'),
 ('classic-uk','trim/claat_fable.wav','','"Bumbo-claat" style read with an English (UK) voice.','bm_fable'),
 ('casual','trim/classic_michael.wav','','Laid-back, conversational bombaclart.','am_michael'),
 ('hype','trim/classic_eric.wav','','Brighter, higher-energy delivery.','am_eric'),
 ('mate','trim/classic_liam.wav','','Another voice, slightly drawn out "clarts".','am_liam'),
 ('claat','trim/claat_daniel.wav','','"Bomba-claat" with the short Caribbean-style "claat" vowel.','bm_daniel'),
 ('question','trim/q_puck.wav','','Rising, disbelieving "bombaclart?"','am_puck'),
 ('disbelief','trim/q_michael.wav','','Slower "...bombaclart?" of utter disbelief.','am_michael'),
 ('long','trim/long_michael.wav','rubberband=tempo=0.62:pitchq=quality','BOMBACLAAAART: long, stretched out.','am_michael'),
 ('shout','trim/classic_liam.wav','highpass=f=120,equalizer=f=2500:t=q:w=1:g=5,acompressor=threshold=-24dB:ratio=6:attack=2:release=60:makeup=4,asoftclip=type=tanh','Shouted, compressed and a bit crunchy.','am_liam'),
 ('whisper','src/classic_michael.wav','WHISPER','Whispered, breathy bombaclart (for discreet emergencies).','am_michael'),
 ('double','trim/double_puck.wav','','Fast double: "bomba-bombaclart!"','am_puck'),
 ('double-slow','trim/double_michael.wav','','Measured double: "bomba... bombaclart".','am_michael'),
 ('ras','trim/ras_liam.wav','','"Ras bombaclart!"','am_liam'),
 ('deep','trim/deep_onyx.wav','rubberband=pitch=0.82,bass=g=4:f=150','Deep, pitched-down bass voice.','am_onyx'),
 ('chipmunk','trim/classic_puck.wav','rubberband=pitch=1.75:formant=shifted','Chipmunk: pitched way up.','am_puck'),
 ('echo','trim/classic_michael.wav','ECHO','Stadium announcer: big reverb and echo tail.','am_michael'),
 ('airhorn','trim/classic_puck.wav','AIRHORN','Synthesized airhorn blasts followed by a bombaclart.','am_puck'),
 ('bright','trim/bright_bella.wav','','Bright, upbeat bombaclart.','af_bella'),
 ('soft','trim/soft_nicole.wav','','Soft, gentle bombaclart.','af_nicole'),
 ('stern','trim/stern_sarah.wav','','Stern, measured bombaclart.','af_sarah'),
 ('melodic','trim/melodic_aoede.wav','','Melodic, sing-song bombaclart.','af_aoede'),
 ('smooth','trim/smooth_kore.wav','','Smooth, laid-back bombaclart.','af_kore'),
 ('calm','trim/calm_echo.wav','','Calm, even bombaclart.','am_echo'),
 ('gravelly','trim/gravelly_fenrir.wav','','Gravelly, rough-edged bombaclart.','am_fenrir'),
 ('cheeky','trim/cheeky_adam.wav','','Playful, cheeky bombaclart.','am_adam'),
 ('posh','trim/posh_emma.wav','','Posh British bombaclart.','bf_emma'),
 ('soft-uk','trim/softuk_isabella.wav','','Soft British bombaclart.','bf_isabella'),
 ('proper','trim/proper_george.wav','','Deep, proper British bombaclart.','bm_george'),
 ('storyteller','trim/storyteller_lewis.wav','','Warm, storyteller British bombaclart.','bm_lewis'),
]
manifest=[]
for cid,src,fx,desc,voice in clips:
    pre=f'stage/{cid}_pre.wav'
    if fx=='WHISPER':
        subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-y','-i',src,'-f','lavfi','-i','anoisesrc=color=white:amplitude=0.5:sample_rate=24000:seed=7','-filter_complex',
          '[1]highpass=f=1800,lowpass=f=8000[nz];[nz][0]sidechaingate=threshold=0.004:ratio=20:attack=5:release=60:range=0.001,volume=-8dB[n];[0]highpass=f=600,treble=g=3:f=3000[v];[v][n]amix=inputs=2:normalize=0:duration=first,'+TRIM,pre],check=True)
    elif fx=='ECHO':
        sx([src,'stage/e1.wav','pad','0','1.4','reverb','80','50','100','70','30','3','echo','0.8','0.7','260','0.35','520','0.2'])
        ff(['-i','stage/e1.wav','-af',TRIM+',atrim=duration=2.8,afade=t=out:st=2.4:d=0.4',pre])
    elif fx=='AIRHORN':
        sx(['--combine','concatenate','stage/hs.wav','stage/gap.wav','stage/hs.wav','stage/gap.wav','stage/hl.wav','stage/hornseq.wav'])
        # mix horn at a bit lower level than the voice afterwards
        ff(['-i','stage/hornseq.wav','-i',src,'-filter_complex','[0]volume=-3dB[h];[h][1]concat=n=2:v=0:a=1',pre])
    elif fx:
        ff(['-i',src,'-af',fx+','+TRIM,pre])
    else:
        shutil.copy(src,pre)
    norm=f'stage/{cid}_norm.wav'
    (I,P,_),c=normalize(pre,norm,target=-16.0,tp=-1.0)
    ff(['-i',norm,'-af','afade=t=in:d=0.004,areverse,afade=t=in:d=0.012,areverse','norm.wav']); shutil.move('norm.wav',norm)
    mp3=f'{OUT}/{cid}.mp3'; ogg=f'{OUT}/{cid}.ogg'
    ff(['-i',norm,'-ac','1','-ar','44100','-c:a','libmp3lame','-b:a','96k','-id3v2_version','3','-metadata',f'title=bombaclart ({cid})','-metadata','artist=bombaclart.js','-metadata','comment=Synthetic TTS (Kokoro-82M, Apache-2.0). MIT licensed.',mp3])
    ff(['-i',norm,'-ac','1','-ar','44100','-c:a','libvorbis','-q:a','3','-metadata',f'title=bombaclart ({cid})',ogg])
    import soundfile as sf
    x,sr=sf.read(norm); dur=len(x)/sr
    Il,P2,_=lufs_peak(norm)
    manifest.append(dict(id=cid,file=f'sounds/{cid}.mp3',ogg=f'sounds/{cid}.ogg',durationMs=round(dur*1000),description=desc,voice=voice,loudnessLUFS=round(Il,1),truePeakDb=round(P2,1)))
    print(f'{cid:12s} {dur:.2f}s I={I:.1f} P={P:.1f} comp={c}')
json.dump(dict(name='bombaclart.js sounds',license='MIT',format={'mp3':'mono 44.1kHz 96kbps CBR','ogg':'mono 44.1kHz Vorbis q3'},loudnessTarget='-16 LUFS integrated, <= -1 dBTP',sounds=manifest),open(f'/workspace/bombaclart-assets/manifest.json','w'),indent=2)
