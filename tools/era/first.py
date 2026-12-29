"""Tướng, lính và quái của thời đầu, cùng lính riêng của các thời sau. Mọi hình đều dựng bằng rig.py, không dùng ảnh ngoài.
    python3 tools/era/first.py heroes|troops|beasts|later|all [tên...]    -> assets/sliced/battle_<tên>_*.png và map_<tên>_*.png
    python3 tools/era/first.py sheet tên...                               -> /tmp/first.png để xem thử
Xong thì chạy: python3 tools/pack.py"""
import os,sys,glob,math
HERE=os.path.dirname(os.path.abspath(__file__)); ROOT=os.path.join(HERE,'..','..'); sys.path.insert(0,HERE); os.chdir(HERE)
import numpy as np
import poses,mount,lord,h2,h3,forms
from poses import *
from gear import *
from game_art import small,hop
from dye import dye
OUT=os.path.join(ROOT,'assets','sliced')
NAMES={'idle_0':'idle0','idle_1':'idle2','atk_0':'wind','atk_1':'raise','atk_2':'run','atk_3':'hit','atk_4':'follow','recover_0':'idle1','hurt_0':'hurt'}
FR=['idle0']
GREENSKIN=["#141c10","#3a4a2c","#6c8450","#9cb478","#ccdca8"]; BONE=["#3a3020","#8a7a58","#ccbf98","#f0e8cc","#ffffff"]; TAN=["#4a2414","#94583a","#cc8c5c","#f0bc88","#ffe4bc"]
MAROON=["#1c0408","#4c0c18","#861c28","#c03c3c","#f08a70"]; SAND_=["#4c3410","#94702c","#d0a850","#f0d48c","#fff4cc"]; FROST=["#0c2444","#2c6494","#6cb4dc","#b8e8fc","#ffffff"]
EMBER=["#1a0404","#5c1008","#b83410","#ff8a28","#ffe88a"]; GHOST=["#0e183e","#1c4c96","#3c98d8","#94dcfc","#f0ffff"]; JADE=["#04201c","#0c5444","#1c9c78","#6ce8b4","#e8fff0"]; GORE=["#1c0206","#5c0814","#a81428","#ec3c48","#ffb0a0"]
# ------------------------------------------------------------ đầu lính
def helm(f,ramp='steel',trim='gold',plume=None,eye=None,dx=0,dy=0,horn=None):
    """Mũ trụ kín: khe mắt, sống mũi, chùm lông hoặc sừng."""
    q=lambda *p:[(x+dx,y+dy) for x,y in p]
    if plume: f.part(curve(q((77,46),(72,34),(60,31),(50,38),(46,50),(54,46),(63,45),(70,50))),plume,4,folds=.8)
    if horn:
        for s in(-1,1): f.part(curve(q((76+s*13,55),(76+s*22,52),(76+s*26,42),(76+s*23,33),(76+s*32,42),(76+s*31,55),(76+s*15,61))),horn,3)
    f.part(curve(q((61,64),(60.4,54),(66,46),(76,43),(86,46),(91.4,54),(91,65),(85,72.6),(76.6,76),(67,72.6))),ramp,8)
    f.part(q((66,59),(76,60.6),(89.6,58.6),(89,63.4),(76.6,65.4),(66.6,63.6)),'black',1.4,line=False); f.part(q((75,45),(79,45),(78.4,72),(75.6,72)),trim,1.6)
    f.part(q((62,56),(76,58),(91,55.4),(91,58),(76,60.6),(62,58.6)),trim,1.2,line=False)
    for x in(82,84): f.dots(q((x,69),(x-12,69)),"#1a1c28")
    if eye: f.glow(q((69,61.6),(71,61.8)),eye,1.4,3); f.glow(q((82.6,61.8),(84.6,61.4)),eye,1.4,3)
def cowl(f,ramp,eye="#ff5a3a",dx=0,dy=0,mask=None,point=True):
    """Mũ trùm giấu mặt: trong bóng chỉ còn hai mắt; mask thì lộ mắt người trên khăn che."""
    q=lambda *p:[(x+dx,y+dy) for x,y in p]
    f.part(curve(q((60,75),(58,63),(60,51),(68,43),*([(79,37)] if point else [(77,42)]),(87,46),(92,56),(92,67),(88,76),(76,80))),ramp,8)
    f.part(curve(q((66,71),(65,61),(68.6,54),(76.6,51),(84.6,54),(87.6,61),(86.4,70),(77,75))),'black',3)
    if mask:
        f.part(q((67,57.6),(76,56),(86,57.6),(86,64),(67,64)),['#8a5030','#e8b088','#fbd9ac','#fbd9ac','#fff0d0'],2,line=False); f.dots(q((70,60),(71,60),(81,60),(82,60),(70,61),(71,61),(81,61),(82,61)),"#1a1018"); f.dots(q((70,60),(81,60)),eye)
        f.part(q((66.4,63.4),(76.6,65.4),(86.8,63.4),(85.6,70),(77,75),(67.4,70.6)),mask,3)
    else: f.glow(q((70,62),(72,63)),eye,1.6,4); f.glow(q((81,63),(83,62)),eye,1.6,4)
def plate(f,ramp,trim='gold',w=4):
    """Giáp ngực dày cho lính nặng."""
    torso(f,ramp,w,102,10); f.part([(60-w*.4,76),(91+w*.4,76),(94+w*.4,86),(86,97),(65,97),(57-w*.4,86)],ramp,7); f.part([(73.6,77),(77.6,77),(77,97),(74.2,97)],trim,1.4,line=False)
    f.part([(60,98),(91,98),(92,103),(59,103)],'brown',3); f.part([(70,97),(81,97),(81,104),(70,104)],trim,2)
# ------------------------------------------------------------ tay và món cầm
R2=((56,82),(47,92),(50,102)),((95,82),(104,92),(108,92))
def melee(sk,weapon,off=None,L=None,R_=None): return lambda f:forms.two(f,*sk,weapon,off,**({'L':L} if L else {}),**({'R_':R_} if R_ else {}))
def buckler(ramp,rim='steel',r=11): return lambda f,x,y:(f.part(ell(x-2,y,r),rim,4),f.part(ell(x-2,y,r*.72),ramp,4),f.part(ell(x-2,y,3),'gold',2))
def tower(ramp,rim='steel'):
    def g(f,x=48,y=98):
        p=[(x-14,y-22),(x,y-27),(x+14,y-22),(x+14,y+14),(x,y+28),(x-14,y+14)]; f.part(p,rim,5); f.part([(x+(u-x)*.72,y+(v-y)*.76) for u,v in p],ramp,6)
        f.part([(x-2,y-16),(x+2,y-16),(x+2,y+17),(x-2,y+17)],'gold',1.4,line=False); f.part([(x-8,y-6),(x+8,y-6),(x+8,y-2),(x-8,y-2)],'gold',1.4,line=False)
    return g
def halberd(f,x,y,a,s=0):
    t=T(x,y,a); f.part(t((-40,-1.8),(42,-1.8),(42,1.8),(-40,1.8)),'brown',2); f.part(t((26,-3),(23,-13),(30,-19),(42,-15),(40,-3)),'steel',4); f.part(t((27,3),(33,12),(39,3)),'steel',2); f.part(t((41,-3.4),(60,0),(41,3.4)),'steel',2); f.part(t((24,-3.6),(42,-3.6),(42,3.6),(24,3.6)),'gold' if s else 'dark',2)
def scythe(f,x,y,a,c="#7affd0"):
    t=T(x,y,a); f.part(t((-34,-1.8),(44,-1.8),(44,1.8),(-34,1.8)),'dark',2); f.part(curve(t((40,-2),(46,-14),(40,-28),(26,-38),(33,-24),(34,-10),(34,-2))),'steel',3); f.glow(t((43,-8),(40,-22),(30,-34)),c,1,3)
def rod(f,ramp,c,top='orb'):
    """Trượng dựng đứng, đầu là ngọc, sừng hoặc mặt trăng."""
    f.part(limb(110,44,3.4,110,134,3),ramp,2)
    if top=='horn': f.part(curve([(110,48),(100,44),(97,33),(102,25),(103,35),(110,41),(117,35),(118,25),(123,33),(120,44)]),BONE,3)
    if top=='moon': f.part(ell(110,37,11,a0=20,a1=340)+ell(113,37,7.6,a0=335,a1=25),'gold',2)
    f.glow(ell(110,36,3.6),c,1,7,close=True)
def draw_bow(ramp,sk,arrow='steel',scale=1):
    def h(f):
        b=curve([(98,36),(112,50),(117,67),(110,81),(117,95),(112,112),(98,126)]); f.part(b+[(x-3.8,y) for x,y in b][::-1],ramp,2)
        f.glow([(97,36),(65,84),(97,126)],"#e8f4ff",.5,1); f.part([(62,82.6),(120,80),(120,82),(62,84.6)],'cream',1); f.part([(118,77),(130,81),(118,85)],arrow,2); f.part([(60,80),(68,82),(68,85),(60,88)],'red',1.4)
        arm(f,(89,81),(100,83),(111,81),*sk); arm(f,(62,81),(50,86),(63,84),*sk)
    return h
# ------------------------------------------------------------ bảy tướng: thân ở forms.body1, thế chính của từng người
def swords(sk,s): return melee(sk,lambda f,x,y:sword(f,x,y,-58,48,4.4,'steel','gold','red' if not s else 'navy',2),lambda f,x,y:sword(f,x,y,204,38,4,'steel','gold','red' if not s else 'navy',2),L=((62,80),(52,87),(46,92)))
def accor(s):
    lord.WEAPON=lambda f,x,y,a:(sword(f,x,y,-60,50,5.4 if not s else 6,'steel','gold','navy',.6),f.glow(ell(*T(x,y,-60)((3,0))[0],1.6),"#58c8ff",1,3,close=True) if s else None)
    try: return lord.lord_axe(s)
    finally: lord.WEAPON=None
def silke(s):
    sk=(forms.ICE if s else 'purple','skin',7.5,'gold')
    def h(f):
        arm(f,(62,79),(51,86),(43,79),*sk); f.glow(curve([(38,72),(38,64),(42,56),(43,63),(47,60),(47,70),(43,75)]),"#ff7a1a" if not s else "#6ae0ff",1,6,close=True,core="#ffe07a" if not s else "#ffffff")
        with grip('hand'): rod(f,'brown' if not s else 'gold',"#c88aff" if not s else "#6ae0ff",'moon'); arm(f,(89,79),(99,87),(110,84),*sk)
    return forms.body1('silke',s,h,'main')
def sisa(s): return forms.body1('sisa',s,forms.hands('sisa','staff',1,s),'staff')
def dean(s): return forms.body1('dean',s,draw_bow('gold' if s else 'brown',('navy' if s else 'green','brown',7.5,'gold' if s else 'brown')),'main')
def lucas(s): return forms.body1('lucas',s,melee(('steel','brown',7.5,None),lambda f,x,y:mount.lance(f,x,y,-32,s),**forms.seat(1)),'lance')
def rina(s): return forms.body1('rina',s,swords(('navy','skin',8,'gold') if s else ('dark','skin',8,'red'),s),'main')
def boren(s): return forms.body1('boren',s,melee(('dark','black',9.5,'gold') if s else ('steel','brown',9.5,'dark'),lambda f,x,y:mount.axe(f,x,y,-60,s),L=((56,82),(46,93),(52,106)),R_=R2[1]),'axe')
# ------------------------------------------------------------ lính người thời đầu
def knight(ramp,cloth,trim='gold',eye=None,horn=None):
    f=Fig(); cape(f,cloth,[(62,74),(50,90),(44,110),(42,126),(56,130),(74,127),(92,130),(106,125),(102,104),(92,78)])
    legs(f,ramp,'dark',11.5,3,ramp,111); plate(f,ramp,trim,5)
    f.part([(61,102),(75,102),(73,116),(60,115)],ramp,4); f.part([(77,102),(91,102),(92,116),(79,116)],ramp,4)
    forms.two(f,ramp,'dark',10.5,trim,lambda f,x,y:lance_(f,x,y,cloth),L=((55,82),(46,93),(50,104)),R_=((97,82),(106,92),(110,92)))
    for x in(54,98): f.part(ell(x,79,11,9),ramp,5); f.part(ell(x,79,11,9,a0=10,a1=170)+ell(x,79,10,5.6,a0=170,a1=10),trim,2,line=False)
    tower(cloth,ramp)(f,45,100); helm(f,ramp,trim,None if horn else cloth,eye,horn=horn); return f
def lance_(f,x,y,cloth): t=T(x,y,-58); f.part(t((-40,-2),(34,-2),(34,2),(-40,2)),'brown',2); f.part(t((30,-4),(37,-4),(37,4),(30,4)),'gold',2); f.part(t((36,-2.4),(42,-7),(62,0),(42,7),(36,2.4)),'steel',3)
def halb(cloth,s=0):
    """Kích binh: giáp vảy, mũ có vành, kích hai tay."""
    f=Fig(); legs(f,'dark','brown',10,2,'steel',112); torso(f,cloth,3,101,9); f.part([(61,76),(90,76),(92,90),(84,97),(67,97),(59,90)],'steel',6)
    for y in(82,88): f.part([(61,y),(91,y),(90,y+1.6),(62,y+1.6)],'dark',1,line=False)
    f.part([(61,97),(90,97),(93,112),(76,108),(59,112)],cloth,4,folds=.6); f.part([(61,96),(90,96),(90,100),(61,100)],'brown',2)
    forms.two(f,cloth,'brown',9,'steel',lambda f,x,y:halberd(f,x,y,-58,s),L=((57,81),(50,92),(60,101)),R_=((94,81),(103,91),(107,91)))
    for x in(57,95): pauldron(f,x,79,8.6,7.4,'steel','gold' if s else None)
    helm(f,'steel','brown' if not s else 'gold',cloth); f.part(curve([(56,56),(66,52),(77,53),(88,51.6),(97,55),(88,58.6),(77,60),(66,59)]),'steel',2); return f
def rider_(cloth,coat='brown',flag=1):
    """Kỵ binh địch: ngựa nâu, giáp xích, mũ kín, thương dài."""
    f=Fig(); mount.rig.POSE['tilt']=0; g=mount.GAIT[FR[0]]; mount.horse(f,g,coat,'dark','black'); mount.barding(f,cloth,'steel',120,None); mount.bridle(f,'black','steel')
    f.part(curve([(62,60),(50,72),(40,88),(36,98),(50,97),(60,92),(68,80)]),cloth,5,folds=.8); f.part(limb(66,86,10,80,98,9),'dark',4); f.part(limb(80,97,8.5,78,114,7),'steel',4); f.part([(74,113),(82,113),(88,119),(74,119)],'black',2)
    h3.rider(f,'dark',0,0); f.part([(62,60),(82,60),(83,70),(72,80),(62,70)],cloth,5)
    forms.two(f,'dark','black',7.8,'steel',lambda f,x,y:mount.lance(f,x,y,-32,flag),None,**forms.seat(1))
    for x in(58,86): pauldron(f,x,64,7.4,6.4,'steel')
    helm(f,'steel','dark',cloth,None,-4,-14); return f
def duelist(cloth,s=0):
    """Kiếm khách địch: áo dài, mặt nạ sứ, kiếm cong."""
    f=Fig(); f.part(curve([(63,72),(52,84),(40,92),(30,104),(42,102),(54,100),(66,88)]),cloth,4,folds=.8); legs(f,'black','dark',8.5,2,None,114)
    f.part(curve([(64,94),(56,108),(53,120),(66,117),(76,110),(85,118),(98,120),(95,106),(87,94)]),cloth,6,folds=.8); torso(f,cloth,0,98); f.part([(66,74),(71,74),(85,96),(79,96)],'dark',2); f.part([(63,94),(88,94),(88,99),(63,99)],'black',2)
    melee((cloth,'dark',8,'dark'),lambda f,x,y:sword(f,x,y,-50,54,4.4,'steel','dark','black',3),L=((62,80),(53,89),(58,97)))(f)
    f.part(curve([(61,66),(59,55),(66,45),(77,42),(87,46),(92,56),(90.6,67),(76,72)]),'black',6); f.part(curve([(66,58),(76,54),(87,57),(86,66),(82,71),(76.6,74),(71,71),(67,66)]),'white',4)
    f.part([(69,61.6),(74,63),(73,64.6),(69,63.6)],'black',1,line=False); f.part([(79,63),(84.6,61.4),(84.6,63.6),(80,64.8)],'black',1,line=False); f.dots([(75,68),(76,69),(77,69),(78,68)],"#b02030"); f.part([(76,54),(77.6,54),(77,60)],'red',1,line=False)
    f.part(curve([(66,46),(72,34),(80,30),(78,40),(84,46)]),'black',3); f.part([(69,42),(82,41),(83,45),(69,46)],'red',1.6); return f
def thief():
    f=Fig(); f.part(curve([(66,72),(52,78),(40,90),(28,94),(38,102),(50,102),(60,96),(70,84)]),'black',4,folds=.8); legs(f,'black','dark',8.5,2,None,114); torso(f,'dark',0,99); f.part([(64,75),(87,75),(82,92),(69,92)],'black',4)
    f.part([(64,76),(68,74),(88,96),(84,99)],'purple',2); f.part([(63,95),(88,95),(88,99),(63,99)],'purple',2); f.part([(80,98),(86,98),(87,107),(80,107)],'brown',2)
    melee(('dark','black',7.6,'black'),lambda f,x,y:sword(f,x,y,-34,30,4.4,'steel','dark','black',2),lambda f,x,y:sword(f,x,y,160,28,4.2,'steel','dark','black',2),L=((62,80),(52,88),(46,94)))(f)
    cowl(f,'dark',"#c8a0ff",mask='purple',point=False); return f
def brute(paint='red'):
    """Cuồng chiến: ngực trần vẽ chiến văn, râu bện, rìu lớn."""
    f=Fig(); f.part(curve([(60,72),(50,86),(46,102),(56,106),(66,98),(76,100),(88,98),(98,106),(106,100),(102,86),(92,72)]),'brown',6,folds=1.2); legs(f,'brown','dark',10.5,3,None,113)
    f.part([(58,75),(94,75),(97,86),(88,101),(64,101),(55,86)],TAN,9); f.part(curve([(68,84),(75.6,87),(84,84),(83,88),(75.6,90.6),(69,88)]),TAN,2,line=False); f.part([(61,78),(66,77),(70,95),(65,95)],paint,1.4,line=False); f.part([(82,77),(87,77),(92,88),(88,92)],paint,1.4,line=False)
    f.part([(61,98),(91,98),(94,112),(84,108),(76,114),(68,108),(58,112)],'brown',4,folds=1); f.part([(62,97),(90,97),(90,101),(62,101)],'gold',2)
    melee((TAN,'brown',10.5,'brown'),lambda f,x,y:lord.axe(f,x,y,-58,0),L=((56,82),(45,92),(50,105)),R_=R2[1])(f)
    f.part(curve([(46,82),(48,72),(58,69),(68,74),(66,84),(56,87)]),'brown',4,folds=1.3)
    f.head('lucas',0,0,hair("#1c0c04","#5a2c10","#a05a24","#e09a58")); f.part(curve([(65,63),(66,71),(70,80),(76,90),(82,80),(87,71),(88,62),(82,67),(76,65.6),(70,67)]),['#1c0c04','#5a2c10','#a05a24','#d08840','#f0c080'],4,folds=1.1)
    f.part([(62,57),(76,54),(91,57),(91,60),(76,57),(62,60)],paint,1.6); return f
def caster(ramp,trim,eye,orbc,top='orb',bones=False,ragged=False):
    """Pháp sư địch: áo trùm giấu mặt, một tay phép, một tay trượng."""
    f=Fig(); h2.robe(f,ramp,None if ragged else trim,1,129,trim); torso(f,ramp,0,97); f.part([(65,94),(86,94),(86,98),(65,98)],trim,2)
    sk=(ramp,BONE if bones else 'skin',8,trim); arm(f,(62,79),(51,87),(43,80),*sk); f.glow(ell(42,70,4.6),orbc,1,7,close=True); ring3(f,42,70,9,9,orbc,.9,back=False)
    with grip('hand'): rod(f,'dark' if bones else 'brown',orbc,top); arm(f,(89,79),(99,87),(110,84),*sk)
    f.part(curve([(58,74),(67,70),(76,75),(85,70),(94,74),(88,84),(76,88),(64,84)]),ramp,4)
    if bones: cowl(f,ramp,eye); skullface(f,eye)
    else: cowl(f,ramp,eye)
    return f
def skullface(f,eye,dx=0,dy=0):
    q=lambda *p:[(x+dx,y+dy) for x,y in p]
    f.part(curve(q((67,60),(68.6,54),(76.6,51),(84.6,54),(86.6,60),(85,66),(82,69),(81,75),(72,75),(71,69),(68,66))),BONE,5); f.part(ell(72+dx,62+dy,2.9,3.2),'black',1,line=False); f.part(ell(81.4+dx,62+dy,2.9,3.2),'black',1,line=False)
    f.part(q((76.7,65),(78.4,69),(75,69)),'black',1,line=False)
    for x in(73.4,76,78.6): f.dots(q((x,72),(x,73)),"#3a3020")
    if eye: f.dots(q((72,62),(73,62),(81,62),(82,62)),eye)
def dragonrider(coat,cloth,rider=True,broken=False):
    """Rồng có cánh; có người thì ngồi trên lưng cầm thương."""
    f=Fig(); g=FR[0]; up={'idle0':0,'idle1':.4,'idle2':1,'idle3':.5,'wind':1.5,'raise':1.7,'run':-.5,'hit':-.9,'follow':-.2,'hurt':.6}.get(g,0); far=mount.shade(coat)
    def wing(x,y,r,k):
        tip=(x-34-up*3,y-46-up*9*k); f.part([(x,y),(x-10,y-24-up*8),tip,(x-44,y-18-up*5),(x-52,y+4-up*6),(x-36,y-2-up*2),(x-28,y+14-up),(x-16,y+4)],r,6); f.part(limb(x,y,5,x-10,y-24-up*8,4),r,3); f.part(limb(x-10,y-24-up*8,3.6,*tip,2),r,2)
        for e in((x-44,y-18-up*5),(x-36,y-2-up*2)): f.part(limb(x-10,y-24-up*8,2.4,*e,1.4),r,1.4)
    wing(88,82,far,.8)
    f.part(curve([(44,104),(30,112),(18,110),(8,98),(6,90),(14,98),(24,102),(38,94),(50,92)]),coat,5); f.part([(8,96),(-2,88),(10,82)],coat,2)
    for x0,x1 in((58,54),(92,96)): f.part(limb(x0,108,14,x1,122,8),coat,5); f.part([(x1-6,120),(x1+6,120),(x1+12,131),(x1-6,131)],coat,3); f.dots([(x1+8,130),(x1+11,130),(x1+4,130)],"#fff0c8")
    f.part(curve([(42,96),(44,112),(60,121),(82,120),(100,110),(106,94),(96,84),(72,88),(54,86)]),coat,11); f.part(curve([(62,116),(80,117),(98,108),(105,96),(100,112),(84,122),(66,121)]),'cream' if rider else 'grey',3,line=False)
    f.part(curve([(92,96),(98,78),(104,64),(112,58),(118,64),(114,76),(112,92),(104,106)]),coat,7); f.part(curve([(106,66),(108,55),(118,50),(130,56),(142,64),(143,70),(132,73),(120,73),(112,74)]),coat,6)
    f.part([(112,54),(100,42),(106,56)],BONE,2); f.part([(118,51),(110,37),(122,50)],BONE,2); f.dots([(122,59),(123,59),(124,60)],"#ffe45a"); f.dots([(139,64)],"#1a0808")
    if g in('hit','run','raise'): f.part([(122,71),(142,69),(136,82),(124,78)],'red',2); f.glow([(138,76),(142,77)],"#ff9a2a",2.4,6)
    for i in range(5): f.part([(96+i*3,88-i*7),(89+i*3,80-i*7),(99+i*3,82-i*7)],BONE,1.4)
    if rider:
        f.part([(58,84),(84,83),(86,94),(60,97)],cloth,4); f.part(limb(68,84,10,80,96,9),'dark',4); f.part(limb(80,95,8,77,110,7),cloth,4); f.part([(72,109),(81,109),(86,115),(72,115)],'black',2)
        h3.rider(f,cloth,0,0); f.part([(62,60),(82,60),(83,70),(72,79),(62,70)],'dark',5); forms.two(f,cloth,'dark',7.8,'gold',lambda f,x,y:mount.lance(f,x,y,-32,5 if broken else 1),None,**forms.seat(1))
        for x in(58,86): pauldron(f,x,64,7.4,6.4,cloth,'gold')
        helm(f,cloth,'gold',None,"#ffe45a",-4,-14,horn=BONE)
    if broken:                                                            # cánh gãy: chỉ còn khúc xương và ánh trăng rỉ ra
        f.part(limb(66,86,6,54,62,4.6),coat,4); f.part([(56,66),(44,60),(48,68),(40,72),(50,76),(46,84),(60,82)],coat,4); f.glow([(54,62),(48,54),(50,47)],"#a8e8ff",1.4,5); f.glow([(44,60),(38,54)],"#a8e8ff",1,4)
    else: wing(66 if rider else 74,86,coat,1)
    return f
# ------------------------------------------------------------ quái
def skeleton():
    f=Fig()
    for s,(x0,x1,x2) in((-1,(71,68,66)),(1,(81,84,86))): f.part(limb(x0,99,5,x1,112,4),BONE,2); f.part(ell(x1,112,3.6),BONE,2); f.part(limb(x1,113,4,x2,126,3.6),BONE,2); f.part([(x2-4,125),(x2+3,125),(x2+8,131),(x2-4,131)],BONE,2)
    f.part([(66,96),(85,96),(82,104),(75.5,106),(69,104)],BONE,3); f.part(limb(75.5,76,5,75.5,98,4.4),BONE,2)
    for i,w in enumerate((13,12.4,10.6,8.4)): y=79+i*4.6; f.part(curve([(75.5-w,y+1.6),(75.5-w*.5,y-1.4),(75.5,y),(75.5+w*.5,y-1.4),(75.5+w,y+1.6),(75.5+w*.5,y+1.8),(75.5,y+2.8),(75.5-w*.5,y+1.8)]),BONE,1.6)
    f.part([(64,97),(87,97),(90,113),(82,107),(76,115),(69,107),(61,112)],MAROON,3,folds=1)
    melee((BONE,BONE,4.6,None),lambda f,x,y:sword(f,x,y,-54,44,5.4,["#241c18","#5c5048","#94887c","#c4bcb0","#f0ece4"],'brown','brown'),buckler('brown','dark',12),L=((63,79),(53,88),(50,98)))(f)
    f.part(ell(62,79,5,4),'dark',3); f.part(ell(89,79,5,4),'dark',3); f.part(limb(76,72,5,76,77,5),BONE,2); skullface(f,"#ff5a3a"); f.part(curve([(63,56),(66,47),(76,43),(87,47),(90,56),(83,53),(76,51.6),(69,53)]),'dark',4); return f
def zombie():
    f=Fig(); legs(f,'brown',GREENSKIN,8.6,1,None,117); torso(f,'grey',0,101,folds=.8); f.part([(66,84),(74,82),(76,94),(68,97)],GORE,3); f.part([(64,98),(87,98),(89,112),(82,106),(77,113),(70,106),(62,110)],'brown',3,folds=1)
    q=POSE['arm']*.35; up=lambda x,y:(x,y-6+q*.2)
    f.part(limb(89,80,9,101,84,8),'grey',4); f.part(limb(*up(101,86),7,*up(116,80),6),GREENSKIN,3)
    for i in(-1,0,1): f.part(limb(*up(116,80),3,*up(123,79+i*4),1.6),GREENSKIN,1.4)
    f.part(limb(62,80,9,74,90,8),'grey',4); f.part(limb(74,90,7,96,89,6),GREENSKIN,3)
    for i in(-1,0,1): f.part(limb(96,89,3,103,89+i*4,1.6),GREENSKIN,1.4)
    f.part(curve([(64,59),(66,50),(76,46),(86,50),(88.6,59),(86,67),(81,73),(74,74),(68,69)]),GREENSKIN,7); f.dots([(71,60),(72,60),(71,61),(72,61),(80,60),(81,60),(80,61),(81,61)],"#1a1410"); f.dots([(71,60),(81,60)],"#ffe45a")
    f.part([(71,67),(83,66),(81,71),(74,71)],'black',1,line=False); f.dots([(73,67),(76,67),(79,67),(75,70),(80,70)],"#e8e0c0"); f.part(curve([(66,53),(72,45),(79,46),(76,50),(70,54)]),'black',2); f.part([(82,49),(87,53),(85,58)],GORE,1.4,line=False); return f
def watcher():
    """Mắt quỷ lơ lửng, xúc tu đung đưa."""
    f=Fig(); b=math.sin(POSE['ph'])*2; g=FR[0]; k={'hit':9,'run':5,'follow':4,'wind':-6,'raise':-4}.get(g,0); x,y=76+k,80+b; f.aura(x,y,46,42,"#a02a5a",.4)
    P_=["#1c0424","#4c1450","#8c3480","#c86ab0","#ffb8e0"]
    for i in range(11):
        a=i*32.7+8; s=math.sin(POSE['ph']*1.3+i)*9; f.part(curve([P(x,y,a-7,20),P(x,y,a+s*.4,31),P(x,y,a+s,43),P(x,y,a+s*1.3+7,47),P(x,y,a+s+6,37),P(x,y,a+7,22)]),P_,3)
    f.part(ell(x,y,26,25),P_,12); f.part(ell(x+3,y,19.6,19),["#6a2a4a","#e8b8c0","#fbe8e4","#ffffff","#ffffff"],10)
    for a in(150,190,230,120,260): f.part(limb(*P(x+3,y,a,19),1.6,*P(x+3,y,a+8,11),.8),'red',1,line=False)
    f.part(ell(x+8,y,10,11),GORE,5); f.part(ell(x+9.6,y,3.4,7.4),'black',2,line=False); f.dots([(x+5,y-5),(x+6,y-5),(x+5,y-4),(x+6,y-4)],"#ffffff"); f.part(curve([(x-20,y-13),(x-6,y-24),(x+10,y-24),(x+23,y-12),(x+8,y-17),(x-8,y-17)]),P_,3)
    if g in('hit','raise'): f.glow(ell(x+9.6,y,5),"#ff4a6a",1,9,close=True)
    return f
# ------------------------------------------------------------ ba dạng cuồng nộ và cận vệ hồn: lính cùng loại, nhuộm và thêm phụ kiện
def recolor(im,ramp,alpha=1):
    """Đổi cả hình sang một dải màu theo độ sáng: dùng cho hồn ma."""
    a=np.asarray(im)/255.; v=a[...,:3]@np.array([.3,.55,.15]); c=np.array([[int(h[i:i+2],16)/255 for i in(1,3,5)] for h in ramp]); b=a.copy(); x=[0,.22,.45,.7,1]
    for i in range(3): b[...,i]=np.interp(v,x,c[:,i])
    b[...,3]=a[...,3]*alpha; return Image.fromarray((b.clip(0,1)*255).astype('uint8'))
def infernal(f):
    for i in range(9): a=-150+i*15; f.glow([P(76,74,a-5,34),P(76,74,a+math.sin(POSE['ph']+i)*4,58+(i%2)*9),P(76,74,a+5,34)],["#ff5a1a","#ffb02a"][i%2],1,4,close=True,back=True,power=.6)
    return f
def garm_fury():
    f=infernal(knight('dark','red','gold',"#ffb02a",horn=BONE)); 
    for i in range(-2,3): f.glow([(76+i*6-2,47+abs(i)),(76+i*6.6,34+abs(i)*4),(76+i*6+2,47+abs(i))],"#ff8a1a",1,4,close=True)
    f.glow([(60,86),(72,92),(80,84),(92,90)],"#ff7a1a",1.2,4); return f
def morva_fury():
    F_=caster(MAROON,'gold',"#ffb0a0","#ff3a5a",'horn'); f=Fig(); f.aura(76,70,60,52,"#8a0a1c",.6)
    up={'wind':8,'raise':12,'hit':-8,'run':-4}.get(FR[0],math.sin(POSE['ph'])*3)
    for s in(-1,1): f.part([(76+s*8,84),(76+s*24,56-up),(76+s*52,36-up*1.6),(76+s*64,58-up),(76+s*54,58-up*.6),(76+s*50,76-up*.5),(76+s*36,70),(76+s*28,88)],GORE,6); f.part(limb(76+s*10,82,5,76+s*24,56-up,4),MAROON,2); f.part(limb(76+s*24,56-up,4,76+s*52,36-up*1.6,2),MAROON,2)
    on=F_.a[...,3]>0; f.a[on]=F_.a[on]; k=F_.over[...,3]>0; f.over[k]=F_.over[k]; f.glow(ell(76,30,9),"#ff3a4a",1,8,close=True,back=True); return f
def varkas_fury():
    f=caster(JADE,'gold',"#c8ffe8","#5affc0",'horn',True); f.aura(76,72,62,54,"#0c6a4c",.6)
    for i in range(7): a=-162+i*24; f.glow([P(76,58,a-4,26),P(76,58,a,46+(i%2)*7),P(76,58,a+4,26)],"#5affc0",1,4,close=True,back=True,power=.6)
    f.part([(64,50),(62,38),(69,45),(76.6,32),(84,45),(91,38),(89,50),(76.6,47)],'gold',3); return f
# ------------------------------------------------------------ lính riêng của các thời sau
def camel():
    f=Fig(); g=mount.GAIT[FR[0]]; C=SAND_; mount.horse(f,g,C,'brown',None,None,False); f.part(curve([(40,92),(30,98),(28,112),(34,108),(42,102)]),C,3); f.part(curve([(50,90),(56,76),(66,72),(74,80),(80,90)]),C,7)
    f.part(curve([(48,92),(46,110),(58,117),(74,113),(90,116),(98,106),(92,92),(72,90)]),'red',6,folds=.6); f.part([(47,107),(58,113),(74,109),(90,112),(97,104),(97,108),(90,117),(74,114),(58,118),(47,112)],'gold',1.6,line=False)
    f.part(limb(68,86,9,82,98,8),'white',4); f.part(limb(82,97,7,80,112,6),'white',3); f.part([(76,111),(84,111),(89,117),(76,117)],'brown',2); h3.rider(f,'white',0,0); f.part([(63,60),(68,59),(82,82),(77,84)],'red',2)
    forms.two(f,'white','brown',7.8,'red',lambda f,x,y:mount.lance(f,x,y,-32,1),None,**forms.seat(1)); turban(f,'white','red',-4,-14); return f
def turban(f,ramp,band,dx=0,dy=0,eye="#5a3010"):
    q=lambda *p:[(x+dx,y+dy) for x,y in p]
    f.part(curve(q((62,60),(64,72),(70,77),(76.6,79),(84,77),(89,71),(91,60),(76,52))),ramp,6); f.part(q((66,58),(88,58),(88,65),(66,65)),TAN,2,line=False)
    f.dots(q((71,60),(72,60),(71,61),(72,61),(81,60),(82,60),(81,61),(82,61)),"#1a1018"); f.dots(q((71,61),(81,61)),eye)
    f.part(curve(q((60,59),(59,50),(66,43),(76,40),(87,43),(93,50),(92,59),(84,56),(76,55),(68,56))),ramp,6,folds=.9); f.part(curve(q((60,57),(68,52),(77,51),(86,52.4),(92.6,57),(84,56.6),(76,55.4),(68,57))),band,2); f.part(ell(77+dx,50+dy,2.6),'gold',2); f.part(curve(q((62,58),(54,64),(48,74),(56,72),(63,66))),ramp,3,folds=.8)
def sandgun():
    f=Fig(); cape(f,SAND_,[(66,74),(54,88),(46,106),(44,122),(58,126),(74,122),(90,126),(100,118),(96,98),(88,78)]); legs(f,'white','brown',8.8,1,None,114); torso(f,SAND_,0,100); f.part([(64,76),(68,74),(88,95),(84,98)],'brown',2)
    for i in range(4): f.part(limb(67+i*4.6,78+i*4.8,2.6,65+i*4.6,82+i*4.8,2.6),'gold',1.2)
    f.part([(63,94),(88,94),(88,99),(63,99)],'red',2)
    with grip('gun'): arm(f,(89,80),(95,91),(88,95),SAND_,'brown',7.8,'red'); musket(f,80,93,-24,62,'brown','steel'); arm(f,(62,80),(56,92),(70,99),SAND_,'brown',7.8,'red')
    turban(f,SAND_,'red'); return f
def dancer():
    f=Fig(); V=["#2a0a34","#6a1c6c","#b4409c","#ec84cc","#ffd0f0"]; f.part(curve([(64,60),(48,66),(36,78),(28,94),(40,90),(52,84),(66,74)]),V,3,folds=1); legs(f,V,'gold',9,2,None,120); torso(f,TAN,-2,97); f.part([(64,75),(87,75),(85,86),(75.5,89),(66,86)],V,4); f.part([(64,95),(87,95),(91,112),(82,106),(76,118),(69,106),(60,112)],V,4,folds=1); f.part([(63,94),(88,94),(88,98),(63,98)],'gold',2)
    for i in range(5): f.part(ell(66+i*5,100,1.6),'gold',1)
    melee((TAN,TAN,6.8,'gold'),lambda f,x,y:scim(f,x,y,-52),lambda f,x,y:scim(f,x,y,196),L=((63,80),(52,86),(46,90)))(f)
    f.head('rina',0,0,hair("#0a0610","#241830","#4a3460","#8c74a8")); f.part([(66,65),(76,66.6),(87,65),(84.6,72),(76.6,76),(69,72)],V,3); f.part([(62,54),(76,50),(91,54),(91,57),(76,53),(62,57)],'gold',1.4); f.part(ell(76.6,53,2),'red',1.4); return f
def scim(f,x,y,a): t=T(x,y,a); f.part(t((-7,-1.6),(2,-1.6),(2,1.6),(-7,1.6)),'brown',2); f.part(t((3,-1.6),(18,-3),(32,-9),(42,-17),(38,-4),(26,5),(12,4),(3,2)),'steel',3); f.part(t((1,-4.4),(4,-4.4),(4,4.4),(1,4.4)),'gold',2)
def bear():
    """Gấu băng: thú đứng hai chân mặc giáp, vuốt lớn và rìu."""
    f=Fig(); W=FROST; legs(f,W,W,14,5,None,118); f.part(curve([(54,78),(48,92),(54,108),(68,115),(86,115),(99,106),(103,90),(96,77),(76,70)]),W,13); f.part(curve([(64,88),(76,84),(88,88),(89,104),(76,111),(64,104)]),'white',7,line=False); f.part([(57,98),(95,98),(96,104),(56,104)],'brown',3); f.part([(69,96),(83,96),(83,106),(69,106)],'steel',3)
    melee((W,W,13,None),lambda f,x,y:lord.axe(f,x,y,-58,0),L=((54,83),(43,93),(45,107)),R_=((98,83),(108,93),(112,92)))(f)
    for i in(-1,0,1): f.part(limb(44+i*4,110,2.6,43+i*4,116,1),'dark',1)
    for x in(54,98): f.part(ell(x,80,11,8),'steel',5)
    for x in(62,90): f.part(ell(x,46,6),W,4); f.part(ell(x,46.6,3),'pink',2,line=False)
    f.part(curve([(58,62),(59,51),(67,43),(76,41),(86,43),(93,51),(94,62),(88,72),(76,76),(64,72)]),W,10); f.part(curve([(68,64),(76,60),(86,63),(88,70),(80,75),(71,73)]),'white',5); f.part([(75,61),(83,61),(79,66)],'black',2); f.dots([(69,56),(70,56),(69,57),(70,57),(84,56),(85,56),(84,57),(85,57)],"#101828"); f.dots([(70,56),(85,56)],"#ffffff"); f.dots([(75,70),(76,71),(77,71),(78,70),(80,70),(81,71),(82,71)],"#203050")
    f.part([(66,54),(63,45),(67,44)],GORE,1,line=False); return f
def icewitch():
    f=Fig(); h2.robe(f,FROST,'white',1,130,'white'); 
    for i in range(7): x=54+i*7.4; f.part([(x,127),(x+3,137-(i%2)*3),(x+6,127)],FROST,2)
    torso(f,FROST,-1,97); f.part([(66,94),(85,94),(85,98),(66,98)],'steel',2); f.part(curve([(54,80),(60,71),(76,76),(92,71),(98,80),(88,86),(76,82),(64,86)]),'white',4,folds=1.4)
    arm(f,(62,79),(50,85),(43,77),FROST,TAN and 'white',7.4,'white'); forms.orb(f,42,67,'calm',1,6); 
    with grip('hand'): rod(f,'steel',"#a8f0ff"); [f.glow([P(110,36,a-9,5),P(110,36,a,15),P(110,36,a+9,5)],"#a8f0ff",1,2,close=True) for a in range(0,360,60)]; arm(f,(89,79),(99,87),(110,84),FROST,'white',7.4,'white')
    f.head('rina',0,0,hair("#5c7ca4","#a0c4e4","#dcf0fc","#ffffff")); f.part(curve([(60,60),(56,72),(55,86),(62,84),(65,70)]),VEILW,3,folds=.8); f.part(curve([(91,60),(95,72),(95,84),(89,82),(87,68)]),VEILW,3,folds=.8)
    for i in range(-2,3): f.part([(76+i*6-2.4,49+abs(i)*1.6),(76+i*7,34+abs(i)*5),(76+i*6+2.4,49+abs(i)*1.6)],FROST,2)
    return f
VEILW=["#5c7ca4","#a0c4e4","#dcf0fc","#ffffff","#ffffff"]
def legion(): 
    f=knight('steel','navy','gold'); f.part([(39,92),(51,92),(51,96),(47,96),(47,108),(43,108),(43,96),(39,96)],'white',1,line=False); return f
def trooper():
    f=Fig(); legs(f,'camo','black',10.5,2,'black',114); torso(f,'camo',3,101,9); f.part([(61,76),(90,76),(91,95),(60,95)],'olive',5)
    for x in(62,70,78,85): f.part([(x-2,87),(x+4,87),(x+4,95),(x-2,95)],'camo',2)
    f.part([(60,96),(91,96),(91,100),(60,100)],'black',2); f.part([(50,78),(58,72),(60,96),(51,98)],'olive',4)
    with grip('gun'):
        arm(f,(94,81),(100,92),(92,97),'camo','black',9.4); t=T(82,97,-12); f.part(t((-20,-4),(16,-5),(16,5),(-20,4)),'black',3)
        for k in(-3.4,0,3.4): f.part(t((16,k-1.3),(48,k-1.3),(48,k+1.3),(16,k+1.3)),'dark',1.4)
        f.part(t((40,-5.4),(45,-5.4),(45,5.4),(40,5.4)),'steel',2); f.part(t((-6,5),(8,5),(6,16),(-4,16)),'olive',3); f.part(curve(t((2,8),(-8,18),(-22,14),(-22,10),(-8,13),(0,4))),'gold',1.4)
        if POSE.get('fire'): f.glow([t((50,0))[0],t((62,-6))[0],t((58,0))[0],t((64,6))[0]],"#ffd24a",2,7,close=True)
        arm(f,(57,81),(52,93),(68,101),'camo','black',9.4)
    gasmask(f,'camo',"#ff9a3a"); return f
def gasmask(f,ramp,eye,dx=0,dy=0):
    q=lambda *p:[(x+dx,y+dy) for x,y in p]
    f.part(curve(q((63,60),(65,70),(71,76),(77,78),(84,76),(89,69),(90,60),(76,54))),'black',5); f.part(curve(q((58,59),(60,48),(68,42),(77,40.6),(87,43),(93.4,50),(95,59),(86,57),(76,57),(66,57.4))),ramp,7)
    for x in(70.6,83): f.part(ell(x+dx,63+dy,4.4),'steel',2); f.part(ell(x+dx,63+dy,3),[eye]*5,1,line=False); f.dots(q((x-1,62)),"#ffffff")
    f.part(q((72,68),(82,68),(84,75),(77,79),(70,75)),'dark',3); f.part(ell(77+dx,73.6+dy,3),'steel',2)
def biker():
    f=Fig(); h=dict(mount.rig.POSE); mount.rig.POSE['tilt']={'wind':-9,'raise':-14}.get(FR[0],0)
    for x in(38,120): h3.wheel(f,x,122,20)
    f.part(limb(120,122,4,104,88,5),'steel',2); f.part([(24,98),(50,94),(58,104),(40,108)],MAROON,4); f.part([(42,118),(62,106),(98,108),(100,122),(84,131),(56,129)],'dark',6)
    for x in(68,80): f.part([(x-5,110),(x+5,110),(x+5,125),(x-5,125)],'steel',3)
    f.part(limb(80,130,5,22,132,6),'steel',3); f.part(curve([(46,100),(60,94),(76,98),(86,86),(102,83),(111,91),(104,104),(84,108),(60,106)]),MAROON,7); f.part([(66,98),(96,92),(98,96),(68,102)],'gold',1.6,line=False)
    f.part(ell(112,88,5),'steel',3); f.glow(ell(114,88,2.4),"#ffe88a",1,7,close=True); f.part(limb(94,86,3,106,76,3),'black',1); 
    f.part(limb(66,92,12,84,98,9.5),'black',4); f.part(limb(84,97,9,78,117,7.5),'black',4); f.part([(73,115),(82,115),(89,122),(73,122)],'black',3); h3.rider(f,'black',0,0,dy=-15,dx=-2); f.part([(66,60),(81,60),(76,78),(70,78)],MAROON,4)
    for x in(60,88): f.part([(x-6,68),(x-3,58),(x,66),(x+3,57),(x+6,68)],'steel',2)
    kw=dict(L=((60,66),(62,78),(74,80)),R_=((87,66),(97,74),(103,74))); chain=lambda f,x,y:(sword(f,x,y,-50,40,6.6,'dark','steel','black',1),)
    forms.two(f,'black',TAN,8,'steel',chain,None,**kw); gasmask(f,MAROON,"#ffd24a",-2,-15); f.part(curve([(66,30),(60,18),(70,24),(74,12),(80,23),(88,15),(86,28)]),'red',3); mount.rig.POSE['tilt']=0; return f
def torch():
    f=Fig()
    for x in(48,58): f.part([(x-5,72),(x-3,66),(x+3,66),(x+5,72),(x+5,100),(x-5,100)],MAROON,4); f.part([(x-5,78),(x+5,78),(x+5,81),(x-5,81)],'gold',1,line=False)
    legs(f,'olive','black',10,2,None,114); f.part([(62,96),(89,96),(92,116),(60,116)],'olive',5); torso(f,'olive',2,101,9); f.part([(64,76),(68,76),(68,98),(64,98)],'black',1.4); f.part([(83,76),(87,76),(87,98),(83,98)],'black',1.4); f.part([(61,95),(90,95),(90,99),(61,99)],'black',2)
    with grip('gun'):
        arm(f,(92,81),(98,92),(90,97),'olive','black',9); f.part(curve([(58,96),(66,108),(78,106),(84,98),(81,96),(76,102),(68,103),(61,94)]),'black',1.6)
        t=T(82,96,-10); f.part(t((-14,-3),(24,-3),(24,3),(-14,3)),'dark',2.6); f.part(t((22,-4.6),(36,-3.6),(36,3.6),(22,4.6)),'steel',2.4); f.glow([t((39,0))[0],t((42,-1))[0]],"#ffb02a",3,5)
        if POSE.get('fire'): f.glow(curve(t((40,-2),(52,-8),(66,-10),(76,-2),(66,8),(52,7),(40,2))),"#ff7a1a",1,8,close=True,core="#ffe88a")
        arm(f,(59,81),(54,93),(70,100),'olive','black',9)
    gasmask(f,'olive',"#ff5a2a"); return f
def lancer2(): return rider_('navy','white',0)
def major():
    """Thiếu tá Gai: áo giáp gai, mặt nạ sắt, giáo ba cạnh."""
    f=Fig(); cape(f,'olive',[(62,74),(50,90),(44,110),(42,124),(56,128),(74,125),(92,128),(106,123),(102,104),(92,78)]); legs(f,'black','dark',11.5,3,'steel',112); plate(f,'dark','red',5); f.part([(60,102),(92,102),(94,114),(76,110),(58,114)],'olive',4)
    forms.two(f,'dark','black',10.5,'steel',lambda f,x,y:lance_(f,x,y,'red'),L=((55,82),(45,93),(52,105)),R_=((97,82),(106,92),(110,92)))
    for s,x in((-1,54),(1,98)):
        f.part(ell(x,79,11,9),'steel',5)
        for a in(-150,-120,-90,-60,-30): f.part([P(x,79,a-9,9),P(x,79,a,19),P(x,79,a+9,9)],'steel',2)
    helm(f,'dark','red',None,"#ff3a2a"); [f.part([(76+i*7-3,48+abs(i)*2),(76+i*9,34+abs(i)*5),(76+i*7+3,48+abs(i)*2)],'steel',2) for i in(-2,-1,0,1,2)]; return f
def warlord():
    """Quân phiệt Rục: áo choàng lính rách, mũ sọ, đại đao cháy."""
    f=Fig(); cape(f,MAROON,[(60,72),(46,88),(38,108),(32,126),(48,122),(58,131),(74,125),(92,131),(104,122),(112,126),(104,102),(92,76)]); legs(f,'black','black',11,3,'dark',110); plate(f,'black','gold',5); f.part([(60,74),(66,73),(90,98),(85,102)],'gold',2); f.part([(60,102),(92,102),(95,116),(82,110),(76,118),(68,110),(57,116)],MAROON,4,folds=.8)
    def big(f,x,y): t=T(x,y,-58); f.part(t((-14,-2),(4,-2),(4,2),(-14,2)),'brown',2); f.part(t((4,-4),(44,-9),(58,-2),(50,5),(4,4)),'dark',4); f.part(t((8,3),(50,4),(52,1),(8,1)),'steel',1.4,line=False); f.glow(t((8,-6),(24,-10),(44,-12),(58,-4)),"#ff7a1a",2,6); f.part(t((2,-7),(6,-7),(6,7),(2,7)),'gold',2)
    forms.two(f,'black','black',10.5,'gold',big,L=((55,82),(45,93),(50,105)),R_=((97,82),(106,92),(110,92)))
    for x in(54,98): f.part(ell(x,79,12,9),'black',5); f.part(curve([(x-11,72),(x-6,62),(x,70),(x+6,62),(x+11,72),(x,78)]),MAROON,3)
    skullface(f,"#ff5a2a"); f.part(curve([(60,60),(59,49),(66,41),(77,39),(88,41),(94,50),(92.6,60),(85,54),(76,53),(68,54)]),'black',7); f.part([(56,54),(76,49),(97,54),(97,58),(76,53.4),(56,58)],'black',2); f.part(ell(76.6,46,3.6),'gold',2); f.dots([(76,45),(77,45),(76,46),(77,46)],"#c02020"); return f
NIGHT=["#0a0420","#241450","#4a2c94","#8058d8","#d0b0ff"]
def librarian():
    """Thủ thư: áo dài dữ liệu, trang sách sáng bay quanh, gươm neon."""
    f=Fig(); c="#c86aff"; h2.robe(f,NIGHT,'white',0,129,'black'); torso(f,NIGHT,-1,98); f.part([(64,94),(87,94),(87,98),(64,98)],'white',2); f.glow([(75.6,100),(75.6,120)],c,1,3)
    for i,(x,y,a) in enumerate(((44,58,-20),(54,44,14),(36,78,10),(40,100,-12),(98,46,-16))): t=T(x,y+math.sin(POSE['ph']+i)*1.6,a) if x<95 else (lambda *p:[(98+u,46+v) for u,v in p]); f.part(t((-6,-4),(0,-2.6),(6,-4),(6,4),(0,5),(-6,4)),'white',2); f.glow(t((-4,0),(-1,1)),c,.8,2)
    melee((NIGHT,'white',8,'white'),lambda f,x,y:(f.part(T(x,y,-58)((-8,-2),(4,-2),(4,2),(-8,2)),'dark',2),f.glow(T(x,y,-58)((6,0),(50,0)),c,3.4,6)),lambda f,x,y:forms.book(f,x-4,y-6,c),L=((62,80),(52,88),(50,94)))(f)
    f.head('rina',0,0,hair("#5c5c7c","#a0a0c4","#dcdcf0","#ffffff")); f.part([(64,60),(88,60),(88,65),(64,65)],'black',2); f.glow([(66,62.4),(86,62.4)],c,1.6,3); return f
def moonlord(): return dragonrider(FROST,'white',True,True)
# ------------------------------------------------------------ bảng hình
def P1(kind):
    fr=FR[0]; b='idle0' if fr=='hurt' else fr; q={**base,**B[b],'ph':B[b].get('ph',0),'fire':fr=='hit','tilt':0,'dx':0,'dy':0}
    if kind=='bow': q=dict(poses.pose('dean5',b),tilt=0,dx=0,dy=0)
    if kind=='gun': q=dict(poses.pose('dean3',b),tilt=0,dx=0,dy=0)
    if kind=='staff': q=dict(poses.pose('sisa5',b),tilt=0,dx=0,dy=0); q['back']={'wind':16,'hit':-24,'raise':34,'follow':-14}.get(b,0); q['step']*=.4
    if kind=='pole': q.update({'wind':dict(arm=-20,wr=8),'hit':dict(arm=8,wr=44),'follow':dict(arm=16,wr=50),'raise':dict(arm=-48,wr=-6),'run':dict(arm=8,wr=36)}.get(b,{})); q['back']=0
    if kind in('horse','bike'): q.update(step=0,crouch=min(q['crouch'],2),lean=B[b].get('lean',0)*.3,back=0,piv=(85,66)); q.update({'wind':dict(arm=-26,wr=-6),'hit':dict(arm=14,wr=16),'run':dict(arm=16,wr=14),'follow':dict(arm=22,wr=24),'raise':dict(arm=-46,wr=-6)}.get(b,{}))
    if kind=='bike': q.update({'wind':dict(arm=-60,wr=-6),'hit':dict(arm=16,wr=50),'follow':dict(arm=36,wr=60)}.get(b,{}))
    if kind=='float': q.update(lean=0,step=0,crouch=0)
    if kind=='two': q['back']=B[b].get('back',0)
    if fr=='hurt': q.update(lean=-14,crouch=5,step=4,wind=-6,arm=q['arm']+(20 if kind not in('horse','bike') else 0))
    return q
HEROES=dict(lord=(lambda:accor(0),'one'),great_lord=(lambda:accor(1),'one'),mage=(lambda:silke(0),'staff'),sage=(lambda:silke(1),'staff'),archer=(lambda:dean(0),'bow'),sniper=(lambda:dean(1),'bow'),cleric=(lambda:sisa(0),'staff'),bishop=(lambda:sisa(1),'staff'),
 cavalier=(lambda:lucas(0),'horse'),paladin=(lambda:lucas(1),'horse'),samurai=(lambda:rina(0),'two'),swordmaster=(lambda:rina(1),'two'),halberd=(lambda:boren(0),'one'),sentinel=(lambda:boren(1),'one'))
def hunter():
    f=Fig(); cape(f,MAROON,[(66,76),(54,92),(48,118),(60,123),(74,119),(86,123),(98,116),(94,96),(86,78)]); legs(f,'brown','dark',8.6,0,None,112); torso(f,MAROON,0,101); f.part([(66,76),(85,76),(82,96),(69,96)],'brown',4); f.part([(63,95),(88,95),(88,99),(63,99)],'dark',2)
    draw_bow('dark',(MAROON,'dark',7.6,'brown'))(f); cowl(f,MAROON,"#ffb04a",mask='dark',point=False); return f
TROOPS=dict(general=(lambda:knight('steel','navy'),'pole'),general_red=(lambda:knight(["#1a1c24","#444a5c","#7c8498","#b8c0d0","#f4f8ff"],MAROON,'gold',"#ff6a3a"),'pole'),halberd_red=(lambda:halb(MAROON),'pole'),cavalier_red=(lambda:rider_(MAROON),'horse'),samurai_red=(lambda:duelist(MAROON),'two'),
 archer_red=(hunter,'bow'),mage_red=(lambda:caster(MAROON,'gold',"#ffd24a","#ff7a2a"),'staff'),assassin=(thief,'two'),berserker=(brute,'one'),dragon=(lambda:dragonrider(MAROON if 0 else 'red','dark'),'horse'))
BEASTS=dict(cultist=(lambda:caster(["#0e0816","#281a3c","#48305e","#745490","#b094cc"],'purple',"#d07aff","#b04aff",ragged=True),'staff'),lich=(lambda:caster('black','gold',"#7affc8","#5affc0",'horn',True),'staff'),skeleton=(skeleton,'one'),zombie=(zombie,'one'),watcher=(watcher,'float'),wyrm=(lambda:dragonrider(["#0c0814","#2c2038","#524066","#84709c","#c4b4dc"],'dark',False),'horse'),
 garm_fury=(garm_fury,'pole'),morva_fury=(morva_fury,'staff'),varkas_fury=(varkas_fury,'staff'),spirit=(lambda:knight('steel','navy'),'pole'))
LATER=dict(camel=(camel,'horse'),sandgun=(sandgun,'gun'),dancer=(dancer,'two'),bear=(bear,'one'),icewitch=(icewitch,'staff'),legion=(legion,'pole'),lancer2=(lancer2,'horse'),trooper=(trooper,'gun'),biker=(biker,'bike'),torch=(torch,'gun'),major=(major,'pole'),warlord=(warlord,'one'),librarian=(librarian,'one'),moonlord=(moonlord,'horse'))
ALL={**HEROES,**TROOPS,**BEASTS,**LATER}
FEET={**dict.fromkeys(('cavalier','paladin','cavalier_red','lancer2','camel'),146),'biker':143}   # hàng dưới cùng của khung, chân chạm mép
def draw(a):
    n,fr=a; FR[0]=forms.FR[0]='idle0' if fr=='hurt' else fr; fn,kind=ALL[n]; FR[0]=fr if fr!='hurt' else 'idle0'; keep=fr
    FR[0]=keep; q=P1(kind); FR[0]='idle0' if fr=='hurt' else fr; POSE.update(q)
    try: im=fn().out()
    finally: POSE.update(base); POSE.update(tilt=0,dx=0,dy=0)
    if n=='spirit': im=recolor(im,GHOST,.88)
    return a,im.crop((0,0,198,FEET.get(n,132)))
def make(names):
    jobs=[(n,f) for n in names for f in sorted(set(NAMES.values()))]
    with Pool(4) as p: im=dict(p.imap_unordered(draw,jobs,chunksize=3))
    for n in names:
        for old in glob.glob(f'{OUT}/battle_{n}_*.png')+glob.glob(f'{OUT}/map_{n}_*.png'):
            if os.path.basename(old).split(n+'_',1)[1].split('_')[0] in('idle','atk','recover','hurt','side','walk','back','raise','run'): os.remove(old)
        for g,f in NAMES.items(): im[n,f].save(f'{OUT}/battle_{n}_{g}.png')
        size=(26,27) if ALL[n][1] in('horse','bike') else (23,24)
        for i in range(4):
            for kind,f in(('idle',('idle0','idle2')[i%2]),('side',('run','idle2')[i%2])):
                z=np.asarray(im[n,f]).copy(); z[z[...,3]<200]=0; z=small(Image.fromarray(z),*size); (hop(z) if kind=='side' and i%2 else z).save(f'{OUT}/map_{n}_{kind}_{i}.png')
def sheet(names,fr=('idle0','hit')):
    with Pool(4) as p: im=dict(p.imap(draw,[(n,f) for n in names for f in fr]))
    W_=7; a=Image.new('RGBA',(198*W_,152*((len(names)*len(fr)+W_-1)//W_)),(70,90,110,255))
    for i,(n,f) in enumerate((n,f) for f in fr for n in names): a.alpha_composite(im[n,f],(i%W_*198,i//W_*152+150-im[n,f].height))
    a.save(os.environ.get('SHEET','/tmp/first.png'))
if __name__=='__main__':
    k,*r=sys.argv[1:]
    if k=='sheet': sheet(r)
    else: make(r or list({'heroes':HEROES,'troops':TROOPS,'beasts':BEASTS,'later':LATER,'all':ALL}[k]))
