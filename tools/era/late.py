"""Hình cho ba tướng của Phần 2: Accor trẻ, Mai, Varkas. Mỗi người một áo thăng bậc và năm dáng hợp thể.
    python3 tools/era/late.py sheets [ai...]  -> assets/era/late_<ai>.png: 6 hàng (thăng bậc, rồi năm dáng), 7 khung 208x196 và 2 khung bản đồ 40x40
    python3 tools/era/late.py faces           -> assets/sliced/face_era5_<ai>_up_0.png, xong thì chạy tools/slice_assets.py --pack-only
    python3 tools/era/late.py sample ai...    -> /tmp/late.png (xem thử)"""
import os,sys; os.environ['RIG_H']='196'
from fuse import *
from game_art import small
from fusion import wing
WHO=['young','mai','mistking']; FRAMES=['idle0','idle1','run','wind','hit','follow','raise']
ICE=["#0c1c40","#1c4684","#3c80c8","#84c0f0","#e0f4ff"]; FROST=["#4a6a94","#88b0d8","#c4e0f4","#f0faff","#ffffff"]; STO=["#26344c","#4c6684","#7c9cbc","#b4d0e4","#ecf6ff"]
FLAME=["#4a0c10","#a02420","#e85a28","#ffa83c","#fff0a0"]; SUNG=["#5a2408","#b0601a","#f0a030","#ffd860","#fff8c8"]; CORAL=["#4c0c20","#94203c","#dc4c5c","#ff8c84","#ffd4c0"]
MOSS=["#101c20","#28403c","#48685c","#7c9c84","#c4dcb8"]; JADE=["#0a2428","#14504c","#2c8478","#68bca4","#c8f0dc"]; MIST=["#2c2448","#54487c","#8c80b8","#c4bce0","#f4f0ff"]; DUSK=["#0e0a20","#221a44","#40347c","#6c5cb8","#ac9cf0"]
BLUE_=("#0a1838","#1c3f8c","#3a78e0","#a8dcff"); tress=lambda *r:[(185,235,.12,1,list(r)),(0,360,0,.14,list(r))]; MAIH=tress("#6a3410","#b87020","#f0b848","#fff0b0"); SILV=hair("#2c2440","#6a5c92","#b8acdc","#f8f4ff")
def curls(f,x,y,R0,aa,ramp,tip,r=6):
    """Bờm xoáy của nghê, xếp quanh một điểm."""
    for a in aa: q=P(x,y,a,R0); f.part(ell(*q,r),ramp,3.4); f.part(ell(q[0]-.6,q[1]-.6,r*.42),tip,1.4,line=False)
def hexa(x,y,r,a=0): return [P(x,y,a+i*60,r) for i in range(6)]
def hexline(f,x,y,r,c,w=1.4,b=4): q=hexa(x,y,r); f.glow(q+q[:2],c,w,b)
def hexplate(f,x,y,r,ramp,trim,c=None): f.part(hexa(x,y,r),trim,2.4); f.part(hexa(x,y,r*.76),ramp,3); c and f.glow([(x-1,y),(x+1,y)],c,1.6,3)
def fog(f,xs,y,ramp='white',r=9):
    for i,x in enumerate(xs): f.part(ell(x+math.sin(POSE['ph']+i)*2,y+(i%2)*2,r+i%3*2,3.4),ramp,2,line=False)
def flametail(f,x,y,aa,L,ramps):
    for i,a in enumerate(aa): l=L-abs(i-len(aa)/2)*4; m=P(x,y,a+10,l*.55); f.part(curve([P(x,y,a-90,4),P(*m,a-80,5.5),P(x,y,a-swing()*.4,l),P(*m,a+100,4.5),P(x,y,a+90,4)],6),ramps[i%len(ramps)],3)
# ------------------------------------------------------------------ ACCOR TRẺ
def ryoung():
    """Thiếu Niên Đế: áo giáp băng nhẹ, nửa áo choàng, vương miện pha lê còn hơi rộng."""
    f=Fig(); c="#8fe4ff"
    ring3(f,75.5,66,36,36,c,1); [f.glow([P(75.5,66,i*60+30,37),P(75.5,66,i*60+30,46)],c,1.4,3,back=True) for i in range(6)]
    cape(f,ICE,[(64,75),(52,90),(42,110),(36,130),(50,126),(60,133),(70,124),(76,104),(74,80)])
    legs(f,FROST,ICE,8.8,1,G,114); torso(f,FROST,0,100); plate(f,ICE,G); f.part([(66,99),(74,99),(72,116),(62,114)],ICE,3); f.part([(77,99),(85,99),(89,114),(79,116)],ICE,3); gem(f,c,85,5)
    arm(f,(61,80),(53,90),(56,101),FROST,ICE,8,G)
    t=T(106,89,-58); f.part(t((6,-3),(34,-5),(56,-3),(68,0),(56,3.4),(34,5),(6,3)),ICE,3); f.glow(t((8,0),(62,0)),c,1.7,5); f.part(t((2,-10),(8,-12),(9,-3),(9,3),(8,12),(2,10),(-1,0)),G,3); f.part(t((-11,-1.8),(1,-1.8),(1,1.8),(-11,1.8)),WINE,1.6)
    for d,s in((26,-1),(40,1)): f.part(t((d,s*4),(d+7,s*11),(d+10,s*3.6)),FROST,1.6)
    arm(f,(90,80),(99,90),(106,89),FROST,ICE,8,G)
    for s in(-1,1): x=75.5+s*16; f.part([(x-s*5,72),(x+s*5,66),(x+s*15,67),(x+s*11,76),(x+s*5,84),(x-s*4,82)],ICE,4); f.part([(x-s*3,75),(x+s*8,70),(x+s*6,77),(x-s*2,79)],G,2)
    collar(f,WINE); h_accor(f,hair(*BLUE_))
    for i in range(5): x=75.5+(i-2)*6; h=13-abs(i-2)*3; y=48+abs(i-2)*1.8; f.part([(x-2.6,y),(x,y-h),(x+2.6,y)],FROST,1.6)
    f.part([(61,55),(66,49),(75.5,46.6),(85,49),(90,55),(75.5,51)],G,1.8); f.glow([(75.5,46),(77,49),(75.5,52),(74,49)],c,1,3,close=True)
    return f
def fyoung(e):
    f=Fig(); z=swing(); c=["#a0e4ff","#ffd060","#ff8a3a","#4af0ff","#ffe08a"][e-1]
    B=[STO,ICE,STONE,INKY,PEARL][e-1]; M=[ICE,G,WINE,["#0a3a5c","#1470a0","#30b8e8","#8ceeff","#ffffff"],VIO][e-1]; tr=['cream',G,S_,'white',G][e-1]; tip=['white',WINE,EMB,VIO,G][e-1]
    if e==5:
        up(8); sun(f,75.5,56,46,c,16,14)
        for s in(-1,1): feathers(f,s,75.5+s*5,84,18+z,13,86,6,[PEARL,VIO,G],6,6)
    if e==4: up(5); ring3(f,75.5,64,40,40,"#ff4ab4",1); [f.glow([P(75.5,64,a+z,46),P(75.5,64,a+8+z,58),P(75.5,64,a+16+z,46)],c if i%2 else "#ff4ab4",1.2,3,back=True,close=True) for i,a in enumerate(range(0,360,36))]
    if e==2: cape(f,WINE,[(66,76),(54,92),(46,112),(40,132),(56,127),(68,133),(82,127),(98,132),(98,104),(86,80)])
    if e==3:                                                                # hai đầu nghê thép phun lửa sau vai
        for s in(-1,1):
            q=T(75.5+s*13,74,-90+s*56,1,s); f.part(q((0,-7),(24,-9),(24,9),(0,7)),INKY,5); f.part(q((20,-12),(42,-12),(48,-6),(48,6),(42,12),(20,12)),STONE,5); f.part(q((36,-7),(49,-8),(49,8),(36,7)),INKY,2); f.glow(q((46,0),(60,0)),c,4,7)
            curls(f,*q((22,0))[0],12,range(0,360,60),WINE,EMB,4)
    flametail(f,64,104,[205,190,172,158,146][:3+(e>1)+(e>3)],40+e*5,[M,tip if e<5 else G])
    legs(f,B,B,10+(e==3)*2,3,tr,113); feet(f,tr if e!=1 else 'white',1.2)
    for x in(66,86): curls(f,x,113,5.4,(200,90,340),M,tip,3.2)
    if e in(1,2,5): [f.part([(75.5+s*1,99),(75.5+s*13,99),(75.5+s*(17+e),119),(75.5+s*7,115)],[ICE,WINE,0,0,VIO][e-1],4,folds=.6) for s in(-1,1)]
    torso(f,B,1+(e==3)*3,101); plate(f,[FROST,ICE,INKY,'white',G][e-1],tr,1); gem(f,c,87,5)
    # quả cầu của nghê ở tay trái, mỗi thời một to
    arm(f,(60,81),(49,89),(43,99),B,B,9.6+(e==3)*3,tr); R0=[7,11,10,9,12][e-1]
    if e<4: f.part(ell(40,104,R0),[FROST,G,S_][e-1],R0*.8); [f.part(curve([(40-R0*.7,104+k*R0*.5),(40,104+k*R0*.2),(40+R0*.7,104+k*R0*.5)]),[ICE,WINE,INKY][e-1],1,line=False) if False else f.dots([(40+j,104+k*3+abs(j)*.3) for j in range(-int(R0*.6),int(R0*.6))],["#3c80c8","#a01a2c","#292b38"][e-1]) for k in(-1,0,1)]
    else: f.glow(ell(40,102,R0*.7),c,2.4,7,close=True); ring3(f,40,102,R0*1.5,R0*.5,c,1,back=False,tilt=-18)
    claws(f,43,97,tr,(50,85,120))
    # đao
    t=T(109,90,-56); L=[52,58,60,66,78][e-1]
    if e==4: f.glow(t((6,-3),(L,-8),(L+6,0),(L-6,5),(6,3)),c,1.4,6,close=True); f.part(t((-20,-2),(6,-3),(6,3),(-20,2)),'white',2)
    else:
        f.part(t((6,-4),(L*.5,-7),(L*.8,-11),(L,-6),(L*.94,3),(L*.6,6),(6,4)),[FROST,G,S_,0,PEARL][e-1],3.4); f.glow(t((9,0),(L*.85,-2)),c,1.5,4)
        [f.part(t((L*.4+i*9,5),(L*.4+4+i*9,11),(L*.4+8+i*9,5)),tr,1.4) for i in range(2)]; f.part(t((0,-9),(7,-10),(8,0),(7,10),(0,9)),tr,3); f.part(t((-13,-2),(1,-2),(1,2),(-13,2)),'brown',1.6)
    arm(f,(92,81),(102,91),(109,90),B,B,9.6+(e==3)*3,tr); claws(f,110,91,tr,(20,60,100))
    for s in(-1,1): curls(f,75.5+s*18,76,6.5,([200,150,250,300,90] if s<0 else [340,30,290,240,90]),M,tip,4.6+e*.3)
    # bờm quanh mặt, đầu người, mặt nạ nghê đội trên trán
    n=9+e; curls(f,75.5,58,20+e*.8,[150+i*(240/(n-1)) for i in range(n)],M,tip,5.2+e*.3); f.part([(63,71),(88,71),(90,77),(75.5,82),(61,77)],[ICE,WINE,INKY,'white',G][e-1],3)
    h_accor(f,hair(*[("#090b16","#1c2238","#3a4468","#8894c0"),BLUE_,("#050b1e","#15264e","#2c4a84","#6c94cc"),BLUE_,("#2a4c9c","#5c9ce8","#b0dcff","#ffffff")][e-1]))
    f.part([(60,54),(61,46),(67,39),(75.5,37),(84,39),(90,46),(91,54),(84,50),(75.5,52),(67,50)],B if e<5 else PEARL,4)
    f.part([(70,44),(81,44),(84,49),(80,53),(71,53),(67,49)],tr,2.4); f.dots([(73,49),(74,49),(78,49),(77,49)],"#14121c")
    for s in(-1,1):
        f.part([(75.5+s*5,51.6),(75.5+s*8.4,51),(75.5+s*7,58)],'white',1.2); f.glow([(75.5+s*8,44.6),(75.5+s*12,43)],c if e>1 else "#ffd040",1.8,2); f.part([(75.5+s*13,46),(75.5+s*23,38),(75.5+s*17,51)],B if e<5 else PEARL,2.4)
        if e>1: antler(f,75.5+s*7,40,s,.5+e*.09,tr,3.8,int(e>3))
    f.part(curve([(74,40),(72,32),(75.5,26-e),(79,32),(77,40)]),M,2)
    return f
# ------------------------------------------------------------------ MAI
def rmai(bare=False):
    """Nữ Vương Bình Minh: vẫn cưỡi con rồng vàng, giờ rồng đã lớn, cánh có lông lửa."""
    f=Fig(); z=swing(); c="#ffe07a"; k=dict(s=SUNG,w=CORAL,h='cream',c=c); q0=dict(POSE); POSE.update(lean=q0['lean']*.25,crouch=q0['crouch']*.4,step=0); up(3)
    if bare: up(-3)   # ngồi trên lưng phụng hoàng: bỏ con rồng vàng
    else:
        sun(f,64,58,34,c,12,8); wing(f,k,1,70,86,.92,z*1.4-14,False); wing(f,k,-1,52,88,1.02,z*1.4-6,True)
        tail(f,[(36,108),(20,118),(6,116),(-4,102),(2,88),(12,84)],SUNG,CORAL,7,lambda x,y:[f.part([P(x,y,a-90,4),P(x,y,a,r),P(x,y,a+90,4)],FLAME,2.4) for a,r in((-60,16),(-15,20),(30,15))])
        for i,(x,x1) in enumerate(((44,38),(88,94),(34,28),(76,80))):
            r=[mixh(p,.3) for p in SUNG] if i<2 else SUNG; f.part(limb(x,106,14,x1,120,9),r,5); f.part(limb(x1,120,8,x1+3,134,6),r,3); [f.part([(x1+j-1,132),(x1+j+6,138),(x1+j-2,137)],'cream',1.4) for j in(-2,2,6)]
        f.part(curve([(30,98),(30,112),(46,120),(70,119),(90,112),(97,96),(86,86),(60,90),(42,90)]),SUNG,10); f.part(curve([(42,112),(58,117),(78,114),(91,104),(84,104),(64,109)]),'cream',4,line=False)
        tube(f,[(84,98),(102,92),(108,74),(118,62)],22,12,SUNG,7); tube(f,[(93,100),(108,92),(113,76),(121,66)],7,6,'cream',3)
        for i,(x,y) in enumerate(((97,82),(102,70),(107,60))): f.part([(x+2,y+7),(x-10,y-6),(x+5,y-2)],CORAL,2)
        f.part([(113,66),(114,55),(123,49),(133,53),(147,58),(149,64),(136,66),(126,71)],SUNG,5); f.part([(125,68),(146,66),(141,72),(127,75)],SUNG,2); [f.part([(x,65),(x+3,65),(x+1.4,70)],'white',1) for x in(134,140,145)]
        f.glow([(125,58),(130,59)],"#ff4a3a",2,3); [f.part(curve([(118+i*5,54),(112+i*4,44),(103+i*6,36)])+[(120+i*5,51)],'cream',2) for i in(0,1)]; f.part([(114,64),(103,62),(113,70)],CORAL,2)
        f.part([(46,88),(74,86),(80,96),(76,112),(60,116),(46,108)],CORAL,4,folds=.4); f.part([(46,106),(60,113),(77,109),(77,112),(60,117),(46,110)],G,1.4)
    # người cưỡi
    if not bare: POSE.update(dx=POSE.get('dx',0)-14); up(17)
    f.part(limb(70,98,11,86,110,8),'white',4); f.part(limb(86,109,8,84,123,6),CORAL,3); f.part([(80,121),(88,121),(94,127),(80,127)],G,2)
    f.part(curve([(66,76),(50,82),(34,78),(22,88),(36,94),(52,96),(66,90)]),CORAL,4,folds=.8)
    torso(f,'white',-2,100); plate(f,SUNG,G,-3); f.part([(66,98),(86,98),(90,110),(64,110)],CORAL,4,folds=.6); gem(f,"#ff6a5a",85,4.4)
    arm(f,(62,80),(58,91),(70,97),'white',SUNG,7,G)
    t=T(106,88,-52); f.part(t((-46,-1.6),(28,-1.6),(28,1.6),(-46,1.6)),G,2); f.part(t((26,-8),(38,-5),(62,0),(38,5),(26,8),(31,0)),FROST,3); f.glow(t((32,0),(58,0)),c,1.6,5); [f.part(t((24,s*2),(18,s*12),(32,s*7)),FLAME,2) for s in(-1,1)]
    arm(f,(89,80),(98,88),(106,88),'white',SUNG,7,G)
    for s in(-1,1): x=75.5+s*13; [f.part([(x-s*3,73+j*4),(x+s*(12-j*2),67+j*5),(x+s*(8-j),78+j*4),(x-s*2,81+j*2)],[G,CORAL][j],2.6) for j in(0,1)]
    collar(f,'cream'); h_sisa(f,MAIH)
    f.part([(63,55),(68,49),(76,47),(85,49),(89,55),(76,51)],G,1.8); [f.glow([(76+i*6-1.6,48+abs(i)),(76+i*7,36+abs(i)*4),(76+i*6+1.6,48+abs(i))],c,1,3,close=True) for i in(-1,0,1)]; f.dots([(76,50),(75,50),(76,51)],"#ff4a5a")
    return f
def fmai(e):
    f=Fig(); z=swing(); c=["#ffd07a","#ffe07a","#ff8a3a","#ff5abe","#fff0a0"][e-1]; F1=[FLAME,SUNG,WINE,INKY,PEARL][e-1]; F2=[SUNG,CORAL,S_,["#4a0a30","#90185c","#e8388c","#ff8ac0","#ffe0f0"],SUNG][e-1]; A=['white','white',STONE,'white',PEARL][e-1]; tr=[CORAL,G,INKY,INKY,G][e-1]
    if e>1: up(3+e)
    if e==5: sun(f,75.5,54,42,c,20,16); ring3(f,75.5,54,34,34,"#ff9ac0",1)
    if e==2: ring3(f,75.5,60,34,34,c,1.2)
    # đuôi phụng dài buông xuống, đầu lông có mắt
    n=[3,5,4,5,7][e-1]
    for i in range(n):
        a=90+(i-(n-1)/2)*(26 if e<5 else 22)+z*.7; L=[40,52,40,50,58][e-1]-abs(i-(n-1)/2)*3; x0,y0=75.5+(i-(n-1)/2)*3,98; x,y=P(x0,y0,a,L); y=min(y,143); m=((x0+x)/2-math.cos(math.radians(a))*4,(y0+y)/2)
        if e==4: f.glow([(x0,y0),m,(x,y)],[c,"#4af0ff"][i%2],2.2,4); f.glow(ell(x,y,3.4),"#4af0ff",1.4,3)
        else: f.part(limb(x0,y0,5,*m,7),[F1,F2][i%2],3); f.part(limb(*m,7,x,y,4),[F1,F2][i%2],3); f.part([(x-6,y+1),(x,y-8),(x+6,y+1),(x,y+8)],F2 if i%2==0 else F1,2.4); f.part(ell(x,y,2.4),[JADE,JADE,INKY,0,VIO][e-1],1.4,line=False)
    for s in(-1,1):
        if e==1: feathers(f,s,75.5+s*7,82,26+z,17,60,4,[FLAME,SUNG],6,5)
        if e==2: feathers(f,s,75.5+s*6,82,4+z,13,88,4,[SUNG,CORAL,'white'],8,5.4)
        if e==3:
            q=T(75.5+s*8,82,-90+s*(46+z*.4),1,s); f.part(q((0,-7),(28,-20),(88,-26),(78,-12),(50,-4),(58,6),(30,12),(4,11)),STONE,5); f.part(q((28,-20),(88,-26),(82,-18),(30,-13)),WINE,2); f.glow(q((14,-3),(52,-10)),c,1.4,3)
            for k in(24,42): f.part(q((k,4),(k+10,2),(k+9,14),(k+1,15)),INKY,2); p=q((k+5,15))[0]; f.glow([p,(p[0]-s*4,p[1]+20)],c,3.4,6,back=True)
        if e==4: shards(f,s,75.5+s*6,82,((12,88),(30,92),(48,88),(66,80),(86,66)),20,INKY,["#ff5abe","#4af0ff"],4.8)
        if e==5: feathers(f,s,75.5+s*5,82,-4+z,10,94,3,[SUNG,FLAME],6,5.4); feathers(f,s,75.5+s*6,85,60+z,11,78,5,[PEARL,CORAL],5,5); feathers(f,s,75.5+s*5,90,112+z,11,54,5,[G],3,4)
    b=[SUNG,G,INKY,INKY,G][e-1]; legs(f,A if e!=4 else INKY,b,8,0,tr if e!=1 else None,113)
    for x in(66,86): [f.part([(x+j-1.6,129),(x+j+3,135),(x+j-2,133)],b if e!=3 else S_,1.4) for j in(-4,1,6)]
    for s in(-1,1): f.part([(75.5+s*1,98),(75.5+s*12,98),(75.5+s*(18+e),114),(75.5+s*11,122),(75.5+s*4,114)],[F1,F2][s>0],4,folds=.6)
    torso(f,A,-2,99); plate(f,[SUNG,CORAL,WINE,INKY,G][e-1],tr if e!=2 else G,-2); gem(f,["#ff6a5a","#ff5a6a","#ffb03a","#4af0ff","#ff7ab0"][e-1],86,4.8)
    arm(f,(62,80),(51,86),(43,78),A,b,7.4,tr); f.part(curve([(38,76),(34,64),(40,56),(41,46),(48,58),(52,66),(48,76)]),FLAME,4) if e!=4 else f.glow([(38,74),(43,56),(48,74)],"#4af0ff",1.4,5,close=True)
    t=T(107,89,-30); L=[46,54,54,60,68][e-1]; f.part(t((-44,-1.6),(18,-1.6),(18,1.6),(-44,1.6)),[BARK,G,INKY,'white',G][e-1],2)           # thương lông phụng
    if e==4: f.glow(t((16,-6),(L,0),(16,6),(22,0)),c,1.4,6,close=True)
    else: f.part(t((14,-9),(26,-6),(L,0),(26,6),(14,9),(20,0)),[FROST,FROST,S_,0,PEARL][e-1],3); f.glow(t((22,0),(L-6,0)),c,1.6,4); [f.part(t((13,s*2),(6-i*5,s*(13-i*2)),(16-i*4,s*5)),F1 if i%2 else F2,2) for s in(-1,1) for i in range(1+e//2)]
    arm(f,(89,80),(99,89),(107,89),A,b,7.4,tr)
    for s in(-1,1): x=75.5+s*14; [f.part([(x-s*3,73+j*4),(x+s*(13+e-j*2),64+j*5),(x+s*(9-j),78+j*4),(x-s*2,82+j*2)],[tr,F2,F1][j],2.6) for j in range(3)]
    collar(f,'cream' if e!=4 else INKY); h_sisa(f,[MAIH,MAIH,tress("#2a0c14","#6c1c24","#c04030","#ffa070"),tress("#4a0a3c","#a8206c","#ff5ab0","#ffd0ec"),tress("#a8401c","#f09030","#ffd870","#ffffff")][e-1])
    for i in range(3+e//2): a=-108-i*17; x,y=P(74,46,a,28+e*2.4); f.part(limb(*P(74,46,a,7),4.4,x,y,2),F1 if i%2==0 else F2,2); f.part(ell(x,y,3.4),G if e!=4 else 'white',1.6); f.dots([(x,y)],"#20405a")
    f.part([(63,53),(63,45),(69,39),(77,37),(85,41),(90,48),(88,54),(80,49),(70,50)],F2 if e not in(3,) else STONE,4); f.part([(85,42),(93,42),(101,48),(102,56),(96,51),(86,50)],G if e<4 or e==5 else 'white',2.4); f.glow([(80,44.6),(85,46)],"#ff4a3a" if e<4 else c,1.8,2)
    f.part([(74,40),(71,25-e*2),(79,32),(81,39)],F1,2)
    if e==4: f.glow([(65,59),(88,59)],"#4af0ff",2.4,3)
    return f
# ------------------------------------------------------------------ VARKAS
def longhair(f,ramp): f.part(curve([(64,56),(58,72),(52,88),(56,98),(64,90),(70,78),(82,78),(90,92),(97,96),(98,84),(92,70),(88,54)]),ramp,4,folds=.9)
def staff(f,x,y,e,c,top=True):
    t=T(x,y,-86); f.part(t((-42,-1.8),(38,-1.8),(38,1.8),(-42,1.8)),[BARK,G,S_,'white',G,DUSK][e-1],2)
    if e==4: f.glow(t(*(hexa(52,0,11)+hexa(52,0,11)[:2])),c,1.5,5); f.glow(t((40,0),(66,0)),c,1.4,3); return
    f.part(t(*curve([(38,-3),(46,-13),(60,-14),(66,-6),(59,-8),(50,-6),(46,0),(50,6),(59,8),(66,6),(60,14),(46,13),(38,3)])),['cream',G,INKY,0,G,MIST][e-1],2.6); f.glow(t(*ell(56,0,4.4)),c,1.4,6,close=True)
def rmist():
    """Sương Hoàng: bỏ mũ trùm, tóc bạc, áo choàng sương, trăng non sau lưng, sách tự lật."""
    f=Fig(); z=swing(); c="#c8a8ff"
    f.aura(75,84,64,66,"#6a58c0",.34); f.part([P(75.5,56,a,40) for a in range(115,356,8)]+[P(83,52,a,33) for a in range(355,110,-8)],MIST,4)
    cape(f,DUSK,[(64,74),(48,90),(34,112),(24,134),(44,130),(58,137),(75,131),(92,137),(108,131),(126,134),(116,110),(102,88),(87,74)])
    longhair(f,["#54487c","#9084bc","#ccc4ec","#fbf8ff"])
    f.part(curve([(66,94),(58,112),(50,132),(62,137),(75.5,133),(90,137),(101,132),(93,112),(85,94)]),MIST,8,folds=.55); f.part([(70,98),(81,98),(85,128),(75.5,137),(66,128)],DUSK,4); f.part([(74.6,100),(76.6,100),(76.4,126),(75.6,130),(74.8,126)],G,1,line=False)
    torso(f,DUSK,0,99); plate(f,MIST,G,-1); gem(f,c,86,5.4)
    arm(f,(61,80),(50,88),(43,84),DUSK,'skin',8.6,G)
    f.part([(26,72),(40,68),(42,79),(28,84)],WINE,2); f.part([(42,79),(40,68),(54,70),(56,80)],WINE,2); f.part([(28,71),(40,69.4),(41,76),(30,80)],'cream',1.4,line=False); f.part([(42,76),(41,69.4),(53,71),(54,77)],'cream',1.4,line=False); f.glow([(41,66),(41,54+z*.2)],c,2,6)
    staff(f,107,90,6,c); arm(f,(90,80),(100,90),(107,90),DUSK,'skin',8.6,G)
    for s in(-1,1): x=75.5+s*15; f.part([(x-s*5,72),(x+s*8,64),(x+s*23,66),(x+s*15,74),(x+s*17,82),(x+s*3,84),(x-s*4,81)],MIST,4); f.part([(x-s*3,75),(x+s*11,70),(x+s*9,77),(x-s*2,80)],G,2)
    collar(f,DUSK); h_accor(f,SILV); f.part([(61,55),(66,50),(75.5,48),(85,50),(90,55),(75.5,52)],G,1.6); f.glow([(75.5,44),(78,49),(75.5,54),(73,49)],c,1,4,close=True); [f.part([(75.5+s*10,51),(75.5+s*17,37),(75.5+s*14.6,54)],G,1.8) for s in(-1,1)]
    fog(f,(30,46,64,84,104,120),138,MIST)
    return f
def fmist(e):
    f=Fig(); z=swing(); c=["#c0b0ff","#ffd060","#ff8a3a","#4af0ff","#ffe08a"][e-1]; S1=[MOSS,JADE,STONE,INKY,VIO][e-1]; S2=[MIST,WINE,INKY,'white',DUSK][e-1]; tr=['cream',G,S_,["#0a3a5c","#1470a0","#30b8e8","#8ceeff","#ffffff"],G][e-1]
    if e>3: up(5)
    if e==4: [hexline(f,x,y,r,q,1.2,3) for x,y,r,q in((26,52,14,c),(20,82,11,"#ff4ab4"),(126,50,14,"#ff4ab4"),(134,80,11,c),(75.5,18,13,c))]
    # mai rùa đeo sau lưng: vòm cao hơn vai
    if e<4 or e==5:
        w=[27,33,38,0,34][e-1]; h=[34,44,42,0,30][e-1]; y1=[106,108,110,0,112][e-1]
        f.part(curve([(75.5-w,y1),(75.5-w-3,82),(75.5-w*.72,64-h*.5),(75.5,58-h*.62),(75.5+w*.72,64-h*.5),(75.5+w+3,82),(75.5+w,y1)]),S1,10)
        for s in(-1,1): [hexplate(f,75.5+s*(w-5-j*3),92-j*17,8.6,S2,tr,None) for j in range(2 if e==1 else 3)]; [f.part([(75.5+s*(w+1-j*4),88-j*20),(75.5+s*(w+13-j*3),78-j*22),(75.5+s*(w-3-j*4),76-j*20)],tr,2.4) for j in range(3)]
    if e==5:                                                                # mặt đồng hồ sau lưng, kim quay theo nhịp thở
        f.part(ell(75.5,24,38),G,4); f.part(ell(75.5,24,33.5),DUSK,8); [f.glow([P(75.5,24,i*30,27),P(75.5,24,i*30,31)],c if i%3==0 else "#c8a8ff",1.8 if i%3==0 else 1,2) for i in range(12)]
        for a,r in((-90+z*4,26),(-30+z,18)): f.part([P(75.5,24,a-90,3),P(75.5,24,a,r),P(75.5,24,a+90,3)],G,2)
        [f.part([P(75.5,24,i*45-5,37),P(75.5,24,i*45,49),P(75.5,24,i*45+5,37)],G,2.4) for i in range(8)]
    if e==2:                                                                # mái chùa trên mai
        for y,w in((34,34),(20,24)): f.part([(75.5-w*.6,y),(75.5+w*.6,y),(75.5+w*.55,y+10),(75.5-w*.55,y+10)],WINE,3); f.part([(75.5-w-6,y-2),(75.5-w*.5,y-10),(75.5+w*.5,y-10),(75.5+w+6,y-2),(75.5+w*.7,y+2),(75.5-w*.7,y+2)],G,3)
    if e==3: [f.part(T(75.5+s*26,56,-90+s*24)((0,-6),(26,-5),(26,5),(0,6)),INKY,4) or f.part(T(75.5+s*26,56,-90+s*24)((24,-7),(31,-7),(31,7),(24,7)),S_,3) or f.glow(T(75.5+s*26,56,-90+s*24)((32,0),(38,0)),c,4,6) for s in(-1,1)]
    # đuôi rắn
    q=tube(f,[(62,108),(42,118),(22,114),(14,98),(24,84),(16+z*.3,68)],12,6,S1 if e!=4 else INKY,4); x,y=q[-1]; f.part([(x-5,y+3),(x-7,y-4),(x+1,y-9),(x+10,y-3),(x+4,y+4)],S1 if e!=4 else 'white',2.6); f.glow([(x+1,y-3),(x+4,y-2)],"#ff5a7a" if e<4 else c,1.6,2); f.glow([(x+10,y-2),(x+16,y-1)],"#ff5a7a",.8,1)
    if e in(1,5): cape(f,S2,[(65,80),(54,96),(44,118),(38,134),(54,130),(66,136),(82,130),(96,136),(112,133),(106,114),(96,94),(86,80)])
    for s in(-1,1):                                                          # chân to như chân rùa
        x=75.5+s*12; f.part([(x-7,98),(x+7,98),(x+10,131),(x-10,131)],S1 if e!=4 else INKY,6); [f.part(ell(x+j*6,131,3,2.6),'cream' if e<4 else tr,1.4) for j in(-1,0,1)]; hexplate(f,x,113,6.6,S2,tr,c if e>2 else None)
    w=[1,3,7,0,3][e-1]; torso(f,S2 if e!=4 else INKY,w,102,10); f.part([(60-w,75),(91+w,75),(94+w,86),(84,98),(67,98),(57-w,86)],S1 if e!=4 else 'white',7)
    [hexplate(f,x,y,6.2+e*.3,S2 if e!=4 else INKY,tr) for x,y in((67,81),(84,81),(75.5,94))]; gem(f,c,87,5.4); f.part([(61-w,98),(90+w,98),(90+w,103),(61-w,103)],tr,2)
    gl='skin' if e<3 else S1 if e!=4 else 'white'; aw=9+w*.6
    arm(f,(58-w,81),(45-w,91),(39-w,101),S1 if e!=4 else INKY,gl,aw,tr); X=36-w
    if e==4: hexline(f,X,98,19,c,1.6,5); hexline(f,X,98,11,"#ff4ab4",1,3)
    else: f.part(hexa(X,100,13+e*1.5,30),tr,3); f.part(hexa(X,100,10.5+e*1.4,30),S1,5); hexplate(f,X,100,6+e,S2,tr,c)                      # khiên mai rùa
    staff(f,111+w*.6,90,e,c); arm(f,(93+w,81),(105+w,91),(111+w*.6,90),S1 if e!=4 else INKY,gl,aw,tr)
    for s in(-1,1): x=75.5+s*(17+w); f.part(curve([(x-s*6,72),(x+s*4,64-e*.6),(x+s*(17+e*.6),69),(x+s*(16+e*.6),81),(x+s*4,87),(x-s*4,82)]),S1 if e!=4 else 'white',5); hexplate(f,x+s*5,75,6.4,S2 if e!=4 else INKY,tr,c if e>2 else None); f.part([(x+s*9,68),(x+s*(22+e),56-e),(x+s*16,72)],tr,2)
    longhair(f,["#54487c","#9084bc","#ccc4ec","#fbf8ff"]) if e==5 else None; f.part([(61,70),(90,70),(93,77),(75.5,83),(58,77)],S2 if e!=4 else INKY,3); h_accor(f,SILV)
    f.part([(59,56),(60,46),(67,39),(75.5,37),(84,39),(91,46),(92,56),(86,51),(75.5,53),(65,51)],S1 if e!=4 else 'white',4); f.part([(70,45),(81,45),(83,51),(75.5,57),(68,51)],S1 if e!=4 else INKY,2.4)
    for s in(-1,1):
        f.glow([(75.5+s*7.4,45),(75.5+s*11.6,43.6)],c,1.8,2); f.part([(75.5+s*14,50),(75.5+s*24,50),(75.5+s*20,58),(75.5+s*13,60)],MIST if e!=4 else tr,2.4)
        if e>1: antler(f,75.5+s*8,41,s,.55+e*.08,tr if e!=4 else INKY,4,int(e>2))
    hexplate(f,75.5,41,4.6,S2 if e!=4 else INKY,tr,c)
    if e==4: f.glow([(64,60),(88,60)],c,2.4,3)
    fog(f,(24,44,66,90,112,130),139,MIST if e<4 else PEARL,8+e*.5)
    return f
DRAW=dict(young=(ryoung,fyoung),mai=(rmai,fmai),mistking=(rmist,fmist))
def shot(a):
    n,e,fr=a; CUR[0]=fr; q=pose('accor5',fr)
    if n=='mai' and e<=0: q['step']=0; q['arm']={'wind':-26,'hit':16,'follow':22,'raise':-40}.get(fr,0); q['wr']={'hit':44,'follow':52,'wind':-8}.get(fr,0); q['back']=0
    elif n=='mai': q['step']*=.4; q['arm']={'wind':-40,'hit':20,'follow':30,'raise':-46,'run':10}.get(fr,0); q['wr']*=.4
    if n=='mistking': q['step']*=.1; q['crouch']*=.4; q['lean']*=.6; q['arm']={'wind':-28,'hit':22,'follow':30,'raise':-24,'run':8}.get(fr,0); q['wr']*=.4; q['back']*=.4
    POSE.update(q); POSE.update(tilt=0,dx=0,dy=0); f=rmai(True) if e<0 else DRAW[n][1](e) if e else DRAW[n][0](); r=cell(f.out(),99); POSE.update(base); POSE.update(tilt=0,dx=0,dy=0); return r
def tiny(im,h): z=np.asarray(im).copy(); z[z[...,3]<200]=0; return small(Image.fromarray(z),h,40)
def sheets(*who):
    for n in who or WHO:
        J=[(n,e,fr) for e in range(6) for fr in FRAMES]; s=Image.new('RGBA',(CW*7+80,H*6))
        with Pool(4) as p:
            for (_,e,fr),im in zip(J,p.imap(shot,J)):
                i=FRAMES.index(fr); s.paste(im,(i*CW,e*H))
                if i<2: s.paste(tiny(im,(29 if n=='mai' else 25) if not e else 35),(CW*7+i*40,e*H))
        s.save(f'{HERE_}/../../assets/era/late_{n}.png',optimize=True); print(n,s.size,flush=True)
def saddle():
    """Mai lúc cưỡi phụng hoàng: chỉ mình cô, không có rồng vàng. Một hàng, cùng cách xếp với late_mai."""
    s=Image.new('RGBA',(CW*7+80,H))
    for i,fr in enumerate(FRAMES):
        im=shot(('mai',-1,fr)); s.paste(im,(i*CW,0))
        if i<2: s.paste(tiny(im,35),(CW*7+i*40,0))
    s.save(f'{HERE_}/../../assets/era/saddle_mai.png',optimize=True)
HERE_=os.path.dirname(os.path.abspath(__file__))
def faces():
    from faces import subject,ground,shoulders,crown,BG as SKY,hsv,dye
    for n,src in(('young','accor'),('mai','princess'),('mistking','prince')):
        a=subject(n,src); back,f=Fig(),Fig(); c=dict(young="#8fe4ff",mai="#ffb04a",mistking="#c8a8ff")[n]; h=a.copy(); h[37:]=0; keep=np.zeros((48,48),bool)
        if n=='young': h=dye(h,[(190,255,.25,1,["#1c4488","#3c84d8","#8cd0ff","#ffffff"])]); shoulders(f,ICE,'gold',c,FROST); f.part([(4,42),(14,37),(23,42),(33,36),(44,41),(33,44),(23,48),(13,44)],WINE,3)
        if n=='mai': keep[15:38,14:30]=True; h=dye(h,[(20,62,.2,1,["#7a3010","#d07020","#ffc850","#fff4c0"])],keep); shoulders(f,'white','gold',"#ff6a5a",SUNG); [back.part([P(23+s*11,36,-90+s*(30+i*17),4),P(23+s*11,36,-90+s*(25+i*17),19),P(23+s*11,36,-90+s*(30+i*17),30-i*2),P(23+s*11,36,-90+s*(37+i*17),18)],[FLAME,SUNG][i%2],2) for s in(-1,1) for i in range(4)]
        if n=='mistking': keep[15:38,15:31]=True; h=dye(h,[(0,60,.2,1,["#3a3054","#7c70a8","#c4bce4","#ffffff"])],keep); shoulders(f,DUSK,'gold',c,MIST); f.part(curve([(33,14),(39,22),(41,32),(44,40),(37,42),(33,36),(33,26)]),MIST,4,folds=1)
        a[:37]=h[:37]; crown(f,c,2 if n!='young' else 5)
        SKY[5]=dict(young=("#2a5ab0","#081434"),mai=("#c0503c","#3a1030"),mistking=("#5a3c9c","#100828"))[n]
        im=Image.fromarray((ground(5,c,True)*255).astype('uint8')); cut=lambda z:z.out().crop((OX,OY,OX+48,OY+48))
        for q in(cut(back),Image.fromarray((a.clip(0,1)*255).astype('uint8')),cut(f)): im.alpha_composite(q)
        im.putalpha(255); im.save(f'{HERE_}/../../assets/sliced/face_era5_{n}_up_0.png')
def sample(*who):
    who=who or WHO; J=[(n,e,fr) for n in who for e in range(6) for fr in('idle0','hit')]
    with Pool(4) as p: im=dict(zip(J,p.imap(shot,J)))
    o=Image.new('RGBA',(CW*6,H*2*len(who)),(70,84,106,255))
    for (n,e,fr),i in im.items(): o.alpha_composite(i,(e*CW,(list(who).index(n)*2+(fr=='hit'))*H))
    o=o.resize((o.width*3//2,o.height*3//2),0) if len(who)==1 else o; o.convert('RGB').save('/tmp/late.png')
if __name__=='__main__': globals()[sys.argv[1]](*sys.argv[2:])
