"""Accor cầm rìu và cưỡi ngựa, cho hai lớp đầu (lãnh chúa, đại lãnh chúa). s = 0 hoặc 1."""
from gear import *
from h3 import rider
LOOK=[dict(a='navy',c='navy',t='gold',p='black',barde='navy'),dict(a='white',c='red',t='gold',p='white',barde='red')]
WEAPON=None
def crown(f,s,dy=0,dx=0):
    if s: f.part([(62+dx,57+dy),(60+dx,46+dy),(66+dx,51+dy),(70+dx,43+dy),(75+dx,50+dy),(80+dx,43+dy),(84+dx,51+dy),(90+dx,46+dy),(88+dx,57+dy)],'gold',2)
    else: f.part([(62+dx,52+dy),(88+dx,52+dy),(88+dx,55+dy),(62+dx,55+dy)],'gold',1)
def axe(f,x,y,a,s):
    t=T(x,y,a); f.part(t((-26,-1.8),(42,-1.8),(42,1.8),(-26,1.8)),'brown',2); f.part(t((-29,-3),(-24,-3),(-24,3),(-29,3)),'gold',2)
    f.part(t((24,-2),(22,-12),(18,-19),(32,-21),(45,-17),(41,-8),(40,-2)),'steel',5); f.part(t((24,2),(22,10),(20,15),(31,17),(42,14),(40,8),(40,2)),'steel',4)
    f.part(t((23,-3.6),(41,-3.6),(41,3.6),(23,3.6)),'gold' if s else 'dark',2.4); f.part(t((41,-3),(50,0),(41,3)),'steel',2)
def body(f,L,s):
    torso(f,L['a'],2 if s else 1,100); f.part([(63,76),(88,76),(89,88),(82,96),(69,96),(62,88)],'steel' if s else 'navy',6)
    f.part([(73.5,76),(77.5,76),(77.5,96),(73.5,96)],'gold',1.6,line=False); f.part([(63,96),(88,96),(88,100),(63,100)],'gold',2)
def lord_axe(s):
    f=Fig(); L=LOOK[s]
    cape(f,L['c'],[(66,74),(54,88),(44,108),(38,130),(56,133),(74,131),(92,133),(102,128),(96,104),(88,78)])
    legs(f,L['p'],'steel' if s else 'brown',9,1,None,111); body(f,L,s)
    f.part([(64,99),(74,99),(73,113),(62,116)],L['a'],4); f.part([(77,99),(87,99),(90,115),(78,113)],L['a'],4)
    arm(f,(62,79),(56,90),(63,98),L['a'],'white' if s else 'brown',8,'gold')
    (WEAPON or (lambda *a:axe(*a,s)))(f,103,90,-58); arm(f,(89,79),(96,89),(103,90),L['a'],'white' if s else 'brown',8,'gold')
    pauldron(f,61,77,8,6.5,'steel' if s else 'navy','gold'); pauldron(f,90,77,8,6.5,'steel' if s else 'navy','gold')
    h_accor(f); crown(f,s); return f
def lord_horse(s):
    f=Fig(); L=LOOK[s]
    f.part(curve([(38,92),(28,98),(24,114),(28,128),(34,118),(42,104)]),'cream',4,folds=1)
    for x0,x1,x2 in ((50,46,50),(58,60,56),(92,90,94),(100,110,108)):
        f.part(limb(x0,108,10,x1,122,6.5),'white',4); f.part(limb(x1,122,6,x2,138,5),'white',3); f.part([(x2-4,138),(x2+4,138),(x2+6,145),(x2-4,145)],'gold' if s else 'brown',2)
    f.part(curve([(42,92),(38,102),(46,114),(70,117),(94,115),(106,104),(106,90),(92,86),(66,90),(50,87)]),'white',10)
    f.part(curve([(92,96),(98,74),(112,60),(118,54),(122,60),(132,72),(136,80),(130,85),(120,80),(114,88),(108,104)]),'white',7)
    f.part([(115,56),(116,46),(121,56)],'white',2); f.part(curve([(98,92),(98,74),(110,58),(114,54),(108,72),(104,90)]),'cream',3,folds=1)
    f.dots([(121,66),(122,66),(121,67)],"#201828"); f.part([(112,74),(124,79),(124,81),(111,76)],'brown',1,line=False)
    if s: f.part([(116,57),(123,58),(131,72),(125,74),(118,66)],'gold',3)
    f.part(curve([(50,90),(46,108),(56,122),(70,118),(84,122),(92,108),(88,90)]),L['barde'],6,folds=.5); f.part([(48,112),(56,120),(70,116),(84,120),(91,110),(91,114),(84,124),(70,120),(56,124),(48,116)],'gold',1.5,line=False)
    f.part(curve([(62,60),(48,72),(36,92),(30,104),(46,102),(58,96),(68,80)]),L['c'],5,folds=.8)
    f.part(limb(66,86,10,80,98,9),L['a'],4); f.part(limb(80,97,8.5,78,114,7),L['p'],4); f.part([(74,113),(82,113),(88,119),(74,119)],'steel' if s else 'brown',2)
    rider(f,L['a'],0,0); f.part([(62,60),(82,60),(83,68),(72,79),(62,69)],'steel' if s else 'navy',5); f.part([(71,62),(74,62),(74,75),(72,77),(71,75)],'gold',1,line=False)
    arm(f,(58,66),(53,77),(60,86),L['a'],'white' if s else 'brown',7.5)
    t=T(97,76,-32); f.part(t((-40,-1.4),(-8,-1.6),(-8,1.6),(-40,1.4)),'brown',2); f.part(t((-8,-6),(4,-3),(4,3),(-8,6)),'gold',4); f.part(t((4,-2.6),(50,-.6),(50,.6),(4,2.6)),'steel',2.6); f.part(t((44,-4),(64,0),(44,4)),'steel',2)
    if s: f.part(t((36,2),(30,14),(12,12),(6,3)),'red',2,folds=.6)
    arm(f,(85,66),(92,75),(96,76),L['a'],'white' if s else 'brown',7.5)
    pauldron(f,58,64,7,6,'steel' if s else 'navy','gold'); pauldron(f,86,64,7,6,'steel' if s else 'navy','gold')
    f.head('lord',-22,-3,(79,36,107,62),KING,lambda x,y:((y>59)&((x<85)|(x>101)))); streak(f,-14,-4); crown(f,s,-14,-4); return f
