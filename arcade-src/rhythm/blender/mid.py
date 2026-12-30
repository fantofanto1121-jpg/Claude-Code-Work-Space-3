import subprocess,os,re,glob,lilypond,sys
R='/home/claude/dl/mut/';O='/home/claude/rhythm/mid/'
L=dict(elise='ftp/BeethovenLv/WoO59/fur_Elise_WoO59/fur_Elise_WoO59.ly',prelude='ftp/BachJS/BWV846/wtk1-prelude1/wtk1-prelude1.ly',toccata='ftp/BachJS/BWV565/ToccataFugue/ToccataFugue.ly',revo='ftp/ChopinFF/O10/op-10-12-wfi/op-10-12-wfi.ly',waltz='ftp/ChopinFF/O18/chopin-waltz-op18/chopin-waltz-op18.ly',pathet='ftp/BeethovenLv/O13/pathetique-3/pathetique-3.ly',maple='ftp/JoplinS/maple/maple.ly',enter='ftp/JoplinS/entertainer/entertainer.ly',king='ftp/GriegE/O46/Dans_l_antre_du_roi_de_la_montagne/Dans_l_antre_du_roi_de_la_montagne.ly',clair='ftp/DebussyC/L75/debussy_Ste_Bergamesq_Clair/debussy_Ste_Bergamesq_Clair.ly',minute='ftp/ChopinFF/O64/chopin_valse_op64_no1/chopin_valse_op64_no1-lys/chopin_valse_op64_no1.ly',carmen='ftp/BizetG/prelude/prelude.ly')
T=[l for l in open('/tmp/mut.txt').read().split('\n') if l.endswith('.ly')]
for l in T:
    if re.search(r'KV331/.*(turc|_3)',l):L['turca'+str(len([k for k in L if k.startswith('turca')]))]=l
import mido
for k,f in L.items():
    if len(sys.argv)>1 and k not in sys.argv[1:]:continue
    d=os.path.dirname(f);subprocess.run(['git','-C',R,'checkout','-q','HEAD','--',d],check=True);t=open(R+f,errors='ignore').read()
    lic=re.findall(r'(?m)^\s*(?:license|copyright)\s*=\s*"([^"]+)"',''.join(open(x,errors='ignore').read() for x in glob.glob(R+d+'/*.ly')))
    w='/tmp/ly/'+k;subprocess.run(['rm','-rf',w]);subprocess.run(['cp','-r',R+d,w]);s=w+'/'+os.path.basename(f)
    subprocess.run([str(lilypond.executable()).replace('bin/lilypond','bin/python3.10') if 0 else sys.executable,'-c','pass'])
    cv=os.path.join(os.path.dirname(str(lilypond.executable())),'convert-ly')
    for x in glob.glob(w+'/*.ly'):
        z=open(x,errors='ignore').read();z=re.sub(r"\\applyMusic\s*#unfold-repeats",r"\\unfoldRepeats",z);z=re.sub(r"\\apply(Music)?\s*#\(lambda \(x\) \(unfold-repeats x\)\)",r"\\unfoldRepeats",z);open(x,'w').write(z)
    for x in glob.glob(w+'/*.ly'):subprocess.run([cv,'-e',x],capture_output=True) if os.path.exists(cv) else None
    r=subprocess.run([str(lilypond.executable()),'-dno-print-pages','-dmidi-extension=mid','-o',w+'/o',s],capture_output=True,text=True,cwd=w)
    m=sorted(glob.glob(w+'/o*.mid'))
    print(k,f.split('/')[-1],set(lic),len(m),end=' ')
    if m:
        for i,x in enumerate(m):
            q=mido.MidiFile(x);n=[sum(1 for e in tr if e.type=='note_on' and e.velocity>0) for tr in q.tracks];print(round(q.length),'s',n,end=' ');os.system(f'cp {x} {O}{k}{"" if i==0 else i}.mid')
    else:print(r.stderr[-300:])
    print()
