"""Flannan Isles exteriors. SHOT=hook|signal|climb|steamer|dark|landing|wave.  Units: metres. x east (inland), y north, z up.
Env: SHOT OUT FRAMES PREVIEW SPP ANCHORS(json of screen points per frame). EEVEE."""
import json, os, sys
ROOT=os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),"../../.."))
sys.path.insert(0,ROOT+"/templates/blender")
from kit import *
from extras import struts, box, merge, fog, bloom
from bpy_extras.object_utils import world_to_camera_view as w2c
SHOT=os.environ["SHOT"]
LEN=dict(hook=190,signal=164,climb=98,steamer=160,dark=139,landing=487,wave=180)[SHOT]
WEST=SHOT in("landing","wave")
rng=np.random.RandomState(4)
FT=.3048
# ---- look: sky top, horizon, fog distance, sun colour/power/direction, ambient, exposure
LOOK=dict(
 hook=("#13283A","#4C6B7C",900,"#A9C6DA",1.0,(-.6,-.55,.5),.85),
 dark=("#13283A","#4C6B7C",900,"#A9C6DA",1.0,(-.6,-.55,.5),.85),
 steamer=("#0C1A2C","#34536C",1100,"#9DBBD6",.6,(.6,-.5,.5),.75),
 signal=("#8FA0AC","#D6DAD8",2200,"#FFF1DC",3.0,(.5,-.75,.4),1.0),
 climb=("#8FA0AC","#D6DAD8",1800,"#FFF1DC",3.0,(-.6,-.6,.45),1.0),
 landing=("#8C9BA6","#D9D8D0",1500,"#FFEBD0",3.4,(-.55,-.75,.5),1.0),
 wave=("#39474F","#93A19F",600,"#DCE8EA",1.7,(-.7,-.5,.5),.8))[SHOT]
top,hor,fogd,sunc,sunp,sund,amb=LOOK
NIGHT=SHOT in("hook","dark","steamer")
sc,C=setup("EEVEE",int(os.environ.get("SPP",24)),look="AgX - Medium High Contrast",exposure=.15)
t=NT(sc.world.node_tree)
co=t.n("ShaderNodeTexCoord").outputs["Generated"];z=t.n("ShaderNodeSeparateXYZ",{0:co}).outputs[2]
cl=t.n("ShaderNodeTexNoise",{"Vector":t.n("ShaderNodeMapping",{"Vector":co,"Scale":(2.2,2.2,9)}).outputs[0],"Scale":1.6,"Detail":7,"Roughness":.58}).outputs[0]
g=t.n("ShaderNodeMapRange",{"Value":z,"From Min":-.02,"From Max":.55}).outputs[0]
base=t.n("ShaderNodeMix",{0:g,6:(*lin(hor),1),7:(*lin(top),1)},data_type="RGBA").outputs[2]
cf=t.n("ShaderNodeMapRange",{"Value":cl,"From Min":.38,"From Max":.68,"To Min":.62,"To Max":1.35}).outputs[0]
sky=t.n("ShaderNodeVectorMath",{0:base,"Scale":cf},operation="SCALE").outputs[0]
t.n("ShaderNodeOutputWorld",{"Surface":t.n("ShaderNodeBackground",{"Color":sky,"Strength":amb}).outputs[0]})
FOG=np.array(lin(hor))*amb*.92
sl=bpy.data.lights.new("sun","SUN");sl.energy,sl.color,sl.angle=sunp,lin(sunc),.12
so=link(bpy.data.objects.new("sun",sl),C);so.rotation_euler=Vector(sund).to_track_quat("Z","Y").to_euler()

def fogged(name,build):
    m,t=new_mat(name);s=build(t);t.n("ShaderNodeOutputMaterial",{"Surface":fog(t,s,FOG,fogd)});return m
def flat(name,col,rough=.7,metal=0.,emit=0.):
    def b(t):
        p={"Base Color":(*lin(col),1),"Roughness":rough,"Metallic":metal}
        if emit:p.update({"Emission Color":(*lin(col),1),"Emission Strength":emit})
        return t.n("ShaderNodeBsdfPrincipled",p).outputs[0]
    return fogged(name,b)
def rock_mat():
    def b(t):
        o=t.n("ShaderNodeTexCoord").outputs["Object"]
        st=t.n("ShaderNodeTexNoise",{"Vector":t.n("ShaderNodeMapping",{"Vector":o,"Scale":(.05,.05,.42),"Rotation":(.18,.1,0)}).outputs[0],"Scale":1.,"Detail":9,"Roughness":.65}).outputs[0]
        fi=t.n("ShaderNodeTexNoise",{"Vector":o,"Scale":.55,"Detail":9,"Roughness":.7}).outputs[0]
        ck=t.n("ShaderNodeTexVoronoi",{"Vector":t.n("ShaderNodeMapping",{"Vector":o,"Scale":(.16,.16,.34)}).outputs[0],"Scale":1.},feature="DISTANCE_TO_EDGE").outputs[0]
        r=t.n("ShaderNodeValToRGB",{0:t.math("ADD",t.math("MULTIPLY",st,.65),t.math("MULTIPLY",fi,.35))})
        e=r.color_ramp.elements;e[0].position,e[0].color=.34,(*lin("#2E2C2B"),1);e[1].position,e[1].color=.66,(*lin("#A39A8C"),1)
        x=e.new(.5);x.color=(*lin("#665F57"),1)
        gn=t.n("ShaderNodeSeparateXYZ",{0:t.n("ShaderNodeNewGeometry").outputs["Normal"]}).outputs[2]
        pz=t.n("ShaderNodeSeparateXYZ",{0:o}).outputs[2]
        gr=t.math("MULTIPLY",t.n("ShaderNodeMapRange",{"Value":t.math("ADD",gn,t.math("MULTIPLY",t.math("SUBTRACT",fi,.5),.5)),"From Min":.74,"From Max":.9}).outputs[0],t.n("ShaderNodeMapRange",{"Value":pz,"From Min":36. if WEST else 30.,"From Max":50. if WEST else 48.}).outputs[0])
        gc=t.n("ShaderNodeMix",{0:fi,6:(*lin("#3E4527"),1),7:(*lin("#8A8450"),1)},data_type="RGBA").outputs[2]
        wet=t.n("ShaderNodeMapRange",{"Value":t.math("ADD",pz,t.math("MULTIPLY",st,8.)),"From Min":6.,"From Max":17.,"To Min":.34,"To Max":1.}).outputs[0]
        c=t.n("ShaderNodeVectorMath",{0:r.outputs[0],"Scale":wet},operation="SCALE").outputs[0]
        c=t.n("ShaderNodeMix",{0:gr,6:c,7:gc},data_type="RGBA").outputs[2]
        h=t.math("ADD",t.math("ADD",t.math("MULTIPLY",st,1.6),t.math("MULTIPLY",fi,.8)),t.math("MULTIPLY",t.math("MULTIPLY",t.math("MINIMUM",ck,.12),5.),t.math("SUBTRACT",1.,gr)))
        nm=t.n("ShaderNodeBump",{"Height":h,"Strength":.9,"Distance":1.1}).outputs[0]
        ro=t.n("ShaderNodeMapRange",{"Value":wet,"From Min":.34,"From Max":1.,"To Min":.35,"To Max":.92}).outputs[0]
        return t.n("ShaderNodeBsdfPrincipled",{"Base Color":c,"Roughness":ro,"Normal":nm}).outputs[0]
    return fogged("rock",b)
def sea_mat():
    def b(t):
        o=t.n("ShaderNodeTexCoord").outputs["Object"];fo=t.n("ShaderNodeAttribute",attribute_name="foam").outputs["Fac"]
        n1=t.n("ShaderNodeTexNoise",{"Vector":t.n("ShaderNodeMapping",{"Vector":o,"Scale":(.5,.32,.5)}).outputs[0],"Scale":1.,"Detail":8,"Roughness":.66}).outputs[0]
        lace=t.n("ShaderNodeTexNoise",{"Vector":o,"Scale":.8,"Detail":9,"Roughness":.72,"Distortion":.8}).outputs[0]
        f=t.n("ShaderNodeMapRange",{"Value":t.math("ADD",fo,t.math("MULTIPLY",t.math("SUBTRACT",lace,.5),1.7)),"From Min":.42,"From Max":.8}).outputs[0]
        deep={"hook":"#0A1B24","dark":"#0A1B24","steamer":"#071420","signal":"#27434A","climb":"#27434A","landing":"#2C4A4E","wave":"#1F3A3E"}[SHOT]
        nm=t.n("ShaderNodeBump",{"Height":n1,"Strength":.55,"Distance":.8}).outputs[0]
        w=t.n("ShaderNodeBsdfPrincipled",{"Base Color":(*lin(deep),1),"Roughness":.16,"IOR":1.33,"Normal":nm}).outputs[0]
        ff=t.n("ShaderNodeBsdfPrincipled",{"Base Color":(*lin("#D9E2E0"),1),"Roughness":.9,"Normal":nm}).outputs[0]
        return t.n("ShaderNodeMixShader",{0:f,1:w,2:ff}).outputs[0]
    return fogged("sea",b)

def fbm(x,y,seed,k,oct=5):
    p=np.column_stack([x.ravel(),y.ravel(),np.zeros(x.size)]);o=np.zeros(x.size)
    for i in range(oct):o+=smooth_noise(p,seed+i,k*2**i)*.55**i
    return o.reshape(x.shape)
sst=lambda a,b,v:(lambda u:u*u*(3-2*u))(np.clip((v-a)/(b-a),0,1))
# ---- terrain
if WEST:
    # section through the west landing: crane platform 70 ft, path/tramway end about 70-110 ft, box crevice 110 ft
    ZC,ZB=70*FT,110*FT
    def ground(x,y):
        n=fbm(x,y,20,.045,6)*3.2;n2=fbm(x*1.,y*1.,40,.022,3)*5
        near=.08+.92*sst(8,24,np.abs(y+2));xx=x+n2*.9*near
        z=np.interp(xx,[-60,-12,-2,3,6,9,20,24,29,33,42,50,64,90,160],[-40,-9,-2,7,15,ZC,ZC+.3,ZC+5,ZB-2.5,ZB,ZB+.6,ZB+7,ZB+17,ZB+27,ZB+34])
        rough=n*(.25+.95*near)
        # built ledges stay flat near the landing (y 0)
        flat1=np.exp(-(np.maximum(0,np.abs(y+2)-7)/3)**2)*sst(6.5,9,x)*sst(22,19.5,x)
        flat2=np.exp(-(np.maximum(0,np.abs(y+2)-8)/3)**2)*sst(30,33.5,x)*sst(45,42,x)
        z=z+rough*1.25
        z=z*(1-flat1)+ZC*flat1; z=z*(1-flat2)+ZB*flat2
        return z
    gx=np.concatenate([np.linspace(-60,-8,40,endpoint=False),np.linspace(-8,52,240,endpoint=False),np.linspace(52,170,60)]);gy=np.concatenate([np.linspace(-46,40,300,endpoint=False),np.linspace(40,300,130)])
else:
    def ground(x,y):
        a=np.arctan2(y,x);r=np.hypot(x*.82,y)
        R=128+18*np.sin(2*a+.6)+11*np.sin(3*a+2)+7*np.sin(5*a+1)+fbm(x,y,60,.03,5)*7
        d=R-r
        z=np.interp(d,[-120,-14,0,5,12,22,40,80,140],[-60,-12,0,14,34,50,60,70,77])+fbm(x,y,80,.05,5)*2.6*sst(-10,10,d)*(1-.85*sst(45,25,np.hypot(x,y)))
        return z
    gx=gy=np.linspace(-190,190,430)
X,Y=np.meshgrid(gx,gy,indexing="ij");Z=ground(X,Y);nx,ny=X.shape
ix=np.arange(nx*ny).reshape(nx,ny)
grid=lambda ix:np.stack([ix[:-1,:-1],ix[1:,:-1],ix[1:,1:],ix[:-1,1:]],-1).reshape(-1,4)
def fast(name,V,Fq,mat,smooth=True):
    me=bpy.data.meshes.new(name);me.vertices.add(len(V));me.vertices.foreach_set("co",V.astype(np.float32).ravel())
    me.loops.add(Fq.size);me.loops.foreach_set("vertex_index",Fq.ravel().astype(np.int32));me.polygons.add(len(Fq))
    me.polygons.foreach_set("loop_start",np.arange(0,Fq.size,4,dtype=np.int32));me.update(calc_edges=True)
    me.polygons.foreach_set("use_smooth",[smooth]*len(Fq));me.materials.append(mat);return link(bpy.data.objects.new(name,me),C)
ROCK=rock_mat()
fast("land",np.stack([X,Y,Z],-1).reshape(-1,3),grid(ix),ROCK)
gz=lambda x,y:float(ground(np.array([[float(x)]]),np.array([[float(y)]]))[0,0])

WHITE,DARK,IRON,GLASS=flat("white","#E4E1D6",.8),flat("dark","#22262A",.6),flat("iron","#3B3431",.55,.4),flat("pane","#1B252B",.15)
CONC,WOOD,ROPE=flat("conc","#9C978C",.9),flat("wood","#7A5A3A",.8),flat("rope","#B59B6C",.95)
def put(name,vf,mat,smooth=False):return mesh_obj(name,vf[0],vf[1],C,mat,smooth)
# ---- sea
WAVES=[]
for i in range(46):
    L=rng.uniform(5,9)*1.09**i if i<34 else rng.uniform(60,115)
    a=rng.normal(0,.55)+(0 if WEST else .5);WAVES.append((TAU/L,math.cos(a),math.sin(a),L*(.0085 if NIGHT or SHOT=="wave" else .0062),rng.uniform(0,TAU)))
CAM0=dict(hook=(-30,-330),dark=(-30,-330),signal=(60,-420),climb=(0,-150),steamer=(-120,-420),landing=(-30,-60),wave=(-30,-60))[SHOT]
s=np.linspace(-1,1,520);sp=lambda s,L:np.sign(s)*(np.abs(s)**2.1)*L
SX,SY=np.meshgrid(sp(s,1500 if not WEST else 900)+(CAM0[0] if not WEST else 0),sp(s,1500 if not WEST else 900)+(CAM0[1]*.55 if not WEST else 5),indexing="ij")
SG=ground(np.clip(SX,gx[0],gx[-1]),np.clip(SY,gy[0],gy[-1]))
DX=np.maximum(np.gradient(SX,axis=0),np.gradient(SY,axis=1))
sea=fast("sea",np.stack([SX,SY,SX*0],-1).reshape(-1,3),grid(np.arange(SX.size).reshape(SX.shape)),sea_mat())
sea.data.attributes.new("foam","FLOAT","POINT")
def surge(f):
    """How high (m) the sea stands against the cliff in the wave shot."""
    return path({0:3,40:1,64:6,96:47,112:52,150:20,180:12},f) if SHOT=="wave" else 0
def set_sea(f):
    T=(f-135 if SHOT=="dark" else f)/30+20;x,y,z,cr=SX.copy(),SY.copy(),np.zeros_like(SX),np.zeros_like(SX)
    for k,cx,cy,A,ph in WAVES:
        keep=np.clip(1.6-DX*k*.55,0,1);p=k*(cx*SX+cy*SY)-math.sqrt(9.81*k)*T+ph;c,sn=np.cos(p),np.sin(p)
        z+=A*keep*c;x-=A*.8*keep*cx*sn;y-=A*.8*keep*cy*sn;cr+=A*k*keep*c
    foam=np.clip((cr-.30)*2.4,0,.9)
    shore=np.exp(-np.maximum(0,-SG-1)/ (7 if not WEST else 9))*(SG>-60);foam=np.maximum(foam,shore*(.62+.22*np.sin(T*1.3+SX*.05+SY*.04)))
    if SHOT=="wave":
        S=surge(f);d=np.maximum(0,2-SX);side=np.exp(-((SY-2)/34.)**2)
        # a steep roller running in from the left, then standing up against the rock
        xc=np.interp(f,[0,70,100],[-190,-34,8]);roll=15*np.exp(-((SX-xc)/np.where(SX>xc,7.,20.))**2)*side
        up=np.minimum(S,15)*np.exp(-(np.maximum(0,6-SX)/14))*side*sst(60,92,f)
        rag=fbm(SX*1.0+f*.35,SY-f*.2,90,.12,4)*np.clip(up*.09,0,3.5)
        z+=roll+up+rag;foam=np.maximum(foam,np.clip(roll/15-.55,0,1)*1.3);foam=np.maximum(foam,np.clip(up/16,0,.95)+rag*.05)
    sea.data.vertices.foreach_set("co",np.stack([x,y,z],-1).astype(np.float32).ravel())
    sea.data.attributes["foam"].data.foreach_set("value",foam.astype(np.float32).ravel());sea.data.update()

def soft(ps,dens=.5,power=1.6,emit=0.):
    m,t=new_mat("soft"+ps.ob.name,True)
    a=t.n("ShaderNodeAttribute",attribute_type="INSTANCER",attribute_name="acol").outputs["Color"]
    fc=t.n("ShaderNodeLayerWeight",{"Blend":.5}).outputs["Facing"]
    nz=t.n("ShaderNodeTexNoise",{"Vector":t.n("ShaderNodeNewGeometry").outputs["Position"],"Scale":.55,"Detail":4}).outputs[0]
    al=t.math("MULTIPLY",t.math("MULTIPLY",t.math("POWER",t.math("SUBTRACT",1.,fc),power),dens),t.n("ShaderNodeMapRange",{"Value":nz,"From Min":.3,"From Max":.62}).outputs[0])
    d=t.n("ShaderNodeBsdfDiffuse",{"Color":a}).outputs[0]
    e=t.n("ShaderNodeEmission",{"Color":a,"Strength":emit}).outputs[0]
    t.n("ShaderNodeOutputMaterial",{"Surface":t.n("ShaderNodeMixShader",{0:al,1:t.n("ShaderNodeBsdfTransparent").outputs[0],2:t.n("ShaderNodeAddShader",{0:d,1:e}).outputs[0]}).outputs[0]})
    for nd in ps.ob.modifiers["gn"].node_group.nodes:
        if nd.bl_idname=="GeometryNodeSetMaterial":nd.inputs["Material"].default_value=m
    ps.ob.visible_shadow=False;return ps
anch={}
def human(x,y,z,h=1.75,col=DARK):
    prof=[(.02,0),(.17,.02),(.2,.45),(.24,.85),(.27,1.25),(.22,1.45),(.09,1.5),(.13,1.56),(.13,1.72),(.05,1.8)]
    v,f,_=revolve([(0.001,0)]+prof+[(0.001,1.81)],n=16);v=np.array(v)*h/1.8;v[:,1]*=.75;o=mesh_obj("man",v,f,C,col);o.location=(x,y,z);return o

if not WEST:
    LX,LY=0,0;LZ=gz(0,0)
    tow=[(0.01,0),(3.5,0),(3.45,.6),(3.1,8),(2.75,17),(3.6,17.4),(3.6,17.8),(2.3,17.9),(2.3,18.6),(0.01,18.6)]
    v,f,_=revolve(tow,n=48);o=mesh_obj("tower",v,f,C,WHITE,False);o.location=(LX,LY,LZ)
    v,f,_=revolve([(0.01,21.2),(2.35,21.2),(2.2,21.6),(1.3,22.7),(.35,23.2),(.35,23.7),(.01,23.8)],n=32);o=mesh_obj("dome",v,f,C,DARK);o.location=(LX,LY,LZ)
    a=np.arange(12)*TAU/12;bars=[((2.2*math.cos(q),2.2*math.sin(q),18.5),(2.2*math.cos(q),2.2*math.sin(q),21.3)) for q in a]+[((3.5*math.cos(q),3.5*math.sin(q),17.8),(3.5*math.cos(q),3.5*math.sin(q),18.9)) for q in a]+[((3.5*math.cos(q),3.5*math.sin(q),18.9),(3.5*math.cos(q+TAU/12),3.5*math.sin(q+TAU/12),18.9)) for q in a]
    o=put("bars",struts(bars,.06),DARK);o.location=(LX,LY,LZ)
    lm,lt=new_mat("lamp");LE=lt.n("ShaderNodeEmission",{"Color":(1,.78,.45,1),"Strength":0.});lt.n("ShaderNodeOutputMaterial",{"Surface":LE.outputs[0]})
    v,f,_=revolve([(.01,18.9),(.9,19.1),(1.15,19.9),(.9,20.7),(.01,20.9)],n=32);o=mesh_obj("lens",v,f,C,lm);o.location=(LX,LY,LZ)
    if not NIGHT:LE.inputs[0].default_value=(.3,.36,.4,1);LE.inputs[1].default_value=.35
    put("house",merge([box((LX+9.5,LY-1,LZ+2.2),(13,9,4.6)),box((LX+9.5,LY-1,LZ+4.7),(13.6,9.6,.4)),box((LX+5,LY-1,LZ+5.7),(1.2,2.4,2.2)),box((LX+14.5,LY-1,LZ+5.7),(1.2,2.4,2.2))]),WHITE)
    put("wins",merge([box((LX+x,LY-5.52,LZ+2.5),(1.1,.12,1.5)) for x in(5.2,8,13.4)]+[box((LX+10.8,LY-5.52,LZ+1.6),(1.2,.12,2.6))]+[box((LX,LY-3.35+i*.11,LZ+3+i*4.6),(.7,.3,1.2)) for i in range(3)]),GLASS)
    wall=[box((LX+8,LY-13,LZ-(3.6 if SHOT in ("climb","signal") else 1.6)),(34,.5,9.6 if SHOT in ("climb","signal") else 5.6)),box((LX-9,LY-1,LZ-.6),(.5,24,3.6)),box((LX+25,LY-1,LZ-.6),(.5,24,3.6))];put("wall",merge(wall),WHITE)
    # concrete stair and tramway up the slope towards the camera
    pts=[(x,y,gz(x,y)+.25) for x,y in [(6+6*math.sin(q*2.2),-13-q*98) for q in np.linspace(0,1,46)]]
    st=[]
    for p,q in zip(pts,pts[1:]):
        for u in (0,.25,.5,.75):st.append(box([p[i]+(q[i]-p[i])*u for i in range(3)],(2.2,.6,.5)))
    put("stairs",merge(st),CONC)
    rail=[(( p[0]+1.4,p[1],p[2]),(p[0]+1.4,p[1],p[2]+1.1)) for p in pts]+[((p[0]+1.4,p[1],p[2]+1.1),(q[0]+1.4,q[1],q[2]+1.1)) for p,q in zip(pts,pts[1:])];put("rail",struts(rail,.045),IRON)
    if NIGHT:
        def beam(t):
            pass
        bm,bt=new_mat("beam",True);oc=bt.n("ShaderNodeSeparateXYZ",{0:bt.n("ShaderNodeTexCoord").outputs["Object"]})
        lw=bt.n("ShaderNodeLayerWeight",{"Blend":.5}).outputs["Facing"]
        BE=bt.n("ShaderNodeValue");fall=bt.math("EXPONENT",bt.math("MULTIPLY",oc.outputs[0],-1/75))
        edge=bt.math("POWER",bt.math("SUBTRACT",1.,lw),2.2)
        em=bt.n("ShaderNodeEmission",{"Color":(1,.86,.62,1),"Strength":bt.math("MULTIPLY",bt.math("MULTIPLY",fall,edge),BE.outputs[0])})
        bt.n("ShaderNodeOutputMaterial",{"Surface":bt.n("ShaderNodeAddShader",{0:em.outputs[0],1:bt.n("ShaderNodeBsdfTransparent").outputs[0]}).outputs[0]})
        n=40;L=420
        rings=[[(d,(1.+d*.05)*math.cos(q),(1.+d*.05)*math.sin(q)) for q in np.arange(n)*TAU/n] for d in np.linspace(1,L,30)]
        v,f=loft(np.array(rings),False);beams=[]
        for k in range(2):
            o=mesh_obj(f"beam{k}",v,f,C,bm);o.location=(LX,LY,LZ+19.9);o.visible_shadow=False;beams.append(o)
        pl=bpy.data.lights.new("lamp","POINT");pl.color=(1,.75,.42);pl.shadow_soft_size=1.;po=link(bpy.data.objects.new("lampL",pl),C);po.location=(LX,LY,LZ+20)
        sl2=bpy.data.lights.new("glow","POINT");sl2.color=(1,.8,.5);go=link(bpy.data.objects.new("glowL",sl2),C);go.location=(LX-6,LY-14,LZ+24)
        def light(on,ang):
            LE.inputs[1].default_value=26*on+.02;BE.outputs[0].default_value=.62*on;pl.energy=42000*on;sl2.energy=9000*on
            for k,o in enumerate(beams):o.rotation_euler=(0,0,ang+k*math.pi);o.hide_render=on<.004
    def ship(x,y,sc_,head,lit):
        prof=[]
        for u in np.linspace(0,1,24):
            w=4.1*math.sin(min(1,u*2.6)*math.pi/2)*min(1,((1-u)*5+.25))**.6;zz=1.4*(2*u-1)**2+(1.2*max(0,u-.8)*5 if u>.8 else 0)
            prof.append([(u*50-25,-w,2.9+zz),(u*50-25,-w*.8,0),(u*50-25,0,-1.6),(u*50-25,w*.8,0),(u*50-25,w,2.9+zz)])
        v,f=loft(np.array(prof));e=bpy.data.objects.new("ship",None);link(e,C);e.location=(x,y,.2);e.rotation_euler=(0,0,head);e.scale=(sc_,)*3
        P=[(mesh_obj("hull",v,f,C,flat("hull","#15191D",.5),False))]
        P.append(put("deck",merge([box((-3,0,5.2),(17,5.6,2.6)),box((3,0,7.6),(5,5,2.4)),box((0,0,3.2),(44,6.4,.5))]),flat("deckm","#CFC5AE",.7)))
        v,f,_=revolve([(.01,6),(1.35,6),(1.35,13.6),(1.1,13.7),(.01,13.7)],n=24);o=mesh_obj("funnel",v,f,C,flat("fun","#C49A4A",.6));o.location=(-4,0,0);P.append(o)
        P.append(put("masts",struts([((14,0,3),(14,0,20)),((-17,0,3),(-17,0,18)),((14,0,19),(24.5,0,5)),((14,0,19),(-17,0,17.5)),((-17,0,17),(-24,0,4.5)),((14,0,8),(5,0,14))],.13),flat("mast","#5B4630",.7)))
        if lit:P.append(put("lights",merge([box((-9+i*2.6,-2.86,5.4),(.9,.1,.8)) for i in range(6)]+[box((14,0,17),(.7,.7,.7)),box((3,-2.6,7.9),(3,.1,.8))]),flat("ports","#FFC873",.5,0,14.)))
        for o in P:o.parent=e
        return e
    puffs=None
    if SHOT in("signal","steamer"):
        puffs=soft(Particles("smoke",420,C,True),.42,1.5,.25)
else:
    # ---- west landing furniture. BEFORE = wave shot, AFTER = landing shot
    before=SHOT=="wave";yy=-2
    put("plat",merge([box((14,yy,ZC-1.6),(13,12,3.4)),box((38,yy,ZB-1.4),(12,9,2.9))]),CONC)
    st=[box((20+i*.75,yy+2.2,ZC+.2+i*(ZB-ZC)/17),(1.,2.2,.75)) for i in range(18)];put("steps",merge(st),CONC)
    st=[box((9.2-i*.55,yy-4,ZC-.4-i*1.05),(1.,2.,1.1)) for i in range(19)];put("low",merge(st),CONC)
    # tramway rails and sleepers climbing inland
    tr=[(21+i*1.2,yy-2.4,max(gz(21+i*1.2,yy-2.4),np.interp(21+i*1.2,[21,32,45,70],[ZC+.6,ZB+.1,ZB+.4,ZB+16]))+.25) for i in range(42)]
    put("rails",struts([((p[0],p[1]+d,p[2]),(q[0],q[1]+d,q[2])) for p,q in zip(tr,tr[1:]) for d in(-.6,.6)],.07),IRON)
    put("sleep",merge([box((p[0],p[1],p[2]-.14),(.28,1.9,.18)) for p in tr]),WOOD)
    # crane: post, back stays, lowered jib lashed to the rock, winch drum under canvas
    cx,cy,cz=12.5,yy-1.5,ZC
    put("crane",merge([struts([((cx,cy,cz),(cx,cy,cz+6.2)),((cx,cy,cz+6),(cx+5,cy+2.4,cz+.2)),((cx,cy,cz+6),(cx+5,cy-2.4,cz+.2))],.2,10),struts([((cx-.2,cy-.35,cz+1.1),(cx-7.6,cy-.1,cz+1.9)),((cx-.2,cy+.35,cz+1.1),(cx-7.6,cy+.1,cz+1.9)),((cx,cy,cz+6.1),(cx-7.5,cy,cz+2.1))]+[((cx-.2-i*1.2,cy-.33,cz+1.12+i*.13),(cx-.8-i*1.2,cy+.33,cz+1.2+i*.13)) for i in range(6)],.1,8)]),flat("crane","#7E2F22",.6,.2))
    v,f,_=revolve([(.01,-.8),(.62,-.75),(.72,0),(.62,.75),(.01,.8)],n=20);o=mesh_obj("drum",v,f,C,flat("canvas","#CFC6AE",.95));o.location=(cx+.9,cy,cz+1);o.rotation_euler=(math.pi/2,0,0)
    r2=np.random.RandomState(9);segs=[];bend=0 if before else 1
    def fence(a,b,n,k):
        P=[]
        for i in range(n+1):
            u=i/n;p=np.array(a)*(1-u)+np.array(b)*u;d=r2.normal(size=3)*np.array([.75,.9,.32])*bend*k
            P.append((p,p+np.array([0,0,1.25])+d*(1 if i else .3)))
        for i,(p,q) in enumerate(P):
            segs.append((p,q))
            if i and (not bend or r2.rand()>.28*k):segs.append((P[i-1][1],q));segs.append(((P[i-1][0]+P[i-1][1])/2,(p+q)/2))
    fence((8.2,yy-6,ZC),(19.5,yy-6,ZC),8,1.);fence((8.2,yy-6,ZC),(8.2,yy+5,ZC),7,1.);fence((32.4,yy-4.2,ZB),(43.6,yy-4.2,ZB),8,.8);fence((20,yy+.9,ZC+.5),(32,yy+.9,ZB),9,.9)
    put("fence",struts(segs,.065),IRON)
    def torus(R,r,c,rot,mat,name):
        a=np.arange(28)*TAU/28;v,f=loft(np.array([[((R+r*math.cos(b))*math.cos(q),(R+r*math.cos(b))*math.sin(q),r*math.sin(b)) for b in np.arange(10)*TAU/10] for q in list(a)+[TAU]]),False)
        o=mesh_obj(name,v,f,C,mat);o.location,o.rotation_euler=c,rot;return o
    BOX,BUOY,STONE=(34.6,yy-2.9,ZB+.65),(40,yy-4.35,ZB+.75),(38.2,yy+.2,ZB+.42)
    if before:
        put("rbox",merge([box(BOX,(2.6,1.5,1.2)),box((BOX[0],BOX[1],BOX[2]+.66),(2.8,1.7,.14))]),WOOD);torus(.62,.16,BUOY,(math.pi/2,0,0),flat("buoy","#E8E2D4",.6),"buoy")
    else:
        for i in range(9):
            q=r2.uniform(0,TAU);p=(cx+r2.uniform(-3.5,4.),cy+r2.uniform(-3.4,3.4));torus(r2.uniform(.4,.62),.13,(p[0],p[1],ZC+.28),(r2.uniform(-.25,.25),r2.uniform(-.25,.25),q),ROPE,"coil")
        v,f=ico(3);v=v*np.array([.62,.48,.42])*(1+.16*smooth_noise(v*2,5,2.2,8))[:,None];v=np.sign(v)*np.abs(v)**.86;o=mesh_obj("stone",v,f,C,flat("stone","#8E867A",.95),False);STO=o
    anch.update(sea=(7,yy-6,0),crane=(cx,cy,ZC),craneTop=(cx,cy,ZC+6.2),l70=(9,yy-6,ZC),l110=(33,yy-4.2,ZB),box=BOX,buoy=BUOY,stone=STONE,rope=(cx+1,cy-1,ZC+.4))
    if SHOT=="wave":
        m0,mt=new_mat("sheet",True);mk=mt.n("ShaderNodeAttribute",attribute_name="run").outputs["Fac"];ob_=mt.n("ShaderNodeTexCoord").outputs["Object"]
        ln=mt.n("ShaderNodeTexNoise",{"Vector":mt.n("ShaderNodeMapping",{"Vector":ob_,"Scale":(.5,.5,.12)}).outputs[0],"Scale":1.4,"Detail":8,"Roughness":.7}).outputs[0]
        al=mt.n("ShaderNodeMapRange",{"Value":mt.math("ADD",mk,mt.math("MULTIPLY",mt.math("SUBTRACT",ln,.5),1.9)),"From Min":.12,"From Max":.75,"To Max":.96}).outputs[0]
        sc_=mt.n("ShaderNodeMix",{0:mt.n("ShaderNodeMapRange",{"Value":ln,"From Min":.36,"From Max":.62}).outputs[0],6:(*lin("#5F787B"),1),7:(*lin("#EEF3F1"),1)},data_type="RGBA").outputs[2]
        ds=mt.n("ShaderNodeBsdfPrincipled",{"Base Color":sc_,"Roughness":.6,"Normal":mt.n("ShaderNodeBump",{"Height":ln,"Strength":1.,"Distance":2.}).outputs[0]}).outputs[0]
        mt.n("ShaderNodeOutputMaterial",{"Surface":mt.n("ShaderNodeMixShader",{0:al,1:mt.n("ShaderNodeBsdfTransparent").outputs[0],2:fog(mt,ds,FOG,fogd)}).outputs[0]})
        hx=np.linspace(-8,64,200);hy=np.linspace(-46,60,220);HX,HY=np.meshgrid(hx,hy,indexing="ij");HZ=ground(HX,HY)+.9
        sh=fast("sheet",np.stack([HX-.5,HY,HZ],-1).reshape(-1,3),grid(np.arange(HX.size).reshape(HX.shape)),m0);sh.data.attributes.new("run","FLOAT","POINT");sh.visible_shadow=False
        HN=fbm(HX,HY,95,.09,4)
        def sheet(f):
            top=path({70:0,96:41,108:45,180:16},f)*np.exp(-((HY-2)/30.)**2)+HN*3.
            sh.data.attributes["run"].data.foreach_set("value",(np.clip((top-HZ)/7,-1.5,1)*(1-.75*sst(118,180,f)*sst(4,20,HZ))).astype(np.float32).ravel());sh.data.update()
        spray=soft(Particles("mist",4200,C,True),.62,2.3,.22);drops=Particles("spray",5200,C,True)

fv=50 if WEST else 34
cam=camera(sc,(0,0,10),(1,0,0),fov=fv);cam.data.clip_end=4000;cam.data.clip_start=.5
bloom(sc,1.1,7,-.35)
if SHOT=="signal":
    rk,rt=new_mat("rocket");rt.n("ShaderNodeOutputMaterial",{"Surface":rt.n("ShaderNodeEmission",{"Color":(1,.28,.07,1),"Strength":22.}).outputs[0]})
    v,f=ico(2);RK=mesh_obj("rk",v,f,C,rk);trail=soft(Particles("trail",90,C,True),.5,1.4,.3);burst=Particles("burst",150,C,False)
if SHOT=="climb":MAN=human(0,0,0,2.0,flat("coatm","#1C2A38",.8));
def look(loc,tgt,fov=None):
    cam.location=loc;aim(cam,tgt)
    if fov:cam.data.angle_y=math.radians(fov)
R3=np.random.RandomState(3)
if SHOT=="signal":SHP=ship(44,-235,.95,math.radians(172),False)
if SHOT=="steamer":SHP=ship(-40,-250,1.5,math.radians(4),True)
def update(f):
    set_sea(f)
    if SHOT=="hook":
        u=f/LEN;look((-30+4*u,-330+26*u,15),(4,0,62),36)
        on=float(1-ramp(f,143,152,linear));ang=math.radians(-90-4+f*1.15) # the beam starts on the lens
        light(on,ang)
    elif SHOT=="dark":
        u=f/135;look((-30+3*(u-1),-330+30*(1-u)*1.,15),(4,0,62),36)
        light(float(ramp(f,122,130,linear)),math.radians(-94-1.15*(135-f)))
    elif SHOT=="signal":
        look((62-10*f/LEN,-520+14*f/LEN,17),(24,0,62),33)
        SHP.location.z=.2+.5*math.sin(f*.09);SHP.rotation_euler=(.035*math.sin(f*.07),.02*math.sin(f*.1),math.radians(172))
        p=np.zeros((420,3));sz=np.zeros(420);col=np.zeros((420,3));sx,sy=SHP.location.x+5,SHP.location.y
        for i in range(420):
            b=i*.62-90;a=(f-b)/30
            steam=22<=b<=66
            if a>0 and a<4.5:
                p[i]=(sx+a*(5+R3_[i,0]*1.5)+R3_[i,1]*a,sy+R3_[i,2]*a*1.4,19+a*(6 if steam else 3.4)+R3_[i,3]*a*.8);sz[i]=(1.1+a*1.9)*(1.25 if steam else .9)*max(0,1-a/4.5)**.6;col[i]=(.85,.87,.88) if steam else (.09,.09,.1)
        puffs.set(p,sz,col*.75)
        F0,F1=68,102;h=float(ramp(f,F0,F1,out_quad))
        rx,ry,rz=sx-6,sy,14+h*98;RK.location=(rx-h*9,ry,rz);RK.scale=(1.15,)*3 if F0<=f<F1 else (0,)*3
        n=np.arange(90)/90;th=n*h;age=np.clip(h-th,0,1);v_=(f>=F0)*np.clip(1-(f-F1-10)/45,0,1)
        trail.set(np.column_stack([rx-th*9+R4[:90,0]*age*2+age*2,ry+R4[:90,1]*age*2,14+th*98]),(.35+1.5*age)*v_*(h>0),np.tile([.62,.6,.58],(90,1)))
        a=max(0,(f-F1)/30);vel=R4[:,:3]/np.linalg.norm(R4[:,:3],axis=1)[:,None]*(9+13*np.abs(R4[:,3:4]));dr=(1-np.exp(-2.2*a))/2.2
        burst.set(np.array([rx-9,ry,112])+vel*dr*1.6-np.array([0,0,3.2])*a*a,(.75*max(0,1-a/2.)*(f>=F1)),np.tile(np.array([1,.25,.06])*9*max(0,1-a/2.1),(150,1)))
    elif SHOT=="steamer":
        SHP.location.x=-92+f*.45;SHP.location.z=.2+.6*math.sin(f*.08);SHP.rotation_euler=(.04*math.sin(f*.07),.02*math.sin(f*.1),math.radians(4))
        look((-60+f*.12,-540,14),(-22+f*.05,0,58),31);light(0,0)
        p=np.zeros((420,3));sz=np.zeros(420)
        for i in range(420):
            a=(f-i*.7+110)/30
            if 0<a<4:p[i]=(SHP.location.x-6-a*8+R3_[i,1]*a,SHP.location.y+R3_[i,2]*a,21+a*2.8+R3_[i,3]*a);sz[i]=(1+a*1.5)*max(0,1-a/4)**.6
        puffs.set(p,sz,np.full((420,3),.05))
    elif SHOT=="climb":
        u=f/LEN;k=.29-.13*u;q=k*45;i=int(q);p=[pts[i][j]+(pts[i+1][j]-pts[i][j])*(q-i) for j in range(3)]
        MAN.location=(p[0],p[1],p[2]+.25+.07*abs(math.sin(f*.33)));MAN.rotation_euler=(0,.05*math.sin(f*.33),0)
        look((15-3*u,-112+7*u,62+1.5*u),(4,-8,85),42)
    elif SHOT=="landing":
        a=path({0:0,150:.0,215:1,487:1},f);w=path({0:0,60:1},f);z2=path({338:0,398:1},f);d=f*.012
        P0,T0=np.array([-26,-56,33]),np.array([14,0,17.5]);P1,T1=np.array([12,-31,43.5]),np.array([36.5,0,32.2]);P2,T2=np.array([27.5,-15,39.5]),np.array([37.2,-1,33.6])
        L_=P0*(1-a)+P1*a;T_=T0*(1-a)+T1*a;L_=L_*(1-z2)+P2*z2;T_=T_*(1-z2)+T2*z2
        look(L_+np.array([d,0,0]),T_,50-4*a)
        g=float(ramp(f,414,440,in_quad));s0=np.array([45,yy+5.5,gz(45,yy+5.5)+.4]);s1=np.array(STONE);s=s0+(s1-s0)*g;s[2]+=1.3*math.sin(math.pi*g)
        STO.location=s;STO.rotation_euler=(.3+3.1*(1-g),.2+4.*(1-g),.4)
        STO.hide_render=False
    elif SHOT=="wave":
        sheet(f);k=hit(f,97,14);look((-37+.01*f+k*.5*math.sin(f*2.1),-80,30+k*.4*math.sin(f*2.7)),(15,0,27+2*ramp(f,60,105)),50)
        a=(f-SP[:,0])/30;ok=(a>0);v0=SP[:,1:4]
        pos=np.column_stack([SP[:,4]+v0[:,0]*a,SP[:,5]+v0[:,1]*a,SP[:,6]+v0[:,2]*a-4.9*a*a]);ok&=(pos[:,2]>0)&(a<3.6)
        drops.set(np.where(ok[:,None],pos,-500),np.where(ok,SP[:,7]*(1+a*.5)*np.clip(1-a/3.6,0,1)**.4,0),np.full((5200,3),.52))
    if SHOT=="wave":
        a=(f-SM[:,0])/30;ok=(a>0)&(a<3.4);dr=(1-np.exp(-.55*a))/.55
        pos=np.column_stack([SM[:,4]+SM[:,1]*dr,SM[:,5]+SM[:,2]*dr,SM[:,6]+SM[:,3]*dr-4.3*a*a])
        ok&=(pos[:,2]>5)&(pos[:,1]>-30);spray.set(np.where(ok[:,None],pos,-500),np.where(ok,SM[:,7]*(.7+1.3*np.clip(a,0,3))*np.clip(1-a/3.4,0,1)**.5,0),np.full((4200,3),.62))
    bpy.context.view_layer.update()
    if anch:
        A[f]={k:(lambda v:[round(v.x*1080,1),round((1-v.y)*1920,1)])(w2c(sc,cam,Vector(v))) for k,v in anch.items()}
        if os.environ.get("ANCHORS"):json.dump(A,open(os.environ["ANCHORS"],"w"))
R3_=np.random.RandomState(3).normal(size=(420,4));R4=np.random.RandomState(5).normal(size=(150,4));A={}
if SHOT=="wave":
    q=np.random.RandomState(8);n=5200;b=np.where(q.rand(n)<.8,q.normal(98,9,n),q.uniform(92,170,n))
    SP=np.column_stack([b,q.normal(5,6,n),q.normal(0,3.5,n),np.abs(q.normal(17,7,n)),q.uniform(2,18,n),q.normal(1,17,n),np.interp(b,[80,98,115,170],[8,26,34,14])*q.uniform(.5,1.1,n),q.gamma(2.,.035,n)+.03])
if SHOT=="wave":
    n=4200;b=np.where(q.rand(n)<.78,q.normal(97,7,n),q.uniform(88,168,n))
    SM=np.column_stack([b,q.normal(3,5,n),q.normal(0,3.5,n),np.clip(np.abs(q.normal(20,7,n)),3,30),q.uniform(2,24,n),np.clip(q.normal(2,11,n),-16,24),np.interp(b,[80,96,112,168],[5,16,28,10])*q.uniform(.4,1.15,n),q.gamma(3.,.4,n)+.5])
animate(update,LEN)
