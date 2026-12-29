"""Hợp thể thần thú cho sáu tướng còn lại, mỗi thời đại một dáng. Khuôn mặt lấy từ hình gốc của từng người (Accor xem longde.py).
    python3 tools/era/fuse.py sample dean lucas ...  -> /tmp/fu_<tướng>_<thời>_<khung>.png và /tmp/fu.png (xem thử, chưa đưa vào game)"""
import os,sys
os.chdir(os.path.dirname(os.path.abspath(__file__)))
from poses import *
from gear import *
from fusion import mixh,G
from longde import claws,feet,gem,tail,swing,antler,NAVY,WINE,SEA,INKY,PEARL,VIO,FIN
from h3 import lucas_head,rina_head,bhead
S_='steel'; BRONZE=["#2c1606","#6a3c12","#a86a24","#d8a044","#ffe08a"]; LEAF=["#0a1c10","#1c4426","#34743c","#62a854","#b4e080"]; BARK=["#1e1008","#42261a","#6c4428","#a07040","#dcb078"]
SNOW=["#5a607c","#9aa2bc","#d4dae8","#f6f8ff","#ffffff"]; EMB=["#3a1206","#8a3410","#d86c1c","#ffa83a","#ffe49a"]; ROSE=["#3c1230","#8a3468","#d468a4","#ffa4cc","#ffe4f2"]; STONE=["#22242e","#474c5c","#767e90","#aab2c2","#e4e8f0"]
up=lambda n:POSE.__setitem__('dy',POSE.get('dy',0)-n)
def feathers(f,s,x,y,a0,step,R0,dr,ramps,n,w=4.6,r1=8,glow=None):
    """Cánh lông: n lông xòe từ a0 (0 là thẳng lên), mỗi lông bớt dr."""
    for i in reversed(range(n)):
        a=-90+s*(a0+i*step); r=R0-i*dr; p=lambda d,k:P(*P(x,y,a,d),a+90,k)
        f.part([p(r1,-w*.6),p(r*.72,-w),p(r,0),p(r*.72,w),p(r1,w*.6)],ramps[i%len(ramps)],3)
        if glow: f.glow([p(r*.35,0),p(r*.86,0)],glow,1,3)
def shards(f,s,x,y,aa,r0,ramp,c,w=5):
    for i,(a,r) in enumerate(aa):
        a=-90+s*a; p=lambda d,k:P(*P(x,y,a,d),a+90,k); f.part([p(r0,-w*.6),p(r-14,-w),p(r,0),p(r-18,w),p(r0,w*.6)],ramp,3); f.glow([p(r0+4,0),p(r-9,0)],c[i%len(c)],1.3,4)
def tube(f,p,w0,w1,ramp,r=5):
    q=curve(p,10); n=len(q); L,Q=[],[]
    for i,(x,y) in enumerate(q):
        a,b=q[max(0,i-1)],q[min(n-1,i+1)]; d=max(.01,math.hypot(b[0]-a[0],b[1]-a[1])); k=(w0+(w1-w0)*i/n)/2; nx,ny=-(b[1]-a[1])/d*k,(b[0]-a[0])/d*k; L.append((x+nx,y+ny)); Q.append((x-nx,y-ny))
    f.part(L+Q[::-1],ramp,r); return q
def sun(f,x,y,r,c,n=16,long=12):
    ring3(f,x,y,r,r,c,1.4)
    for i in range(n): a=i*360/n; f.glow([P(x,y,a-2,r+1),P(x,y,a,r+(long if i%4==0 else long*.5)),P(x,y,a+2,r+1)],c,1,2,close=True,back=True,power=.4)
def plate(f,ramp,trim,w=0): f.part([(61-w,74),(90+w,74),(93+w,83),(85,93),(75.5,97),(66,93),(58-w,83)],ramp,6); f.part([(63,97),(88,97),(88,101),(63,101)],trim,2)
def collar(f,ramp): f.part([(63,70),(88,70),(91,76),(75.5,82),(60,76)],ramp,3)
def ears(f,s,c,inner,h=1.): f.part([(75.5+s*4,46),(75.5+s*14,46-11*h),(75.5+s*20,47-12*h),(75.5+s*19,49),(75.5+s*14,55)],c,3); f.part([(75.5+s*11,46),(75.5+s*17,46-7*h),(75.5+s*15,51)],inner,1.6,line=False)
# ------------------------------------------------------------------ DEAN + ĐẠI BÀNG
def bow(f,x,y,a,e,c):
    t=T(x,y,a); g=1+.06*e
    if e<4:
        r=[BARK,'gold','black'][e-1]; f.part(t(*curve([(-2,-34*g),(9,-22*g),(6,-8),(8,0),(6,8),(9,22*g),(-2,34*g),(12,24*g),(11,9),(13,0),(11,-9),(12,-24*g)])),r,2)
        if e==3: [f.part(t(*ell(-1,k*33*g,4)),S_,2) for k in(-1,1)]
        f.glow(t((-2,-34*g),(-8,0),(-2,34*g)),"#e8f4ff" if e<3 else "#ff7a2a",.7,1)
    else: f.glow(t(*curve([(-4,-40),(10,-24),(6,-8),(9,0),(6,8),(10,24),(-4,40)])),c,2.4,5); f.glow(t((-4,-40),(-9,0),(-4,40)),"#ffffff",.8,2)
    f.part(t((-14,-1),(24,-1),(24,1),(-14,1)),'brown' if e<3 else S_,1); f.part(t((23,-4),(33,0),(23,4)),S_ if e<4 else 'white',2)
    if e>1: f.glow(t((20,0),(33,0)),c,1.4,5)
def fdean(e):
    f=Fig(); z=swing(); c=["#c8f0ff","#ffd060","#ff7a2a","#4affc0","#b8ff7a"][e-1]
    if e==1:
        for s,x in((1,84),(-1,67)): feathers(f,s,x,80,30+z,15,58,5,[BARK,'cream'],6)
    elif e==2:
        for s,x in((1,84),(-1,67)): feathers(f,s,x,82,6+z,13,84,5,[LEAF,'white',G],8,5)
        cape(f,LEAF,[(66,76),(54,92),(48,114),(46,130),(62,126),(75,132),(90,126),(104,130),(100,110),(86,80)])
    elif e==3:
        for s in(-1,1):
            q=lambda *p:T(75.5+s*8,80,-90+s*(58+z*.4),1,s)(*p); f.part(q((0,-6),(34,-20),(86,-18),(80,-10),(46,-2),(52,6),(28,12),(4,10)),'olive',4); f.part(q((34,-20),(86,-18),(82,-13),(36,-13)),'camo',2)
            for k in(24,38): f.part(q((k,4),(k+8,3),(k+7,20),(k+1,20)),S_,2)                    # tên lửa treo cánh
            f.part(q((60,-13),(66,-13),(66,-7),(60,-7)),'red',1.4)
    elif e==4:
        up(5)
        for s in(-1,1): shards(f,s,75.5+s*6,80,((22,72),(40,84),(56,86),(72,78),(90,64),(108,50)),20,INKY,[c,c,"#c8ff4a"],4.4)
        ring3(f,75,60,26,26,c,1)
    else:
        up(8); sun(f,75.5,58,40,"#b8ff7a")
        for s in(-1,1): feathers(f,s,75.5+s*5,84,-2+z,10,92,3,[["#04281e","#0c5a44","#1c9a70","#5ce0a8","#d8fff0"],PEARL],7,5.4); feathers(f,s,75.5+s*5,86,76+z,11,64,6,[G],4,4)
    A=[LEAF,LEAF,'olive',INKY,["#04281e","#0c5a44","#1c9a70","#5ce0a8","#d8fff0"]][e-1]; tr=[BARK,G,S_,'white',G][e-1]; b=['brown','brown','black','white',G][e-1]
    legs(f,A,b,8.4,0,tr if e>1 else None,113); 
    for x in(66,86):
        for j in(-4,1,6): f.part([(x+j-1.6,129),(x+j+3,134),(x+j-2,133)],G if e!=3 else S_,1.4)                    # vuốt chim
    if e in(1,5): [f.part([(75.5+s*2,99),(75.5+s*12,99),(75.5+s*(17+e),113),(75.5+s*8,120)],A if s<0 else tr,4) for s in(-1,1)]
    torso(f,A,0,100); plate(f,['cream','white','camo',INKY,PEARL][e-1],tr); gem(f,c,86,4+e*.4)
    if e<3:
        for j in range(3): f.part([(66+j*2,80+j*4),(75.5,86+j*4),(85-j*2,80+j*4),(75.5,82+j*4)],[BARK,'cream',BARK][j],1.4,line=False)
    arm(f,(61,80),(55,90),(66,94),A,b,8,tr); bow(f,103,88,-6 if e!=4 else -4,e,c); arm(f,(90,80),(98,86),(102,88),A,b,8,tr)
    for s in(-1,1):
        x=75.5+s*16
        for j in range(3): f.part([(x-s*4,74+j*4),(x+s*(13+e-j*2),66+j*5),(x+s*(10-j),78+j*4),(x-s*2,82+j*2)],[tr,'white' if e!=3 else 'olive',A][j],2.6)
    collar(f,['cream','cream','camo','white',G][e-1])
    h_dean(f,[(),(),[(75,175,.2,1,R['camo'])],[(75,175,.2,1,["#06121c","#12303c","#1f5a60","#48b09c"])],[(75,175,.2,1,["#061410","#0e4a3c","#1fa07c","#8affd0"])]][e-1])
    # mũ đầu đại bàng: trán trắng, mỏ khoằm chìa ra trước, lông gáy
    m=['cream','white','camo',INKY,PEARL][e-1]
    for i in range(4+e//2): a=-104-i*17; f.part([P(72,50,a-14,10),P(72,50,a,26+e*2-i*2),P(72,50,a+14,10)],[m,tr][i%2],2.4)
    f.part([(62,55),(62,46),(68,40),(77,38),(85,41),(90,47),(88,53),(80,51),(70,52)],m,4); f.part([(84,42),(94,43),(101,50),(100,58),(95,52),(86,51)],G if e!=4 else c and 'white',2.6)
    f.glow([(79,45.6),(84,47)],c if e>2 else "#ff9a2a",1.8,2)
    if e==4: f.glow([(66,58),(88,58)],c,2.4,3)
    return f
# ------------------------------------------------------------------ LUCAS + KỲ LÂN (nửa người nửa kỳ lân)
def flucas(e):
    f=Fig(); z=swing(); c=["#a8c8ff","#6ff0ff","#ff7a2a","#4af0ff","#c8a0ff"][e-1]; B=[["#101c4c","#20388a","#3c60c4","#7098ec","#c0d8ff"],SEA,STONE,INKY,PEARL][e-1]; mane=['cream',FIN,EMB,["#0a3a5c","#1470a0","#30b8e8","#8ceeff","#ffffff"],VIO][e-1]; hoof=['brown',G,INKY,'white',G][e-1]; A=[S_,G,INKY,'white',G][e-1]
    if e>3: up(5)
    fr=POSE; rear={'raise':-16,'wind':-9,'hit':5}.get(CUR[0],0); run=CUR[0] in('hit','run'); fr['tilt']=rear
    if e==5: sun(f,92,40,34,"#ffd86a")
    if e==4:
        for s,a in((-1,(20,44,70)),): shards(f,s,66,84,((16,64),(40,72),(64,66)),18,INKY,[c,"#ff4ab4"],5)
    if e==5: feathers(f,-1,68,84,2+z,13,92,6,[PEARL,VIO,G],7,5.4)
    if e==2: [f.part([P(60,92,-90-a,10),P(60,92,-90-a-4,r),P(60,92,-90-a-13,r*.55),P(60,92,-90-a-26,10)],FIN,3) for a,r in((10,54),(28,58),(46,54),(64,44))]
    # đuôi lửa, bốn chân, thân
    for i,(x,y) in enumerate(((2,92),(-6,106),(0,120),(12,80))): f.part(curve([(30,96),((30+x)/2,(96+y)/2-6),(x-z*.3,y),((30+x)/2+3,(96+y)/2+5),(32,104)]),mane if i%2 else B,3)
    st=8 if run else 0
    for i,(x0,x1,x2) in enumerate(((44,40-st,44-st*2),(86,90+st,87+st*2),(34,28-st,33-st*2),(78,82+st,79+st*2))):
        r=B if i>1 else [mixh(q,.3) for q in B] if isinstance(B,list) else B
        f.part(limb(x0,108,13,x1,121,8),r,4); f.part(limb(x1,121,7.6,x2,137,6),r if e<3 else A,3); f.part([(x2-4.6,136),(x2+4.6,136),(x2+6.6,144),(x2-4.6,144)],hoof,2)
        f.part([(x2-4,137),(x2-10,128),(x2-8,136),(x2-14,136),(x2-5,142)],mane,2)
        if e>3: f.glow([(x2-5,146),(x2+6,146)],c,1.2,4)
    f.part(curve([(28,96),(27,108),(40,117),(62,118),(84,117),(92,104),(90,90),(74,88),(52,94),(38,90)]),B,11)
    for i in range(5):
        for j in range(2): f.part(ell(38+i*8+j*4,99+j*6,2.6,2.1),mane if e!=3 else INKY,1.2,line=False)
    if e>1: f.part(curve([(40,90),(38,104),(50,114),(64,112),(70,100),(68,90)]),[0,WINE,INKY,'white',VIO][e-1],4,folds=.5 if e!=4 else 0); f.part([(40,107),(50,115),(64,113),(65,116),(50,118),(38,110)],G if e!=4 else INKY,1.4)
    if e==3:
        f.part([(30,84),(56,82),(58,92),(30,94)],INKY,4); [f.part(limb(28,y,4,8,y-3,3.4),S_,2) for y in(86,91)]; f.glow([(8,83),(4,82.4)],c,2,5); f.glow([(8,88),(4,87.4)],c,2,5)
    # thân người mọc từ vai ngựa
    dx,dy=9,-12
    q=lambda *p:[(x+dx,y+dy) for x,y in p]
    f.part(q((66,73),(84,73),(89,80),(86,104),(66,104),(62,80)),A,7); f.part(q((67,77),(84,77),(83,88),(75.5,94),(68,88)),B if e!=4 else INKY,4); f.part(q((64,98),(88,98),(88,103),(64,103)),hoof,2)
    f.glow(q((75.5,80),(79,85),(75.5,91),(72,85)),c,1,5,close=True)
    arm(f,(70,68),(62,78),(70,86),A,hoof,8,B)
    # thương
    t=T(112,79,-20 if e!=3 else -14); L=[52,56,60,58,66][e-1]; f.part(t((-46,-1.6),(16,-1.6),(16,1.6),(-46,1.6)),['brown',G,INKY,'white',G][e-1],2)
    if e==1: f.part(t((14,-4),(L,0),(14,4)),S_,3)
    elif e==2: f.part(t((14,-6),(26,-9),(36,-3),(L,0),(36,3),(26,9),(14,6)),FIN,3)
    elif e==3: f.part(t((12,-8),(L,-1),(L,1),(12,8)),S_,5); [f.part(t((18+i*10,-7+i*1.2),(22+i*10,-6.6+i*1.2),(16+i*10,7-i*1.2),(12+i*10,7.4-i*1.2)),EMB,1.4,line=False) for i in range(4)]
    elif e==4: f.glow(t((14,-5),(L,0),(14,5)),c,1.4,5,close=True)
    else: f.part(t((12,-10),(22,-5),(L,0),(22,5),(12,10),(16,0)),PEARL,3); f.glow(t((20,0),(L-6,0)),c,1.8,5)
    if e in(1,2): f.part(t((8,2),(4,16),(-14,20),(-8,3)),WINE,3,folds=.7)
    arm(f,(98,68),(107,77),(112,79),A,hoof,8,B)
    for s in(-1,1): x=75.5+dx+s*15; f.part([(x-s*6,64),(x+s*4,57),(x+s*(13+e),55-e),(x+s*9,68),(x-s*3,72)],A if e!=4 else INKY,3.4); e>2 and f.glow([(x-s*2,66),(x+s*8,61)],c,1,3)
    f.part(q((64,71),(87,71),(89,77),(75.5,82),(62,77)),mane,3)
    for i in range(4+e//2): a=-120-i*19; f.part([P(80,48,a-13,10),P(80,48,a,25+e*1.6),P(80,48,a+13,10)],mane if i%2==0 else B,2.4)
    lucas_head(f,-12,9)
    X=75.5+dx; f.part([(X-13,44),(X-12,36),(X,30),(X+12,36),(X+13,44),(X+5,41),(X-5,41)],A if e!=4 else INKY,3)
    if e==1: f.part([(X-2,32),(X+7,6),(X+4,32)],'cream',2)
    else:
        for s in(-1,1): f.part(curve([(X+s*4,34),(X+s*9,20),(X+s*(6+e),6-e*.4),(X+s*13,19),(X+s*9,36)]),[0,G,S_,INKY,G][e-1],2); e==4 and f.glow([(X+s*8,28),(X+s*10,14)],"#ff4ab4",1,3)
    if e==4: f.glow([(X-10,47),(X+12,47)],c,2.4,3)
    if e==5: f.glow([(X,22),(X+3,29),(X,36),(X-3,29)],"#ffd86a",1,5,close=True)
    for s in(-1,1): f.part([(X+s*11,42),(X+s*22,36),(X+s*14,48)],B,2)
    return f
# ------------------------------------------------------------------ RINA + BẠCH HỔ
def frina(e):
    f=Fig(); z=swing(); c=["#fff0d0","#ffb84a","#ff4a2a","#ff4ab4","#ffd86a"][e-1]; F_=[SNOW,EMB,INKY,INKY,PEARL][e-1]; D=[INKY,INKY,WINE,["#4a0a30","#90185c","#e8388c","#ff8ac0","#ffe0f0"],WINE][e-1]; A=[WINE,WINE,STONE,INKY,["#3a0416","#8a0e30","#d02c50","#ff6c80","#ffd0d0"]][e-1]; tr=[S_,G,S_,'white',G][e-1]
    if e==5: up(6); sun(f,75.5,60,40,"#ff6a7a"); [shards(f,s,75.5+s*6,82,((10,84),(28,90),(46,88),(64,78),(84,64)),24,PEARL,["#ff5a6a","#ffd86a"],4.6) for s in(-1,1)]
    if e==4: [f.glow([(58-i*10,84+i*9),(36-i*14,86+i*9)],'#ff4ab4' if i%2 else '#4af0ff',1.4,3,back=True) for i in range(3)]
    if e==2: cape(f,WINE,[(66,76),(50,92),(40,112),(34,132),(52,128),(66,133),(80,126),(98,126),(94,98),(86,80)])
    if e==3:
        for s in(-1,1): q=T(75.5+s*10,82,-90+s*48,1,s); f.part(q((0,-5),(26,-8),(30,5),(2,7)),STONE,4); f.part(q((26,-6),(34,-6),(34,4),(28,4)),INKY,2); [f.part(q((34,y-1.6),(66,y-1),(66,y+1),(34,y+1.6)),S_,1.6) for y in(-4,2)]
    # đuôi vằn
    p=[(66,102),(50,112),(30,122),(14,116),(10,98),(16,84)]; tail(f,p,F_,None,4.4); C_=curve(p,12)
    for i in range(10,len(C_)-1,9): x,y=C_[i]; f.part(ell(x,y,3.6,2.6),D,1.6,line=False)
    x,y=C_[-1]
    if e>3: f.glow([(x,y+4),(x-4,y-5),(x+1,y-16),(x+5,y-5)],c,1,5,close=True)
    else: f.part(ell(x,y-2,4.4,5.4),D,3)
    legs(f,F_,F_,9.6 if e!=4 else 8.4,3,tr,112); feet(f,tr if e<5 else G)
    for x in(64,87):
        for y in(103,109,118): f.part([(x-5,y),(x+1,y+1.4),(x-5,y+2.6)],D,1,line=False)
    if e in(1,5): [f.part([(75.5+s*1,99),(75.5+s*13,99),(75.5+s*19,120),(75.5+s*7,116)],A,4,folds=.6) for s in(-1,1)]
    torso(f,A,0,100); plate(f,F_,tr,1)
    for s in(-1,1):
        for y in(79,85): f.part([(75.5+s*14,y),(75.5+s*5,y+2),(75.5+s*13,y+3)],D,1,line=False)
    gem(f,c,86,4)
    def blade_(x,y,a,b):
        t=T(x,y,a); f.part(t((-9,-1.8),(2,-1.8),(2,1.8),(-9,1.8)),INKY,1.6); f.part(t((1,-4),(4,-4),(4,4),(1,4)),tr,1.6)
        if e==1: f.part(t((4,-2.4),(34,-4),(48,-9),(44,0),(30,2.6),(4,2.4)),S_,2.4)
        elif e==2: f.part(t((4,-3),(26,-5),(46,-13),(52,-15),(46,-1),(28,4),(4,3)),S_,3); f.part(t((10,-1),(30,-1.4),(40,-5),(30,1)),EMB,1.4,line=False)
        elif e==3: f.part(t((4,-4),(44,-4),(50,2),(44,5),(4,4)),S_,3); [f.part(t((8+i*6,4),(13+i*6,4),(10+i*6,8.4)),WINE,1.2) for i in range(6)]; f.glow(t((8,0),(42,0)),c,1.2,3)
        elif e==4: f.glow(t((5,0),(30,-2),(52,-9)),b,2.8,5)
        else: f.part(t((4,-4),(20,-7),(52,-10),(66,-15),(56,-1),(24,5),(4,4)),PEARL,3); f.glow(t((8,0),(28,-1),(54,-7)),b,1.8,5)
    arm(f,(60,80),(49,89),(46,100),F_,F_,9.4,tr); blade_(46,100,150,"#ff4ab4" if e==4 else "#ff5a6a"); claws(f,46,100,tr,(40,75,110))
    blade_(107,89,-52,"#4af0ff" if e==4 else "#ffd86a"); arm(f,(91,80),(101,90),(107,89),F_,F_,9.4,tr); claws(f,108,90,tr,(20,60,100))
    for s in(-1,1):
        x=75.5+s*16; f.part([(x-s*5,73),(x+s*6,66),(x+s*(15+e),64-e),(x+s*13,74),(x+s*16,80),(x+s*4,84),(x-s*4,82)],F_ if e<3 or e==5 else STONE,4)
        for j in(0,1): f.part([(x+s*2,70+j*6),(x+s*9,69+j*6),(x+s*4,73+j*6)],D,1,line=False)
    collar(f,F_)
    f.part(curve([(66,70),(54,72),(40,66),(26,72),(20,82),(34,80),(46,82),(58,80),(68,78)]),A if e!=4 else D,3,folds=.8)      # khăn
    rina_head(f)
    # mũ hổ: tai, răng nanh trên trán, chữ vương
    f.part([(60,59),(61,50),(66,44.6),(75.5,42),(85,44.6),(90,50),(91,59),(85,54),(75.5,52),(66,54)],F_,4); [f.part([(75.5+s*13,54),(75.5+s*22,56),(75.5+s*17,60),(75.5+s*21,65),(75.5+s*13,64)],F_,2) for s in(-1,1)]
    for s in(-1,1): ears(f,s,F_,ROSE if e<4 else D,.9+e*.06); f.part([(75.5+s*9,51.4),(75.5+s*12,52),(75.5+s*10.4,58)],'white',1.2); f.glow([(75.5+s*4.6,50),(75.5+s*9.4,48.4)],c,1.6,2); f.part([(75.5+s*13,50),(75.5+s*8,46),(75.5+s*13,52)],D,1,line=False)
    for y,w in((43.4,2.6),(45.6,2),(47.8,2.6)): f.part([(75.5-w,y),(75.5+w,y),(75.5+w,y+1),(75.5-w,y+1)],D,1,line=False)
    if e==4: f.glow([(65,59),(88,59)],c,2.4,3)
    if e==5: [f.glow([(75.5+i*6-1.6,40),(75.5+i*6,28+abs(i)*4),(75.5+i*6+1.6,40)],"#ffd86a",1,4,close=True) for i in(-1,0,1)]
    return f
# ------------------------------------------------------------------ SISA + CHIM LẠC
def fsisa(e):
    f=Fig(); z=swing(); c=["#ffd890","#ffe07a","#ff7a4a","#5affd0","#ffd86a"][e-1]; A=['white','white',"olive",PEARL,PEARL][e-1]; P1=[BRONZE,G,BRONZE,["#04362c","#0c7058","#20b890","#7cf0cc","#e4fff4"],ROSE][e-1]; P2=[EMB,WINE,STONE,INKY,G][e-1]; tr=[BRONZE,G,S_,'white',G][e-1]
    if e>3: up(7)
    # mặt trống đồng
    if e in(1,2,3,5):
        r=[25,31,30,0,40][e-1]; f.part(ell(75.5,62,r),BRONZE if e!=5 else G,3); f.part(ell(75.5,62,r-3),[mixh(q,.45) for q in BRONZE],3); 
        for i in range(12): a=i*30; f.part([P(75.5,62,a-7,9),P(75.5,62,a,r-7),P(75.5,62,a+7,9)],BRONZE if e!=5 else G,1.4,line=False)
        if e==5: sun(f,75.5,62,44,c,20,14)
    else: ring3(f,75.5,60,36,36,c,1.4); ring3(f,75.5,60,28,28,c,.8); [f.glow([P(75.5,60,i*30,29),P(75.5,60,i*30,35)],c,1,2,back=True) for i in range(12)]
    # đuôi dài xòe sau lưng, đầu lông có mắt
    n=[5,8,6,7,9][e-1]; L=[50,66,58,70,78][e-1]
    for i in range(n):
        a=180+(-26+i*(118/(n-1)))+z*.6; q=[P(70,100,a,8),P(70,100,a-5,L*.55),P(70,100,a,L-(i%2)*8)]; x,y=q[2]
        if y>139: q[2]=(x,139); q[1]=(q[1][0],min(134,q[1][1])); x,y=q[2]
        if e==4: f.glow(curve(q),c if i%2 else "#ff4ab4",1.8,3); f.glow(ell(x,y,3),c,1.4,4)
        else: f.part(limb(*q[0],4,*q[1],5.6),P1 if i%2 else P2,2.4); f.part(limb(*q[1],5.6,*q[2],4),P1 if i%2 else P2,2.4); f.part(ell(x,y,4.4),tr,2.4); f.part(ell(x,y,1.8),WINE if e!=3 else INKY,1,line=False)
    for s in(-1,1):                                                         # cánh
        if e==1: feathers(f,s,75.5+s*7,80,34+z,14,54,4,[BRONZE,'cream'],5,4.4)
        if e==2: feathers(f,s,75.5+s*7,80,14+z,13,80,5,[G,'white',WINE],7,5)
        if e==3: q=T(75.5+s*8,80,-90+s*(52+z*.4),1,s); f.part(q((0,-6),(30,-18),(72,-20),(66,-8),(44,0),(48,6),(20,11)),'olive',4); f.part(ell(*P(75.5+s*8,80,-90+s*56,40),9),'white',3); [f.part(w,'red',1,line=False) for x,y in(P(75.5+s*8,80,-90+s*56,40),) for w in([(x-5,y-1.6),(x+5,y-1.6),(x+5,y+1.6),(x-5,y+1.6)],[(x-1.6,y-5),(x+1.6,y-5),(x+1.6,y+5),(x-1.6,y+5)])]
        if e==4: shards(f,s,75.5+s*6,80,((20,74),(40,82),(60,76),(82,62)),20,PEARL,[c],4.6)
        if e==5: feathers(f,s,75.5+s*6,82,8+z,10,92,3,[PEARL,ROSE,G],8,5)
    if e in(3,):
        legs(f,'olive','brown',9,1,S_,112); [f.part([(x+j-1.6,129),(x+j+3,134),(x+j-2,133)],G,1.4) for x in(66,86) for j in(-4,1,6)]
    elif e==4: legs(f,PEARL,'white',7.4,0,None,114); [f.part([(x-3,126),(x+4,126),(x+1,138)],P1,2) for x in(66,85)]
    else:
        h=[128,131,0,0,138][e-1]; f.part(curve([(67,95),(60,110),(52,h-4),(58,h+2),(75,h-1),(92,h+2),(98,h-4),(90,110),(84,95)]),'white' if e!=5 else PEARL,8,folds=.55); f.part([(71,98),(80,98),(83,h-3),(75.5,h+3),(68,h-3)],P2 if e!=1 else BRONZE,4); f.part([(74.6,100),(76.6,100),(76.6,h-6),(74.6,h-6)],tr,1,line=False)
        if e==1: [f.part(limb(x,h,2.6,x+1,136,2),BRONZE,1.4) for x in(70,81)]
    torso(f,A,-1,100); plate(f,[BRONZE,G,'white',PEARL,G][e-1],tr,-1); gem(f,c,86,4.6)
    if e==3: f.part([(73.6,80),(77.4,80),(77.4,92),(73.6,92)],'red',1,line=False); f.part([(69.6,84),(81.4,84),(81.4,88),(69.6,88)],'red',1,line=False)
    arm(f,(61,80),(51,87),(44,80),A,'skin' if e<4 else 'white',7.6,tr); f.glow(ell(42,73,4+e*.4),c,2.4,6)
    t=T(106,90,-86); f.part(t((-38,-1.6),(40,-1.6),(40,1.6),(-38,1.6)),[BARK,G,S_,'white',G][e-1],2)            # trượng đầu chim
    if e!=4: f.part(t((38,-3),(48,-6),(56,-2),(54,3),(72,12),(52,9),(44,7),(38,3)),P1 if e!=5 else G,3); [f.part(t((40+i*3,-4),(42+i*5,-15+i*2),(45+i*3,-5)),P2,1.6) for i in range(3)]; f.glow(t((51,0),(52,1)),c,2,3)
    else: f.glow(t(*ell(54,0,11)),c,1.6,4); f.glow(t((40,0),(54,0),(72,0)),c,1.6,4)
    arm(f,(90,80),(100,90),(106,90),A,'skin' if e<4 else 'white',7.6,tr)
    for s in(-1,1): x=75.5+s*15; [f.part([(x-s*3,74+j*4),(x+s*(11+e-j*2),68+j*5),(x+s*(8-j),79+j*4),(x-s*2,82+j*2)],[tr,P2,A][j],2.6) for j in range(3)]
    collar(f,P2 if e!=1 else BRONZE)
    h_sisa(f,[(),(),[(0,360,0,.2,["#4a5038","#989e80","#d8dcc4","#ffffff"])],[(185,235,.3,1,["#0a4a38","#1c9a70","#5affb0","#d8fff0"])],[(185,235,.3,1,["#8a2c6a","#e06ab0","#ffb0dc","#ffffff"])]][e-1])
    # mũ chim lạc: mào bay ra sau, mỏ dài
    for i in range(3+(e>1)+(e>4)): a=-112-i*17; x,y=P(74,46,a,30+e*2); f.part(limb(*P(74,46,a,7),4,x,y,2),P1 if i%2==0 else P2,2); f.part(ell(x,y,3),tr,1.6)
    f.part([(63,52),(64,44),(70,39),(78,38),(86,42),(88,50),(80,47),(70,48)],P1 if e!=5 else G,3.4); f.part([(84,41),(94,42),(114,48),(94,48),(85,47)],tr if e!=1 else 'gold',2); f.glow([(80,43),(83,43.6)],c if e>3 else "#ff5a2a",1.6,2)
    if e==4: f.glow([(66,59),(86,59)],c,2.2,3)
    return f
# ------------------------------------------------------------------ SILKE + BẠCH XÀ (nửa thân dưới là rắn)
def fsilke(e):
    f=Fig(); z=swing(); c=["#d8a0ff","#7ad8ff","#a8ff5a","#4af0ff","#ff8aff"][e-1]; B=[SNOW,["#1a2c5c","#3c5ca8","#7ca4e0","#c0dcff","#ffffff"],["#1c2818","#3c5030","#6c8450","#a8bc80","#e4f0c0"],INKY,["#1a0a40","#40208c","#7044cc","#ac84f8","#ecdcff"]][e-1]; bel=['cream','white',STONE,["#0a3a5c","#1470a0","#30b8e8","#8ceeff","#ffffff"],PEARL][e-1]; H=[VIO,NAVY,'purple',["#4a0a30","#90185c","#e8388c","#ff8ac0","#ffe0f0"],G][e-1]; tr=[G,G,S_,'white',G][e-1]
    if e>3: up(5)
    if e==5: f.glow(ell(75.5,56,45),c,1.4,3,back=True); f.part(ell(75.5,56,38),["#05030f","#0c0620","#140a34","#241050","#4a1c80"],10); [f.dots([P(75.5,56,i*47,12+i*37%25)],"#ffffff") for i in range(22)]
    if e==4: [f.glow([P(x,y,60*i+30,8) for i in range(7)],c,.9,2,back=True,power=.5) for x,y in((30,40),(44,32),(120,40),(106,32),(26,56),(124,56))]
    # các đầu rắn phụ mọc sau lưng, mỗi thời một nhiều
    for i in range([0,2,2,4,6][e-1]):
        s=-1 if i%2 else 1; j=i//2; p=[(75.5+s*6,92),(75.5+s*(26+j*6),84-j*4),(75.5+s*(22+j*12),58-j*2),(75.5+s*(38+j*8),40+j*10-(e==5)*6)]; q=tube(f,p,8,5,B,3)
        x,y=q[-1]; f.part([(x-s*5,y-4),(x+s*3,y-5),(x+s*12,y+1),(x+s*8,y+5),(x-s*4,y+5)],B,2.6); f.glow([(x+s*2,y-1),(x+s*5,y)],c,1.6,2); f.glow([(x+s*12,y+3),(x+s*17,y+5)],"#ff5a7a",.7,1)
    # thân rắn cuộn
    def coil(p,w0,w1):
        q=curve(p,10); n=len(q); L,Q=[],[]
        for i,(x,y) in enumerate(q):
            a,b=q[max(0,i-1)],q[min(n-1,i+1)]; d=max(.01,math.hypot(b[0]-a[0],b[1]-a[1])); r=(w0+(w1-w0)*i/n)/2; nx,ny=-(b[1]-a[1])/d*r,(b[0]-a[0])/d*r; L.append((x+nx,y+ny)); Q.append((x-nx,y-ny))
        f.part(L+Q[::-1],B,7)
        for i in range(4,n-3,5): x,y=q[i]; f.part([(x-3,y),(x,y-3),(x+3,y),(x,y+3)],H,1.2,line=False) if e!=4 else f.glow([(x-2,y),(x+2,y)],c,1,2)
    coil([(98,122),(114,124),(126,114),(124,100),(132,92-z*.4)],11,2)
    if e==4: f.glow([(132,92),(136,82)],c,1.4,4)
    coil([(60,118),(38,116),(34,124),(60,122),(92,118),(110,122)],13,13); coil([(76,110),(98,112),(116,124),(96,134),(56,134),(30,130),(28,120),(44,114)],16,14)
    f.part(curve([(65,94),(60,108),(66,122),(78,128),(90,120),(90,106),(86,94)]),B,8); f.part([(70,98),(81,98),(84,112),(78,124),(70,114)],bel,4)
    for y in(101,106,111,116): f.part([(70,y),(83,y),(82.6,y+1.1),(70.4,y+1.1)],[mixh(x,.4) for x in SNOW],1,line=False)
    # mang bành sau đầu
    g=1+.08*e
    f.part(curve([(75.5,34-e),(75.5-20*g,42),(75.5-29*g,58),(75.5-22*g,76),(66,86),(85,86),(75.5+22*g,76),(75.5+29*g,58),(75.5+20*g,42)]),B,8); f.part(curve([(75.5,40-e),(75.5-14*g,46),(75.5-21*g,59),(75.5-15*g,74),(70,82),(81,82),(75.5+15*g,74),(75.5+21*g,59),(75.5+14*g,46)]),H,5)
    for s in(-1,1): f.part(ell(75.5+s*20*g,60,3.6,5.4),tr,2); f.glow([(75.5+s*20*g,58),(75.5+s*20*g,62)],c,1.8,3)
    torso(f,[VIO,NAVY,'purple',INKY,VIO][e-1],-2,99); plate(f,[G,bel,INKY,'white',G][e-1],tr,-2); gem(f,c,86,4.8)
    sl=[VIO,NAVY,'purple',INKY,PEARL][e-1]
    arm(f,(62,80),(51,86),(45,78),sl,'skin' if e<4 else tr,7.4,tr)
    if e==3: f.part([(36,62),(52,62),(54,76),(34,76)],S_,4); f.glow([(39,69),(49,69)],c,4,5)
    else:
        f.glow(ell(44,68,5+e*.5),c,2.4,6)
        if e>1: ring3(f,44,68,12,4,c,.9,back=False,tilt=-20)
    t=T(106,90,-84)                                                         # gậy rắn quấn
    if e==3: arm(f,(89,80),(98,88),(104,88),sl,'black',7.4,tr); t=T(104,88,-8); f.part(t((-14,-4),(26,-4),(26,4),(-14,4)),INKY,3); f.part(t((26,-3),(38,-5),(38,5),(26,3)),S_,2); f.glow(t((38,0),(58,-3),(74,0),(56,4)),c,2,7,close=True)
    else:
        f.part(t((-38,-1.6),(42,-1.6),(42,1.6),(-38,1.6)),[BARK,G,0,'white',G][e-1],2); q=[(x,math.sin(x*.24)*4.4) for x in range(-20,48,3)]; f.part(t(*([(x,y-1.6) for x,y in q]+[(x,y+1.6) for x,y in q[::-1]])),B,1.6)
        f.part(t((44,-4),(52,-6),(60,0),(52,5),(44,4)),B,2.4); f.glow(t((52,-1),(53,0)),"#ff5a7a",2,3)
        if e!=1: f.glow(t(*ell(66,0,5+e*.6)),c,2.2,6)
        arm(f,(89,80),(98,90),(106,90),sl,'skin' if e<4 else tr,7.4,tr)
    for s in(-1,1): x=75.5+s*14; f.part([(x-s*4,73),(x+s*8,68),(x+s*(15+e),72),(x+s*8,79),(x-s*2,82)],tr if e!=4 else INKY,3)
    collar(f,H)
    h_silke(f,[(),[(255,335,.18,1,["#070d26","#13204e","#22397f","#7fa6ee"])],[(255,335,.18,1,["#0e0618","#2c1444","#54287c","#8c50c0"])],[(255,335,.18,1,["#06183a","#0e4c86","#2c9cd8","#b8f4ff"])],[(255,335,.18,1,["#0a0420","#2a1262","#6a34c8","#e0b0ff"])]][e-1])
    # đầu rắn trùm trán, hai nanh
    f.part([(62,52),(63,43),(70,36),(75.5,34),(81,36),(88,43),(89,52),(82,48),(75.5,50),(69,48)],B,4)
    for s in(-1,1): f.part([(75.5+s*5,48),(75.5+s*8,48),(75.5+s*6,55)],'white',1.2); f.glow([(75.5+s*4,42.6),(75.5+s*9,41)],c if e>2 else "#ff5a7a",1.8,2)
    for i in range(1+2*(e//2)): k=i-(e//2); f.part([(75.5+k*6-2.4,37+abs(k)),(75.5+k*8,18-e*1.4+abs(k)*6),(75.5+k*6+2.4,37+abs(k))],H if e!=4 else INKY,2)
    return f
# ------------------------------------------------------------------ BOREN + VOI CHÍN NGÀ
def fboren(e):
    f=Fig(); z=swing()*.4; c=["#ffd890","#ff9a4a","#ff7a2a","#ffd84a","#ffb84a"][e-1]; B=[STONE,["#2c1c18","#5c4038","#947064","#c8a898","#f4e0d0"],'olive',["#3a2a04","#7c5c0c","#c89c1c","#ffd84a","#fff4b0"],["#140c2c","#30205c","#54409c","#8c78d4","#d4c8ff"]][e-1]; A=[BRONZE,WINE,INKY,INKY,G][e-1]; tr=['cream',G,S_,S_,G][e-1]; iv='cream' if e!=4 else 'white'
    if e==5: sun(f,75.5,58,48,"#ffb84a",16,14); [f.part([P(x,y,a,r) for a,r in((0,6),(70,5),(140,7),(220,5),(290,6))],STONE,3) for x,y in((8,70),(16,48),(142,66),(134,44),(4,98))]
    if e==2: f.part([(44,64),(107,64),(104,38),(47,38)],WINE,4); f.part([(42,40),(75.5,22),(109,40)],G,4); [f.part(limb(x,40,3,x,66,3),G,1.4) for x in(47,104)]      # bành kiệu sau lưng
    if e==3: [f.part([(75.5+s*14,70),(75.5+s*32,64),(75.5+s*32,40),(75.5+s*14,44)],'olive',4) or [f.part(ell(75.5+s*(19+j%2*8),48+j//2*8,3),INKY,1.6) for j in range(6)] for s in(-1,1)]
    if e==4: [f.part([(75.5+s*20,72),(75.5+s*36,66),(75.5+s*32,34),(75.5+s*24,36)],INKY,4) or f.glow([(75.5+s*28,40),(75.5+s*29,62)],c,2,4) for s in(-1,1)]
    # chân cột
    if e==3:
        f.part([(48,100),(103,100),(108,112),(43,112)],'olive',5)
        for x in(52,99): f.part(curve([(x-20,116),(x-16,108),(x+16,108),(x+21,116),(x+16,131),(x-15,131)]),INKY,5); [f.part(ell(x-12+j*8,121,4.2),S_,2) for j in range(4)]; [f.part([(x-15+j*5,130),(x-12.4+j*5,130),(x-12.4+j*5,133),(x-15+j*5,133)],S_,1,line=False) for j in range(7)]
    for s in(-1,1) if e!=3 else (): x=75.5+s*14; f.part([(x-9,98),(x+9,98),(x+11,132),(x-11,132)],B,6); [f.part(ell(x+j*6,131,3,2.4),iv,1.4) for j in(-1,0,1)]; f.part([(x-10,116),(x+10,116),(x+10.6,123),(x-10.6,123)],A,2.4)
    w=6+e*1.2; torso(f,B,w,104,12); f.part([(55-e,76),(96+e,76),(100+e,88),(90,100),(61,100),(51-e,88)],A,8); f.part([(60,79),(91,79),(92,87),(75.5,98),(59,87)],B if e!=2 else G,4); gem(f,c,88,5.4); f.part([(57,100),(94,100),(95,106),(56,106)],tr,2.4)
    if e in(1,2,5): f.part([(66,105),(85,105),(83,124),(75.5,130),(68,124)],[BARK,WINE,0,0,VIO][e-1],4); f.part([(68,120),(83,120),(82,123),(69,123)],tr,1.2)
    arm(f,(50-e,82),(38-e,95),(40,110),B,B,14+e*.6,A); f.part(ell(40,111,8.4+e*.4),A if e>2 else B,4); [f.part(ell(35+j*5,117,2.4,2),iv,1.4) for j in range(3)]
    # vũ khí tay phải
    t=T(114,92,-56); K=1+.08*e
    if e==1: f.part(t((-18,-2),(34,-2),(34,2),(-18,2)),BARK,2); f.part(t((26,-13),(46,-15),(50,0),(46,15),(26,13),(30,0)),STONE,5)
    elif e==2: f.part(t((-18,-2),(40,-2),(40,2),(-18,2)),G,2); f.part(t(*ell(42,0,15)),BRONZE,5); [f.part(t(P(42,0,a-9,13),P(42,0,a,23),P(42,0,a+9,13)),S_,2) for a in range(0,360,45)]
    elif e==3: f.part(t((-10,-8),(16,-9),(16,9),(-10,8)),INKY,4); [f.part(t((14,y-2.4),(52,y-2),(52,y+2),(14,y+2.4)),S_,2) for y in(-6,0,6)]; f.part(t((44,-10),(48,-10),(48,10),(44,10)),INKY,2); f.glow(t((52,-6),(56,-6)),c,2,5); f.glow(t((52,6),(56,6)),c,2,5)
    elif e==4: f.part(t((-6,-12),(16,-13),(20,-8),(20,8),(16,13),(-6,12)),B,5); f.part(t((20,-9),(46,-3),(56,0),(46,3),(20,9)),S_,4); [f.glow(t((24+i*8,-8+i*1.8),(21+i*8,8-i*1.8)),c,1.2,3) for i in range(4)]
    else: f.part(t((-20,-2.4),(40,-2.4),(40,2.4),(-20,2.4)),G,2); f.part(t((28,-20),(52,-22),(58,-8),(58,8),(52,22),(28,20),(34,0)),VIO,6); f.glow(t((42,-13),(48,0),(42,13),(38,0)),c,1.4,6,close=True)
    arm(f,(101+e,82),(111+e,94),(114,92),B,B,14+e*.6,A)
    # giáp vai là tai voi
    for s in(-1,1):
        x=75.5+s*(17+e); f.part(curve([(x-s*4,68),(x+s*10,58-e),(x+s*(22+e),64),(x+s*(22+e),82),(x+s*10,92),(x-s*2,84)]),B,6); f.part(curve([(x+s*2,71),(x+s*10,65),(x+s*17,69),(x+s*16,80),(x+s*8,85)]),[ROSE,ROSE,INKY,INKY,VIO][e-1] if e!=1 else ["#4a2c34","#80505c","#b07c88","#d8a8b0","#f4d4d8"],3,line=False)
        if e>1: f.part([(x-s*2,68),(x+s*12,58-e),(x+s*20,60),(x+s*12,65),(x,73)],tr,2)
    f.part([(58,70),(93,70),(96,78),(75.5,86),(55,78)],A,3)
    bhead(f)
    # đầu voi trùm mũ, vòi cuộn ngược lên, ngà theo thời: 3,5,7,9,9
    f.part([(59,57),(59,45),(66,37),(75.5,35),(85,37),(92,45),(92,57),(86,52),(75.5,50),(65,52)],B if e!=5 else VIO,5)
    q=tube(f,[(75.5,44),(77,30),(87,21),(98,24),(99,34),(91,36)],10,4.6,B if e!=5 else VIO,4)
    for i in range(6,len(q)-8,5): x,y=q[i]; x1,y1=q[i+1]; d=max(.01,math.hypot(x1-x,y1-y)); nx,ny=-(y1-y)/d*3,(x1-x)/d*3; f.part(limb(x-nx,y-ny,1.1,x+nx,y+ny,1.1),[mixh(k,.45) for k in B] if isinstance(B,list) else INKY,1,line=False)
    for s in(-1,1): f.glow([(75.5+s*6,46),(75.5+s*10,44.6)],c,1.8,2)
    m=[1,2,3,4,4][e-1]
    for s in(-1,1):
        for i in range(m): x,y=75.5+s*(12+i*1.4),51+i*5.4; f.part(curve([(x-s*1,y-2),(x+s*9,y+4),(x+s*(18-i),y-4-e*.6),(x+s*8,y+8),(x-s*1,y+3)],6),iv,2)
    if e==2 or e==5: f.part([(63,44),(65,37),(70,41),(75.5,31),(81,41),(86,37),(88,44),(75.5,40)],G,2)
    if e==5: [f.glow([(75.5+i*8-1.6,34+abs(i)*2),(75.5+i*8,22+abs(i)*5),(75.5+i*8+1.6,34+abs(i)*2)],c,1,4,close=True) for i in(-1,1)]
    return f
FU=dict(dean=fdean,lucas=flucas,rina=frina,sisa=fsisa,silke=fsilke,boren=fboren); FR=['idle0','idle1','idle2','wind','hit','follow','raise']; CUR=['idle0']
def shot(a):
    n,e,fr=a; CUR[0]=fr; q=pose('accor5',fr)
    if n=='dean': q=pose('dean5',fr); q['wr']=0; q['arm']={'wind':-14,'raise':-34}.get(fr,0)
    if n in('sisa','silke'): q['step']*=.2; q['arm']={'wind':-30,'hit':22,'follow':30,'raise':-26,'run':8}.get(fr,0); q['wr']=q['wr']*.5
    if n=='boren': q['step']=0; q['crouch']*=.4; q['lean']*=.5
    if n=='lucas': q['step']=0; q['crouch']*=.3; q['lean']*=.3; q['arm']={'wind':-22,'hit':6,'follow':14,'raise':-34}.get(fr,0); q['wr']={'hit':12,'follow':16}.get(fr,0)
    POSE.update(q); POSE.update(tilt=0,dx=0,dy=0); r=cell(FU[n](e).out(),99); POSE.update(base); POSE.update(tilt=0,dx=0,dy=0); return r
def sample(*who):
    who=who or tuple(FU); J=[(n,e,fr) for n in who for e in range(1,6) for fr in(FR if len(who)>5 else('idle0','hit'))]
    with Pool(4) as p: im=dict(zip(J,p.imap(shot,J)))
    o=Image.new('RGBA',(CW*5,H*2*len(who)),(70,84,106,255))
    for (n,e,fr),i in im.items():
        i.save(f'/tmp/fu_{n}_{e}_{fr}.png')
        if fr in('idle0','hit'): o.alpha_composite(i,((e-1)*CW,(who.index(n)*2+(fr=='hit'))*H))
    o.resize((o.width*2,o.height*2),0).convert('RGB').save('/tmp/fu.png')
if __name__=='__main__': globals()[sys.argv[1]](*sys.argv[2:])
