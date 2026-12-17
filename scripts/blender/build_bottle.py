"""Frasco Sospiro Vibrato. Perfil frontal medido na fotografia de 5000 px (1 unidade = 1000 px).
A profundidade (vista lateral) é interpretação: não foi encontrada fotografia lateral verificável."""
import sys,os,math,bisect
sys.path.insert(0,os.path.dirname(__file__)); from common import *
reset()
OY=-1.97  # origem no centro do frasco
# altura desde a base -> meia largura
BODY=[(0,.40),(.0,.50),(.004,.545),(.014,.580),(.032,.608),(.058,.6275),(.09,.6435),(.13,.656),(.17,.662),(.25,.673),(.33,.685),(.41,.6965),(.49,.7085),(.57,.7195),(.65,.730),(.73,.7395),(.81,.750),(.89,.760),(.97,.770),
 (1.05,.781),(1.13,.7905),(1.21,.7995),(1.29,.8085),(1.37,.8185),(1.45,.827),(1.53,.8355),(1.61,.845),(1.69,.853),(1.77,.8625),(1.85,.8705),(1.93,.8795),(1.99,.886),(2.05,.893),(2.11,.8985),(2.17,.9025),(2.23,.904),(2.29,.901),
 (2.33,.896),(2.37,.8865),(2.41,.874),(2.45,.859),(2.49,.841),(2.53,.8175),(2.57,.7895),(2.61,.758),(2.65,.7175),(2.69,.6715),(2.73,.6105),(2.755,.563),(2.772,.52),(2.782,.478),(2.786,.43),(2.786,.30)]
H=2.786
def lin(t,x):
    k=[a for a,_ in t]; i=max(1,min(len(t)-1,bisect.bisect_left(k,x))); (a,p),(b,q)=t[i-1],t[i]
    return q if b==a else p+(q-p)*min(1,max(0,(x-a)/(b-a)))
def ss(a,b,x): t=min(1,max(0,(x-a)/(b-a))); return t*t*(3-2*t)
def depth(y,hw):
    if y>2.2 and hw>.43: return .39+(.9025*.70-.39)*min(1,(hw-.43)/(.9025-.43))
    return hw*(.907 if y>2.2 else .70)
N=2.28
def body_z(x,y):
    hw=lin(BODY[1:-1],y); t=max(0,1-(abs(x)/hw)**N); return depth(y,hw)*t**(1/N)
# perfil denso, parametrizado por comprimento
prof=[]
pts=BODY
def resample(pts,n):
    L=[0]
    for a,b in zip(pts,pts[1:]): L.append(L[-1]+math.dist(a,b))
    out=[]
    for i in range(n+1):
        s=L[-1]*i/n; k=min(len(L)-2,max(0,bisect.bisect_right(L,s)-1)); t=(s-L[k])/max(1e-9,L[k+1]-L[k]); a,b=pts[k],pts[k+1]; out.append((a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t))
    for _ in range(2):
        out=[out[0]]+[((a[0]+2*b[0]+c[0])/4,(a[1]+2*b[1]+c[1])/4) for a,b,c in zip(out,out[1:],out[2:])]+[out[-1]]
    return out
prof=resample(pts,110)
body=Mesh()
def fb(u,v):
    y,hw=prof[round(v*110)]; a=u*math.tau; c,s=math.cos(a),math.sin(a); d=depth(y,hw)
    x=hw*math.copysign(abs(c)**(2/N),c); z=d*math.copysign(abs(s)**(2/N),s)
    return (x,y+OY,-z),(u*6,v*4),(1,1,1)
ids=body.grid(fb,176,110,'velvet')
for row,fl in ((ids[0],True),(ids[-1],False)):
    y=prof[0][0] if fl else prof[-1][0]; c=body.vert((0,y+OY,0))
    for i in range(176): body.face((c,row[i+1],row[i]) if fl else (c,row[i],row[i+1]),'velvet')
# medalhão elíptico, curvado sobre o corpo
CY,RX,RY=1.736,.646,.462
med=Mesh()
PR=[(0,.026),(.25,.026),(.5,.026),(.72,.026),(.86,.026),(.94,.026),(.972,.0255),(.986,.023),(.996,.017),(1,.009),(1,-.012)]
prev=None
rad=[]
for i in range(len(PR)-1):
    n=8 if i<4 else 2 if i<6 else 1
    for k in range(n): t=k/n; rad.append((PR[i][0]+(PR[i+1][0]-PR[i][0])*t,PR[i][1]+(PR[i+1][1]-PR[i][1])*t))
rad.append(PR[-1])
for r,o in rad[1:]:
    ring=[]
    for k in range(128):
        a=k/128*math.tau; x=RX*r*math.cos(a); y=CY+RY*r*math.sin(a); e=.004
        n=Vector((-(body_z(x+e,y)-body_z(x-e,y))/(2*e),-(body_z(x,y+e)-body_z(x,y-e))/(2*e),1)).normalized()
        p=Vector((x,y+OY,body_z(x,y)))+n*o
        ring.append(med.vert(p,(.5+.5*r*math.cos(a),.5+.5*r*math.sin(a))))
    if prev is None:
        c=med.vert((0,CY+OY,body_z(0,CY)+PR[0][1]),(.5,.5))
        for k in range(128): med.face((c,ring[k],ring[(k+1)%128]),'medallion')
    else:
        for k in range(128): med.face((prev[k],ring[k],ring[(k+1)%128],prev[(k+1)%128]),'medallion')
    prev=ring
# tampa: duas asas com colarinho dobrado
CAP=[(0,.3965),(.06,.394),(.10,.395),(.14,.3975),(.18,.4025),(.22,.4105),(.26,.419),(.30,.4275),(.34,.4375),(.38,.4475),(.42,.4565),(.46,.4645),(.54,.479),(.62,.4915),(.70,.504),(.78,.516),(.86,.5265),(.94,.535),(1.02,.5415),(1.10,.547),(1.17,.5505)]
B0=H+.012
def cap_p(c,s,y):
    hw=lin(CAP,y); t=ss(0,.95,y); D=.335+(.285-.335)*ss(0,.55,y)+.035*ss(.5,1.1,y); p=.5+.24*t
    x=hw*c; return x,D*max(0,1-abs(c)**2.15)**p*(1 if s>=0 else -1)
def rim(c): return .825+.335*abs(c)**1.75
cap=Mesh(); NV=46; NU=168
def uvc(x,y): return ((x+.6)/1.2,y/1.2)
def cap_pt(u,h,sx=1,sz=1,dy=0):
    a=u*math.tau; c,s=math.cos(a),math.sin(a); c=math.copysign(abs(c)**.82,c); y=h*rim(c)+dy; x,z=cap_p(c,s if abs(s)>1e-6 else 1,max(0,y)); return x*sx,y,z*sz
rings=[(j/NV,1,1,0) for j in range(NV+1)]+[(1,.995,.985,.007),(1,.982,.95,.0115),(1,.965,.905,.009),(1,.95,.87,-.002)]+[(1-k*.03,.95-.004*k,.86-.004*k,-.004) for k in range(1,10)]
grid=[]
for h,sx,sz,dy in rings:
    row=[]
    for i in range(NU+1):
        x,y,z=cap_pt(i/NU,h,sx,sz,dy); row.append(cap.vert((x,y+B0+OY,z),uvc(x,y)))
    grid.append(row)
for j in range(len(grid)-1):
    for i in range(NU):
        front=(i+.5)/NU<.5 and j<NV
        cap.face((grid[j][i],grid[j+1][i],grid[j+1][i+1],grid[j][i+1])[::1],'gold_engraved' if front else 'gold')
# piso interior
c=cap.vert((0,.56+B0+OY,0),(.5,.9))
for i in range(NU): cap.face((c,grid[-1][i+1],grid[-1][i])[::-1],'gold')
# dobra do colarinho (asa direita sobre a esquerda)
def surf(x,y):
    hw=lin(CAP,y); return cap_p(max(-1,min(1,x/hw)),1,y)[1]
def rimx(x):
    y=.85
    for _ in range(8): y=rim(x/lin(CAP,y))
    return y
def fold(s,t):
    xa=-.03+.245*s; ya=rimx(xa)+.006; xb=-.03+.222*s; yb=.838-.112*s**1.15-.018*math.sin(math.pi*s)
    e=math.sin(min(1,t)*math.pi*.5); x=xa+(xb-xa)*t; y=ya+(yb-ya)*t
    side=min(1,s/.12)*min(1,(1-s)/.10); lift=.004+.030*math.sin(math.pi*min(1,.18+t*.62))*side
    return x,y,surf(x,y)+lift
def ff(u,v):
    if v>=.999: x,y,z=fold(u,1); z=surf(x,y)-.004
    elif v<=.001: x,y,z=fold(u,0); z=surf(x,y)-.006
    else: x,y,z=fold(u,(v-.05)/.9 if .05<v<.95 else (0 if v<.5 else 1))
    return (x,y+B0+OY,z),(.02,.95),(1,1,1)
cap.grid(ff,22,20,'gold',flip=True)
# botão do vaporizador
KP=[(.50,.262),(.86,.262),(.905,.256),(.928,.240),(.942,.210),(.950,.16),(.954,.10),(.956,.0)]
rows=[]
for y,r in KP: rows.append([cap.vert((r*math.cos(k/64*math.tau),y+B0+OY,r*.82*math.sin(k/64*math.tau)),(.02+.01*math.cos(k),.95)) for k in range(65)])
for a,b in zip(rows,rows[1:]):
    for k in range(64): cap.face((a[k],b[k],b[k+1],a[k+1]),'gold')
# aro de junção
CP=[(-.010,.40),(-.004,.458),(0,.463),(.004,.462),(.008,.455),(.012,.36)]
rows=[]
for y,r in CP: rows.append([cap.vert((r*math.cos(k/96*math.tau),y+B0+OY,r*.875*math.sin(k/96*math.tau)),(.02,.95)) for k in range(97)])
for a,b in zip(rows,rows[1:]):
    for k in range(96): cap.face((a[k],b[k],b[k+1],a[k+1]),'gold')
obs=[body.build('body'),med.build('medallion'),cap.build('cap')]
import bmesh
for o in obs:
    bm=bmesh.new(); bm.from_mesh(o.data)
    if o.name!='cap': bmesh.ops.recalc_face_normals(bm,faces=bm.faces)
    bm.to_mesh(o.data); bm.free()
bake_ao(obs,.35,48,1.15,.12)
out=os.path.abspath(os.path.join(os.path.dirname(__file__),'../../assets-src')); export(out+'/bottle.glb',obs)
bpy.ops.wm.save_as_mainfile(filepath=out+'/bottle.blend')
