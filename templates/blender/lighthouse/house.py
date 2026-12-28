"""Inside the Flannan station. SHOT=gate|hearth|clock|bed|lens|coat.  Units: metres; camera looks along +y. Env as island.py."""
import os, sys
ROOT=os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),"../../.."))
sys.path.insert(0,ROOT+"/templates/blender")
from kit import *
from extras import struts, box, merge, bloom
SHOT=os.environ["SHOT"];LEN=dict(gate=57,hearth=45,clock=54,bed=59,lens=129,coat=193)[SHOT]
sc,C=setup("EEVEE",int(os.environ.get("SPP",32)),look="AgX - Medium High Contrast",exposure=.35)
AMB=dict(gate=("#C9D2D6",1.),hearth=("#8C9AA6",.5),clock=("#9AA6AE",.3),bed=("#8C9AA6",.45),lens=("#C6D2D8",.7),coat=("#8C9AA6",.16))[SHOT]
wt=NT(sc.world.node_tree);wt.n("ShaderNodeOutputWorld",{"Surface":wt.n("ShaderNodeBackground",{"Color":(*lin(AMB[0]),1),"Strength":AMB[1]}).outputs[0]})
def mat(name,a,b=None,rough=.7,metal=0.,scale=(6,6,6),bump=.25,dist=.01,detail=7,emit=0.,**kw):
    m,t=new_mat(name);o=t.n("ShaderNodeMapping",{"Vector":t.n("ShaderNodeTexCoord").outputs["Object"],"Scale":scale}).outputs[0]
    n=t.n("ShaderNodeTexNoise",{"Vector":o,"Scale":1.,"Detail":detail,"Roughness":.62}).outputs[0]
    u=t.n("ShaderNodeMapRange",{"Value":n,"From Min":.33,"From Max":.67}).outputs[0]
    c=t.n("ShaderNodeMix",{0:u,6:(*lin(a),1),7:(*lin(b or a),1)},data_type="RGBA").outputs[2]
    p={"Base Color":c,"Roughness":rough,"Metallic":metal,"Normal":t.n("ShaderNodeBump",{"Height":n,"Strength":bump,"Distance":dist}).outputs[0]}
    if emit:p.update({"Emission Color":c,"Emission Strength":emit})
    p.update(kw);t.n("ShaderNodeOutputMaterial",{"Surface":t.n("ShaderNodeBsdfPrincipled",p).outputs[0]});return m
def put(name,vf,m,smooth=False,bev=0.):
    o=mesh_obj(name,vf[0],vf[1],C,m,smooth)
    if bev:
        b=o.modifiers.new("b","BEVEL");b.width=bev;b.segments=3;b.limit_method="ANGLE"
    return o
def turned(name,prof,m,loc,rot=(0,0,0),n=64):
    v,f,_=revolve(prof,n=n);o=mesh_obj(name,v,f,C,m);o.location,o.rotation_euler=loc,rot
    e=o.modifiers.new("e","EDGE_SPLIT");e.split_angle=math.radians(38);return o
PLASTER=mat("plaster","#B9B5A6","#D3CFC0",.9,0,(2.5,2.5,2.5),.35,.02)
BOARD=mat("board","#6E7F78","#7F9088",.6,0,(3,3,.6),.2,.004)
FLOOR=mat("floor","#4A3524","#6B4F36",.55,0,(1.2,9,9),.3,.004)
OAK=mat("oak","#4B2E1A","#7A4F2D",.42,0,(14,14,1.6),.2,.003)
IRON=mat("iron","#1C1B1B","#35302C",.5,.6,(20,20,20),.3,.003);BRASS=mat("brass","#8A6426","#C59A48",.27,1.,(9,9,9),.06,.002)
def room(w=3.2,h=2.7):
    put("wall",box((0,.05,h/2),(w*2,.1,h)),PLASTER);put("floor",box((0,-3,-.05),(w*2,6,.1)),FLOOR)
    put("tong",merge([box((-w+i*.14,-.012,.52),(.132,.024,1.04)) for i in range(int(2*w/.14)+1)]),BOARD,bev=.006);put("dado",box((0,-.03,1.07),(w*2,.06,.06)),BOARD,bev=.01);put("skirt",box((0,-.025,.09),(w*2,.05,.18)),BOARD,bev=.01)
def window_light(watts,loc=(-2.6,-1.9,2.2),tgt=(0,0,1.2),size=1.3,col="#DCE8F2"):
    softbox(sc,loc,tgt,size,watts,col,size*1.3)
upd=lambda f:None
def rail(l0,l1,t0,t1,fov,fstop=0,focus=None):
    cam=camera(sc,l0,t0,fov,fstop,focus or t0)
    def go(f):
        u=float(out_cubic(min(1,f/LEN)))*.75+.25*f/LEN;cam.location=Vector(l0).lerp(Vector(l1),u);aim(cam,Vector(t0).lerp(Vector(t1),u))
        if fstop:refocus(cam,focus or t0)
    return go
if SHOT=="gate":
    LIME=mat("lime","#B8B6AC","#E3E0D6",.92,0,(3,3,3),.7,.03);GR=mat("grass","#4A4F2A","#8A8650",.95,0,(9,9,9),1.,.05);PATH=mat("path","#7E7A70","#A7A297",.9,0,(5,5,5),.5,.02)
    put("w",merge([box((-2.35,0,.65),(3.3,.42,1.5)),box((2.35,0,.65),(3.3,.42,1.5)),box((-2.35,0,1.45),(3.4,.55,.14)),box((2.35,0,1.45),(3.4,.55,.14)),box((-.82,0,.9),(.5,.6,1.9)),box((.82,0,.9),(.5,.6,1.9)),box((-.82,0,1.9),(.62,.72,.14)),box((.82,0,1.9),(.62,.72,.14))]),LIME,bev=.03)
    put("g",box((0,-4,-.1),(14,22,.1)),GR);put("p",box((0,-4,-.04),(1.3,22,.1)),PATH,bev=.02)
    bars=[((x,0,.12),(x,0,1.5+.12*math.cos(x*4))) for x in np.linspace(-.5,.5,9)]+[((-.55,0,z),(.55,0,z)) for z in(.2,.75,1.35)]
    put("gate",struts(bars,.017,10),IRON,True);put("latch",merge([box((.44,-.03,.92),(.2,.05,.09)),box((.5,-.07,.92),(.05,.06,.05))]),IRON,bev=.01)
    HW=mat("hw","#D9D6CB","#F0EDE3",.85,0,(1,1,1),.3,.02);put("house",merge([box((2.2,9,2),(8,3,4.2)),box((2.2,9,4.2),(8.5,3.5,.3))]),HW);put("win",merge([box((x,7.46,2.1),(.9,.1,1.3)) for x in(-.6,1.6,4)]),IRON)
    v,f,_=revolve([(.01,-1),(2.,-1),(1.7,9),(1.6,13),(.01,13)],n=40);o=mesh_obj("tw",v,f,C,HW);o.location=(-3.2,10,0)
    sl=bpy.data.lights.new("s","SUN");sl.energy,sl.angle,sl.color=2.2,.2,lin("#FFF0DA");so=link(bpy.data.objects.new("s",sl),C);so.rotation_euler=Vector((-.5,-.8,.6)).to_track_quat("Z","Y").to_euler()
    upd=rail((.55,-5.6,1.55),(.25,-3.9,1.3),(0,0,1.05),(.12,0,.95),44,2.8,(.1,0,1))
elif SHOT=="hearth":
    room();BR=mat("brick","#3A2D27","#5A463B",.9,0,(7,7,7),.6,.02);SOOT=mat("soot","#0B0A0A","#1B1917",1.,0,(8,8,8),.4,.02);ASH=mat("ash","#6B6863","#AFABA3",1.,0,(16,16,16),1.,.03)
    put("range",merge([box((-.72,-.2,.62),(.34,.44,1.24)),box((.72,-.2,.62),(.34,.44,1.24)),box((0,-.2,1.12),(1.12,.44,.24))]),IRON,bev=.012)
    put("mantel",merge([box((0,-.27,1.34),(2.1,.62,.09)),box((-.98,-.15,.65),(.16,.34,1.3)),box((.98,-.15,.65),(.16,.34,1.3))]),OAK,bev=.012)
    put("back",box((0,-.03,.6),(1.1,.02,1.)),SOOT);put("grate",struts([((x,-.38,.3),(x,-.38,.56)) for x in np.linspace(-.42,.42,11)]+[((-.45,-.38,z),(.45,-.38,z)) for z in(.3,.56)]+[((x,-.38,.3),(x,-.05,.3)) for x in np.linspace(-.42,.42,11)],.011,8),IRON,True)
    g=np.linspace(-.5,.5,50);X,Y=np.meshgrid(g,np.linspace(-.36,-.05,26),indexing="ij");Z=.33+.07*np.exp(-(X/.25)**2)+.012*smooth_noise(np.stack([X,Y,X*0],-1).reshape(-1,3),3,22).reshape(X.shape);ix=np.arange(X.size).reshape(X.shape)
    mesh_obj("ash",np.stack([X,Y,Z],-1).reshape(-1,3),np.stack([ix[:-1,:-1],ix[1:,:-1],ix[1:,1:],ix[:-1,1:]],-1).reshape(-1,4),C,ASH)
    q=np.random.RandomState(2)
    for i in range(15):
        v,f=ico(2);o=mesh_obj("coal",v*q.uniform(.022,.05)*np.array([1,.8,.7])*(1+.25*smooth_noise(v,i,2.5,6))[:,None],f,C,SOOT if i%3 else ASH,False);o.location=(q.normal(0,.2),q.uniform(-.33,-.12),.4+q.uniform(0,.03))
    KT=mat("kettle","#20201F","#3B3633",.38,.7,(12,12,12),.1,.002);turned("kettle",[(.001,0),(.13,0),(.155,.03),(.15,.12),(.09,.185),(.03,.2),(.02,.23),(.001,.235)],KT,(.32,-.28,1.385));put("kh",struts([((.32+.13*math.cos(a),-.28,1.385+.15+.15*math.sin(a)),(.32+.13*math.cos(a+.35),-.28,1.385+.15+.15*math.sin(a+.35))) for a in np.arange(0,2.8,.35)],.008,8),KT,True)
    put("fender",struts([((-.8,-.75,.09),(.8,-.75,.09)),((-.8,-.75,.09),(-.8,-.3,.09)),((.8,-.75,.09),(.8,-.3,.09))],.016,12),BRASS,True)
    window_light(210,(-1.7,-3.2,1.7),(0,-.2,.6));window_light(45,(1.4,-3.0,.7),(0,-.2,.5),1.,"#B9CBDA")
    upd=rail((.1,-3.9,1.15),(.0,-2.9,.95),(0,-.2,.9),(0,-.2,.72),42,2.2,(0,-.3,.45))
elif SHOT=="clock":
    put("wall",box((0,.05,0),(6,.1,6)),PLASTER);FACE=mat("face","#D8CFB4","#EFE7CF",.55,0,(4,4,4),.05,.001);INK=mat("ink","#15130F",None,.5)
    put("case",merge([box((0,-.05,-.40),(.25,.10,.42)),box((0,-.055,-.625),(.29,.12,.05))]),OAK,bev=.008);X=(math.pi/2,0,0)
    turned("bez",[(.17,0),(.225,.0),(.23,.05),(.205,.085),(.175,.085),(.168,.06)],OAK,(0,0,0),X);turned("br",[(.158,.055),(.176,.055),(.176,.09),(.166,.096),(.158,.085)],BRASS,(0,0,0),X);turned("fc",[(.001,.055),(.165,.055),(.165,.0),(.001,0)],FACE,(0,0,0),X)
    M=[]
    for i in range(60):
        a=i*TAU/60;l=.012 if i%5==0 else .005;c,s_=math.sin(a),math.cos(a);M.append(((c*.147,-.0565,s_*.147),(c*(.147-l),-.0565,s_*(.147-l))))
    put("ticks",struts(M,.0011,6),INK)
    for i in range(1,13):
        cu=bpy.data.curves.new("n","FONT");cu.body=["I","II","III","IIII","V","VI","VII","VIII","IX","X","XI","XII"][i-1];cu.size=.036;cu.align_x=cu.align_y="CENTER";cu.extrude=.0002;cu.materials.append(INK)
        try:cu.font=bpy.data.fonts.load("/System/Library/Fonts/Supplemental/Times New Roman.ttf")
        except Exception:pass
        o=link(bpy.data.objects.new("n",cu),C);a=i*TAU/12;o.location=(.116*math.sin(a),-.0566,.116*math.cos(a));o.rotation_euler=Matrix.Rotation(math.pi/2,3,"X").to_euler()
    def hand(a,l,w,y):
        c,s_=math.sin(a),math.cos(a);put("h",struts([((-c*.02,y,-s_*.02),(c*l,y,s_*l))],w,8),INK)
    hand(math.radians(160),.075,.0034,-.062);hand(math.radians(120),.12,.0024,-.067);turned("pin",[(.001,0),(.007,0),(.006,.005),(.001,.006)],BRASS,(0,-.066,0),X)
    put("dw",box((0,-.101,-.43),(.17,.004,.28)),mat("dk","#0D0A08","#17110D",.4));put("rod",struts([((0,-.11,-.3),(0,-.11,-.47))],.003,8),BRASS,True);turned("bob",[(.001,0),(.036,.0),(.041,.005),(.036,.01),(.001,.013)],BRASS,(0,-.106,-.49),X)
    window_light(17,(-1.1,-1.2,.7),(0,0,0),.7);window_light(1.4,(1,-1,-.2),(0,0,-.1),.5,"#FFE2BB")
    upd=rail((.10,-1.95,.03),(.04,-1.5,-.02),(0,0,-.16),(0,0,-.13),42,2.,(0,-.06,0))
elif SHOT=="bed":
    room();SH=mat("sheet","#C9C5B8","#E2DED2",.95,0,(2,2,2),.3,.01);BL=mat("blanket","#5B3A34","#7A4C42",1.,0,(40,40,40),.6,.004);GB=mat("blanket2","#46505A","#5C6873",1.,0,(40,40,40),.6,.004)
    def bunk(z,bm,seed):
        put("frame",merge([box((0,-.04,z-.05),(2.05,.05,.24)),box((0,-.86,z-.05),(2.05,.05,.2))]),OAK,bev=.008)
        g=np.linspace(-1,1,110);X,Y=np.meshgrid(g,np.linspace(-.84,-.06,70),indexing="ij");p=np.stack([X,Y,X*0],-1).reshape(-1,3);N=smooth_noise(p,seed,3.2).reshape(X.shape);N2=smooth_noise(p*np.array([1,.45,1]),seed+1,11).reshape(X.shape);ix=np.arange(X.size).reshape(X.shape);F_=np.stack([ix[:-1,:-1],ix[1:,:-1],ix[1:,1:],ix[:-1,1:]],-1).reshape(-1,4)
        mesh_obj("mat",np.stack([X,Y,z+.11+.008*N],-1).reshape(-1,3),F_,C,SH)
        e=np.clip((X+.25+.10*N-.25*(Y+.45))/.3,0,1);e=e*e*(3-2*e) # blanket thrown back toward the foot
        Zb=z+.075+e*(.075+.03*N+.022*N2+.09*np.exp(-((X+.02+.1*N-.25*(Y+.45))/.13)**2));mesh_obj("bl",np.stack([X,Y*1.02,Zb],-1).reshape(-1,3),F_,C,bm)
        v,f=ico(4);v=np.sign(v)*np.abs(v)**.62*np.array([.2,.3,.085]);v[:,2]-=.05*np.exp(-(v[:,0]**2+v[:,1]**2)/.02)*(v[:,2]>0);o=mesh_obj("pil",v*(1+.05*smooth_noise(v,seed,9))[:,None],f,C,SH);o.location=(-.74,-.45,z+.18)
    bunk(.5,BL,3);bunk(1.52,GB,8);put("posts",merge([box((x,y,1.1),(.08,.08,2.2)) for x in(-1.03,1.03) for y in(-.04,-.88)]),OAK,bev=.01)
    window_light(190,(-2.2,-3.0,2.3),(0,-.4,.9));window_light(12,(2.2,-2.4,1.2),(0,-.4,.8),1.,"#FFE6C6")
    upd=rail((-.3,-5.0,1.6),(-.4,-4.2,1.5),(-.1,-.4,1.1),(-.2,-.4,1.05),44,2.8,(-.3,-.7,1.))
elif SHOT=="lens":
    m,t=new_mat("glass");b=t.n("ShaderNodeBsdfPrincipled",{"Base Color":(.80,.95,.90,1),"Roughness":.03,"Transmission Weight":.93,"IOR":1.5,"Coat Weight":.6});t.n("ShaderNodeOutputMaterial",{"Surface":b.outputs[0]});m.use_raytrace_refraction=True
    P=[]
    for k in range(-9,10):
        z=k*.105;R=.62*math.sqrt(max(.05,1-(z/1.25)**2));th=.05
        P.append([(R-.055,z-.046),(R,z-.046),(R+(.05 if k%1==0 else 0),z+.0),(R,z+.046),(R-.055,z+.046)])
    for i,pr in enumerate(P):turned("ring%d"%i,pr,m,(0,0,1.5))
    put("bars",struts([((.66*math.sqrt(max(.05,1-(z/1.25)**2))*math.cos(a)*1.03,.66*math.sqrt(max(.05,1-(z/1.25)**2))*math.sin(a)*1.03,1.5+z),(.66*math.sqrt(max(.05,1-((z+.1)/1.25)**2))*math.cos(a)*1.03,.66*math.sqrt(max(.05,1-((z+.1)/1.25)**2))*math.sin(a)*1.03,1.6+z)) for a in np.arange(6)*TAU/6+.35 for z in np.arange(-1.,.95,.1)],.012,8),BRASS,True)
    turned("base",[(.001,.0),(.72,0),(.74,.06),(.6,.1),(.6,.32),(.66,.36),(.66,.4),(.001,.4)],BRASS,(0,0,.08));turned("cap",[(.001,.12),(.2,.1),(.34,0),(.3,-.03),(.001,-.03)],BRASS,(0,0,2.56))
    turned("font",[(.001,0),(.15,0),(.17,.05),(.15,.16),(.05,.2),(.05,.3),(.001,.3)],BRASS,(0,0,1.02));turned("mantle",[(.001,0),(.05,.0),(.06,.12),(.03,.22),(.001,.24)],mat("mant","#EDE8D8",None,.8,emit=.25),(0,0,1.36))
    SKY=mat("sky","#AEBBC2","#DDE3E3",1.,0,(.25,.25,.7),0,.01,emit=.9);v,f,_=revolve([(5,-2),(5,7)],n=40);o=mesh_obj("sky",v,f[:],C,SKY)
    DK=mat("as","#23282B","#30363A",.5,.4);put("ast",struts([((2.1*math.cos(a),2.1*math.sin(a),-.5),(2.1*math.cos(a+d),2.1*math.sin(a+d),4)) for a in np.arange(0,TAU,TAU/10) for d in(0,)]+[((2.1*math.cos(a),2.1*math.sin(a),z),(2.1*math.cos(a+TAU/40),2.1*math.sin(a+TAU/40),z)) for a in np.arange(0,TAU,TAU/40) for z in(.3,2.9)],.035,8),DK,True)
    put("fl",box((0,0,-.02),(5,5,.1)),FLOOR);softbox(sc,(-2.5,-3,3),(0,0,1.5),1.6,130,"#EAF2F6");softbox(sc,(2.8,-1,1.5),(0,0,1.4),1,60,"#FFE3B8")
    cam=camera(sc,(0,-4,1.5),(0,0,1.5),40,2.8,(0,-.6,1.5))
    def upd(f):
        a=math.radians(-24+34*f/LEN);d=4.1-.75*f/LEN;cam.location=(d*math.sin(a)*.75,-d*math.cos(a)*1.02,1.95-.25*f/LEN);aim(cam,(0,0,1.42));refocus(cam,(0,-.6,1.5))
elif SHOT=="coat":
    room(3.2,3.);put("pegs",box((0,-.03,1.92),(1.9,.05,.13)),OAK,bev=.01)
    for x in(-.6,0,.6):turned("peg",[(.001,0),(.013,0),(.012,.075),(.022,.095),(.02,.11),(.001,.115)],OAK,(x,-.05,1.92),(math.pi/2-.25,0,0),24)
    WOOL=mat("wool","#2A3138","#434C54",1.,0,(55,55,55),.8,.004,**{"Sheen Weight":.35});LIN=mat("lining","#17191B","#24272A",.8)
    n=120;zs=np.linspace(0,1,64);RR=[]
    for u in zs: # collar at the peg down to the hem
        z=1.90-u*1.13;w=np.interp(u,[0,.03,.08,.16,.5,1],[.05,.085,.17,.235,.24,.30]);d=np.interp(u,[0,.05,.16,.5,1],[.045,.07,.095,.105,.125]);a=np.arange(n)*TAU/n
        fold=(.10*np.sin(7*a+.6+1.2*u)+.07*np.sin(12*a+2-1.5*u)+.04*np.sin(19*a+3*u))*np.clip((u-.1)*1.7,0,1)
        RR.append(np.column_stack([w*np.cos(a)*(1+fold*.6)+.012*math.sin(5*u),-.15+d*np.sin(a)*(1+fold*1.9),np.full(n,z)-.012*np.cos(2*a)*u-.03*np.abs(np.cos(a))*np.clip(1-abs(u-.12)*9,0,1)]))
    v,f=loft(np.array(RR),False);o=mesh_obj("coat",v,f,C,WOOL);so=o.modifiers.new("s","SOLIDIFY");so.thickness=.008
    for s_ in(-1,1):
        RR=[]
        for u in np.linspace(0,1,48):
            a=np.arange(40)*TAU/40;cx=s_*np.interp(u,[0,.12,.5,1],[.175,.25,.30,.315]);cy=-.16-.03*math.sin(u*3)-.03*u;cz=1.745-u*.70;r_=np.interp(u,[0,.05,.14,.5,1],[.012,.045,.068,.066,.063]);fo=.10*np.sin(3*a+u*17)*math.exp(-((u-.5)/.22)**2)+.05*np.sin(5*a+u*9)
            RR.append(np.column_stack([cx+r_*np.cos(a)*(1+fo),cy+r_*np.sin(a)*(1+fo),np.full(40,cz)]))
        v,f=loft(np.array(RR),False);o=mesh_obj("sl",v,f,C,WOOL);so=o.modifiers.new("s","SOLIDIFY");so.thickness=.008
    ps=[(x*.001,y,z) for x,y,z in [(18,-.262,1.72),(22,-.268,1.5),(24,-.27,1.28),(26,-.285,1.02),(30,-.292,.79)]];put("open",struts([(p,q) for p,q in zip(ps,ps[1:])],.0055,8),LIN,True)
    for z in(1.62,1.46,1.30,1.14):turned("bt",[(.001,0),(.014,0),(.016,.004),(.011,.008),(.001,.006)],IRON,(-.045,-.262-.012*(1.7-z),z),(math.pi/2,0,0),24)
    for s_ in(-1,1): # lapels
        put("lap",([(s_*.012,-.275,1.60),(s_*.05,-.272,1.79),(s_*.12,-.262,1.735),(s_*.06,-.282,1.67)],[(0,1,2,3)] if s_<0 else [(3,2,1,0)]),WOOL).modifiers.new("s","SOLIDIFY").thickness=.012
    DOOR=mat("door","#5E6E66","#6E7F77",.55,0,(3,3,.6),.2,.004);put("jamb",box((1.42,-.05,1.1),(.1,.14,2.3)),BOARD,bev=.01)
    window_light(150,(-2.3,-1.7,2.4),(0,-.1,1.4),1.);key=bpy.data.lights[-1];window_light(7,(2.2,-2.2,1.),(0,-.1,1.3),1.,"#FFE2BB")
    g=rail((.0,-2.9,1.45),(.0,-2.05,1.5),(0,-.1,1.4),(0,-.1,1.42),44,2.5,(0,-.27,1.5))
    def upd(f):g(f)
bloom(sc,1.3,6,-.6)
animate(upd,LEN)
