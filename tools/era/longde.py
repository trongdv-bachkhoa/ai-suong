"""LONG ĐẾ: Accor hợp thể Rồng Thần, mỗi thời đại một dáng khác hẳn. Khuôn mặt lấy từ hình gốc của Accor.
    python3 tools/era/longde.py sample  -> /tmp/longde.png và /tmp/ld_<thời>_<khung>.png (xem thử, chưa đưa vào game)"""
import os,sys
os.chdir(os.path.dirname(os.path.abspath(__file__)))
from poses import *
from gear import *
from fusion import wing,maw,mixh,G
NAVY=["#0a1030","#16245c","#26409a","#4a70d4","#a4c4ff"]; WINE=["#2c0410","#640c1e","#a01a2c","#cc3a40","#f08c80"]; SEA=["#04182c","#0a3458","#14608c","#38a0c4","#b0f0f4"]
INKY=["#08080e","#16171f","#292b38","#4a4e62","#8c92ac"]; PEARL=["#4a4a70","#9494bc","#d0d0e8","#f4f4ff","#ffffff"]; VIO=["#180a3c","#3a1c80","#6438c0","#9c74ec","#dccaff"]; FIN=["#0a3040","#14647c","#30a4b0","#80e0d8","#e0fff4"]
swing=lambda:-POSE['wind']*.7+math.sin(POSE['ph'])*4
def tail(f,path,ramp,spikes,r0=6.6,tip=None,seg=False):
    pts=curve(path,12); n=len(pts); L,Q=[],[]
    for i,(x,y) in enumerate(pts):
        a,b=pts[max(0,i-1)],pts[min(n-1,i+1)]; d=max(.01,math.hypot(b[0]-a[0],b[1]-a[1])); r=(1-i/n)*r0+1.6; nx,ny=-(b[1]-a[1])/d*r,(b[0]-a[0])/d*r; L.append((x+nx,y+ny)); Q.append((x-nx,y-ny))
        if spikes and i%7==3 and i<n-6: f.part([(x-nx*.6-3,y-ny*.6),(x-nx*2-2,y-ny*2-1),(x-nx*.6+3,y-ny*.6)],spikes,2)
    if seg:
        for i in range(0,n-6,7): f.part(L[i:i+6]+Q[i:i+6][::-1],ramp,3)
    else: f.part(L+Q[::-1],ramp,6)
    x,y=pts[-1]; tip and tip(x,y)
def claws(f,x,y,c,aa=(70,95,120)):
    for a in aa: p=P(x,y,a,3.5); f.part([P(*p,a-90,1.6),P(*p,a,7),P(*p,a+90,1.6)],c,1.2)
def feet(f,c,w=1):
    for x in(66,86):
        for j in(-3,1,5): f.part([(x+j-1.6,129),(x+j+4*w,132.6),(x+j-1.6,133)],c,1.2)
def antler(f,x,y,s,L,c,w=4.6,fork=1):
    q=[(x,y),(x+s*7*L,y-9*L),(x+s*9*L,y-20*L),(x+s*6*L,y-30*L)]
    for i,(a,b) in enumerate(((w,w*.85),(w*.85,w*.6),(w*.6,.8))): f.part(limb(*q[i],a,*q[i+1],b),c,2)
    for i in range(fork): f.part(limb(*q[1+i],w*.65,q[1+i][0]+s*8*L,q[1+i][1]-8*L,.8),c,1.4)
def helm(f,ramp,trim,eye,low=0):
    f.part([(62,56+low),(63,48),(69,43),(75.5,41),(82,43),(88,48),(89,56+low),(84,53),(80,55.6),(75.5,52.6),(71,55.6),(67,53)],ramp,4)
    f.part([(73.4,42),(77.6,42),(77.8,50),(75.5,55),(73.2,50)],trim,1.6)
    for s in(-1,1): f.glow([(75.5+s*5,48.4),(75.5+s*9.6,46.6)],eye,1.6,2)
def gem(f,c,y=86,r=6): f.glow([(75.5,y-r),(75.5+r*.75,y),(75.5,y+r*1.1),(75.5-r*.75,y)],c,1,5,close=True)
def ld1():
    """Rồng non: áo choàng vua còn đó, giáp vảy nhẹ, cánh nhỏ vừa mọc, sừng ngắn."""
    f=Fig(); k=dict(s=NAVY,w=WINE,h=G)
    wing(f,k,1,84,82,.6,swing()+6,False); wing(f,k,-1,67,82,.66,swing()+6,True)
    cape(f,WINE,[(66,76),(56,92),(50,112),(47,127),(60,125),(74,128),(90,125),(99,122),(94,100),(86,80)])
    tail(f,[(66,106),(54,116),(42,126),(30,126),(24,116)],NAVY,None,4.6,lambda x,y:f.part([(x-5,y),(x-3,y-12),(x+1,y-7),(x+6,y-11),(x+4,y+1)],WINE,2))
    legs(f,NAVY,G,8.6,0,None,115); torso(f,NAVY,0,100); f.part([(64,77),(75.5,84),(87,77),(88,84),(80,93),(75.5,96),(71,93),(63,84)],'steel',5); f.part([(63,96),(88,96),(88,100),(63,100)],G,2)
    f.part([(66,99),(73,99),(71,112),(63,113)],NAVY,3); f.part([(78,99),(85,99),(88,113),(80,112)],NAVY,3); gem(f,"#8ad8ff",87,4.6)
    arm(f,(61,80),(55,90),(60,100),NAVY,'steel',8,G)
    sword(f,105,89,-60,50,6,'steel',G,'brown',.6); t=T(105,89,-60); f.glow(t((7,0),(40,-.6)),"#8ad8ff",1.2,3)
    arm(f,(90,80),(98,90),(105,89),NAVY,'steel',8,G); pauldron(f,60,78,8,6.6,NAVY,G); pauldron(f,91,78,8,6.6,NAVY,G)
    for s in(-1,1): f.part([(75.5+s*15,74),(75.5+s*25,64),(75.5+s*22,77)],G,2)
    f.part([(64,71),(87,71),(88,76),(75.5,80),(63,76)],WINE,3); h_accor(f)
    f.part([(62,55),(66,50),(75.5,47),(85,50),(89,55),(75.5,52)],G,2); f.dots([(75,50),(76,50),(75,51)],"#8ad8ff")
    for s in(-1,1): antler(f,75.5+s*9,50,s,.62,'cream',4,0); f.part([(75.5+s*12,57),(75.5+s*19,51),(75.5+s*17,60)],WINE,2)
    return f
def ld2():
    """Long vương biển: vây lớn xòe như buồm, áo choàng dài, đinh ba, sóng nước cuộn dưới chân."""
    f=Fig(); z=swing()
    for s,x in((1,83),(-1,68)):                                            # vây lưng năm tia
        el=[P(x,82,-90+s*(a+z),r) for a,r in((6,74),(30,80),(54,78),(78,66),(102,46))]; m=[(x,84)]
        for a,b in zip(el,el[1:]): m+=[a,((a[0]+b[0])/2*.86+x*.14,(a[1]+b[1])/2*.86+82*.14)]
        f.part(m+[el[-1],(x+s*4,98)],FIN if s<0 else [mixh(c,.3) for c in FIN],8)
        for p in el: f.part(limb(x,82,4,*p,1),SEA,2); f.glow([p,P(*p,-90,.8)],"#e8fff8",1.4,3)
    for s in(-1,1): f.part(curve([(75+s*8,97),(75+s*18,106),(75+s*26,122),(75+s*34,134),(75+s*20,133),(75+s*9,136),(75+s*2,118)]),SEA,6,folds=.6)
    tail(f,[(64,106),(48,118),(28,124),(8,118),(2,100),(12,88)],SEA,FIN,7,lambda x,y:f.part([(x-2,y+2),(x-8,y-14),(x+2,y-9),(x+9,y-17),(x+12,y-5),(x+5,y+3)],FIN,3))
    legs(f,'white',G,9,1,None,114); torso(f,SEA,1,101)
    f.part([(66,78),(85,78),(86,99),(65,99)],'white',5)
    for y in(83,88,93): f.part([(66,y),(85,y),(85,y+1.2),(66,y+1.2)],G,1,line=False)
    f.part([(61,75),(68,73),(74,99),(62,101)],SEA,4); f.part([(90,75),(83,73),(77,99),(89,101)],SEA,4); f.part([(63,97),(88,97),(88,101.6),(63,101.6)],G,2); gem(f,"#6ff0ff",99,4)
    arm(f,(59,81),(49,89),(46,100),SEA,'white',9,G)
    f.glow(ell(43,103,7,7),"#6ff0ff",1.6,4,back=False); f.part(ell(43,103,4.6),FIN,4)      # cầu nước tay trái
    t=T(109,90,-74); f.part(t((-40,-1.8),(38,-1.8),(38,1.8),(-40,1.8)),G,2)                    # đinh ba
    for y in(-9,0,9): f.part(t((36,y-1.8),(56+(6 if y==0 else 0),y*.86-.4),(56+(6 if y==0 else 0),y*.86+.4),(36,y+1.8)),'steel',2)
    f.part(t((33,-11),(39,-11),(39,11),(33,11),(30,0)),G,3); f.glow(t((35,-1),(36,1)),"#6ff0ff",2.4,4)
    arm(f,(92,81),(102,92),(109,90),SEA,'white',9,G)
    for s in(-1,1):
        x=75.5+s*17
        for j in range(3): f.part([(x-s*4,75+j*3.6),(x+s*(15-j*2),66+j*6),(x+s*(11-j*2),76+j*4),(x-s*3,82+j*2)],(FIN,SEA,G)[j],3)
    f.part([(63,70),(88,70),(91,77),(75.5,83),(60,77)],G,3); h_accor(f); helm(f,SEA,G,"#6ff0ff")
    f.part(curve([(72,44),(72,34),(66,24),(77,21),(86,28),(84,38),(79,44)]),FIN,4)          # mào vây
    for x0,x1,y1 in((74,70,26),(76,77,23),(78,83,30)): f.part(limb(x0,43,2,x1,y1,.8),SEA,1)
    for s in(-1,1): f.part([(75.5+s*11,54),(75.5+s*23,45),(75.5+s*25,53),(75.5+s*28,60),(75.5+s*19,61),(75.5+s*12,64)],FIN,3); f.part(limb(75.5+s*9,50,3.6,75.5+s*18,35,.8),G,2)
    return f
def ld3():
    """Chiến long thép: thân to, cánh máy bay phản lực, đại bác đầu rồng trên vai, nắm đấm khoan."""
    f=Fig(); z=swing()*.5; R1="#ff7a2a"
    for s,x in((1,84),(-1,66)):
        q=lambda *p:T(x,82,(-24 if s>0 else 204)+s*z,1,1 if s>0 else -1)(*p)
        f.part(q((0,-6),(30,-22),(84,-30),(78,-18),(56,-4),(64,2),(40,8),(44,14),(8,12)),INKY,5); f.part(q((30,-22),(84,-30),(80,-24),(32,-15)),WINE,2)
        for a in(20,38): f.part(q((a,2),(a+10,1),(a+8,15),(a+1,16)),'steel',2); p=q((a+4.5,17))[0]; f.glow([p,(p[0]-s*3,p[1]+17)],R1,3,5,back=True)
        f.glow(q((14,-6),(60,-17)),R1,1,3)
    tail(f,[(64,106),(50,118),(32,126),(14,122),(8,106)],'steel',None,8,lambda x,y:(f.part([(x-6,y+3),(x-9,y-9),(x-2,y-20),(x+7,y-10),(x+6,y+3)],INKY,3),f.glow([(x-1,y),(x-1.5,y-12)],R1,1.2,3)),seg=True)
    legs(f,INKY,'steel',12,4,INKY,112); feet(f,INKY)
    for x in(61,90): f.part([(x-8,96),(x+8,96),(x+9,108),(x,112),(x-9,108)],INKY,4); f.part([(x-6,99),(x+6,99),(x+6,102),(x-6,102)],WINE,1.4)
    torso(f,INKY,6,101); f.part([(58,75),(93,75),(98,85),(88,96),(63,96),(53,85)],'steel',6); f.part([(64,78),(87,78),(89,86),(75.5,95),(62,86)],INKY,4)
    f.glow(ell(75.5,86,5),R1,2,5); f.part([(62,97),(89,97),(89,102),(62,102)],G,2)
    for i in range(4): f.part([(65+i*6,91+abs(i-1.5)*-1),(69+i*6,91+abs(i-1.5)*-1),(68+i*6,95),(66+i*6,95)],WINE,1,line=False)
    arm(f,(54,81),(43,93),(45,106),INKY,'steel',13,WINE); claws(f,45,108,'steel',(60,90,120))
    # tay phải: đại đao cưa máy
    t=T(113,90,-52); f.part(t((-12,-2.4),(6,-2.4),(6,2.4),(-12,2.4)),INKY,2); f.part(t((5,-8),(64,-9),(74,0),(62,7),(5,7)),'steel',4); f.part(t((12,-3),(58,-3.6),(62,0),(12,3)),INKY,2)
    for i in range(9): f.part(t((8+i*6.4,-8),(12+i*6.4,-13),(14+i*6.4,-8.4)),G,1.2)
    f.glow(t((14,0),(58,-.4)),R1,1.6,4)
    arm(f,(97,81),(107,93),(113,90),INKY,'steel',13,WINE)
    maw(f,dict(s=INKY,h='steel',c=R1),98,76,1,1.25)
    t=T(50,72,-18); f.part(t((-16,-8),(12,-9),(14,8),(-16,8)),INKY,4)                           # đại bác vai trái hướng về trước
    f.part(t((10,-6),(48,-5),(50,-8),(56,-8),(56,7),(50,7),(48,4),(10,5)) if False else t((-26,-5),(-14,-6),(-14,6),(-26,5)),'steel',3)
    for y in(-4,4): f.part(t((-30,y-2.4),(-24,y-2.4),(-24,y+2.4),(-30,y+2.4)),INKY,1.4); f.glow(t((-30,y),(-29,y)),R1,2,4)
    f.part([(60,70),(91,70),(93,77),(58,77)],INKY,3); h_accor(f,hair("#050b1e","#15264e","#2c4a84","#6c94cc")); helm(f,INKY,WINE,R1)
    f.part([(60,52),(65,50),(66,70),(61,67)],'steel',2); f.part([(91,52),(86,50),(85,70),(90,67)],'steel',2)
    for s in(-1,1): f.part([(75.5+s*8,46),(75.5+s*13,49),(75.5+s*27,30),(75.5+s*20,34)],G,2); f.part([(75.5+s*5,43),(75.5+s*9,44),(75.5+s*13,28)],'steel',1.6)
    return f
def ld4():
    """Long đế điện tử: gầy, lơ lửng, cánh là tám lưỡi sáng tách rời, hai kiếm sáng, đuôi đốt rời, kính che mắt."""
    f=Fig(); C,M="#4af0ff","#ff4ab4"; z=swing(); POSE['dy']=POSE.get('dy',0)-6
    ring3(f,75,70,34,34,M,1); 
    for s in(-1,1):
        for i,(a,r) in enumerate(((14,82),(38,86),(62,80),(88,64))):
            q=lambda d,w:P(*P(75.5+s*7,82,-90+s*(a+z),d),-90+s*(a+z)+90,w)
            f.part([q(24,-3.6),q(r-16,-6),q(r,0),q(r-22,5.6),q(24,3.4)],INKY,3); f.glow([q(28,0),q(r-10,0)],C if i%2==0 else M,1.4,4)
    tail(f,[(68,104),(58,118),(42,128),(22,130),(8,118),(8,100)],INKY,None,6,lambda x,y:f.glow([(x,y+2),(x-4,y-8),(x,y-20),(x+4,y-8)],C,1,4,close=True),seg=True)
    legs(f,INKY,'white',7.6,0,None,114)
    for x in(66,85): f.glow([(x,103),(x,110)],C,1,2); f.part([(x-4,126),(x+5,126),(x+2,137)],'white',2)
    torso(f,INKY,-2,100); f.part([(62,75),(89,75),(86,86),(75.5,97),(65,86)],'white',5); f.part([(68,77),(83,77),(80,86),(75.5,91),(71,86)],INKY,3); gem(f,C,84,5); f.glow([(66,99),(85,99)],M,1.4,3)
    for s in(-1,1): f.part([(75.5+s*4,101),(75.5+s*11,101),(75.5+s*20,122),(75.5+s*13,120)],'white',3); f.glow([(75.5+s*8,104),(75.5+s*15,118)],C,.9,2)
    arm(f,(61,80),(50,88),(44,98),INKY,'white',7.4,'white'); t=T(44,98,148); f.glow(t((4,0),(46,0)),M,3,5); f.part(t((-6,-2),(5,-2.4),(5,2.4),(-6,2)),'white',2)
    saber(f,108,88,-58,C,72,3.2,'white'); arm(f,(90,80),(100,90),(108,88),INKY,'white',7.4,'white')
    for s in(-1,1):
        x=75.5+s*16; f.part([(x-s*4,74),(x+s*8,66),(x+s*22,62),(x+s*13,74),(x+s*9,82),(x-s*3,82)],'white',4); f.glow([(x+s*1,76),(x+s*15,67)],C,1,3)
    f.part([(66,70),(85,70),(87,76),(64,76)],INKY,3); h_accor(f,hair("#0a1838","#1c3f8c","#3a78e0","#a8dcff")); helm(f,INKY,'white',M)
    f.glow([(64,59),(88,59)],C,2.8,3,core="#d8feff")
    for s in(-1,1):
        f.part([(75.5+s*8,48),(75.5+s*13,52),(75.5+s*22,36),(75.5+s*20,18),(75.5+s*15,34)],INKY,2); f.glow([(75.5+s*13,45),(75.5+s*18,34),(75.5+s*19,23)],M,1,3); f.part([(75.5+s*11,55),(75.5+s*24,50),(75.5+s*13,63)],'white',2)
    return f
def ld5():
    """Thiên long đế: bay giữa trời, sáu cánh ánh sao, rồng ngân hà quấn quanh người, vương miện mặt trời, thần kiếm lớn."""
    f=Fig(); C="#ffd86a"; V="#b48aff"; z=swing(); POSE['dy']=POSE.get('dy',0)-9
    ring3(f,75.5,58,44,44,C,1.6); ring3(f,75.5,58,37,37,V,.8)
    for i in range(16): f.glow([P(75.5,58,i*22.5-2,45),P(75.5,58,i*22.5,58 if i%4==0 else 51),P(75.5,58,i*22.5+2,45)],C,1,2,close=True,back=True,power=.4)
    for s in(-1,1):                                                         # ba đôi cánh lông sáng
        for a0,R0,rp,n in((40,88,VIO,5),(74,84,PEARL,5),(108,62,G,4)):
            for i in range(n):
                a=-90+s*(a0+z+i*8-10); r=R0-i*9; p=lambda d,w:P(*P(75.5+s*6,84,a,d),a+90,w)
                f.part([p(8,-2.6),p(r*.7,-4.6),p(r,0),p(r*.7,4.4),p(8,2.6)],rp,3)
    # rồng quấn: nửa sau vẽ trước thân
    tail(f,[(84,92),(100,94),(112,102),(114,110)],VIO,None,9)
    f.part(curve([(66,96),(60,112),(54,130),(62,138),(75,143),(88,138),(97,130),(91,112),(85,96)]),PEARL,8,folds=.55); f.part(curve([(71,98),(69,118),(75.5,140),(82,118),(80,98)]),VIO,5); f.part([(74.6,100),(76.6,100),(76.4,128),(75.6,132),(74.8,128)],G,1,line=False)
    torso(f,PEARL,2,100); f.part([(60,74),(91,74),(94,82),(85,92),(75.5,97),(66,92),(57,82)],G,6); f.part([(65,77),(86,77),(87,83),(75.5,92),(64,83)],VIO,4); gem(f,C,84,6.4); f.part([(64,97),(87,97),(87,101),(64,101)],G,2)
    tail(f,[(113,106),(110,118),(92,127),(62,122),(44,110),(34,120),(20,132),(4,124),(-4,106)],VIO,G,6.6,lambda x,y:[f.part([P(x,y,a-90,4),P(x,y,a,r),P(x,y,a+90,4)],G,2.4) for a,r in((-140,17),(-100,24),(-60,17))])
    arm(f,(58,80),(47,86),(40,78),PEARL,G,9,G); f.glow(ell(38,68,5),C,3,6); f.part(ell(38,68,3),'white',3)      # mặt trời nhỏ trên tay
    t=T(111,86,-60); L=84
    f.part(t((8,-5),(30,-7),(L-16,-6),(L,0),(L-16,6),(30,7),(8,5)),PEARL,4); f.glow(t((10,0),(L-12,0)),C,2.2,5)
    f.part(t((2,-14),(10,-17),(8,-5),(14,-4),(14,4),(8,5),(10,17),(2,14),(-1,0)),G,3); f.part(t((-14,-2),(1,-2),(1,2),(-14,2)),VIO,1.6); f.glow(t((7,-1),(8,1)),V,2.4,3)
    arm(f,(93,80),(103,90),(111,86),PEARL,G,9,G)
    for s in(-1,1):
        x=75.5+s*18
        for j in range(3): f.part([(x-s*5,73+j*4),(x+s*4,67+j*4),(x+s*(21-j*4),60+j*7),(x+s*(12-j*2),75+j*4),(x-s*3,81+j*3)],(G,PEARL,VIO)[j],4)
    f.part([(63,70),(88,70),(91,76),(75.5,82),(60,76)],G,3); h_accor(f,hair("#2c1c6c","#6c4ce0","#c0b0ff","#ffffff"))
    f.part([(62,56),(65,50),(75.5,47),(86,50),(89,56),(75.5,52.6)],G,2); f.glow([(75.5,46),(77.5,50),(75.5,54),(73.5,50)],V,1,4,close=True)
    for i in range(5): x=75.5+(i-2)*6.2; h=16-abs(i-2)*4; y=46+abs(i-2)*1.6; f.glow([(x-2,y),(x,y-h),(x+2,y)],C,1,3,close=True)
    for s in(-1,1): antler(f,75.5+s*11,50,s,1.02,G,4.6,2); f.part([(75.5+s*11,55),(75.5+s*25,49),(75.5+s*21,57),(75.5+s*13,63)],PEARL,2)
    return f
LD=[ld1,ld2,ld3,ld4,ld5]; FR=['idle0','idle1','idle2','wind','hit','follow','raise']
def shot(a):
    e,fr=a; POSE.update(pose('accor5',fr)); POSE.update(tilt=0,dx=0,dy=0); r=cell(LD[e-1]().out(),99); POSE.update(base); POSE.update(dx=0,dy=0); return r
def sample():
    J=[(e,fr) for e in range(1,6) for fr in FR]
    with Pool(4) as p: im=dict(zip(J,p.imap(shot,J)))
    o=Image.new('RGBA',(CW*3,H*5),(70,84,106,255))
    for (e,fr),i in im.items():
        i.save(f'/tmp/ld_{e}_{fr}.png')
        if fr in('idle0','hit','raise'): o.alpha_composite(i,(['idle0','hit','raise'].index(fr)*CW,(e-1)*H))
    o.resize((CW*6,H*10),0).convert('RGB').save('/tmp/longde.png')
if __name__=='__main__': globals()[sys.argv[1]](*sys.argv[2:])
