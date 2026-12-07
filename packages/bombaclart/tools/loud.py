import subprocess, re, sys
def lufs_peak(path, chain=''):
    pre=(chain+',') if chain else ''
    fc=f'[0:a]{pre}asplit=2[a][b];[a]ebur128=peak=true[m];[b]aloop=loop=-1:size=24000*30,atrim=duration=8,ebur128=peak=true[l]'
    out=subprocess.run(['ffmpeg','-hide_banner','-nostats','-i',path,'-filter_complex',fc,'-map','[m]','-map','[l]','-f','null','-'],capture_output=True,text=True).stderr
    parts=out.split('Summary:')[1:]
    def parse(s):
        I=float(re.search(r'I:\s+(-?[\d.]+|inf) LUFS',s).group(1))
        P=float(re.search(r'Peak:\s+(-?[\d.]+|inf) dBFS',s).group(1))
        return I,P
    (I_plain,P)=parse(parts[0]); (I_loop,_)=parse(parts[1])
    return I_loop, P, I_plain
def render(src,dst,chain):
    cmd=['ffmpeg','-hide_banner','-loglevel','error','-y','-i',src]
    if chain: cmd+=['-af',chain]
    cmd+=['-ar','24000','-ac','1','-c:a','pcm_s16le',dst]
    subprocess.run(cmd,check=True)
def normalize(src,dst,target=-16.0,tp=-1.0,extra_pre=''):
    base=(extra_pre.rstrip(',')+',') if extra_pre else ''
    comp=''
    for attempt in range(5):
        proc=(base+comp).rstrip(',')
        I,P,_=lufs_peak(src,proc)
        gain=target-I
        over=(P+gain)-tp
        if over<=0.05: break
        comp+=(',' if comp else '')+f'acompressor=threshold={P-10:.1f}dB:ratio=3:attack=3:release=80'
    if over>0.05:
        gain-=over
    af=(proc+',' if proc else '')+f'volume={gain:.2f}dB'
    render(src,dst,af)
    return lufs_peak(dst), comp.count('acompressor')
if __name__=='__main__':
    for f in sys.argv[1:]:
        (I,P,Ip),c=normalize(f,'/tmp/ln_test.wav')
        print(f.split('/')[-1], f'looped I={I:.1f} LUFS plain I={Ip:.1f} peak={P:.1f} dBTP comp={c}')
