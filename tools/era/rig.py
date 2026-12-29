"""Bộ dựng nhân vật pixel: mỗi mảnh là một đa giác, tự đổ khối theo nguồn sáng trên-trái rồi quy về vài bậc màu."""
import math
import numpy as np
from PIL import Image, ImageDraw
from scipy.ndimage import distance_transform_edt as edt, gaussian_filter as blur
import sys,os; sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'))
from dye import dye, hsv, rgb
SS=4; W,H=208,156; OX=24
R=dict(
 steel=["#1c2030","#454c63","#7f8aa3","#c2cbdb","#ffffff"], dark=["#0b0d16","#1b2030","#343c52","#5c6886","#98a6c4"],
 black=["#07080d","#12141d","#232735","#3e4558","#6d7690"], navy=["#070d26","#13204e","#22397f","#3d62b8","#7fa6ee"],
 white=["#3b4664","#8390b0","#c6cfe2","#eef2fa","#ffffff"], gold=["#4a2806","#94580f","#d99a26","#ffd860","#fff6c0"],
 red=["#33040c","#7a0f1c","#b9202c","#ea4a40","#ff9a78"], skin=["#5a2c1c","#b06a48","#e8b088","#fbd9ac","#fff0d0"],
 brown=["#22100a","#4c2814","#7c4a24","#b47a3e","#e4b46c"], green=["#0a1f14","#174128","#2c6b3a","#54a04c","#9cd468"],
 olive=["#171a0e","#343a1e","#59603a","#878d5c","#bcc08c"], purple=["#1a0a30","#3c1a66","#6a34a4","#9c5cd8","#d8a4ff"],
 teal=["#04222c","#0c4a56","#1a7e88","#3cbcb8","#a0f4e0"], cream=["#54442c","#9c8458","#d4bc88","#f4e4b8","#fffbe4"],
 grey=["#1a1c22","#3c4048","#666c78","#989fac","#d0d6e0"], pink=["#3a0424","#8a1254","#d8308c","#ff70b8","#ffc8e8"],
 void=["#05030f","#120a2c","#26144e","#46248a","#8a54d8"], camo=["#15190f","#2e3820","#4a5a30","#6d7c46","#98a468"])
POSE=dict(lean=0,crouch=0,step=0,arm=0,wr=0,gun=0,wind=0,ph=0,piv=(89,80),grip=None,back=0,punch=(0,0))
def spin(x,y,px,py,a): a=math.radians(a); c,s=math.cos(a),math.sin(a); return px+(x-px)*c-(y-py)*s, py+(x-px)*s+(y-py)*c
def warp(x,y,fold=False):
    """Đưa điểm của dáng đứng sang dáng hiện tại: tay cầm, nghiêng người, khuỵu gối, bước chân, vải bay."""
    q=POSE
    if q['grip']=='gun': x,y=spin(x,y,76,90,q['gun'])
    elif q['grip']=='hand': x,y=spin(x,y,*q['piv'],q['arm']*.8)
    elif q['grip']=='punch': k=max(0,min(1,(x-94)/12)); x+=q['punch'][0]*k; y+=q['punch'][1]*k
    if fold and x<70:
        k=max(0,(y-80)/50)+max(0,(62-x)/34); x-=k*q['wind']; y+=math.sin(q['ph']+x*.11+y*.05)*1.7*min(k,1.3)-k*q['wind']*.35
    if y>100: x+=(1 if x>75.5 else -1)*q['step']*min(1,(y-100)/24)*min(1,abs(x-75.5)/6); y+=q['crouch']*max(0,1-(y-100)/26)
    else: x+=q['lean']*(100-y)/50; y+=q['crouch']
    x+=q.get('dx',0); y+=q.get('dy',0)                                    # ngồi trên lưng thú
    if q.get('tilt'): x,y=spin(x,y,56,142,q['tilt'])                      # thú chồm lên
    return x+OX,y
def P(x,y,a,r): a=math.radians(a); return (x+math.cos(a)*r,y+math.sin(a)*r)
def T(x,y,deg,sx=1,sy=1):
    if deg and not POSE['grip'] and x>=95 and 66<=y<=108: (x,y),deg=spin(x,y,*POSE['piv'],POSE['arm']),deg+POSE['arm']+POSE['wr']
    c,s=math.cos(math.radians(deg)),math.sin(math.radians(deg))
    return lambda *p:[(x+a*sx*c-b*sy*s,y+a*sx*s+b*sy*c) for a,b in p]
def ell(x,y,rx,ry=None,n=28,a0=0,a1=360):
    ry=ry or rx; return [(x+math.cos(math.radians(a0+(a1-a0)*i/n))*rx,y+math.sin(math.radians(a0+(a1-a0)*i/n))*ry) for i in range(n+1)]
def limb(x0,y0,w0,x1,y1,w1):
    a=math.degrees(math.atan2(y1-y0,x1-x0))
    return [P(x0,y0,a+90+i*18,w0/2) for i in range(11)]+[P(x1,y1,a-90+i*18,w1/2) for i in range(11)]
def curve(pts,n=10):
    """Catmull-Rom qua các điểm"""
    p=[pts[0]]+list(pts)+[pts[-1]]; o=[]
    for i in range(1,len(p)-2):
        for k in range(n):
            t=k/n; q=[]
            for j in (0,1):
                a,b,c,d=p[i-1][j],p[i][j],p[i+1][j],p[i+2][j]
                q.append(.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
            o.append(tuple(q))
    return o+[pts[-1]]
class Fig:
    def __init__(s): s.a=np.zeros((H,W,4)); s.under=np.zeros((H,W,4)); s.over=np.zeros((H,W,4))
    def mask(s,shapes,fold=False):
        shapes=[[warp(x,y,fold) for x,y in p] for p in shapes]
        im=Image.new('L',(W*SS,H*SS)); d=ImageDraw.Draw(im)
        for p in shapes: d.polygon([(x*SS,y*SS) for x,y in p],fill=255)
        return np.asarray(im)>0
    def part(s,pts,ramp,r=5,line=True,flat=None,folds=0,cut=None,rim=None):
        shapes=pts if isinstance(pts[0],list) else [pts]; q=[warp(x,y,bool(folds)) for p in shapes for x,y in p]
        X0,Y0=max(0,int(min(x for x,_ in q))-3),max(0,int(min(y for _,y in q))-3); X1,Y1=min(W,int(max(x for x,_ in q))+4),min(H,int(max(y for _,y in q))+4)
        if X1<=X0 or Y1<=Y0: return s                                        # chỉ tính trong khung bao quanh mảng cho nhanh
        box=(slice(Y0*SS,Y1*SS),slice(X0*SS,X1*SS)); hh,ww=Y1-Y0,X1-X0; A=s.a[Y0:Y1,X0:X1]
        m=s.mask(shapes,bool(folds))
        if cut is not None: m&=~s.mask(cut if isinstance(cut[0],list) else [cut])
        m=m[box]
        ramp=np.array([rgb(c) for c in (R[ramp] if isinstance(ramp,str) else ramp)])
        d=np.minimum(edt(m)/(r*SS),1); h=np.sqrt(np.maximum(0,1-(1-d)**2))*r*SS
        h=blur(h,SS*.6)
        if folds:
            yy,xx=np.mgrid[box]; h=h+np.sin((xx+yy*.22)/SS*folds)*SS*.9
        gy,gx=np.gradient(h); n=np.sqrt(gx**2+gy**2+1)
        v=(gx*.52+gy*.62+.6)/n
        v=np.clip(.5+(v-.6)*.85,0,1) if flat is None else np.full(v.shape,flat)
        f=lambda q:q.reshape(hh,SS,ww,SS).mean((1,3))
        cov=f(m.astype(float)); val=f(v*m)/np.maximum(cov,1e-6); on=cov>=.5
        k=len(ramp); i=np.clip((val*k).astype(int),0,k-1)
        if line:
            e=np.zeros_like(on); e[1:]|=on[:-1]; e[:-1]|=on[1:]; e[:,1:]|=on[:,:-1]; e[:,:-1]|=on[:,1:]; e&=~on
            A[e]=(*(ramp[0]*.45),1)
        A[on,:3]=ramp[i[on]]; A[on,3]=1
        if rim is not None:
            up=np.zeros_like(on); up[1:]=on[:-1]; ed=on&~up; A[ed,:3]=rgb(rim)
        return s
    def glow(s,pts,color,w=1.4,halo=4,close=False,back=False,core="#ffffff",power=.9):
        """Vệt sáng: lõi trắng, viền màu, quầng mờ."""
        im=Image.new('L',(W*SS,H*SS)); d=ImageDraw.Draw(im)
        q=[(x*SS,y*SS) for x,y in (warp(*p) for p in pts)]
        if close: d.polygon(q,fill=255)
        else: d.line(q,fill=255,width=max(1,round(w*SS)),joint='curve')
        m=np.asarray(im)/255.; f=lambda q:q.reshape(H,SS,W,SS).mean((1,3)); c=f(m)
        t=s.under if back else s.a
        ha=np.clip(blur(c,halo)*halo*power*(1 if back else .62),0,.62)*(c<.12)
        if not back: s.over[c>=.12]=0
        tgt=s.under if back else s.over
        put(tgt,ha,rgb(color))
        solid=c>=.42; near=c>=.12
        t[near,:3]=rgb(color); t[near,3]=1
        e=edt(near); lim=max(1.9,min(e.max()*.52,2.9)); t[(e>=lim)&solid,:3]=rgb(core)
        return s
    def dots(s,pts,color,back=False):
        t=s.under if back else s.a
        for x,y in pts:
            x,y=warp(x,y); x,y=int(round(x)),int(round(y))
            if 0<=x<W and 0<=y<H: t[y,x]=(*rgb(color),1)
        return s
    def aura(s,x,y,rx,ry,color,k=.5):
        x,y=warp(x,y); k*=1+.12*math.sin(POSE['ph'])
        yy,xx=np.mgrid[0:H,0:W]; q=np.clip(1-((xx-x)/rx)**2-((yy-y)/ry)**2,0,1)
        put(s.under,np.round(q*k*8)/8,rgb(color)); return s
    def head(s,src,dx=0,dy=0,rules=()):
        """Dán đầu vẽ trong heads.py; dx, dy: lệch khỏi chỗ đứng thường."""
        import heads
        c=heads.get(src).copy()
        if rules: c=dye(c,list(rules))
        hx,hy=warp(75,64); s.stamp(c,dx+int(round(hx-75-OX)),dy+int(round(hy-64))); return s
    def stamp(s,c,dx,dy):
        ys,xs=np.where(c[...,3]>.5); y,x=ys+dy,xs+dx; k=(y>=0)&(y<H)&(x>=0)&(x<W); s.a[y[k],x[k],:3]=c[ys[k],xs[k],:3]; s.a[y[k],x[k],3]=1
    def out(s):
        r=s.under.copy(); on=s.a[...,3]>0; r[on]=s.a[on]; put(r,s.over[...,3],None,s.over[...,:3]); return Image.fromarray((np.clip(r,0,1)*255).astype('uint8'))
def put(t,al,color,arr=None):
    al=np.asarray(al)[...,None]; c=arr if arr is not None else np.ones(t.shape[:2]+(3,))*color
    a0=t[...,3:]; a=al+a0*(1-al); t[...,:3]=np.where(a>1e-6,(c*al+t[...,:3]*a0*(1-al))/np.maximum(a,1e-6),0); t[...,3:]=a
# ---- đầu nhân vật (heads.py)
KING=[(190,255,.2,1,["#090b16","#1c2238","#3a4468","#8894c0"])]
def h_accor(f,rules=None,who='lord'):
    f.head(who,0,0,KING if rules is None else rules)
    if rules is None: streak(f)
def streak(f,dx=0,dy=0,c=("#7c88a8","#d6def0","#ffffff")):
    """Lọn tóc bạc của nhà vua."""
    p=[(78,46),(79,47),(80,48),(81,49),(82,50),(83,51),(84,52),(85,53)]; f.dots([(x+dx,y+dy) for x,y in p],c[1]); f.dots([(x+dx-1,y+dy) for x,y in p[1:]],c[2]); f.dots([(x+dx+1,y+dy+1) for x,y in p[2:7]],c[0])
def h_silke(f,rules=()): f.head('mage',0,0,rules)
def h_dean(f,rules=()): f.head('archer',0,0,rules)
def h_sisa(f,rules=()): f.head('cleric',0,0,rules)
BLUEHAIR=(190,255,.2,1)
def hair(*ramp): return [(*BLUEHAIR,list(ramp))]
# ---- thân người
def legs(f,pants,boots,w=8.5,spread=0,knee=None,boot_h=112):
    for sx,(x0,x1,x2) in ((-1,(70,68,66)),(1,(81,83,85))):
        x1+=sx*spread; x2+=sx*spread
        f.part(limb(x0,97,w+1.5,x1,111,w),pants,5)
        f.part(limb(x1,110,w-.5,x2,125,w-1),pants,5)
        t=(boot_h-111)/14; bx=x1+(x2-x1)*max(0,t)
        f.part([(bx-w*.55,boot_h),(bx+w*.55,boot_h),(x2+w*.5,124),(x2+w*.5+(5 if sx>0 else 2),128),(x2+w*.5+(5 if sx>0 else 2),131),(x2-w*.6-(0 if sx>0 else 2),131),(x2-w*.55,123)],boots,4)
        if knee: f.part(ell(x1,111,w*.52,w*.6),knee,4)
def torso(f,ramp,w=0,low=99,r=9,folds=0):
    f.part([(66-w,73),(84+w,73),(89+w,78),(86+w*.6,90),(87+w*.5,low),(64-w*.5,low),(65-w*.6,90),(62-w,78)],ramp,r,folds=folds)
def arm(f,p0,p1,p2,ramp,glove='skin',w=7,cuff=None):
    if p0[0]>75 and not POSE['grip'] and POSE['arm']: p1=spin(*p1,*p0,POSE['arm']); p2=spin(*p2,*POSE['piv'],POSE['arm'])
    elif p0[0]<=75 and not POSE['grip'] and POSE.get('back'): p1=spin(*p1,*p0,POSE['back']); p2=spin(*p2,*p0,POSE['back'])
    f.part(limb(*p0,w+1,*p1,w),ramp,4); f.part(limb(*p1,w,*p2,w-1),ramp,4)
    if cuff:
        t=.68; c=(p1[0]+(p2[0]-p1[0])*t,p1[1]+(p2[1]-p1[1])*t); f.part(limb(*c,w+1,*p2,w+.5),cuff,3)
    f.part(ell(*p2,w*.5),glove,3)
class grip:
    def __init__(s,k): s.k=k
    def __enter__(s): POSE['grip']=s.k
    def __exit__(s,*a): POSE['grip']=None
def cape(f,ramp,pts,hem=None,folds=.75):
    f.part(curve(pts),ramp,7,folds=folds)
    if hem: f.part(hem[1],hem[0],2)
