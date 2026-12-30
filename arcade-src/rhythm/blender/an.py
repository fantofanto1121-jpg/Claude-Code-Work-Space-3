import mido,glob,collections
for f in sorted(glob.glob('/home/claude/rhythm/mid/*.mid')):
    m=mido.MidiFile(f);T=[];t=0;tb=m.ticks_per_beat
    tm=[(0,500000)];ts=[]
    for tr in m.tracks:
        a=0
        for e in tr:
            a+=e.time
            if e.type=='set_tempo':tm.append((a,e.tempo))
            if e.type=='time_signature':ts.append((a,e.numerator,e.denominator))
    print(f.split('/')[-1],round(m.length),'tempi',[(a//tb,round(60e6/x)) for a,x in sorted(set(tm))][:6],len(set(tm)),'ts',ts[:3],[tr.name for tr in m.tracks])
