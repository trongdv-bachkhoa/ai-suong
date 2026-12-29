from rig import *
def musket(f,x,y,a,L=52,wood='brown',metal='steel',bayonet=True):
    t=T(x,y,a)
    f.part(t((-20,1),(-8,-2.6),(L*.55,-2),(L*.55,2),(-6,3),(-20,9)),wood,3)
    f.part(t((-6,-3.2),(L*.78,-2.6),(L*.78,-.2),(-6,0)),metal,2)
    f.part(t((-4,-6),(1,-6),(1,-2),(-4,-2)),'gold',2)
    if bayonet: f.part(t((L*.78,-3),(L*1.08,-1.4),(L*.78,0)),'steel',1.5)
def sniper(f,x,y,a,body='olive',glow=None,L=58):
    t=T(x,y,a)
    f.part(t((-24,-1),(-12,-3),(-10,3),(-14,3),(-24,8)),body,3)
    f.part(t((-13,-3.5),(17,-3.5),(20,-2),(20,2),(-4,3.5),(-13,3)),body,3)
    f.part(t((18,-2),(L*.8,-1.5),(L*.8,1.3),(18,1.6)),'dark',1.5)
    f.part(t((L*.8,-2.6),(L*.94,-2.6),(L*.94,2.4),(L*.8,2.4)),'black',2)
    f.part(t((-4,3),(1,3),(3,11),(-2,11)),'dark',2)
    f.part(t((-7,-9.5),(12,-10.5),(12,-5.5),(-7,-6)),'black',2)
    f.part(t((0,-6),(4,-6),(4,-3),(0,-3)),'dark',2)
    f.part(t((24,1),(22,9),(24,9),(27,1)),'dark',1)
    if glow: f.dots(t((12,-8),(12,-7)),glow)
def railgun(f,x,y,a,c="#48d8ff",L=60):
    t=T(x,y,a)
    f.part(t((-20,-4),(8,-6.5),(14,-4),(14,4),(-4,5),(-20,4)),'white',4)
    f.glow(t((12,0),(L,0)),c,2.2,3)
    f.part(t((8,-6.5),(L,-5),(L-4,-2.2),(8,-2)),'dark',2)
    f.part(t((8,6),(L,4.6),(L-4,2),(8,2)),'dark',2)
    for k in range(4): f.part(t((18+k*9,-6.8),(22+k*9,-6.6),(22+k*9,6.2),(18+k*9,6.4)),'white',2)
    f.glow(t((-14,0),(4,-1)),c,1.2,2)
    f.part(t((-4,4),(1,4),(1,11),(-4,11)),'dark',2)
def sword(f,x,y,a,L=40,w=5,ramp='steel',hilt='gold',grip='brown',curve_=0):
    t=T(x,y,a)
    f.part(t((-8,-1.5),(2,-1.5),(2,1.5),(-8,1.5)),grip,2)
    f.part(t((3,-w/2),(L*.6,-w/2-curve_*.6),(L,-curve_*2.4),(L*.9,w/2-curve_*1.4),(L*.5,w/2),(3,w/2)),ramp,2.6)
    f.part(t((1,-w),(4,-w),(4,w),(1,w)),hilt,2)
def saber(f,x,y,a,color,L=50,w=2.6,hilt='steel'):
    t=T(x,y,a); f.glow(t((4,0),(L,0)),color,w+1.8,5); f.part(t((-8,-1.7),(4,-2),(4,2),(-8,1.7)),hilt,2)
def flag(f,x,y,c,ramp): pass
def epaulette(f,x,y,s=1):
    f.part(ell(x,y,6,3.6),'gold',3)
    for i in range(5): f.part([(x-5+i*2.3,y+2),(x-3+i*2.3,y+2),(x-3.4+i*2.3,y+7),(x-4.7+i*2.3,y+7)],'gold',1.5,line=False)
def pauldron(f,x,y,rx,ry,ramp,trim=None):
    f.part(ell(x,y,rx,ry),ramp,5)
    if trim: f.part(ell(x,y,rx,ry,a0=10,a1=170)+ell(x,y,rx*.92,ry*.62,a0=170,a1=10),trim,2,line=False)
def wing_light(f,x,y,a,L,color,n=5,spread=16,back=True,w=3,step=-.1):
    for i in range(n):
        l=L*(1+step*i); p0=P(x,y,a+i*spread,7); p1=P(x,y,a+i*spread+5,l*.6); p2=P(x,y,a+i*spread,l)
        p3=P(x,y,a+i*spread-5,l*.5); f.glow([p0,p1,p2,p3],color,1,3,close=True,back=back,power=.5)
def ring3(f,x,y,rx,ry,color,w=1.2,back=True,a0=0,a1=360,tilt=0):
    q=ell(0,0,rx,ry,60,a0,a1); f.glow(T(x,y,tilt)(*q),color,w,3,back=back,power=.7)
def hexes(f,pts,color,r=7):
    for x,y in pts: f.glow([P(x,y,60*i+30,r) for i in range(7)],color,.8,2,back=True,power=.5)
