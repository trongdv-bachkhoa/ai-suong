"""Hình theo thế đánh cho sáu tướng (Lucas, Dean, Silke, Sisa, Rina, Boren) và lớp trang sức khi thăng bậc thời đại.
    python3 tools/era/forms.py variants 12345   -> assets/era/v1..v5.png + quân bản đồ
    python3 tools/era/forms.py crests 2345      -> assets/era/u2..u5.png + quân bản đồ sau thăng bậc
Mỗi thế = thân của thời đó + HOOK (tay và món cầm khác) + DRESS (đồ mặc thêm) + nhuộm lại vải.
Xong thì chạy: python3 tools/pack.py"""
import os,sys
HERE=os.path.dirname(os.path.abspath(__file__)); ROOT=os.path.join(HERE,'..','..'); os.chdir(HERE)
import json
from poses import *
from gear import *
import poses,mount,lord
from game_art import small,hop,BIG
from dye import dye
OUT=os.path.join(ROOT,'assets','sliced')
# thế có hình riêng ở từng thời; thế còn lại dùng hình gốc của thời đó
ROWS={1:['lucas_sword','lucas_axe','dean_far','dean_quick','dean_knife','silke_bolt','silke_calm','sisa_light','rina_draw','boren_lance','boren_sword'],
 2:['lucas_sword','lucas_axe','dean_far','dean_knife','silke_bolt','silke_calm','sisa_staff','rina_flow','boren_lance','boren_sword'],
 3:['lucas_sword','lucas_axe','dean_quick','dean_knife','silke_bolt','silke_calm','sisa_staff','rina_flow','boren_lance','boren_sword'],
 4:['lucas_sword','lucas_axe','dean_quick','dean_knife','silke_fire','silke_calm','sisa_staff','rina_flow','boren_lance','boren_sword'],
 5:['lucas_sword','lucas_axe','dean_far','dean_knife','silke_fire','silke_bolt','sisa_light','rina_flow','boren_lance','boren_sword']}
CREST=['accor','silke','dean','sisa','lucas','rina','boren','accor_horse']
ACC=dict(accor="#58c8ff",lucas="#4aa8ff",dean="#3cffb0",silke="#c86aff",sisa="#ff8ac8",rina="#ff3a6a",boren="#ff9a2a")
MINT=["#0a3a24","#1c9a5a","#5af0a0","#c8ffe0","#ffffff"]
FIRE=["#33060a","#8a1810","#d8441c","#ff9a3a","#fff0a0"]; ICE=["#081c3a","#1c5a8c","#4cb0dc","#a8ecff","#ffffff"]; BOLT=["#2a2006","#7a5c0c","#d8a81c","#ffe45a","#ffffd8"]; NIGHT=["#080612","#1c1638","#3c3070","#7a68c0","#c8b8ff"]
MAG=dict(fire=(FIRE,"#ff7a1a","#ffe07a"),bolt=(BOLT,"#ffe14a","#8ad8ff"),calm=(ICE,"#6ae0ff","#e8fbff"))
# ---------------------------------------------------------------- món cầm
def blade(f,x,y,a,e,c,L=44,big=False):
    k=1.35 if big else 1
    if e<2: sword(f,x,y,a,L*k,5*(1.7 if big else 1),'steel','gold','brown')
    elif e==2: sword(f,x,y,a,L*k,4.6*(1.8 if big else 1),'steel','gold','red',1.4)
    elif e==3:
        sword(f,x,y,a,L*.86*k,6*(1.6 if big else 1),'dark' if not big else 'steel','black','black',.5); t=T(x,y,a); f.part(t((6,-1),(L*.7*k,-1.6),(L*.7*k,-.4),(6,.4)),'red',1,line=False)
    else: saber(f,x,y,a,c,L*(1.2 if e==5 else 1.06)*k,(4 if e==5 else 3)*(1.9 if big else 1),'white' if e==4 else 'gold')
def spear(f,x,y,a,e,c):
    t=T(x,y,a)
    if e==4: f.part(t((-40,-2),(14,-2),(14,2),(-40,2)),'dark',2); f.part(t((8,-6),(18,-3),(18,3),(8,6)),'white',3); f.glow(t((18,-3),(44,-2),(60,0),(44,2),(18,3)),c,1,5,close=True); return
    if e==5: f.part(t((-46,-2),(14,-2),(14,2),(-46,2)),'gold',2); f.glow(t((16,-4),(28,-11),(36,-4),(68,0),(36,4),(28,11),(16,4)),c,1,6,close=True); return
    f.part(t((-42,-1.8),(38,-1.8),(38,1.8),(-42,1.8)),'black' if e==3 else 'brown',2); f.part(t((34,-3.4),(39,-3.4),(39,3.4),(34,3.4)),'gold' if e<3 else 'red',2)
    f.part(t((38,-2.4),(44,-7),(66,0),(44,7),(38,2.4)),'steel',3)
def shield(f,x,y,e,c,s=0):
    """Khiên tháp của thế Thủ Thành."""
    p=[(x-14,y-22),(x,y-26),(x+14,y-22),(x+14,y+12),(x,y+26),(x-14,y+12)]; q=[(x+(u-x)*.7,y+(v-y)*.74) for u,v in p]
    if e==4: f.part(p,'dark',5); f.glow(p+[p[0]],c,1.4,4); f.glow(q+[q[0]],c,.8,2); f.part(ell(x,y-2,5),'gold',3); f.glow(ell(x,y-2,2.4),c,1,3,close=True); return
    f.part(p,['steel','gold','gold','black',None,'gold'][e if e else s],5); f.part(q,['navy','red','brown','olive',None,'void'][e if e else s],6)
    if e==3: f.part([(x-9,y-13),(x+9,y-13),(x+9,y-7),(x-9,y-7)],["#0a2a4a","#1c6ab0","#58c0ff","#c8f0ff","#ffffff"],2); f.part([(x-9,y),(x+9,y),(x+9,y+4),(x-9,y+4)],'white',1,line=False)
    elif e==5: f.glow([(x,y-14),(x+7,y-2),(x,y+12),(x-7,y-2)],c,1,6,close=True)
    else: f.part([(x-2,y-15),(x+2,y-15),(x+2,y+14),(x-2,y+14)],'gold',1.4,line=False); f.part([(x-8,y-6),(x+8,y-6),(x+8,y-2),(x-8,y-2)],'gold',1.4,line=False)
def longbow(f,s,c):
    f.part(curve([(98,34),(113,50),(118,68),(110,80),(118,94),(113,114),(98,128)]),'brown',1) if 0 else None
    b=curve([(98,34),(113,50),(118,68),(110,81),(118,94),(113,114),(98,128)]); f.part(b+[(x-3.6,y) for x,y in b][::-1],'gold' if s else 'brown',2)
    f.glow([(97,34),(64,84),(97,128)],"#e8f4ff",.5,1); f.part([(62,82.6),(120,80),(120,82),(62,84.6)],'cream',1); f.part([(118,77),(130,81),(118,85)],'steel',2); f.part([(60,80),(68,82),(68,85),(60,88)],'red',1.4)
def crossbow(f,x,y,a,s):
    t=T(x,y,a); f.part(t((-20,-2),(24,-2.6),(24,2.4),(-6,3),(-20,8)),'brown',3); f.part(curve(t((18,-21),(27,-12),(29,0),(27,12),(18,21)))+curve(t((14,21),(23,11),(25,0),(23,-11),(14,-21))),'gold' if s else 'steel',2)
    f.glow(t((16,-20),(-2,0),(16,20)),"#e8f4ff",.5,1); f.part(t((0,-4),(32,-3.4),(32,-1.8),(0,-2)),'cream',1); f.part(t((31,-5.4),(39,-2.6),(31,.2)),'steel',1.6); f.part(t((-4,3),(0,3),(0,10),(-4,10)),'dark',1.6)
def smg(f,x,y,a,e,c):
    t=T(x,y,a); r='white' if e==4 else 'black'
    f.part(t((-12,-4),(12,-4),(12,3),(-12,3)),r,3); f.part(t((12,-2.4),(24,-2),(24,1),(12,1.4)),'dark',1.6); f.part(t((-2,3),(3,3),(4,14),(-1,14)),'dark',2); f.part(t((-11,2),(-7,2),(-8,9),(-12,9)),'dark',1.6)
    if e==4: f.glow(t((-8,-1),(20,-.6)),c,1.2,3)
    else: f.part(t((-6,-7),(6,-7),(6,-4),(-6,-4)),'red',1.4)
def orb(f,x,y,kind,e,r=5):
    ramp,c,c2=MAG[kind]
    if kind=='fire':
        f.glow(curve([(x-r,y+2),(x-r*.9,y-r),(x-1,y-r*2.6),(x+1,y-r*1.4),(x+r*.9,y-r*2),(x+r,y),(x,y+r)]),c,1,6,close=True,core=c2)
    elif kind=='bolt':
        f.glow(ell(x,y,r*.7),c,1,6,close=True)
        for a in (20,140,260): p=P(x,y,a,r*1.2); q=P(x,y,a+24,r*1.9); f.glow([(x,y),p,q,P(x,y,a,r*2.8)],c2,.9,3)
    else:
        f.glow([P(x,y,-90,r*1.8),P(x,y,0,r*.9),P(x,y,90,r*1.8),P(x,y,180,r*.9)],c,1,6,close=True)
        for a in (30,150,210,330): f.glow([P(x,y,a,r*1.3),P(x,y,a,r*2)],c2,.8,2)
def staff_(f,e,c,s=0):
    f.part(limb(110,42,3,110,136,3),'gold' if e in(1,5) else 'brown' if e==2 else 'white',2)
    if e==3: f.part([(104,28),(116,28),(116,44),(104,44)],'white',3); f.part([(108.6,31),(111.4,31),(111.4,41),(108.6,41)],'red',1,line=False); f.part([(105.4,34.6),(114.6,34.6),(114.6,37.4),(105.4,37.4)],'red',1,line=False)
    elif e==2: f.part(ell(110,36,9)+ell(110,36,6)[::-1],'gold',2); f.glow(ell(110,36,3.4),"#ffd84a",1,7,close=True)
    else: f.part(ell(110,38,12)+ell(110,38,8.6)[::-1],'gold' if e!=4 else 'white',2); f.glow([(110,28),(113.4,38),(110,48),(106.6,38)],c,1,6,close=True); f.glow(ell(110,38,14.5),c,.8,3)
def book(f,x,y,c):
    f.part([(x-13,y-6),(x,y-2),(x+13,y-6),(x+13,y+5),(x,y+9),(x-13,y+5)],'gold',2); f.part([(x-11,y-7.6),(x,y-3.6),(x+11,y-7.6),(x+11,y+2.6),(x,y+6.6),(x-11,y+2.6)],'white',3); f.part([(x-.6,y-3),(x+.6,y-3),(x+.6,y+6),(x-.6,y+6)],'brown',1,line=False)
    for i in range(3): f.glow([(x-5+i*5,y-10-i%2*4),(x-5+i*5,y-15-i%2*6)],c,1.4,4)
# ---------------------------------------------------------------- tay theo thế
def two(f,ramp,glove,w,cuff,right,left=None,L=((62,80),(54,90),(56,101)),R_=((89,80),(98,89),(105,87))):
    arm(f,*L,ramp,glove,w,cuff)
    if left: left(f,*L[2])
    right(f,*R_[2]); arm(f,*R_,ramp,glove,w,cuff)
def seat(e): return dict(L=((58,66),(53,77),(60,86)),R_=((85,66),(93,75),(98,77))) if e<4 else {}
SK=dict(lucas=[None,('steel','brown',7.5,None),('steel','black',7.5,None),('navy','black',8,None),('dark','white',9,'navy'),('navy','gold',9.5,'white')],
 dean=[None,('green','brown',7.5,'brown'),('green','brown',7.5,'gold'),('camo','black',8,None),('dark','dark',8.5,'green'),('void','gold',9,'green')],
 silke=[None,('purple','skin',7.5,'gold'),('purple','brown',7.5,'gold'),('purple','black',8,None),('white','white',7,'dark'),('void','skin',8,'gold')],
 sisa=[None,('white','skin',7.5,'gold'),('white','skin',7.5,'teal'),('olive','white',7.8,None),('white','dark',7,'dark'),('white','skin',7,'gold')],
 rina=[None,('dark','skin',8,'red'),('white','skin',9,'black'),('black','dark',7.5,None),('dark','black',8,'black'),('void','gold',8.5,'red')],
 boren=[None,('steel','brown',9.5,'dark'),('steel','brown',10.5,'brown'),('skin','black',11,None),('dark','gold',12,'gold'),('void','gold',13,'dark')])
def hands(who,st,e,s):
    sk=SK[who][e]; c=ACC[who]
    if s and e==1: sk={'lucas':('navy','white',7.5,'gold'),'dean':('navy','brown',7.5,'gold'),'silke':(ICE,'skin',7.5,'gold'),'sisa':('white','skin',7.5,'pink'),'rina':('navy','skin',8,'gold'),'boren':('dark','black',9.5,'gold')}[who]
    if who=='lucas':
        kw=seat(e)
        if st=='sword': return lambda f:two(f,*sk,lambda f,x,y:blade(f,x,y,-52,e,c,46),**kw)
        return lambda f:two(f,*sk,lambda f,x,y:mount.axe(f,x,y,-60,s if e==1 else e),**kw)
    if who=='dean':
        if st=='knife': return lambda f:two(f,*sk,lambda f,x,y:blade(f,x,y,-40,e,c,28),lambda f,x,y:blade(f,x,y,150,e,"#c8ff5a",24))
        if st=='far' and e==1:
            def h(f): longbow(f,s,c); arm(f,(89,81),(100,83),(111,81),*sk[:2],sk[2],sk[3]); arm(f,(62,81),(50,86),(63,84),*sk[:2],sk[2],sk[3])
            return h
        def h(f):
            with grip('gun'):
                arm(f,(89,80),(95,91),(88,95),*sk[:2],sk[2],sk[3])
                if st=='quick' and e==1: crossbow(f,86,92,-18,s)
                elif st=='quick': smg(f,94,90,-16,e,c)
                elif e==2: musket(f,80,93,-24,74,'brown','gold',False); t=T(80,93,-24); f.part(t((2,-9),(24,-9),(24,-5),(2,-5)),'gold',2); f.glow([t((25,-7))[0],t((25,-6.4))[0]],"#ff5a3a",1.4,3)
                else:
                    t=T(78,94,-22); f.part(t((-22,-5),(12,-7),(18,-3),(18,4),(-22,6)),'gold',4); f.part(t((16,-4),(66,-3),(66,3),(16,4)),'void',3); f.glow(t((18,0),(74,0)),c,2.4,4); f.part(t((-4,-13),(16,-13),(16,-8),(-4,-8)),'green',2); f.glow([t((17,-10))[0],t((18,-10))[0]],"#c8ff5a",1.8,4)
                    for k in range(3): f.part(t((26+k*14,-7),(31+k*14,-7),(31+k*14,7),(26+k*14,7)),'gold',2)
                arm(f,(62,80),(56,92),(70,99),*sk[:2],sk[2],sk[3])
        return h
    if who=='silke':
        def h(f):
            arm(f,(62,79),(51,86),(43,79),*sk[:2],sk[2],sk[3]); arm(f,(89,79),(100,86),(109,79),*sk[:2],sk[2],sk[3])
            if e==1 and st!='bolt': pass
            orb(f,41,69,st,e,4.4+e*.3); orb(f,112,69,st,e,5+e*.5)
        return h
    if who=='sisa':
        if st=='staff':
            def h(f):
                arm(f,(63,79),(53,86),(47,79),*sk[:2],sk[2],sk[3]); f.glow(ell(45,71,3.4),MINT[2] if e<5 else c,1,6,close=True)
                with grip('hand'): staff_(f,e,MINT[2] if e!=2 else c); arm(f,(88,79),(98,88),(109,83),*sk[:2],sk[2],sk[3])
            return h
        def h(f):
            arm(f,(62,79),(53,89),(64,96),*sk[:2],sk[2],sk[3]) if e==1 else arm(f,(63,79),(52,85),(46,76),*sk[:2],sk[2],sk[3])
            if e==1: book(f,68,92,"#ffe07a")
            else: ring3(f,46,64,11,11,"#ffd24a",1.2,back=False); f.glow(ell(46,64,5.4),"#ffe07a",1,7,close=True)
            arm(f,(88,79),(99,86),(108,77),*sk[:2],sk[2],sk[3]); r=5 if e==1 else 7
            f.glow(ell(111,67,r),"#ffd84a",1,8,close=True)
            for a in range(0,360,45): f.glow([P(111,67,a,r+3),P(111,67,a,r+(8 if a%90 else 5))],"#ffe89a",1,2)
        return h
    if who=='rina':
        if st=='draw':                                                    # bạt đao: một thanh dài, vỏ kiếm bên hông
            def l(f,x,y): t=T(58,96,146); f.part(t((-10,-2.4),(34,-2.6),(34,2),(-10,2.4)),'red' if not s else 'navy',2); f.part(t((-10,-3),(-6,-3),(-6,3),(-10,3)),'gold',1.4)
            return lambda f:two(f,*sk,lambda f,x,y:sword(f,x,y,-46,58,4,'steel','gold','red',3),l,L=((62,80),(54,90),(58,97)))
        c1,c2=[None,None,("#fff","#fff"),("#fff","#fff"),("#5affa0","#ffe14a"),("#5ac8ff","#ffd24a")][e]
        def w(a,L,c): return lambda f,x,y:(sword(f,x,y,a,L,4.4,'steel','gold' if e==2 else 'red','navy',2) if e<4 else blade(f,x,y,a,e,c,L))
        return lambda f:two(f,*sk,w(-62,46,c1),w(206,42,c2),L=((62,80),(52,87),(46,92)))   # liên đao: hai thanh đảo tay
    if who=='boren':
        if st=='lance': return lambda f:two(f,*sk,lambda f,x,y:spear(f,x,y,-52,e,c),L=((56,82),(47,92),(50,100)),R_=((95,82),(104,92),(108,92)))
        return lambda f:two(f,*sk,lambda f,x,y:blade(f,x,y,-60,e,c,50,True),L=((56,82),(46,94),(50,106)),R_=((95,82),(104,92),(108,92)))
# ---------------------------------------------------------------- đồ mặc thêm theo thế, vẽ sau cùng
def dress(f,who,st,e,s):
    c=ACC[who]; dx,dy=(-4,-14) if who=='lucas' and e<4 else (0,0)
    if who=='boren' and st=='lance': shield(f,48,98,e if e>1 else 0,c,s)
    if who=='boren' and st=='sword':
        for x,q in((58,-1),(93,1)): f.part([(x-9,80),(x-8,72),(x,68),(x+8,72),(x+9,80),(x,84)],'red' if e!=4 else 'dark',4); f.part(ell(x,75,3),'gold',2)
    if who=='lucas' and st=='axe':
        for x in(59,93): f.part(curve([(x-9+dx,80+dy),(x-8+dx,71+dy),(x+dx,67+dy),(x+8+dx,71+dy),(x+9+dx,80+dy),(x+3+dx,85+dy),(x-3+dx,82+dy)]),'brown' if e<4 else 'gold',4,folds=1.2 if e<4 else 0)
    if who=='lucas' and st=='sword':
        f.part([(62+dx,74+dy),(66+dx,73+dy),(90+dx,94+dy),(87+dx,98+dy)],'gold' if e!=3 else 'white',2); f.part(ell(66+dx,76+dy,3.4),'red' if e<4 else 'gold',2)
    if who=='dean' and st=='knife': f.part(curve([(63,64),(69,66),(77,67),(87,64),(88,70),(79,75),(70,74),(63,71)]),'red',3); f.part(curve([(64,68),(54,70),(44,66),(36,72),(46,76),(56,76)]),'red',3,folds=.7)
    if who=='dean' and st=='far':
        f.part(ell(83,59,3.4),'gold',2); f.glow([(83,59),(84,59)],"#ff5a3a" if e<4 else c,1.6,3)
    if who=='dean' and st=='quick':
        for i in range(4): f.part(limb(66+i*6,84+i*4,2.4,65+i*6,89+i*4,2.4),'gold',1.2)
    if who=='silke':
        g=MAG[st][1]; f.glow([(75.5,76),(79,81),(75.5,87),(72,81)],g,1,4,close=True); ring3(f,76,133 if e<4 else 128,30,5,g,1)
    if who=='sisa' and st=='staff': f.part([(66,73),(86,73),(88,78),(76,82),(64,78)],'gold',2)
    if who=='sisa' and st=='light': ring3(f,76,56,25,25,"#ffd84a",1.2)
def tint(im,who,st,e,s):
    if who=='lucas' and e==1: return im
    a=np.asarray(im)/255.; k=[]
    if who=='silke': k=[(245,345,.18,1,MAG[st][0])] if not(e==1 and s) and e not in(4,) else [(170,240,.18,1,MAG[st][0])]
    if who=='lucas' and st=='sword': k=[(340,14,.45,1,R['navy'][1:])] if e in(2,) or(e==1 and not s) else [(200,250,.35,1,R['white'][1:])] if e in(3,) else [(200,250,.35,1,R['purple'][1:])] if e in(4,5) else [(200,250,.35,1,R['teal'][1:])]
    if who=='lucas' and st=='axe': k=[(340,14,.45,1,R['green'][1:])] if e==2 else [(200,250,.35,1,R['red'][1:])]
    if who=='rina' and st=='flow': k=[(338,18,.4,1,R['navy'][1:]),(80,100,.3,1,['#22040a','#7a1420','#c8343c','#ff9a88'])]
    if who=='rina' and st=='draw' and s: k=[]
    if who=='dean' and st=='knife': k=[(75,170,.2,1,R['black'][1:])] if e<4 else [(75,170,.2,1,R['navy'][1:])]
    if who=='dean' and st=='far' and e<3: k=[(75,170,.2,1,R['camo'][1:])]
    if who=='dean' and st=='quick' and e<4: k=[(75,170,.2,1,R['brown'][1:])]
    if who=='dean' and st=='quick' and e==4: k=[(75,170,.2,1,R['purple'][1:])]
    if who=='sisa' and st=='light': k=[(150,250,.12,1,R['gold'][1:])]
    if who=='boren' and st=='sword': k=[(8,34,.45,1,R['black'][1:])] if e==2 else []
    if who=='boren' and st=='lance': k=[(8,34,.45,1,R['white'])] if e==2 else []
    if not k: return im
    skin=a.copy(); o=dye(a,k); h,sa,v=hsv(a)
    keep=(h>=8)&(h<=40)&(v>.86)&(sa<.5)                                    # da mặt giữ nguyên
    o[keep]=skin[keep]; return Image.fromarray((o.clip(0,1)*255).astype('uint8'))
# ---------------------------------------------------------------- thân thời trung cổ (s: 0 trước, 1 sau Thuyết Ấn)
def body1(who,s,H_,st):
    f=Fig(); cl={'sword0':'navy','sword1':'purple','axe0':'green','axe1':'red','lance0':'teal','lance1':'navy'}.get(st+str(s))
    if who=='lucas':
        mount.rig.POSE['tilt']=0; g=mount.GAIT[FR[0]]; mount.horse(f,g,'white','gold' if s else 'brown','cream'); mount.barding(f,cl,'gold',122); mount.bridle(f)
        f.part(curve([(62,60),(48,72),(36,92),(30,104),(46,102),(58,96),(68,80)]),cl,5,folds=.8)
        f.part(limb(66,86,10,80,98,9),'steel',4); f.part(limb(80,97,8.5,78,114,7),'steel',4); f.part([(74,113),(82,113),(88,119),(74,119)],'gold' if s else 'brown',2)
        h3.rider(f,'steel',0,0); f.part([(62,60),(82,60),(83,68),(72,79),(62,69)],cl if s else 'steel',5); f.part([(71,62),(74,62),(74,75),(72,77),(71,75)],'gold',1,line=False)
        H_(f); pauldron(f,58,64,7,6,'steel','gold' if s else None); pauldron(f,86,64,7,6,'steel','gold' if s else None); h3.lucas_head(f)
        f.part(curve([(56,46),(57,35),(71,30),(85,35),(88,46),(72,41)]),'steel',4); f.part(curve([(71,31),(64,18),(50,17),(40,27),(52,27),(62,35)]),cl,4,folds=.8)
        if s: 
            for q in(-1,1): f.part([(71+q*14,42),(71+q*24,28),(71+q*28,36),(71+q*20,46)],'gold',2)
    if who=='dean':
        cape(f,'navy' if s else 'green',[(66,76),(54,92),(48,122),(60,126),(74,122),(86,126),(98,120),(94,96),(86,78)])
        legs(f,'brown','black' if s else 'brown',8.5,0,None,112); torso(f,'navy' if s else 'green',0,101); f.part([(64,94),(87,94),(90,113),(76,108),(62,113)],'navy' if s else 'green',4)
        f.part([(63,95),(88,95),(88,99),(63,99)],'gold' if s else 'brown',2); f.part([(66,76),(85,76),(80,92),(71,92)],'gold' if s else 'brown',4)
        H_(f); h_dean(f,[(75,175,.2,1,R['navy'][1:])] if s else ())
        if s: f.part(curve([(88,46),(98,30),(108,24),(102,38),(92,50)]),'cream',3); f.part([(62,50),(75,45),(90,50),(90,53),(75,49),(62,53)],'gold',1.4)
    if who=='silke':
        r=ICE if s else 'purple'; h2.robe(f,r,'gold',0,130,'gold' if s else 'cream'); torso(f,r,-1,97); f.part([(66,94),(85,94),(85,98),(66,98)],'gold',2); f.part([(67,74),(84,74),(82,84),(75.5,89),(69,84)],'gold',2)
        H_(f); h_silke(f)
        if s: f.part(curve([(54,54),(64,48),(75,47),(90,48),(99,54),(88,56),(75,53),(62,56)]),ICE,3); f.part(curve([(63,49),(70,34),(68,20),(82,32),(90,48),(75,46)]),ICE,5); f.part([(63,46),(90,46),(90,50),(63,50)],'gold',1.6)
    if who=='sisa':
        if s: 
            for q in(-1,1): wing_light(f,75+q*8,84,-60 if q>0 else -120,56,"#a8d0ff",4,q*17)
            ring3(f,76,36,16,4.4,"#ffd84a",1.8)
        h2.robe(f,'white','gold',0,130,'pink' if s else 'cream'); torso(f,'white',-1,97); f.part([(66,94),(85,94),(85,98),(66,98)],'gold',2); f.part([(68,74),(83,74),(80,84),(75.5,87),(71,84)],'gold',2)
        H_(f); h_sisa(f)
        if s: f.part([(62,53),(76,48),(91,53),(91,56),(76,52),(62,56)],'gold',1.4)
    if who=='rina':
        r='navy' if s else 'red'; h3.pony(f,h3.HB,[(64,54),(52,58),(42,72),(36,88),(46,84),(56,74),(66,64)])
        if s:
            for i in range(6): a=196+i*29; f.glow([P(75,72,a-2,40),P(75,72,a,64),P(75,72,a+2,40)],"#8adcff",1,2,close=True,back=True,power=.4)
            cape(f,'red',[(66,76),(54,90),(44,110),(40,124),(56,120),(70,112),(80,96),(86,78)])
        legs(f,'black','dark',8.5,2,'steel',113); f.part(curve([(64,94),(58,106),(57,116),(68,114),(76,110),(84,114),(95,116),(94,105),(87,94)]),r,5,folds=.8)
        torso(f,'dark',0,98); 
        for y in(80,86,92): f.part([(64,y-3),(87,y-3),(86,y+1),(65,y+1)],r,1.6)
        f.part([(63,95),(88,95),(88,99),(63,99)],'gold' if s else 'black',2); H_(f)
        for x in(60,91): f.part([(x-7,76),(x+7,76),(x+8,87),(x-8,87)],r,3); f.part([(x-7,79.6),(x+7,79.6),(x+7,81),(x-7,81)],'gold',1,line=False)
        h3.rina_head(f); f.part([(61,52),(75,47),(91,51),(91,55),(75,51),(61,56)],'gold' if s else 'black',1.6)
        if s: f.part([(74,49),(68,36),(75,44),(77,33),(79,44),(87,35),(80,49)],'gold',2)
    if who=='boren':
        if s: cape(f,'red',[(64,74),(48,90),(38,112),(34,130),(54,133),(74,130),(94,133),(108,128),(100,104),(90,78)])
        m='dark' if s else 'steel'
        legs(f,m,'black' if s else 'brown',10.5,2,'gold' if s else 'steel',112); torso(f,m,4,102,10); f.part([(59,76),(92,76),(95,86),(86,97),(65,97),(56,86)],'gold' if s else 'steel',8); f.part([(66,80),(85,80),(84,92),(67,92)],m,5)
        f.part([(59,98),(92,98),(92,103),(59,103)],'brown',3); f.part([(62,102),(74,102),(72,114),(62,114)],m,4); f.part([(77,102),(89,102),(89,114),(79,114)],m,4); H_(f)
        for x in(55,96): f.part(ell(x,79,10,8),'gold' if s else 'steel',5)
        h3.bhead(f); f.part(curve([(59,56),(59,45),(67,37),(76,35),(87,38),(93,47),(92,57),(84,51),(75,50),(66,52)]),m,5); f.part([(73.5,36),(78,36),(77.6,56),(74.4,56)],'gold' if s else 'steel',1.6)
        if s:
            for q in(-1,1): f.part(curve([(75+q*12,46),(75+q*21,42),(75+q*24,32),(75+q*20,22),(75+q*31,31),(75+q*30,46),(75+q*16,53)]),'cream',4)
    return f
FR=['idle0']
LIME=['#122204','#325a0e','#64a824','#94e04c','#ccffa0']
def variant(a):
    e,name,s,fr=a; who,st=name.split('_'); k=who+str(e); FR[0]=fr
    q=pose(who+str(max(e,2)),fr) if who in('lucas',) and e!=3 else pose(('rina2' if who!='silke' and who!='sisa' else 'sisa5' if st in('staff',) else 'silke4'),fr)
    if who=='dean' and st!='knife': q=pose('dean5' if e==1 and st=='far' else 'dean3',fr)
    if who=='lucas' and e<4: q.update({**base,**B[fr],'step':0,'crouch':min(q['crouch'],2),'lean':B[fr].get('lean',0)*.3,'back':0,'piv':(85,66),'fire':False}); q.update({'wind':dict(arm=-58,wr=-10),'hit':dict(arm=-4,wr=52),'run':dict(arm=4,wr=10),'follow':dict(arm=40,wr=60),'raise':dict(arm=-50,wr=4)}.get(fr,{}))
    if who=='boren': q=pose('rina2',fr); q['back']=0
    if who=='boren' and st=='lance' or who=='lucas' and st=='sword' and e>=4: pass
    if who=='boren' and st=='lance': q.update({'wind':dict(arm=-14,wr=14),'hit':dict(arm=6,wr=38,punch=(0,0)),'follow':dict(arm=12,wr=44),'raise':dict(arm=-40,wr=-6),'run':dict(arm=8,wr=30)}.get(fr,{}))
    if who=='silke': q['arm']={'wind':-30,'hit':14,'follow':20,'raise':-34,'run':6}.get(fr,0); q['back']={'wind':16,'hit':-10,'raise':30}.get(fr,0); q['step']*=.4
    if who=='sisa' and st=='light': q['back']=0; q['arm']={'wind':-24,'hit':16,'follow':22,'raise':-30}.get(fr,0); q['step']*=.4
    POSE.update(base); POSE.update(tilt=0,dx=0,dy=0); POSE.update(q); hk=forms_hands[0] or hands(who,st,e,s)
    if e==1: f=body1(who,s,hk,st)
    else:
        m=next(m for m in(h1,h2,h3) if hasattr(m,k)); m.HOOK=hk
        mark=who=='rina' and e<4; old=list(h3.HB),list(h3.REDH)             # áo đổi màu nhưng tóc Rina vẫn đỏ: vẽ tóc bằng màu đánh dấu rồi nhuộm lại trong tint
        if mark: h3.HB[:]=LIME; h3.REDH[:]=h3.hair(*LIME[:4])
        try: f=getattr(m,k)()
        finally: m.HOOK=None; h3.HB[:],h3.REDH[:]=old
    dress(f,who,st,e,s); im=tint(f.out(),who,st,e,s); POSE.update(base); return a,cell(im,99)
# ---------------------------------------------------------------- thăng bậc thời đại: vương quạt sau lưng, giáp vai, mũ miện
DUO=dict(accor=("#ffd24a","#58c8ff"),silke=("#d88aff","#ff6ad0"),dean=("#5affb0","#d8ff5a"),sisa=("#ffe07a","#ff8ac8"),lucas=("#5a9cff","#ffffff"),rina=("#ff4a6a","#ffb04a"),boren=("#ff9a2a","#ffe07a"))
RAMP=dict(accor='gold',silke='purple',dean='green',sisa='cream',lucas='navy',rina='red',boren='brown')
def plume(who,x,y,a,r0,r1,w):
    """Một cánh của vương quạt, mỗi tướng một dáng."""
    t=T(x,y,a); L=r1-r0; q=lambda *p:t(*[(r0+u*L,v*w) for u,v in p])
    return {'accor':q((0,-.5),(.12,-.5),(.12,-1.5),(.2,-1.5),(.2,-.7),(.86,-.6),(1,0),(.86,.6),(.2,.7),(.2,1.5),(.12,1.5),(.12,.5),(0,.5)),
     'silke':q((0,0),(.35,-1.2),(1,0),(.35,1.2)),'dean':q((0,-.25),(.4,-.25),(.3,-1.3),(1,0),(.3,1.3),(.4,.25),(0,.25)),
     'sisa':q((0,-.2),(.4,-1.1),(.75,-1.2),(1,-.2),(.8,.7),(.4,.7)),'lucas':q((0,-.35),(.62,-.35),(.58,-1.1),(1,0),(.58,1.1),(.62,.35),(0,.35)),
     'rina':q((0,-.4),(.5,-.75),(1,-1.5),(.72,.1),(.4,.5),(0,.4)),'boren':q((0,-1.2),(.5,-1.3),(1,0),(.5,1.3),(0,1.2))}[who]
def crest(who,e,horse=False):
    U,O=Fig(),Fig(); c,c2=DUO[who]; dx,dy=(-7,-15 if e not in(2,3) else -10) if horse else (-4,-14) if who=='lucas' and e<4 else (0,0)
    if horse and who=='accor': dx=dy=0                                      # hình cưỡi thú đã dời cả khung (POSE dx, dy)
    X,Y=75+dx,78+dy; n={'accor':7,'silke':8,'dean':7,'sisa':8,'lucas':6,'rina':7,'boren':6}[who]; w={'boren':6,'sisa':5,'silke':5,'accor':3.6}.get(who,4.4)
    r0,r1=(30,58) if e==2 else (30,60) if e==3 else (32,66) if e==4 else (34,72)
    if e>=4: U.aura(X,Y,60+e*3,58+e*3,c,.34)
    ring=lambda r,k,wd: ring3(U,X,Y,r,r,k,wd,a0=172,a1=368)
    if e==5: ring(50,c2,1.1); ring(33,c,1.6)
    if e==4: ring(48,c,1)
    for i in range(n):
        a=-90+(i-(n-1)/2)*(168/(n-1)); r=r1-(abs(i-(n-1)/2)*3 if who!='sisa' else (i%2)*8); p=plume(who,X,Y,a,r0,r,w)
        if e==2: U.part(p,'gold' if i%2==0 else RAMP[who] if who!='accor' else 'steel',3)
        elif e==3: U.part(p,'black',3); U.glow([P(X,Y,a,r0+4),P(X,Y,a,r-9)],c,1,2)
        elif e==4: U.glow(p,c if i%2==0 else c2,1,3,close=True)
        else: U.glow(p,c if i%2==0 else c2,1,4,close=True); U.glow(ell(*P(X,Y,a,r+4),1.2),"#ffffff",1,4,close=True)
    m={2:'gold',3:'black',4:'white',5:'gold'}[e]; wide=8 if who=='boren' else 0
    for s in(-1,1):
        x=X+s*(15+wide); y=78+dy
        O.part([(x-s*6,y-4),(x+s*3,y-9),(x+s*13,y-15),(x+s*11,y-3),(x+s*14,y+3),(x+s*6,y+6),(x-s*4,y+5)],m,4); O.part([(x-s*3,y-1),(x+s*5,y-4),(x+s*8,y-6),(x+s*6,y+2),(x-s*1,y+3)],RAMP[who] if who!='accor' else 'red',2)
        if e>=3: O.glow([(x-s*4,y+3),(x+s*9,y+1)],c,1,3)
    gx,gy=X+.5,82+dy; O.glow([(gx,gy-5),(gx+4,gy),(gx,gy+6),(gx-4,gy)],c2 if who=='accor' else c,1,5,close=True)
    hx,hy=76+dx+(1 if not dx else 0),48+dy                                 # miện trên trán
    if who in('accor',) and e in(2,5) or who=='boren' and e==5: return U,O
    if e in(2,3): O.part([(hx-9,hy+3),(hx-10,hy-5),(hx-4,hy),(hx,hy-9),(hx+4,hy),(hx+10,hy-5),(hx+9,hy+3),(hx,hy+1)],m,2); O.dots([(hx,hy-1),(hx,hy-2),(hx+1,hy-1)],c)
    else:
        for i in(-1,0,1): O.glow([(hx+i*8-1.6,hy-6+abs(i)*2),(hx+i*8,hy-17+abs(i)*5),(hx+i*8+1.6,hy-6+abs(i)*2),(hx+i*8,hy-3+abs(i)*2)],c if i else c2,1,3,close=True)
    return U,O
def posed(e,name,fr):
    """Đặt đúng dáng mà hình của hàng đó đang dùng."""
    if '_' in name and not name.startswith('accor'):
        import types; keep=globals()['Fig']; got={}
        class Stop(Exception): pass
        def spy(*a): got.update(POSE); raise Stop
        old=forms_hands[0]; forms_hands[0]=spy
        try: variant((e,name,0,fr))
        except Stop: pass
        finally: forms_hands[0]=old
        POSE.update(got)
    else:
        who=name.split('_')[0]; POSE.update(base); POSE.update(tilt=0,dx=0,dy=0); POSE.update(pose(who+str(e),fr))
        if name=='accor_horse':
            cat_=e in(2,3); lean=POSE['lean']; up={'idle1':.7,'idle2':1.2,'idle3':.7}.get(fr,0)
            POSE.update(tilt=mount.TILT.get(fr,0)*(.75 if cat_ else 1),step=0,crouch=0,lean=lean*.45,dx=-7,dy=(-10 if cat_ else -15)+up)
forms_hands=[None]
def names(e): return ['accor','silke','dean','sisa','lucas','rina','boren','accor_axe','accor_horse']+ROWS[e]
def crested(a):
    e,n,fr=a; posed(e,n,fr); U,O=crest(n.split('_')[0],e,n=='accor_horse'); r=cell(U.out(),99),cell(O.out(),99); POSE.update(base); POSE.update(tilt=0,dx=0,dy=0); return a,r
def full(e,n,i):
    """Khung hình gốc của hàng n, cột i."""
    N=names(e); r=N.index(n); f,row=(f's{e}',r if r<7 else r+1) if r<9 else (f'v{e}',r-9)
    return Image.open(f'{ROOT}/assets/era/{f}.png').convert('RGBA').crop((i*CW,row*H,i*CW+CW,row*H+H))
def crests(eras='2345'):
    for e in map(int,eras):
        N=names(e); jobs=[(e,n,f) for n in N for f in F]
        with Pool(4) as p: im=dict(p.imap(crested,jobs,chunksize=4))
        a=Image.new('RGBA',(CW*9,H*len(N)*2))
        for r,n in enumerate(N):
            for i,fr in enumerate(F): u,o=im[e,n,fr]; a.paste(u,(i*CW,r*2*H)); a.paste(o,(i*CW,(r*2+1)*H))
            big=BIG['horse'] if n=='accor_horse' else BIG['axe'] if n.startswith('accor') else (25,26)
            for q in(0,2,4):
                u,o=im[e,n,F[q]]; z=u.copy(); z.alpha_composite(full(e,n,q)); z.alpha_composite(o)
                for i in range(4):
                    for kind,qq in(('idle',(0,2)[i%2]),('side',(4,2)[i%2])):
                        if qq==q: tiny(z,i,kind,big).save(f'{OUT}/map_era{e}_{n}_up_{kind}_{i}.png')
        pal(a,f'{ROOT}/assets/era/u{e}.png'); print('u',e,flush=True)
def tiny(im,i,kind,size=(23,24)):
    z=np.asarray(im).copy(); z[z[...,3]<200]=0; z=small(Image.fromarray(z),*size); return hop(z) if kind=='side' and i%2 else z
def pal(im,p):
    im.save(p,optimize=True)
def variants(eras='12345'):
    for e in map(int,eras):
        jobs=[(e,n,s,f) for s in((0,1) if e==1 else (0,)) for n in ROWS[e] for f in F]
        with Pool(4) as p: im=dict(p.imap(variant,jobs,chunksize=3))
        rows=[(n,s) for s in((0,1) if e==1 else (0,)) for n in ROWS[e]]; a=Image.new('RGBA',(CW*9,H*len(rows)))
        for r,(n,s) in enumerate(rows):
            for i,fr in enumerate(F): a.paste(im[e,n,s,fr],(i*CW,r*H))
            for i in range(4):
                for kind,q in(('idle',(0,2)[i%2]),('side',(4,2)[i%2])): tiny(im[e,n,s,F[q]],i,kind,(26,27) if n.startswith('lucas') and e<4 else (23,24)).save(f'{OUT}/map_era{e}_{n}{"_up" if s else ""}_{kind}_{i}.png')
        pal(a,f'{ROOT}/assets/era/v{e}.png'); print('v',e,flush=True)
if __name__=='__main__': globals()[sys.argv[1]](*sys.argv[2:])
