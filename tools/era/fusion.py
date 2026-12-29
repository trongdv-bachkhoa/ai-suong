"""Hợp thể với thần thú. Mẫu đầu tiên: LONG ĐẾ (Accor + Rồng Thần), năm thời đại, giữ khuôn mặt gốc của Accor.
    python3 tools/era/fusion.py sample  -> /tmp/fusion.png (xem thử, chưa đưa vào game)"""
import os,sys
os.chdir(os.path.dirname(os.path.abspath(__file__)))
from poses import *
from gear import *
# vảy, bụng, màng cánh, viền, sừng, sáng, tóc
K={1:dict(s=["#04222c","#0c4a56","#1f8a94","#4cc4c4","#b4f6e8"],b='cream',w=["#3a1408","#8a3a12","#d8802a","#ffb850","#ffe8a0"],t='gold',h='cream',c="#6ff0ff",hair=None),
 2:dict(s=["#08261c","#12503a","#2f8a62","#66c492","#ccf8d0"],b='cream',w=["#3a0a10","#7c1420","#c02c34","#f0583c","#ffb488"],t='gold',h='gold',c="#8affd0",hair=None),
 3:dict(s=["#161c2a","#36435c","#6a7c9c","#a8b8d0","#f0f6ff"],b='grey',w=["#2a0a06","#6a1c10","#b0401c","#e87830","#ffc088"],t='brown',h='steel',c="#ff8a3a",hair=("#050b1e","#15264e","#2c4a84","#6c94cc")),
 4:dict(s=["#060a18","#101a36","#1e3058","#30508c","#6c9cdc"],b='dark',w=["#04121c","#0a2c3c","#125064","#1c8090","#50d8d8"],t='white',h='pink',c="#50f6e8",hair=("#0a1838","#1c3f8c","#3a78e0","#a8dcff")),
 5:dict(s=["#120830","#2a1662","#4c2e9c","#7c5cd0","#c8b0ff"],b='white',w=["#1c0c48","#40208c","#6c40c8","#a884f4","#ecdcff"],t='gold',h='gold',c="#ffd86a",hair=("#2c1c6c","#6c4ce0","#c0b0ff","#ffffff"))}
G=["#3a2206","#8a5a14","#d0982c","#f4d068","#fff4c8"]
# bộ màu xem thử cho thời đầu: ít màu, một màu chính, vàng kim làm viền
TRY=[dict(s=["#0a1030","#16245c","#26409a","#4a70d4","#a4c4ff"],b='cream',w=["#2c0410","#640c1e","#a01a2c","#cc3a40","#f08c80"],t=G,h=G,c="#8ad8ff",hair=None),
 dict(s=["#08080e","#16171f","#292b38","#4a4e62","#8c92ac"],b='dark',w=["#24040a","#580a16","#94121e","#c42c30","#f07060"],t=G,h=G,c="#ffb84a",hair=None),
 dict(s=["#48506c","#8c96b4","#cad2e4","#f0f4fc","#ffffff"],b='cream',w=["#101c4c","#20388a","#3c60c4","#7098ec","#c0d8ff"],t=G,h=G,c="#6ad0ff",hair=None),
 dict(s=G,b='white',w=["#30060c","#701018","#ac1e24","#d84438","#f89a7c"],t='white',h='cream',c="#fff0a0",hair=None),
 dict(s=["#22040a","#560a14","#961822","#cc3c38","#f89880"],b='black',w=["#08080e","#181820","#2c2c38","#4c4c5e","#8a8aa0"],t=G,h=G,c="#ffd060",hair=None),
 dict(s=["#031a1c","#08383c","#126064","#2c9490","#90dcc8"],b='cream',w=["#04181c","#0c3034","#18504e","#347870","#84bca8"],t=G,h=G,c="#9cffe0",hair=None)]
def wing(f,k,s,x,y,big,flap,near):
    """Cánh rồng: ba xương, màng giữa các xương lõm vào như cánh dơi."""
    q=lambda a,r:P(x,y,-90+s*(a+flap),r*big)
    tips=[q(18,70),q(52,78),q(84,68),q(112,46)]; el=q(34,34)
    m=[(x,y),el,tips[0]]
    for a,b in zip(tips,tips[1:]):
        mx,my=(a[0]+b[0])/2,(a[1]+b[1])/2; cx,cy=mx+(x-mx)*.42,my+(y-my)*.42; m+=[((1-u)**2*a[0]+2*u*(1-u)*cx+u*u*b[0],(1-u)**2*a[1]+2*u*(1-u)*cy+u*u*b[1]) for u in [i/8 for i in range(1,9)]]
    m+=[(x+s*4,y+16)]
    f.part(m,k['w'] if near else [mixh(c,.35) for c in k['w']],9)
    for i,t in enumerate(tips): f.part(limb(*el,4.2,*t,1.4),k['s'],2)
    f.part(limb(x,y,8,*el,5.6),k['s'],4)
    tt=P(*el,-90+s*(-14+flap),13); f.part([P(*el,180,2.6),tt,P(*el,0,2.6)],k['h'],1.6)
def mixh(c,a): r=[int(c[i:i+2],16) for i in(1,3,5)]; return '#%02x%02x%02x'%tuple(int(v*(1-a)+w*a) for v,w in zip(r,(14,10,32)))
def tail(f,k,e):
    w=POSE['wind']; pts=curve([(68,104),(54,112),(40,124),(24,126),(12,114),(10-w*.2,98)],12); n=len(pts)
    L,Rr=[],[]
    for i,(x,y) in enumerate(pts):
        a,b=pts[max(0,i-1)],pts[min(n-1,i+1)]; d=max(.01,math.hypot(b[0]-a[0],b[1]-a[1])); r=(1-i/n)*6.6+1.6; nx,ny=-(b[1]-a[1])/d*r,(b[0]-a[0])/d*r; L.append((x+nx,y+ny)); Rr.append((x-nx,y-ny))
        if i%7==3 and i<n-6: f.part([(x-nx*.6-3,y-ny*.6),(x-nx*1.9-2,y-ny*1.9-1),(x-nx*.6+3,y-ny*.6)],k['w'],2)
    f.part(L+Rr[::-1],k['s'],6)
    x,y=pts[-1]
    for a,r in((-128,17),(-92,22),(-56,17)): f.part([P(x,y,a-90,4),P(x,y,a,r),P(x,y,a+90,4)],k['w'],2.4)
def maw(f,k,x,y,s,g=1.):
    """Giáp vai hình đầu rồng há miệng, quay ra ngoài."""
    t=lambda *p:[(x+s*a*g,y+b*g) for a,b in p]
    f.part(t((-5,-9),(-10,-19),(0,-12)),k['h'],2); f.part(t((0,-9),(-2,-21),(6,-11)),k['h'],2)
    f.part(t((-8,2),(6,4),(13,8),(5,11),(-7,9)),k['s'],3)
    f.part(t((-9,-7),(-2,-11),(7,-8),(17,-4),(18,1),(8,2),(-8,4)),k['s'],5)
    for a in(6,11,15): f.part(t((a-1.6,1.4),(a+1.6,1.2),(a+.4,5.6)),'white',1,line=False)
    f.glow(t((1,-4.6),(6,-3.4)),k['c'],1.5,2)
def longde(e,k=None):
    k=k or K[e]; f=Fig(); fl={'z':0}; flap=-POSE['wind']*.7+math.sin(POSE['ph'])*4
    if e>3: f.aura(75,76,66,64,k['c'],.26)
    if e==5:
        ring3(f,75,62,50,50,"#ffd24a",1.3)
        for i in range(12): f.glow([P(75,62,i*30-1.6,51),P(75,62,i*30,60 if i%3==0 else 56),P(75,62,i*30+1.6,51)],"#ffd24a",1,2,close=True,back=True,power=.4)
    if e==4: ring3(f,75,62,48,48,"#ff5abe",1)
    b=.94+e*.02
    wing(f,k,1,84,80,b*.9,flap,False); wing(f,k,-1,67,80,b,flap,True); tail(f,k,e)
    legs(f,k['s'],k['s'],9.5,2,k['t'],113)
    for x in(66,86):                                                        # vuốt chân
        for j in(-3,1,5): f.part([(x+j-1.6,129),(x+j+4,132.6),(x+j-1.6,133)],k['h'],1.2)
        f.part([(x-6,98),(x+6,98),(x+6,107),(x,113),(x-6,107)],k['s'],4); f.part([(x-6,98),(x+6,98),(x+6,100.4),(x-6,100.4)],k['t'],1)
    torso(f,k['s'],2,101)
    f.part([(66,78),(85,78),(86,88),(82,99),(69,99),(65,88)],k['b'],5)       # vảy bụng
    for y in(84,89,94): f.part([(67,y),(84,y),(83.6,y+1.2),(67.4,y+1.2)],[mixh(c,.45) for c in R['cream']] if e<3 else 'dark',1,line=False)
    f.part([(60,74),(75,83),(91,74),(93,81),(84,90),(75.5,95),(67,90),(58,81)],k['t'],5)
    f.part([(64,77),(75,85),(87,77),(88,81),(82,87),(75.5,91),(69,87),(63,81)],k['s'],3)
    f.glow([(75.5,80),(80,86),(75.5,93),(71,86)],k['c'],1,5,close=True)     # ngọc rồng trên ngực
    f.part([(63,97),(88,97),(88,101),(63,101)],k['t'],2)
    f.part([(70,100),(81,100),(82,113),(75.5,121),(69,113)],k['w'],3); f.part([(74.4,101),(76.6,101),(76.6,115),(75.5,117),(74.4,115)],k['t'],1,line=False)
    arm(f,(59,81),(50,91),(52,103),k['s'],k['s'],9.5,k['t'])
    for a in(70,95,120): x,y=P(52,103,a,3.5); f.part([P(x,y,a-90,1.6),P(x,y,a,7),P(x,y,a+90,1.6)],k['h'],1.2)
    # long kiếm: chuôi đầu rồng, lưỡi có răng cưa vảy
    t=T(110,88,-58); L=70
    f.part(t((8,-4),(20,-5.4),(22,-9),(29,-5),(40,-5.4),(42,-8.6),(48,-4.6),(L,-.6),(46,4.4),(8,4)),'steel' if e<4 else k['s'],3)
    f.glow(t((9,0),(L-9,-.4)),k['c'],1.5,4)
    f.part(t((2,-9),(8,-12),(9,-4),(14,-3),(14,3),(9,4),(8,12),(2,9),(0,0)),k['t'],3); f.part(t((-12,-2),(2,-2),(2,2),(-12,2)),'black',1.6); f.glow(t((7,-1),(8.6,1)),k['c'],1.6,2)
    arm(f,(92,81),(102,91),(110,88),k['s'],k['s'],9.5,k['t'])
    maw(f,k,57,78,-1,1.05); maw(f,k,95,78,1,.98)
    f.part([(63,70),(88,70),(90,77),(75.5,82),(61,77)],k['t'],3)
    h_accor(f,hair(*k['hair']) if k['hair'] else None)
    # mũ rồng: hàm trên trùm trán, sừng nai, râu bay
    for s in(-1,1):
        x=75.5+s*9; q=[(x,49),(x+s*7,40),(x+s*9,29),(x+s*6,19)]
        f.part(limb(*q[0],5,*q[1],4.2),k['h'],2); f.part(limb(*q[1],4.2,*q[2],3),k['h'],2); f.part(limb(*q[2],3,*q[3],.8),k['h'],1.4); f.part(limb(*q[1],3.2,x+s*15,33,.8),k['h'],1.4)
        f.part([(75.5+s*11,54),(75.5+s*20,47),(75.5+s*24,52),(75.5+s*20,56),(75.5+s*23,62),(75.5+s*12,63)],k['w'],2.4)     # vây tai
    f.part([(62,56),(63,48),(69,43),(75.5,41),(82,43),(88,48),(89,56),(84,53),(80,55.6),(75.5,52.6),(71,55.6),(67,53)],k['s'],4)
    f.part([(73.4,42),(77.6,42),(77.8,50),(75.5,55),(73.2,50)],k['t'],1.6)
    for s in(-1,1): f.glow([(75.5+s*5,48.4),(75.5+s*9.6,46.6)],k['c'],1.6,2)
    if e==5: f.dots([(int(60+i*37%34),int(76+i*23%50)) for i in range(26) if (i*37%34)%9!=4],"#ffffff")
    return f
FR=['idle0','idle1','idle2','wind','hit','follow','raise']
def shot(a):
    e,fr=a; POSE.update(pose('accor5',fr)); POSE.update(tilt=0,dx=0,dy=0); r=cell(longde(e).out(),99); POSE.update(base); return r
def tried(a): i,fr=a; POSE.update(pose('accor5',fr)); POSE.update(tilt=0,dx=0,dy=0); r=cell(longde(1,TRY[i]).out(),99); POSE.update(base); r.save(f'/tmp/try_{i}_{fr}.png')
def colors():
    with Pool(4) as p: p.map(tried,[(i,fr) for i in range(len(TRY)) for fr in('idle0','hit')])
def sample():
    J=[(e,fr) for e in range(1,6) for fr in FR]
    with Pool(4) as p: im=dict(zip(J,p.imap(shot,J)))
    o=Image.new('RGBA',(CW*7,H*5),(70,84,106,255))
    for i,(e,fr) in enumerate(J): o.alpha_composite(im[e,fr],(i%7*CW,i//7*H)); im[e,fr].save(f'/tmp/fus_{e}_{fr}.png')
    o.resize((CW*7,H*5),0).convert('RGB').save('/tmp/fusion.png')
if __name__=='__main__': globals()[sys.argv[1]](*sys.argv[2:])
