"""Chân dung 48x48 của bảy tướng theo thời đại, dựng từ chân dung gốc: thay nền, nhuộm tóc, mặc đồ thời mới.
    python3 tools/era/faces.py    -> assets/sliced/face_era<n>_<tướng>[_up]_0.png, face_king_0.png và tóc mới của Accor thời trung cổ
Xong thì chạy: python3 tools/slice_assets.py --pack-only"""
import os,sys,glob
HERE=os.path.dirname(os.path.abspath(__file__)); os.chdir(HERE)
from rig import *
from gear import *
from ascend import dye,hsv,POINTS
from scipy.ndimage import label
OUT=os.path.join(HERE,'..','..','assets','sliced')
BASE=dict(accor='accor',silke='mage',dean='archer',sisa='cleric',lucas='prince',rina='redhead',boren='veteran')
DUO=dict(accor=("#ffd24a","#58c8ff"),silke=("#d88aff","#ff6ad0"),dean=("#5affb0","#d8ff5a"),sisa=("#ffe07a","#ff8ac8"),lucas=("#5a9cff","#c8e4ff"),rina=("#ff4a6a","#ffb04a"),boren=("#ff9a2a","#ffe07a"))
BG={1:("#3a5a9a","#16264e"),2:("#b06a3c","#4a2430"),3:("#5a6470","#20262e"),4:("#3a2a8a","#0c0a2a"),5:("#4a1a6a","#0a0420")}
HAIR_K=["#090b16","#1c2238","#3a4468","#8894c0"]
def subject(who,name=None):
    """Tách nhân vật khỏi nền: loang từ hai góc trên và hai mép."""
    a=np.asarray(Image.open(f'{OUT}/face_{name or BASE[who]}_0.png').convert('RGBA'))/255.; a=a.copy(); c=a[...,:3]
    ref=np.median(np.concatenate([c[4:14,1:5].reshape(-1,3),c[4:14,43:47].reshape(-1,3)]) if who not in('dean','rina') else c[24:34,1:4].reshape(-1,3),0)
    near=np.abs(c-ref).max(2)<{'accor':.13,'silke':.11,'rina':.1,'boren':.1}.get(who,.15); near[:2]=True; near[:36,:2]=True; near[:34,46:]=True
    yy,xx=np.mgrid[0:48,0:48]; near&=~(((xx-23)/{'boren':16,'rina':13}.get(who,13))**2+((yy-24)/{'boren':21}.get(who,17))**2<1)      # không bao giờ khoét vào mặt
    l,_=label(near); edge=set(l[0])|set(l[:34,0])|set(l[:32,47]); m=np.isin(l,[i for i in edge if i]); m[36:]&=near[36:]; a[m]=0; return a
def ground(e,c,up):
    g=np.ones((48,48,4)); yy,xx=np.mgrid[0:48,0:48]; a,b=rgb(BG[e][0]),rgb(BG[e][1]); k=np.clip(np.hypot(xx-24,yy-20)/34,0,1); k=np.round(k*7)/7; g[...,:3]=a*(1-k[...,None])+b*k[...,None]
    rng=np.random.default_rng(e)
    if e==1: g[(xx//6+yy//6)%2==0,:3]*=.93
    if e==2:                                                              # buồm và nắng
        for x in(4,34): g[8:30,x:x+10,:3]=g[8:30,x:x+10,:3]*.6+rgb("#f0d8a8")*.4; g[4:40,x+5,:3]*=.6
    if e==3:
        for x,h in((0,20),(7,12),(34,10),(41,18)): g[h:,x:x+6,:3]*=.62; g[h+2::4,x+1:x+5:2,:3]=rgb("#ffd070")*.8
    if e==4:
        g[::6,:,:3]+=.05
        for x,h,q in((1,10,"#3ae8ff"),(8,18,"#ff3aa8"),(36,8,"#ff3aa8"),(43,16,"#3ae8ff")): g[h:,x:x+4,:3]*=.5; g[h:h+1,x:x+4,:3]=rgb(q); g[h:,x,:3]=rgb(q)*.7
    if e==5:
        for _ in range(38): x,y=rng.integers(0,48,2); g[y,x,:3]=rgb(["#ffffff","#a8c8ff","#ffb0e8"][rng.integers(3)])
    if up:
        for i in range(12):
            t=np.arctan2(yy-24,xx-24); g[(np.abs(((t-i*np.pi/6+np.pi)%(2*np.pi))-np.pi)<.07)&(np.hypot(xx-24,yy-24)>16),:3]=rgb(c)*.75+.15
    return g.clip(0,1)
def shoulders(f,ramp,trim='gold',c=None,plate=None):
    f.part([(-2,50),(-2,43),(6,38.5),(14,37),(19,41),(24,50)],ramp,5); f.part([(50,50),(50,42),(42,37),(33,36),(28,41),(23,50)],ramp,5)
    f.part([(15,38),(19,41),(23.5,48),(28,41),(32,37),(34,39),(28,50),(18,50),(12,39)],trim,2)
    if plate:
        for q in([(-2,44),(3,37),(11,37),(14,42),(9,48),(-2,49)],[(50,43),(45,36),(37,36),(34,41),(39,48),(50,49)]): f.part(q,plate,5)
    if c: f.glow([(23.5,43),(26,46),(23.5,49),(21,46)],c,1,3,close=True)
def fur(f,ramp='cream'): f.part(curve([(-2,44),(6,38),(14,38),(20,43),(24,46),(29,42),(35,37),(43,38),(50,43),(50,49),(38,45),(24,51),(9,45),(-2,50)]),ramp,4,folds=1.4)
def visor(f,c,y=21.5): f.part([(9,y-3),(33,y-3.4),(34,y+2.6),(22,y+3.4),(10,y+3)],["#06121c","#0c2434","#164a5c","#2c90a8","#a8f4ff"],3); f.glow([(11,y),(32,y-.3)],c,1.8,3)
def halo(f,c,y=4,rx=15): f.glow(ell(23,y,rx,3,40),c,1.4,3)
def horns(f,ramp='cream',k=1):
    f.part(curve([(9,12),(3,10),(1,3),(4,-3),(7,3),(12,7)]),ramp,3); f.part(curve([(37,11),(43,9),(46,2),(43,-3),(40,2),(34,6)]),ramp,3)
def crown(f,c,e):
    m={1:'gold',2:'gold',3:'black',4:'white',5:'gold'}[e]
    if e<4: f.part([(10,9),(8,0),(14,5),(18,-2),(23,4),(28,-2),(32,5),(38,0),(36,9),(23,6.5)],m,2); f.part(ell(23,5.4,1.6),[c]*5,1,line=False)
    else:
        for i in range(-2,3): f.glow([(23+i*6-1.4,6+abs(i)),(23+i*6,-4+abs(i)*3),(23+i*6+1.4,6+abs(i))],c,1,3,close=True)
def mane(f,ramp): f.part(curve([(33,14),(40,22),(41,30),(45,36),(39,38),(33,41),(33,30),(31,22)]),ramp,4,folds=1)
def lock(f):
    f.dots([(27,4),(28,5),(28,6),(29,7),(29,8),(30,9),(30,10),(30,11),(31,12),(31,13),(31,14),(31,15)],"#eef4ff"); f.dots([(28,4),(29,5),(29,6),(30,7),(30,8),(31,9),(31,10),(31,11)],"#aab8d8"); f.dots([(27,6),(28,8),(29,10),(30,13)],"#7888b0")
def face(who,e,up):
    c,c2=DUO[who]; a=subject(who); back,front=Fig(),Fig(); f=front; k=[]
    if who=='accor':
        ramp=[HAIR_K,HAIR_K,HAIR_K,["#0a1838","#1c3f8c","#3a78e0","#a8dcff"],["#2a4c9c","#5c9ce8","#b0dcff","#ffffff"]][e-1]; hair_=a.copy(); hair_[36:]=0; hair_=dye(hair_,[(190,255,.25,1,ramp)]); a[:36]=hair_[:36]; mane(back,ramp)
        if e==1: shoulders(f,'navy','gold',None,'steel'); 
        if e==2: shoulders(f,'red','gold'); fur(f)
        if e==3: shoulders(f,'grey','black',None,'black'); f.part(curve([(8,40),(16,36),(24,40),(33,35),(40,39),(32,46),(22,48),(12,45)]),'red',3,folds=.8); f.part([(34,22),(38,22),(38,30),(34,30)],'black',2); f.part(limb(35,30,1.6,22,35,1.4),'black',1)
        if e==4: shoulders(f,'dark','white',"#48e4ff",'white'); visor(f,"#48e4ff")
        if e==5: shoulders(f,'white','gold',"#58c8ff",'gold')
        lock(f)
        if e==1: f.part([(8,13),(23,9),(38,12),(38,15),(23,12),(8,16)],'gold',1.4); f.part(ell(22,11,1.8),["#1c6ab0"]*2+["#58c0ff"]*3,1,line=False)
        if e==2:
            for s in(-1,1):
                for i in range(5): x,y=23+s*(15-i*2.6),15-i*2.4; f.part(limb(x,y,2.4,*P(x,y,-90+s*(36-i*4),5),.8),'gold',1.4)
    if who=='silke':
        ramp=[None,None,["#1a0a30","#4c2478","#8c50c0","#d8a8f0"],["#06285a","#0e5c9c","#2cacdc","#c8fbff"],["#1a0c40","#4a24a0","#a060f0","#f4d0ff"]][e-1]
        if ramp: h_=a.copy(); h_[37:]=0; h_=dye(h_,[(240,320,.1,1,ramp)]); a[:37]=h_[:37]
        if e==1: shoulders(f,ICE_,'gold',"#6ae0ff"); f.part([(2,11),(12,5),(24,3),(36,5),(46,11),(24,9)],ICE_,3); f.part([(10,6),(17,-6),(24,-8),(30,-5),(37,6),(24,4)],ICE_,5); f.part([(10,4.4),(37,4.4),(37,7),(10,7)],'gold',1.4)
        if e==2:
            shoulders(f,'purple','brown'); f.part([(9,11),(38,9),(38,12),(9,14)],'brown',1.4)
            for x in(17,29): f.part(ell(x,10.5,5.4,4.8),'gold',3); f.part(ell(x,10.5,3.4,3),["#0a2a4a","#1c6ab0","#58c0ff","#c8f0ff","#ffffff"],2,line=False)
        if e==3: shoulders(f,'black','purple',None,'purple'); f.part(curve([(8,14),(10,5),(23,1),(36,5),(39,15)])+curve([(36,14),(33,7),(23,4),(13,7),(11,14)]),'black',2); f.part(ell(38,20,4.4,6),'pink',3); f.part(ell(38,20,2,3),'black',1); f.part(ell(8,20,3.4,5.4),'pink',3)
        if e==4: shoulders(f,'white','dark',"#ff4ab8",'white'); halo(f,"#38e8ff",4); [f.glow([(5+q,30),(5+q,34),(9+q,36)],"#ff4ab8",.8,2) for q in(0,)]; f.glow([(15,24),(17,24)],"#ff4ab8",1.4,2); f.glow([(25,24),(27,24)],"#ff4ab8",1.4,2)
        if e==5: shoulders(f,'void','gold',"#c86aff",'gold'); [f.part([(23+i*8-3,8+abs(i)),(23+i*8,-3+abs(i)*4),(23+i*8+3,8+abs(i))],'gold',2) for i in(-1,0,1)]; f.glow([(23,3),(25,7),(23,11),(21,7)],"#ff6ad0",1,3,close=True); f.glow([(15,24),(17,24)],"#ffb04a",1.4,2); f.glow([(25,24),(27,24)],"#ffb04a",1.4,2)
    if who=='dean':
        ramp=[R['navy'][1:],R['brown'][1:],R['camo'][1:],["#06121c","#12303c","#1f5a60","#48b09c"],["#063024","#0e6a4c","#1fc08c","#a8ffe0"]][e-1]; a=dye(a,[(75,175,.15,1,ramp)])
        if e==1: shoulders(f,'navy','gold'); f.part([(4,15),(20,12),(40,13),(40,15.4),(20,14.6),(5,17.4)],'gold',1.4)
        if e==2: shoulders(f,'green','cream',None,None); f.part(curve([(34,8),(42,-2),(49,0),(46,8),(38,12)]),'red',3); f.part([(6,15),(20,13),(40,13.6),(40,16),(20,15.4),(6,17.6)],'gold',1.4); [f.part(ell(3+i*3.4,42+i*1.6,1.6),'gold',1) for i in range(4)]
        if e==3:
            shoulders(f,'camo','olive',None,'olive'); f.part(ell(26,22.4,4.6),'black',2); f.glow(ell(26,22.4,1.6),"#ff3a3a",1,3,close=True); f.part(limb(30,22,1.6,38,20,1.6),'black',1)
            for x,y,q in((4,14,200),(10,6,250),(30,3,300),(39,12,330),(42,40,300),(6,40,240)): f.part(limb(x,y,3.6,*P(x,y,q,6),.8),['camo','green','olive'][x%3],1.4)
        if e==4: shoulders(f,'dark','green',"#3cffb0",'green'); visor(f,"#3cffb0",23)
        if e==5: shoulders(f,'void','gold',"#5affc8",'green'); f.glow([(23,4),(25,9),(23,14),(21,9)],"#c8ff5a",1,4,close=True); f.glow([(6,17),(22,14),(40,15)],"#5affc8",1,3)
    if who=='sisa':
        ramp=[None,["#5c6c8c","#a8b8d0","#dfe8f4","#ffffff"],["#5c6c7c","#a8b4c4","#dfe6ee","#ffffff"],["#0a4a38","#1c9a70","#6affc0","#e0fff4"],["#8a2c6a","#e06ab0","#ffb0dc","#ffffff"]][e-1]
        if ramp: 
            h,s,v=hsv(a); keep=np.zeros((48,48),bool); keep[12:38,14:29]=(h[12:38,14:29]<37)|(s[12:38,14:29]<.24); a=dye(a,[(26,62,.24,1,ramp)],keep)
        if e==1: shoulders(f,'white','gold',"#ff8ac8",None); halo(f,"#ffe07a",1,14); f.part([(9,12),(23,8),(37,11),(37,13.4),(23,10.4),(9,14.6)],'gold',1.3)
        if e==2: shoulders(f,'teal','cream'); f.part(curve([(9,12),(11,3),(23,0),(36,3),(38,11),(23,7)]),'white',4); f.part([(22,1.4),(24.6,1.4),(24.6,7.4),(22,7.4)],["#2cae6a"]*5,1,line=False); f.part([(20,3.2),(26.6,3.2),(26.6,5.6),(20,5.6)],["#2cae6a"]*5,1,line=False)
        if e==3: shoulders(f,'olive','camo',None,'olive'); f.part(curve([(6,13),(7,4),(20,-2),(38,1),(42,9),(30,8),(18,9)]),'olive',5); f.part(ell(15,6,3.4),'white',2,line=False); f.part([(14,3.6),(16,3.6),(16,8.4),(14,8.4)],["#1c9a5a"]*5,1,line=False); f.part([(12.6,5),(17.4,5),(17.4,7),(12.6,7)],["#1c9a5a"]*5,1,line=False)
        if e==4: shoulders(f,'white','dark',"#5affb0",'white'); visor(f,"#5affb0",23); halo(f,"#5affb0",2)
        if e==5:
            shoulders(f,'white','gold',"#ff8ac8",'gold'); halo(f,"#ffe07a",1); f.part([(10,12),(23,7),(37,11),(37,13.6),(23,10),(10,15)],'gold',1.3); f.glow([(23,4),(25,8),(23,12),(21,8)],"#ff8ac8",1,3,close=True)
            for s in(-1,1):
                for i in range(4): back.glow([P(23+s*12,34,-90+s*(38+i*16),4),P(23+s*12,34,-90+s*(33+i*16),20),P(23+s*12,34,-90+s*(40+i*16),30-i*2),P(23+s*12,34,-90+s*(46+i*16),18)],["#ffe07a","#ffb0e0"][i%2],1,2,close=True)
    if who=='lucas':
        if e==1: shoulders(f,'steel','gold',None,'steel'); f.part([(6,11),(-1,2),(2,-2),(10,6)],'gold',2); f.part([(40,10),(47,1),(44,-3),(36,5)],'gold',2)
        if e==2: shoulders(f,'black','gold',None,'steel'); f.part(curve([(4,13),(9,3),(23,-3),(37,3),(43,12),(24,8)]),'steel',5); f.part(curve([(26,1),(34,-8),(48,-4),(50,8),(42,4),(34,4)]),'red',3,folds=.8)
        if e==3: shoulders(f,'navy','white',None,'navy'); f.part(curve([(4,28),(3,12),(11,1),(25,-4),(39,2),(44,14),(42,31),(36,33),(36,16),(24,10),(10,14),(9,29)]),'navy',6); f.part([(6,8),(24,0),(41,7),(42,13),(24,6),(6,14)],["#0a2a4a","#1c6ab0","#58c0ff","#c8f0ff","#ffffff"],3); f.part([(21,-4),(26,-4),(26,2),(21,2)],'white',1,line=False)
        if e==4: shoulders(f,'navy','white',"#4aa8ff",'white'); f.part(curve([(4,26),(4,12),(11,2),(24,-3),(38,3),(43,13),(41,29),(36,31),(35,16),(24,12),(11,15),(9,27)]),'white',6); f.part([(21,8),(24,-8),(27,8)],'navy',2); visor(f,"#4aa8ff",18.5)
        if e==5: a=dye(a,[(30,50,.5,1,["#a87820","#f0c860","#fff0b0","#ffffff"])],np.pad(np.ones((26,18),bool),((14,8),(13,17)))); shoulders(f,'navy','gold',"#ff5ad8",'white'); horns(f,'white'); f.part([(9,13),(22,8),(38,12),(38,15),(22,11.4),(9,16)],'gold',1.4); f.glow([(22,7),(24,11),(22,15),(20,11)],"#ff5ad8",1,3,close=True)
    if who=='rina':
        ramp=[None,None,None,["#2a0828","#8a1c68","#e84aa8","#ffc0e4"],["#2a0418","#8a1040","#f0406a","#ffd0d8"]][e-1]
        if ramp: 
            keep=np.zeros((48,48),bool); keep[16:38,13:29]=hsv(a)[2][16:38,13:29]>.8; b=a.copy(); b[38:]=0; a[:38]=dye(b,[(335,16,.4,1,ramp)],keep)[:38]
        if e==1: shoulders(f,'navy','gold',None,'navy'); f.part([(9,12),(23,8),(37,11),(37,14),(23,11),(9,15)],'gold',1.4); f.part([(22,9),(16,-3),(22,3),(23.6,-5),(25,3),(31,-3),(26,9)],'gold',2)
        if e==2: shoulders(f,'white','red'); f.part(curve([(-4,15),(8,7),(23,-3),(38,6),(52,14),(38,13),(23,9),(8,14)]),'cream',7,folds=1); f.part([(8,12),(23,7),(38,11),(38,13.6),(23,9.8),(8,14.6)],'red',1.4,line=False)
        if e==3:
            shoulders(f,'black','dark',None,'dark'); f.part([(12,28),(21,30),(30,27),(30,35),(23,39.6),(16,38)],'black',4); f.part([(8,14),(23,10),(38,13),(38,16.4),(23,13.4),(8,17.6)],'red',1.4)
            for x in(16,27): f.part(ell(x,11,4.6,4),'black',2); f.glow([(x-1,11),(x+1,11)],"#5aff7a",1.8,3)
        if e==4: shoulders(f,'black','pink',"#ff3aa8",'dark'); f.part([(12,28),(21,30),(30,27),(30,35),(23,39.6),(16,38)],'black',4); f.glow([(14,33),(22,35),(29,32)],"#ff3aa8",.9,2); visor(f,"#3ae8ff",23)
        if e==5: shoulders(f,'red','gold',"#ff3a6a",'void'); f.part(curve([(16,12),(8,7),(5,-3),(11,1),(19,8)]),'gold',3); f.part(curve([(29,11),(37,6),(40,-4),(34,0),(26,7)]),'gold',3); f.part([(16,12),(23,8),(30,11),(23,16)],'gold',2); f.glow([(15,24),(17,24)],"#ff3a6a",1.4,2); f.glow([(25,24),(27,24)],"#ff3a6a",1.4,2)
    if who=='boren':
        if e==1: shoulders(f,'dark','gold',None,'gold'); f.part(curve([(8,16),(8,6),(16,-1),(24,-3),(32,0),(39,7),(38,17),(24,11)]),'dark',5); f.part([(22,-3),(26,-3),(25.6,13),(22.4,13)],'gold',1.4); horns(f)
        if e==2: 
            shoulders(f,'brown','steel'); fur(f,'brown'); f.part(curve([(5,19),(5,7),(14,-2),(24,-4),(34,-1),(42,8),(41,20),(35,13),(24,9),(12,13)]),'brown',6,folds=1.1)
            for x in(8,38): f.part(ell(x,2,4.4),'brown',3)
            for x in(17,29): f.part([(x-1.6,9),(x,14),(x+1.6,9)],'cream',1)
        if e==3: shoulders(f,'olive','black',None,'black'); f.part([(9,13),(23,8),(38,11),(38,16),(23,13),(9,18)],'red',2); f.part(curve([(37,12),(45,14),(48,22),(43,20),(37,17)]),'red',2); f.part([(11,18.6),(20,20),(20,25),(12,24)],'black',2); f.part([(22,20),(32,18.6),(31,24),(23,25)],'black',2); f.dots([(14,20),(15,20),(25,20),(26,20)],"#a8d8ff")
        if e==4: shoulders(f,'dark','gold',"#ffb02a",'gold'); f.part(curve([(6,26),(6,10),(14,1),(24,-2),(34,1),(42,10),(41,26),(36,24),(35,14),(24,10),(12,14),(11,24)]),'gold',5); f.glow([(24,21.5),(29,21)],"#ff3a2a",2.2,4); f.part([(21,-2),(27,-2),(26,8),(22,8)],'dark',2)
        if e==5:
            h,s,v=hsv(a); fire=["#5a1408","#c8441a","#ff8a2a","#ffe07a"]; b=dye(a,[(0,360,0,.2,fire)]); a[:42]=b[:42]
            shoulders(f,'void','gold',"#ff7a2a",'dark'); horns(f); f.part([(9,13),(23,8),(38,12),(38,15.4),(23,11.6),(9,16.4)],'gold',1.4); f.glow([(15,21.5),(18,21.5)],"#ff7a2a",1.4,2); f.glow([(25,21.5),(28,21.5)],"#ff7a2a",1.4,2)
    if up: crown(f,c,e)
    im=Image.fromarray((ground(e,c,up)*255).astype('uint8')); cut=lambda z:z.out().crop((OX,0,OX+48,48))
    im.alpha_composite(cut(back)); im.alpha_composite(Image.fromarray((a.clip(0,1)*255).astype('uint8'))); im.alpha_composite(cut(front)); im.putalpha(255); return im
ICE_=["#081c3a","#1c5a8c","#4cb0dc","#a8ecff","#ffffff"]
def king_hair():
    """Bộ hình đi bộ gốc của Accor: tóc xanh thành đen, chọn điểm xanh quanh khuôn mặt."""
    for p in glob.glob(f'{OUT}/battle_*lord_*.png')+glob.glob(f'{OUT}/map_*lord_*.png'):
        n=os.path.basename(p)
        if any(k in n for k in('_axe','_horse','demon')) : continue
        a=np.asarray(Image.open(p).convert('RGBA'))/255.; h,s,v=hsv(a); on=a[...,3]>.5; skin=on&(h>12)&(h<42)&(s>.2)&(s<.62)&(v>.78); yy,xx=np.mgrid[0:a.shape[0],0:a.shape[1]]; big='battle' in n
        blue=on&(h>195)&(h<250)&(s>.42); top=np.where(on.any(1))[0][0]
        l,m=label(skin,np.ones((3,3))); best=None
        if m:
            sz=[(l==i+1).sum()-(yy[l==i+1].mean()-top)*(1.2 if big else .8) for i in range(m)]; i=int(np.argmax(sz)); best=(xx[l==i+1].mean(),yy[l==i+1].mean())
        if '_back_' in n or not best: z=yy<top+(12 if 'great' in n else 10)
        else: r=16 if big else 7.5; z=(np.hypot(xx-best[0],yy-best[1])<r)&((yy<best[1]+(5 if big else 1.5))|('hurt' in n))
        if big and 'great' in n: z=np.ones(on.shape,bool)                     # giáp trắng: xanh nào cũng là tóc
        elif big:
            q=POINTS['lord'][n[12:-4].replace('hurt_0','last')]; z=(np.hypot(xx-q[0]-(2 if 'hurt' in n else 0),yy-q[1]-9)<(15 if 'hurt' in n else 14))&((yy<q[1]+18)|('hurt' in n))
        b=dye(a,[(195,250,.42,1,HAIR_K)],~(blue&z)); Image.fromarray((b.clip(0,1)*255).astype('uint8')).save(p)
def main():
    k=face('accor',1,False)
    for who in BASE:
        for e in(1,2,3,4,5):
            for up in((False,) if e==1 else (False,True)): face(who,e,up).save(f'{OUT}/face_era{e}_{who}{"_up" if up else ""}_0.png')
    # Accor lúc mới vào truyện: tóc đen lọn bạc, áo xanh, chưa đội vương miện
    a=subject('accor'); b=a.copy(); b[36:]=0; a[:36]=dye(b,[(190,255,.25,1,HAIR_K)])[:36]; bk,f=Fig(),Fig(); mane(bk,HAIR_K); shoulders(f,'navy','gold')
    lock(f)
    im=Image.fromarray((ground(1,"#ffd24a",False)*255).astype('uint8')); cut=lambda z:z.out().crop((OX,0,OX+48,48)); im.alpha_composite(cut(bk)); im.alpha_composite(Image.fromarray((a.clip(0,1)*255).astype('uint8'))); im.alpha_composite(cut(f)); im.putalpha(255); im.save(f'{OUT}/face_king_0.png')
if __name__=='__main__': main(); king_hair()
