import mido,sys
def notes(f):
    m=mido.MidiFile(f);tb=m.ticks_per_beat;tm=[];raw=[];ts=(4,4)
    for ti,tr in enumerate(m.tracks):
        a=0;on={}
        for e in tr:
            a+=e.time
            if e.type=='set_tempo':tm.append((a,e.tempo))
            elif e.type=='time_signature' and a==0:ts=(e.numerator,e.denominator)
            elif e.type=='note_on' and e.velocity:on.setdefault((e.channel,e.note),[]).append((a,e.velocity))
            elif e.type in('note_off','note_on'):
                q=on.get((e.channel,e.note))
                if q:s,v=q.pop(0);raw.append((s,a-s,e.note,v,ti))
    raw.sort();tm=sorted(tm,key=lambda x:x[0]);
    d={}
    for a,t in tm:d[a]=t
    tm=sorted(d.items())
    def sec(t):
        r=0;l=0;c=500000
        for a,x in tm:
            if a>=t:break
            r+=(a-l)*c/tb/1e6;l=a;c=x
        return r+(t-l)*c/tb/1e6
    return raw,sec,tb,ts
if __name__=='__main__':
    N='C C# D D# E F F# G G# A A# B'.split()
    for k in sys.argv[1:]:
        raw,sec,tb,ts=notes(f'/home/claude/rhythm/mid/{k}.mid');bar=tb*4*ts[0]//ts[1];on=sorted({r[0] for r in raw});C=[]
        import bisect
        for b in range(8,int(on[-1]//bar)+2):
            i=bisect.bisect_left(on,b*bar)-1;l=on[i];ch=sorted({r[2] for r in raw if r[0]==l});C.append((round((b*bar-l)/tb,2),b,round(sec(b*bar)),[N[c%12] for c in ch]))
        print(k,'bar',round(sec(bar),2),'s n',int(on[-1]//bar)+1);C.sort(key=lambda x:-x[0]);print(sorted([(b,t,g,c) for g,b,t,c in C[:16]]))
