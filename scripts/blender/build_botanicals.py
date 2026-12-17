"""Elementos olfativos. Tudo procedural, exceto o gengibre (Poly Haven, CC0). Cada objeto cabe em ~1 unidade."""
import sys,os,math,random
sys.path.insert(0,os.path.dirname(__file__)); from common import *
from mathutils import Matrix, Euler
reset(); PH=sys.argv[sys.argv.index('--')+1]
rnd=random.Random(11); U=rnd.uniform; T=math.tau
def TRS(p,r=(0,0,0),s=1): return Matrix.Translation(Vector(p))@Euler(r).to_matrix().to_4x4()@Matrix.Diagonal((s,s,s,1) if not hasattr(s,'__len__') else (*s,1))
def mix(a,b,t): return tuple(x+(y-x)*t for x,y in zip(a,b))

# ---------- citrinos ----------
def half(R,peel,cut,cA,cB,seed,squash=.93,nip=0):
    m=Mesh()
    def dome(u,v):
        a=u*T; t=v*math.pi/2; r=R*math.sin(t); y=-R*squash*math.cos(t)
        n=noise.noise(Vector((math.cos(a)*r*2.2+seed,math.sin(a)*r*2.2,y*2.2)))
        k=1+.022*n*math.sin(t*2); y-=nip*math.exp(-(t/.22)**2)
        e=math.exp(-((1-v)/.03)**2)*.012
        return (math.cos(a)*(r*k-e),y*k,math.sin(a)*(r*k-e)),(u*7,v*3.5),mix(cA,cB,.5+.5*n)
    m.grid(dome,72,26,peel,flip=True)
    def face(u,v):
        a=u*T; r=R*v*.988; n=noise.noise(Vector((math.cos(a)*r*7+seed,math.sin(a)*r*7,3)))
        y=.006*n*(1 if v<.86 else 0)-(.012 if v>.985 else 0)+.004*math.cos(v*9)
        return (math.cos(a)*r,y,math.sin(a)*r),(.5+.488*v*math.cos(a),.5+.488*v*math.sin(a)),(1,1,1)
    m.grid(face,72,18,cut,flip=False); return m
def slice_(R,th,peel,cut,c,seed,frac=1):
    m=Mesh(); A=T*frac
    for sgn in (1,-1):
        def face(u,v,sgn=sgn):
            a=u*A; r=R*v*.985; n=noise.noise(Vector((math.cos(a)*r*6+seed,math.sin(a)*r*6,sgn)))
            w=.03*R*math.sin(a*2+seed)*v*v
            return (math.cos(a)*r,sgn*(th/2+.005*n-(.01 if v>.98 else 0))+w,math.sin(a)*r),(.5+.488*v*math.cos(a),.5+.488*v*math.sin(a)),(1,1,1)
        m.grid(face,64,12,cut,flip=(sgn<0))
    def edge(u,v):
        a=u*A; k=math.sin(v*math.pi); w=.03*R*math.sin(a*2+seed)
        return (math.cos(a)*R*(.985+.015*k),th*(v-.5)*1.0+w,math.sin(a)*R*(.985+.015*k)),(u*8,v*.4),c
    m.grid(edge,64,5,peel,flip=True)
    if frac<1:
        for a,f in ((0,False),(A,True)):
            def cutf(u,v,a=a): r=R*.985*u; return (math.cos(a)*r,th*(v-.5)+.03*R*math.sin(a*2+seed)*u*u,math.sin(a)*r),(.5+.488*u*math.cos(a),.5+.488*u*math.sin(a)),(.95,.95,.95)
            m.grid(cutf,10,2,cut,flip=f)
    return m
def segment(R,wid,seed):
    """Gomo descascado: aresta interior fina, dorso arredondado, fibras claras."""
    m=Mesh()
    def f(u,v):
        ph=(v-.5)*math.pi*.985; a=u*T; ring=math.cos(ph)**.75
        back=.5+.5*math.cos(a); w=wid*ring*math.sin(a)*(back**.55)
        r=R*(.10+.90*back)*ring; y=R*.92*math.sin(ph)
        n=noise.fractal(Vector((r*9+seed,y*9,w*9)),1,2,3); r*=1+.02*n; w*=1+.05*n
        fib=max(0,noise.noise(Vector((r*5+seed,y*16,w*22))))**1.5*1.6; e=math.exp(-((back)/.10))
        return (r,y,w),(v*2,u*2),mix((1.0,.43,.07),(1,.86,.62),min(1,fib*.8+e*.75+.35*abs(math.sin(ph))**8))
    m.grid(f,30,34,'flesh'); return m

gA,gB=(.86,.47,.12),(.90,.30,.13)
grapefruit=half(.56,'peel','cut_grapefruit',gA,gB,1); o=Mesh()
o.add(grapefruit,TRS((-.05,.0,0),(math.radians(62),0,math.radians(12)))); o.add(slice_(.5,.085,'peel','cut_grapefruit',gA,5,.5),TRS((.42,-.42,.28),(math.radians(80),.2,math.radians(165))))
NOTES={'toranja':o}
bA,bB=(.48,.56,.07),(.66,.62,.12); o=Mesh()
o.add(half(.46,'peel','cut_bergamot',bA,bB,9,1.12,.07),TRS((-.18,.10,-.05),(math.radians(68),0,math.radians(24)))); o.add(slice_(.41,.06,'peel','cut_bergamot',bA,3),TRS((.34,-.20,.22),(math.radians(72),0,math.radians(-28)))); o.add(slice_(.37,.055,'peel','cut_bergamot',bA,7),TRS((.50,.22,-.12),(math.radians(50),.4,math.radians(-40))))
NOTES['bergamota']=o
mA,mB=(.88,.30,.03),(.93,.40,.05); o=Mesh()
o.add(half(.42,'peel','cut_mandarin',mA,mB,15,.80),TRS((-.25,.12,-.08),(math.radians(58),0,math.radians(16))))
o.add(segment(.36,.17,2),TRS((.22,-.18,.26),(.3,.5,.9))); o.add(segment(.34,.16,6),TRS((.42,.22,.0),(-.3,-.4,2.5))); o.add(segment(.33,.15,8),TRS((-.18,-.42,.24),(.2,.3,1.7)))
NOTES['mandarina']=o

# ---------- tubos / fibras ----------
def tube(m,pts,r0,r1,sides,mat_,c0,c1,uvs=1):
    prev=None; up=Vector((.3,.9,.2)).normalized(); n=len(pts)
    for i,p in enumerate(pts):
        t=(Vector(pts[min(n-1,i+1)])-Vector(pts[max(0,i-1)])).normalized(); a=t.cross(up).normalized(); b=t.cross(a); k=i/(n-1); r=r0+(r1-r0)*k
        row=[m.vert(Vector(p)+(a*math.cos(j/sides*T)+b*math.sin(j/sides*T))*r,(j/sides*uvs,k*uvs*4),mix(c0,c1,k)) for j in range(sides+1)]
        if prev:
            for j in range(sides): m.face((prev[j],row[j],row[j+1],prev[j+1]),mat_)
        prev=row
def walk(p,d,L,n,curl,seed):
    p=Vector(p); d=Vector(d).normalized(); out=[p.copy()]
    for i in range(n):
        q=noise.noise_vector(Vector((seed,i*.35,seed*.7))); d=(d+q*curl).normalized(); p=p+d*(L/n); out.append(p.copy())
    return out

# ---------- alecrim ----------
def sprig(L,seed,count):
    m=Mesh(); st=walk((0,-L/2,0),(.12,1,.05),L,22,.10,seed); tube(m,st,.016,.006,7,'stem',(.20,.13,.07),(.25,.30,.13))
    for i in range(count):
        t=.07+.93*(i/count); k=t*22; j=min(21,int(k)); b=Vector(st[j]).lerp(st[j+1],k-j); ax=(st[j+1]-st[j]).normalized()
        a=i*2.4+U(-.3,.3); side=ax.cross(Vector((math.cos(a),.1,math.sin(a)))).normalized(); out=side.cross(ax).normalized()
        ln=(.20+.08*math.sin(t*3.1))*(1-.62*max(0,t-.72)/.28)*U(.8,1.15); el=.55+.5*t+U(-.12,.12); d=(out*math.cos(el)+ax*math.sin(el)).normalized(); w=.0125*U(.85,1.15)
        nup=d.cross(side).normalized(); 
        if nup.dot(ax)<0: nup=-nup
        rows=[]
        g=U(.75,1.15); top=(.075*g,.17*g,.065*g); pale=(.33,.42,.27)
        for q in range(5):
            s=q/4; c=b+d*ln*s-ax*(.10*s*s*ln)+nup*(.02*math.sin(s*3)); ww=w*(math.sin(min(1,s*1.5+.25)*math.pi*.5))*(1-s**4*.9)
            rows.append([m.vert(c+side*ww-nup*.004,(0,s),pale),m.vert(c+nup*.005,(.5,s),top),m.vert(c-side*ww-nup*.004,(1,s),pale)])
        for x,y in zip(rows,rows[1:]):
            for q in (0,1): m.face((x[q],x[q+1],y[q+1],y[q]),'needle')
    return m
o=Mesh(); o.add(sprig(1.25,1.3,190),TRS((0,0,0),(0,0,.18))); o.add(sprig(.85,4.1,120),TRS((.20,-.16,.10),(.2,.5,-.42))); NOTES['alecrim']=o

# ---------- pétalas ----------
def petal(L,W,cup,curl,ruff,seed,nu=10,nv=13,base=.16,mt='magnolia',tint=(1,1,1),tip=.0,rnd_=3.2):
    m=Mesh()
    def f(u,v):
        s=u*2-1; w=W*(base+(1-base)*math.sin(min(1,v*1.25)**.8*math.pi*.5))*math.sqrt(max(0,1-max(0,(v-.45)/.55)**rnd_))
        w=max(w,.004); bend=cup*v*v*.5-curl*max(0,v-.62)**2*2.6
        x=s*w; v0=v; y=L*(1-(1-v)**1.35*(1-.0))*(1-.06*abs(s)**2*(1-v))+tip*(1-abs(s))*v**8; z=(bend+.42*(s*w)**2/max(W,.01)*(1-.35*v)-.018*math.exp(-(s/.16)**2)*(1-v))
        z+=ruff*noise.noise(Vector((s*2.1+seed,v*2.6,seed)))*(.3+v)*(.4+abs(s)); x+=ruff*.5*noise.noise(Vector((seed,v*3,s)))
        return (x,y,z),(u,v),tint
    m.grid(f,nu,nv,mt); return m
def flower_place(m,pt,az,open_,r,y,roll=0):
    # pétala cresce em +y; 'open_' inclina para fora (0 = vertical)
    M=Matrix.Rotation(az,4,'Y')@Matrix.Translation((0,y,r))@Matrix.Rotation(open_,4,'X')@Matrix.Rotation(roll,4,'Y'); m.add(pt,M)
o=Mesh()
# a concavidade (+z local) deve apontar para o centro: roda 180º em Y
for wh,(n,op,L,W,y,off) in enumerate([(3,1.30,.62,.235,-.02,.5),(3,.92,.62,.235,.0,0),(3,.46,.54,.21,.02,.5),(2,.16,.42,.17,.03,.2)]):
    for i in range(n):
        az=(i+off)/n*T+U(-.12,.12); pt=petal(L*U(.94,1.06),W,-.0+.30,.16+.12*(wh==0),.03,U(0,50),12,16,.22,'magnolia',mix((1,.985,.96),(.98,.93,.90),U(0,1)),.04)
        q=Mesh(); q.add(pt,Matrix.Rotation(math.pi,4,'Y')); flower_place(o,q,az,op+U(-.08,.08),.035,y)
cone=Mesh()
for i in range(90):
    t=i/90; a=i*2.399963; yy=-.01+.24*t; r=.045*(1-.65*t); col=mix((.78,.58,.42),(.62,.66,.30),min(1,max(0,(t-.3)*2)))
    b=Vector((math.cos(a)*r,yy,math.sin(a)*r)); d=Vector((math.cos(a),.9,math.sin(a))).normalized(); tube(cone,[b,b+d*.03,b+d*.052+Vector((0,.008,0)),b+d*.06+Vector((0,.016,0))],.010,.002,5,'stem',col,mix(col,(.5,.15,.22),.5))
o.add(cone); tube(o,walk((0,-.02,0),(.1,-1,.1),.5,10,.08,3),.026,.030,9,'stem',(.30,.36,.16),(.24,.17,.10)); NOTES['magnolia']=o
o=Mesh(); NP=40
for i in range(NP):
    t=(i/(NP-1)); az=i*2.399963+U(-.2,.2); op=-.16+1.50*t**1.25+U(-.07,.07); L=.17+.33*t**.75; W=.10+.20*t**.8; r=.010+.085*t
    pt=petal(L,W,.14+.22*t,.12+.40*t,.035,U(0,90),12,14,.35,'rose',mix((.95,.62,.66),(1.04,1.0,1.0),t*U(.75,1.1)))
    q=Mesh(); q.add(pt,Matrix.Rotation(math.pi,4,'Y')); flower_place(o,q,az,op,r,.0-.05*t,U(-.3,.3))
for i in range(5): q=Mesh(); q.add(petal(.34,.06,.1,.3,.01,i,4,8,.6,'sepal',(.22,.34,.13)),Matrix.Rotation(math.pi,4,'Y')); flower_place(o,q,i/5*T,1.75,.02,-.06)
tube(o,walk((0,-.04,0),(-.1,-1,.1),.5,10,.07,8),.03,.018,8,'stem',(.20,.32,.12),(.22,.26,.11)); NOTES['rosa']=o

# ---------- madeira ----------
def chip(L,W,H,seed,c0,c1,rough=.05,res=(18,40)):
    """Fragmento fendido: superfícies ao longo do veio, topos lascados."""
    m=Mesh(); nu,nv=res
    def f(u,v):
        a=u*T; cx,cy=math.cos(a),math.sin(a); p=5; k=(abs(cx)**p+abs(cy)**p)**(-1/p); x=cx*k*W/2; z=cy*k*H/2
        t=(v-.5)*2; y=t*L/2
        tw=1-.35*max(0,abs(t)-.75)/.25*(.5+.5*noise.noise(Vector((seed,a,t*2)))) 
        g=noise.fractal(Vector((x*9+seed,y*.9,z*9)),1,2.1,4); x*=tw*(1+rough*1.6*g); z*=tw*(1+rough*2.2*g)
        y+=(.075*noise.fractal(Vector((x*16+seed,z*16,seed+t)),.8,2,3))*abs(t)**10
        col=mix(c0,c1,.5+.5*noise.noise(Vector((x*6+seed,y*.6,z*6)))); return (x,y,z),((u*(2*W+2*H))*1.1,y*1.1+seed),col
    ids=m.grid(f,nu,nv,'wood')
    for row,t in ((ids[0],-1),(ids[-1],1)):
        c=m.vert((0,t*L/2*.98,0),(0,0),mix(c0,c1,.2)); 
        for i in range(nu): m.face((c,row[i],row[i+1]) if t>0 else (c,row[i+1],row[i]),'wood')
    return m
o=Mesh(); W0,W1=(1.0,.86,.66),(.90,.70,.47)
for (p,r,d) in [((0,0,0),(.2,.1,.5),(1.2,.26,.13)),((.18,-.16,.20),(-.2,.6,-.75),(.95,.20,.10)),((-.22,.18,-.10),(.4,-.3,1.25),(.75,.17,.09)),((.10,.26,.12),(.9,.2,-.2),(.45,.12,.06))]: o.add(chip(*d,U(0,40),W0,W1),TRS(p,r))
NOTES['madeiras']=o
o=Mesh(); S0,S1=(.74,.43,.23),(.50,.25,.12)
for (p,r,d) in [((-.06,0,0),(.15,.2,.22),(1.05,.36,.30)),((.30,-.18,.18),(-.2,.5,-.5),(.8,.24,.18)),((-.30,-.28,.16),(.3,.4,1.35),(.5,.2,.12))]: o.add(chip(*d,U(0,40),S0,S1,.08),TRS(p,r))
for i in range(26): # lascas
    o.add(chip(U(.08,.2),U(.02,.05),.012,U(0,40),S0,mix(S0,S1,.4),.1,(8,8)) if i%2 else chip(U(.06,.14),U(.03,.06),.01,U(0,40),S1,S0,.1,(8,8)),TRS((U(-.6,.6),-.50+U(-.06,.16),U(-.1,.45)),(U(0,6),U(0,6),U(0,6))))
NOTES['sandalo']=o

# ---------- vetiver ----------
o=Mesh()
for i in range(120):
    a=U(0,T); r=.10*math.sqrt(U(0,1)); p=(math.cos(a)*r,.56+U(-.04,.05),math.sin(a)*r); sp=U(.1,.62); g=U(.6,1.2); c0=(.36*g,.24*g,.13*g); c1=(.58*g,.43*g,.26*g)
    w=walk(p,(math.cos(a)*sp,-1,math.sin(a)*sp),U(.75,1.35),22,U(.12,.24),U(0,99)); R0=U(.006,.016); tube(o,w,R0,R0*.25,4 if R0<.011 else 6,'root',c0,c1)
    if i%3==0: k=rnd.randrange(6,16); tube(o,walk(w[k],(U(-1,1),-.5,U(-1,1)),U(.15,.35),9,.3,U(0,99)),R0*.5,R0*.15,3,'root',c1,c1)
for i in range(34):
    a=U(0,T); r=.095*math.sqrt(U(0,1)); tube(o,walk((math.cos(a)*r,.5,math.sin(a)*r),(math.cos(a)*.25,1,math.sin(a)*.25),U(.16,.34),6,.06,U(0,99)),.022,.013,6,'root',(.45,.34,.19),(.52,.52,.28))
NOTES['vetiver']=o

# ---------- patchouli ----------
def leaf(L,W,seed):
    m=Mesh(); nu,nv=14,40
    def f(u,v):
        s=u*2-1; prof=(math.sin(math.pi*min(1,v**.72))**.80)*(1-.12*v); ser=.055*abs(((v*13)%1)-.5)*2*(1 if .06<v<.95 else 0)
        w=max(.004,W*prof*(1+ser*abs(s)**6)); x=s*w; y=L*v-.02*abs(s)*L*v
        z=.16*L*math.sin(v*2.0)-.30*L*v*v+.20*abs(x)+.022*math.sin(v*26-abs(s)*5)*abs(s)*(1-v*.5)+.05*noise.noise(Vector((s+seed,v*3,seed)))
        return (x,y,z),(u*.96+.02,v),(1,1,1)
    m.grid(f,nu,nv,'leaf'); return m
o=Mesh(); st=walk((0,-.6,0),(.05,1,.1),1.05,16,.05,5); tube(o,st,.022,.012,8,'stem',(.28,.16,.12),(.30,.34,.16))
for k,(i,s) in enumerate([(3,.62),(7,.62),(11,.50),(15,.34)]):
    for q in (0,1):
        az=k*math.pi/2+q*math.pi+U(-.2,.2); b=Vector(st[i]); M=Matrix.Translation(b)@Matrix.Rotation(az,4,'Y')@Matrix.Rotation(1.05-.16*k+U(-.1,.1),4,'X'); d=M.to_3x3()@Vector((0,1,0)); tube(o,[b,b+d*.04,b+d*.09],.009,.007,6,'stem',(.3,.2,.13),(.3,.34,.16)); o.add(leaf(s*U(.9,1.08),s*.36,U(0,50)),M@Matrix.Translation((0,.08,0)))
NOTES['patchouli']=o

# ---------- fava-tonka ----------
def bean(L,seed):
    m=Mesh()
    def f(u,v):
        a=u*T; t=v*math.pi; r=math.sin(t)**.72; y=-math.cos(t)*L/2; x=math.cos(a)*r*L*.165; z=math.sin(a)*r*L*.12; n=noise.fractal(Vector((x*16+seed,y*3.2,z*16)),.9,2,4); k=1+.10*n
        x=x*k+.05*L*math.cos(t)**2; g=.6+.5*n; return (x,y,z*k),(u*1.5,v*2),(.115*g+.02,.062*g+.012,.040*g+.010)
    m.grid(f,36,44,'bean'); return m
o=Mesh()
for (p,r,L) in [((-.10,.10,0),(.2,.3,.75),.92),((.20,-.14,.22),(-.3,.5,-.55),.84),((-.28,-.28,.16),(.5,.1,1.5),.78),((.32,.26,-.10),(.1,.9,.1),.70)]: o.add(bean(L,U(0,60)),TRS(p,r))
NOTES['tonka']=o

# ---------- âmbar, almíscar, gota, pétalas soltas ----------
import bmesh
def ico(name,sub,fn,mt,flat=False):
    bm=bmesh.new(); bmesh.ops.create_icosphere(bm,subdivisions=sub,radius=1); m=Mesh()
    for v in bm.verts: p,c=fn(v.co.copy()); m.vert(p,(v.co.x*.5+.5,v.co.y*.5+.5),c)
    for f in bm.faces: m.face([v.index for v in f.verts],mt)
    return m
def amb(s,k): 
    def f(c):
        q=c.copy(); cells=noise.voronoi(q*1.15+Vector((s,0,0)))[0]; r=.78+.24*cells[0]+.05*noise.noise(q*3+Vector((s,1,1))); return q*r*k,(1,1,1)
    return f
o=Mesh(); o.add(ico('a',5,amb(3,.42),'amber'),TRS((-.08,.04,0),(.3,.2,.4),(1,1.15,.85))); o.add(ico('a',4,amb(8,.2),'amber'),TRS((.42,-.28,.16))); o.add(ico('a',4,amb(12,.14),'amber'),TRS((-.46,-.36,.2))); NOTES['ambar']=o
NOTES['almiscar']=ico('m',5,lambda c:(c*.5,(1,1,1)),'musk')
EX={'gota':ico('g',3,lambda c:(c*.5,(1,1,1)),'water')}
p=Mesh(); p.add(petal(.5,.21,.34,.22,.04,4,8,10,.24,'magnolia'),Matrix.Translation((0,-.25,0))); EX['petala_magnolia']=p
p=Mesh(); p.add(petal(.42,.22,.26,.34,.05,9,8,10,.3,'rose'),Matrix.Translation((0,-.2,0))); EX['petala_rosa']=p
EX['fatia_bergamota']=slice_(.4,.05,'peel','cut_bergamot',bA,3); EX['gomo']=segment(.36,.17,2); EX['lasca']=chip(.5,.12,.05,7,W0,W1)

obs=[m.build(k) for k,m in NOTES.items()]
# gengibre (fotogrametria CC0)
bpy.ops.import_scene.gltf(filepath=PH+'/food_ginger_01/food_ginger_01_1k.gltf'); g=[o for o in bpy.context.selected_objects if o.type=='MESH']; g0=g[0]; print('ginger',[(x.name,len(x.data.polygons),tuple(x.dimensions)) for x in g])
g0.name='gengibre'; me=g0.data; me.transform(g0.matrix_world); g0.parent=None; g0.matrix_world=Matrix(); c=sum((v.co for v in me.vertices),Vector())/len(me.vertices); s=1.25/max(g0.dimensions); me.transform(Matrix.Scale(s,4)@Matrix.Translation(-c)); me.materials[0].name='ginger'
if len(me.polygons)>9000: d=g0.modifiers.new('d','DECIMATE'); d.ratio=9000/len(me.polygons); apply(g0)
while g0.data.color_attributes: g0.data.color_attributes.remove(g0.data.color_attributes[0])
ca=g0.data.color_attributes.new('Color','FLOAT_COLOR','POINT'); [setattr(x,'color',(1,1,1,1)) for x in ca.data]
for nm in ('magnolia','rosa'): bake_ao([o for o in obs if o.name==nm],.30,22,1.0,.25,True)
for nm in ('patchouli','alecrim'): bake_ao([o for o in obs if o.name==nm],.25,16,.9,.3,True)
for nm in ('toranja','bergamota','mandarina','madeiras','sandalo','vetiver','tonka'): bake_ao([o for o in obs if o.name==nm],.35,20,1.0,.22)
bake_ao([g0],.3,20,.9,.25)
obs+= [g0]+[m.build(k) for k,m in EX.items()]
out=os.path.abspath(os.path.join(os.path.dirname(__file__),'../../assets-src')); export(out+'/botanicals.glb',obs)
bpy.ops.wm.save_as_mainfile(filepath=out+'/botanicals.blend')
