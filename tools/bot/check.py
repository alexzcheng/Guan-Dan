"""Check that brain.py decides exactly like the C code that trained it.

    cc -O3 -ffast-math -march=native -o trace trace.c -lm
    python3 check.py weights.bin 10
"""
import sys, time, subprocess
from types import SimpleNamespace as NS
sys.path.insert(0,"../..")
import brain, engine
rows=subprocess.run(["./trace",sys.argv[1],sys.argv[2]],capture_output=True,text=True).stdout.splitlines()
n=diff=moved=0; T=[]; worst=0; ex=[]
for l in rows:
    x=l.split(); q=float(x[8]); x=[int(v) for i,v in enumerate(x) if i!=8]
    lv,turn,owner,t,k,tier,size,nout=x[:8]; out=x[8:12][:nout]; led=x[12:16]; at=16; hands=[]
    for _ in range(4): hands.append(x[at+1:at+1+x[at]]); at+=1+x[at]
    mv=x[at+1:at+1+x[at]]
    cur=None if owner<0 else engine.Combo(brain.TYPES[t],k,tier/2,list(range(size)),{})
    g=NS(hands=hands,level=lv,current=cur,owner=owner if owner>=0 else None,order=out,led=[None if a<0 else brain.TYPES[a] for a in led],played=[c for c in range(108) if not any(c in h for h in hands)])
    a=time.perf_counter(); m=brain.choose(g,turn); T.append(time.perf_counter()-a)
    n+=1; moved+=set(m.cards if m else [])!=set(mv)
    if q<98:
        b=max(brain.weigh(g,turn),key=lambda z:z[0])[0]; e=abs(b-q); worst=max(worst,e); diff+=e>.01
T.sort(); print(f"{n} decisions, value differs {diff}, different move {moved}, worst gap {worst:.4f}; think ms median {T[n//2]*1e3:.1f} p90 {T[int(n*.9)]*1e3:.1f} max {T[-1]*1e3:.0f}, total per hand {sum(T)/int(sys.argv[2])*1e3:.0f}")
