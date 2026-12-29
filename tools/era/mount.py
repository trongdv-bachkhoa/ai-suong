"""Thú cưỡi của nhà vua cho sáu thời: bạch mã, kim giáp mã, sư tử, bạch hổ, ngựa máy, kỳ lân sao. Cùng rìu và thương của Accor.
Accor cưỡi thú = hình đi bộ của thời đó, bỏ chân, nhấc lên yên (POSE dx, dy) và đổi món trên tay (h1.WEAPON)."""
import math
import rig
from gear import *
import h1,lord
# góc (đùi, cẳng) so với phương thẳng đứng, dương là ra trước: hai chân sau rồi hai chân trước
STAND=[(-8,10),(8,-14),(-4,4),(8,-6)]
GAIT={'idle0':STAND,'idle1':STAND,'idle2':STAND,'idle3':STAND,'run':[(-38,-66),(-22,-52),(44,22),(66,48)],'hit':[(-48,-60),(-34,-48),(56,44),(74,66)],
 'follow':[(30,-16),(46,-2),(-26,-58),(-8,-44)],'wind':[(-26,-12),(-10,-34),(58,-34),(84,-12)],'raise':[(-28,-14),(-12,-36),(52,-44),(80,-20)]}
TILT={'wind':-17,'raise':-21,'follow':4}
ARMS={**{'idle%d'%i:dict(arm=-4,wr=-36) for i in range(4)},'wind':dict(arm=-26,wr=-6),'hit':dict(arm=14,wr=16),'run':dict(arm=16,wr=14),'follow':dict(arm=22,wr=24),'raise':dict(arm=-46,wr=-6)}
def down(x,y,a,l): a=math.radians(a); return x+math.sin(a)*l,y+math.cos(a)*l
def leg(f,x,y,g,ramp,foot,w=11,l1=18,l2=17,cat=False,trim=None,far=False):
    k=down(x,y,g[0],l1); e=down(*k,g[1],l2)
    f.part(limb(x,y,w,*k,w*.66),ramp,5); f.part(limb(*k,w*.64,*e,w*.5),ramp,4)
    if trim: f.part(limb(*down(*k,g[1],3),w*.8,*down(*k,g[1],10),w*.72),trim,3)
    a=g[1]*.8; q=lambda u,v:(e[0]+u*math.cos(math.radians(a))+v*math.sin(math.radians(a)),e[1]-u*math.sin(math.radians(a))+v*math.cos(math.radians(a)))
    if cat: f.part([q(-5,-3),q(4,-4),q(9,1),q(9,5),q(-5,5)],foot,3); 
    else: f.part([q(-3.4,-1),q(3.4,-1),q(5.6,6),q(-4,6)],foot,2)
    return e
def shade(r,k=.72): return ["#%02x%02x%02x"%tuple(int(int(c[i:i+2],16)*k) for i in (1,3,5)) for c in (R[r] if isinstance(r,str) else r)]
def horse(f,g,coat,hoof,mane,trim=None,tail=True):
    if tail: f.part(curve([(40,90),(28,94),(20,108),(18,126),(28,122),(36,110),(44,102)]),mane,4,folds=1)
    far=shade(coat); hips=[(50,106),(58,108),(94,106),(103,106)]
    leg(f,*hips[0],g[0],far,hoof,12,trim=trim and shade(trim)); leg(f,*hips[2],g[2],far,hoof,11,trim=trim and shade(trim))
    f.part(curve([(42,92),(37,102),(44,115),(58,119),(74,116),(94,117),(108,106),(108,91),(94,86),(68,91),(52,86)]),coat,11)
    leg(f,*hips[1],g[1],coat,hoof,14,trim=trim); leg(f,*hips[3],g[3],coat,hoof,12,trim=trim)
    f.part(curve([(90,98),(96,76),(108,60),(116,52),(122,55),(131,69),(139,79),(138,85),(131,87),(121,81),(116,90),(110,107)]),coat,8)
    f.part([(113,55),(113,43),(119,53)],coat,2)
    f.part([(108,57),(109,46),(114,54)],far,2)
    if mane: f.part(curve([(94,92),(91,76),(100,60),(110,49),(120,50),(121,60),(113,60),(108,72),(104,88)]),mane,3,folds=1)
    f.dots([(122,64),(123,64),(122,65),(123,65)],"#141020"); f.dots([(123,64)],"#ffffff"); f.dots([(136,80)],"#3a2a30")
def bridle(f,c='brown',bit='gold'):
    f.part([(114,72),(127,79),(126,81.4),(113,74.4)],c,1,line=False); f.part([(127,65),(130,67.5),(124,81),(121,79)],c,1,line=False)
    f.part(limb(126,79,2,100,86,1.6),c,1); f.part(ell(125.5,79.5,2.2),bit,2)
def barding(f,cloth,trim,low=124,crest='gold'):
    f.part(curve([(46,88),(40,104),(44,low-3),(58,low),(72,low-4),(86,low),(98,low-5),(103,106),(100,90),(74,88)]),cloth,8,folds=.45)
    f.part([(43,low-9),(58,low-5),(72,low-9),(86,low-5),(99,low-11),(98,low-6),(86,low),(72,low-4),(58,low),(44,low-4)],trim,2,line=False)
    if crest: f.part([(50,97),(58,97),(58,105),(54,110),(50,105)],crest,2); f.part([(53,99),(55,99),(55,106),(53,106)],cloth,1,line=False)
def m0(f,g):
    horse(f,g,'white','brown',"cream"); barding(f,'navy','gold'); bridle(f)
def m1(f,g):
    horse(f,g,'white','gold','red','gold'); barding(f,'red','gold',126)
    f.part(curve([(92,96),(97,80),(106,66),(114,72),(112,84),(110,104),(100,110)]),'gold',6)                    # giáp cổ
    for i in range(4): f.part([(97+i*3,92-i*7),(112+i*1.5,95-i*7),(112+i*1.5,97-i*7),(96.6+i*3,94-i*7)],'brown',1,line=False)
    f.part([(114,54),(122,54),(134,71),(137,78),(130,80),(120,68)],'gold',4); f.part([(118,55),(127,38),(123,57)],'steel',2)  # mặt nạ có sừng
    f.dots([(122,64),(123,64),(122,65)],"#141020"); bridle(f,'red')
    f.part(curve([(112,48),(104,36),(92,34),(84,42),(96,42),(104,52)]),'red',4,folds=.8)                         # chùm lông
    f.part(curve([(38,92),(46,85),(56,88),(56,100),(46,106),(38,102)]),'gold',5)
def cat(f,g,coat,belly,trim=None):
    far=shade(coat); hips=[(48,112),(56,114),(94,112),(103,112)]; o=dict(l1=15,l2=13,cat=True)
    leg(f,*hips[0],g[0],far,far,15,**o); leg(f,*hips[2],g[2],far,far,14,**o)
    f.part(curve([(40,98),(34,108),(42,122),(58,125),(76,121),(96,124),(111,114),(113,98),(98,91),(70,95),(52,92)]),coat,12)
    f.part(curve([(60,119),(76,117),(94,119),(92,124),(76,122),(62,125)]),belly,3,line=False)
    leg(f,*hips[1],g[1],coat,coat,18,trim=trim,**o); leg(f,*hips[3],g[3],coat,coat,16,trim=trim,**o)
def catface(f,coat,muzzle,eye="#ffd860",roar=False,dx=0,dy=0):
    q=lambda *p:[(x+dx,y+dy) for x,y in p]
    for x in(112,129): f.part(ell(x+dx,72+dy,4.6),coat,3); f.dots([(x+dx,72+dy),(x+dx+1,72+dy)],"#6a3a30")
    f.part(curve(q((110,74),(120,69),(131,73),(136,84),(134,94),(124,99),(113,95),(108,84))),coat,8)
    f.part(curve(q((118,86),(126,83),(136,86),(138,92),(132,97),(121,97),(116,92))),muzzle,4)
    f.part(q((126,83),(133,83),(130,88)),'black',2); f.dots(q((118,81),(119,81),(120,82),(131,80),(132,80)),eye); f.dots(q((118,80),(119,80),(120,81),(131,79),(132,79)),"#1a0c10")
    if roar: f.part(q((121,92),(134,92),(131,103),(124,103)),'red',3); f.part(q((122,92),(125,92),(123.5,97)),'white',1); f.part(q((130,92),(133,92),(131.5,97)),'white',1)
    else: f.dots(q((124,94),(125,95),(126,95),(127,94),(129,94),(130,95),(131,95),(132,94)),"#3a1418")
def m2(f,g,roar):
    f.part(curve([(42,102),(28,104),(16,96),(14,82),(18,82),(22,94),(32,99),(44,96)]),'gold',3); f.part(curve([(16,86),(8,80),(8,68),(16,62),(23,70),(22,82)]),'brown',4,folds=1)
    cat(f,g,LION,'cream'); barding(f,'navy','gold',127)
    M=[P(120,84,a,24 if i%2 else 30) for i,a in enumerate(range(0,360,18))]; f.part(M,MANE,9,folds=.9); M=[P(121,85,a,18 if i%2 else 23) for i,a in enumerate(range(9,369,24))]; f.part(M,'gold',6,folds=.9)
    catface(f,LION,'cream',"#40281a",roar); f.part([(110,69),(108,56),(115,62),(120,52),(125,62),(132,56),(131,69),(120,66)],'gold',3); f.part(ell(120,63,2),'red',2)
    f.part([(100,100),(114,108),(126,107),(124,112),(112,113),(98,106)],'gold',2)
LION=["#4a2408","#a05c1c","#dc9a40","#f8c878","#fff0c0"]; MANE=["#260a06","#5c1c0c","#9c3a14","#d86a24","#ffae58"]
def m3(f,g,roar):
    f.part(curve([(42,102),(26,108),(14,102),(8,88),(14,84),(18,96),(28,102),(44,96)]),'white',3)
    for x,y in((13,92),(18,101),(28,105)): f.part(limb(x-2,y-3,2.4,x+2,y+3,2.4),'black',1,line=False)
    cat(f,g,'white','white','black')
    for x,y,h in((42,100,12),(48,96,10),(104,96,14),(98,94,11),(110,102,10)): f.part([(x,y),(x+3,y+1),(x-1,y+h)],'black',1,line=False)
    f.part(curve([(52,92),(48,106),(54,121),(72,118),(90,121),(98,106),(94,92),(74,94)]),'dark',7)                # giáp thân
    f.part([(50,108),(97,108),(97,112),(50,112)],'black',2); f.part([(54,98),(64,98),(64,107),(54,107)],'black',2); f.part([(82,98),(93,98),(93,107),(82,107)],'black',2); f.part([(56,113),(62,113),(62,119),(56,119)],'red',2,line=False)
    f.part(curve([(100,100),(108,72),(118,64),(132,68),(140,84),(136,100),(122,106),(108,108)]),'white',9)
    catface(f,'white','white',"#48d8ff",roar)
    for a in((113,77,117,79),(114,87,109,85),(115,91,110,92),(134,78,130,77)): f.part(limb(a[0],a[1],1.6,a[2],a[3],2.2),'black',1,line=False)
    for x in(119,123,127): f.part([(x,70),(x+2,70),(x+1,76)],'black',1,line=False)
    f.part([(100,99),(108,104),(124,108),(123,113),(106,110),(98,105)],'red',2); f.part([(108,67),(128,64),(130,68),(109,72)],'black',2); f.glow([(126,65),(134,64)],"#ff3a3a",1.6,3)
def m4(f,g):
    c="#48e4ff"; o="#ff5a3a"
    for i in range(5): f.glow([(42-i*2,92+i*2),(24-i*3,98+i*5),(16-i,116+i*4)],o if i%2 else "#ff9a4a",2,3,back=True,power=.5)
    for i in range(7): f.glow([(98+i*3,86-i*5.4),(84+i*3,78-i*5.6),(72+i*4,82-i*6)],o if i%2 else "#ff9a4a",2,3,back=True,power=.5)
    horse(f,g,'white','dark',None,'dark',tail=False)
    f.part(curve([(50,90),(46,104),(56,117),(76,114),(94,116),(102,104),(98,90),(74,93)]),'dark',7)
    f.glow([(50,106),(62,111),(76,108),(94,111)],c,1.4,3); f.glow([(98,102),(104,84),(112,70)],c,1.4,3); f.glow([(44,96),(41,104),(46,111)],c,1.2,3)
    for x,y in((58,108),(103,106)): f.part(ell(x,y,5.5),'dark',3); f.glow(ell(x,y,2.6),c,1,3,close=True)
    f.part([(114,54),(122,54),(134,71),(128,75),(118,66)],'dark',3); f.glow([(119,63),(127,67)],c,2.6,4); f.part([(114,52),(110,38),(119,50)],'dark',2)
def m5(f,g):
    c="#8fd8ff"; v="#c86aff"; y="#ffd24a"
    f.aura(80,104,76,44,"#7a3cff",.5)
    for i in range(6): f.glow([(42,94+i),(26-i*2,92+i*6),(12+i*2,110+i*4),(8+i*3,122+i*2)],(v,c,y)[i%3],2.4,3,back=True,power=.5)
    for i in range(8): f.glow([(97+i*3,88-i*5.4),(82+i*3,80-i*6),(68+i*4,86-i*7)],(v,c,y)[i%3],2.4,3,back=True,power=.5)
    horse(f,g,STAR,'gold',None,'gold',tail=False)
    f.dots([(46,100),(52,95),(50,110),(63,113),(98,112),(106,98),(99,88),(108,76),(114,64),(127,75),(88,113),(59,98)],"#ffffff"); f.dots([(48,105),(103,92),(111,84),(119,72),(94,108)],c)
    f.part(curve([(56,89),(54,102),(64,110),(76,107),(88,109),(92,98),(88,89)]),'white',6,folds=.4); f.part([(54,101),(64,107),(76,104),(88,106),(92,98),(91,103),(88,110),(76,108),(64,111),(54,105)],'gold',1.5,line=False)
    f.part(curve([(92,98),(97,84),(105,74),(112,80),(111,102),(101,110)]),'gold',5); f.glow([(102,88),(106,94),(102,101),(98,94)],c,1,3,close=True)
    f.part([(114,54),(122,54),(131,68),(125,72),(118,65)],'gold',3); f.glow([(121,63),(125,65)],c,2.4,4)
    for q in([(119,54),(128,38),(142,32)],[(128,38),(127,28)],[(114,52),(114,36),(122,24)],[(114,37),(106,29)]): f.glow(q,y,2.4,3)
STAR=["#0a0626","#1e1458","#3a2c9c","#6a5ce0","#b8b0ff"]
# ---- vũ khí theo thời
def axe(f,x,y,a,e):
    if e<2: return lord.axe(f,x,y,a,e)
    t=T(x,y,a)
    if e==2:                                                              # đại phủ hoàng gia
        f.part(t((-28,-1.8),(44,-1.8),(44,1.8),(-28,1.8)),'brown',2); f.part(t((-31,-3),(-26,-3),(-26,3),(-31,3)),'gold',2)
        f.part(t((24,-3),(20,-14),(12,-21),(28,-27),(46,-23),(42,-12),(41,-3)),'steel',5); f.part(t((14,-20.6),(28,-26.6),(45,-22.6),(43,-18.6),(28,-22.6),(18,-17)),'gold',2,line=False)
        f.part(t((24,3),(20,12),(30,10),(41,16),(41,3)),'gold',3); f.part(t((22,-4),(43,-4),(43,4),(22,4)),'gold',3); f.part(ell(*t((32,0))[0],2.6),'red',2); f.part(t((43,-3),(56,0),(43,3)),'steel',2)
    elif e==3:                                                            # rìu phá cửa
        f.part(t((-24,-2.2),(38,-2),(38,2),(-24,2.4)),'black',2); f.part(t((-24,-2.4),(-8,-2.4),(-8,2.6),(-24,2.8)),'red',2); f.part(t((22,-3),(18,-16),(20,-21),(42,-18),(42,-3)),'steel',4); f.part(t((19,-19),(42,-16),(42,-18.6),(20,-21.6)),'white',1,line=False)
        f.part(t((22,3),(40,3),(33,18)),'dark',3); f.part(t((20,-4),(43,-4),(43,4),(20,4)),'black',3); f.part(t((24,-1),(39,-1),(39,1),(24,1)),'red',1,line=False)
    else:
        c,h=("#ff7a1a",'white') if e==4 else ("#8fd8ff",'gold')
        f.part(t((-26,-2),(44,-2),(44,2),(-26,2)),h,2); f.part(t((-29,-3.4),(-22,-3.4),(-22,3.4),(-29,3.4)),'dark' if e==4 else 'white',2)
        k=1 if e==4 else 1.2; f.glow(t((22,-6),(14*k,-22*k),(30,-27*k),(48,-21*k),(42,-6)),c,1,5,close=True); f.glow(t((24,6),(20,15*k),(32,18*k),(44,13*k),(40,6)),c,1,4,close=True)
        f.part(t((20,-6),(44,-6),(44,6),(20,6)),h,4); f.glow(ell(*t((32,0))[0],2.6),c,1,3,close=True)
        if e==5: f.glow(t((44,0),(58,0)),"#ffd24a",3,4)
def lance(f,x,y,a,e):
    t=T(x,y,-30); F_=[('navy','gold'),('red','gold'),('navy','gold'),('black','red'),None,None][e]
    if e==4: f.part(t((-40,-2),(10,-2),(10,2),(-40,2)),'dark',2); f.part(t((4,-7),(16,-3.6),(16,3.6),(4,7)),'white',3); return f.glow(t((16,-3),(44,-2),(62,0),(44,2),(16,3)),"#ff7a1a",1,5,close=True)
    if e==5:
        f.part(t((-46,-1.8),(10,-1.8),(10,1.8),(-46,1.8)),'gold',2); f.glow(t((-46,0),(-58,0)),"#ffd24a",2.6,4)
        f.glow(t((14,-4),(26,-12),(34,-4),(70,0),(34,4),(26,12),(14,4)),"#58c8ff",1,6,close=True); return f.part(t((6,-8),(16,-4),(16,4),(6,8)),'white',3)
    if e==3: f.part(t((-38,-1.8),(38,-1.8),(38,1.8),(-38,1.8)),'black',2); f.part(t((-4,-2.6),(10,-2.6),(10,2.6),(-4,2.6)),'red',2)
    else: f.part(t((-40,-1.6),(-8,-1.8),(-8,1.8),(-40,1.6)),'brown',2); f.part(t((-8,-7),(5,-3.4),(5,3.4),(-8,7)),'gold',4); f.part(t((5,-3),(40,-1.6),(40,1.6),(5,3)),'steel' if e<2 else 'gold',2.6)
    f.part(t((36,-2),(40,-6),(62,0),(40,6),(36,2)),'steel',3)
    if rig.POSE['arm']>0: return                                          # hạ thương xung phong thì cờ cuốn lại
    p=t((34,2),(30,22),(8,24),(12,14),(2,4)); f.part(curve(p),F_[0],3,folds=.7); q=t((24,8),(22,16),(16,14),(16,7)); f.part(q,F_[1],2,line=False)
# ---- ghép
def seated(e):
    pants,boot=[('black','brown'),('white','gold'),('white','black'),('grey','black'),('dark','white'),('white','gold')][e]
    def legs(f,*_,**__):
        f.part(limb(76,99,12,90,110,10),pants,5); f.part(limb(90,109,9.5,86,125,8),pants,4); f.part([(82,116),(91,116),(90,126),(96,130),(95,133),(81,133)],boot,3)
    return legs
def king(e,kind,fr):
    """kind: 'axe' đi bộ cầm rìu, 'horse' cưỡi thú cầm thương."""
    base=(lambda:lord.lord_axe(e)) if e<2 else getattr(h1,'accor%d'%e); mods=(h1,lord); keep=[m.legs for m in mods]
    for m in mods: m.WEAPON=lambda f,x,y,a:(axe if kind=='axe' else lance)(f,x,y,a,e)
    try:
        if kind=='axe': return base()
        lean=rig.POSE['lean']; wind=rig.POSE['wind']; g=GAIT[fr]; roar=fr in('wind','hit','raise'); cat_=e in(2,3)
        if cat_: g=[(a*.9,b*.9) for a,b in g]
        rig.POSE.update(ARMS.get(fr,{}),lean=0,step=0,crouch=0,back=0,piv=(89,80),tilt=TILT.get(fr,0)*(.75 if cat_ else 1)); bob=rig.POSE['ph']; rig.POSE.update(dy=0,dx=0)
        for m in mods: m.legs=seated(e)
        def start():
            f=Fig0(); [m0,m1,m2,m3,m4,m5][e](f,g,*([roar] if cat_ else [])); up={'idle1':.7,'idle2':1.2,'idle3':.7}.get(fr,0)
            rig.POSE.update(lean=lean*.45,dx=-7,dy=(-10 if cat_ else -15)+up); return f
        h1.Fig=lord.Fig=start
        return base()
    finally:
        for m,k in zip(mods,keep): m.legs=k; m.WEAPON=None; m.Fig=Fig0
        rig.POSE.update(dx=0,dy=0,tilt=0)
Fig0=rig.Fig
