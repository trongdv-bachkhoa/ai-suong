from gear import *
HOOK=None                                                                 # tay và món cầm thay cho bản gốc, xem forms.py
def robe(f,ramp,trim=None,w=0,low=128,panel=None):
    f.part(curve([(66,92),(60-w*.4,108),(53-w,low),(64,low+3),(76,low+3.5),(88,low+3),(98+w,low),(91+w*.4,108),(85,92)]),ramp,8,folds=.55)
    if trim: f.part([(53-w,low-3),(64,low),(76,low+.6),(88,low),(98+w,low-3),(98+w,low),(88,low+3.4),(76,low+4),(64,low+3.4),(53-w,low)],trim,2,line=False)
    if panel: f.part([(71,94),(81,94),(83,116),(76,123),(69,116)],panel,4)
def silke2():
    f=Fig()
    for s in (-1,1): f.part(limb(75+s*5,120,7,75+s*7,128,8),'brown',3)
    robe(f,'purple','gold',0,122); f.part([(69,94),(83,94),(86,121),(66,121)],'brown',5)
    f.part([(69,100),(75,100),(75,108),(69,108)],'cream',2); f.part([(78,104),(84,104),(84,112),(78,112)],'cream',2)
    torso(f,'purple',-2,96); f.part([(69,80),(82,80),(83,95),(68,95)],'brown',4)
    f.part([(64,94),(87,94),(87,98),(64,98)],'brown',2)
    for x,c in ((64,"#ff5a3a"),(70,"#5affa0"),(80,"#5ab4ff"),(86,"#ffd84a")):  # bình thuốc
        f.part([(x-1.4,95),(x+1.4,95),(x+1.4,98),(x+2.8,100),(x+2.8,105),(x-2.8,105),(x-2.8,100),(x-1.4,98)],["#123",c,c,"#ffffff","#ffffff"][0:0] or [ "#1a2030",c,c,c,"#ffffff"],2)
    if HOOK: HOOK(f)
    else:
        arm(f,(63,79),(55,88),(48,82),'purple','brown',7.5,'gold')
        f.part(ell(44,74,6.4),'dark',6); f.part([(44,66),(48,66),(48,69),(44,69)],'steel',1); f.part(curve([(46,66),(47,61),(52,59)]),'cream',1) if 0 else f.part(limb(46,66,1.5,51,59,1.2),'cream',1)
        f.glow([(51,58),(55,53)],"#ffb03a",1.8,4); f.dots([(57,56),(49,53),(56,49),(52,50),(60,52)],"#ffe88a")
        with grip('hand'):
            arm(f,(88,79),(96,89),(105,84),'purple','brown',7.5,'gold')
            f.part([(104,68),(110,68),(110,73),(116,82),(116,87),(99,87),(99,82),(104,73)],["#0c2a3a","#1a6a8a","#48c8e8","#a8f4ff","#ffffff"],5)
            f.part([(100,81),(115,81),(115.5,86.5),(99.5,86.5)],["#5a0a2a","#c01c5a","#ff5a8a","#ffa8c0","#ffffff"],3,line=False)
            f.part([(103,65),(111,65),(111,69),(103,69)],'brown',1.5)
            for x,y in ((107,60),(111,54),(105,49)): f.dots([(x,y),(x+1,y),(x,y-1)],"#ff8ab0")
    h_silke(f)
    f.part([(60,53),(92,50),(92,53),(60,56)],'brown',1.5)
    for x in (71,82): f.part(ell(x,52,5,4.6),'gold',3); f.part(ell(x,52,3.2,2.9),["#0a2a4a","#1c6ab0","#58c0ff","#c8f0ff","#ffffff"],2,line=False)
    return f
def silke3():
    f=Fig()
    for x in (56,64):                                                    # bình nhiên liệu sau lưng
        f.part([(x-4,72),(x+4,72),(x+5,76),(x+5,100),(x-5,100),(x-5,76)],'red' if x==56 else 'steel',5); f.part([(x-2,68),(x+2,68),(x+2,72),(x-2,72)],'gold',1)
    legs(f,'black','purple',8.5,1,None,116)
    for x,y in ((66,108),(86,104)): f.dots([(x,y),(x+1,y),(x+2,y)],"#e8b088")
    torso(f,'purple',1,104,folds=.3)
    f.part([(67,96),(84,96),(86,104),(65,104)],'purple',3)
    f.part([(65,76),(69,75),(70,92),(66,92)],'black',2); f.part([(81,75),(85,76),(85,92),(81,92)],'black',2)
    f.dots([(74,y) for y in range(77,84)]+[(78,y) for y in range(77,86)],"#d8a4ff")
    f.part(curve([(63,95),(60,108),(74,112),(84,106)]),'black',1) if 0 else None
    if HOOK: HOOK(f)
    else:
        with grip('gun'):
            arm(f,(89,81),(96,92),(92,97),'purple','black',8)
            t=T(82,96,-14)
            f.part(t((-16,-3),(16,-4),(16,3),(-16,4)),'dark',4); f.part(t((16,-2.5),(34,-2),(34,2),(16,2)),'steel',2); f.part(t((32,-4),(40,-4),(40,4),(32,4)),'black',2)
            f.part(t((-4,3),(0,3),(0,11),(-4,11)),'dark',2); f.part(t((10,3),(14,3),(14,10),(10,10)),'dark',2); f.part(t((-12,-7),(6,-7.5),(6,-4),(-12,-3)),'red',2)
            fx=T(122,86,-14)
            if not POSE.get('fire'): f.glow(fx((0,1),(4,-4),(8,-5),(6,2),(3,4)),"#ff8a2a",1,3,close=True,core="#ffe35e")
            else: f.glow(fx((0,0),(6,-6),(13,-9),(19,-17),(23,-9),(33,-10),(28,-2),(36,4),(24,6),(20,13),(12,8),(5,5)),"#ff6a1a",1,5,close=True,core="#ffe35e")
            arm(f,(61,81),(56,93),(69,100),'purple','black',8)
            f.part(ell(95,95,3.6),'black',3)
    h_silke(f,[(255,335,.18,1,["#0e0618","#2c1444","#54287c","#8c50c0"]),(12,60,.45,1,["#1a1024","#3c2050","#ff70b8","#ffc8e8"])])
    f.part(ell(60,60,4.5,6.5),'pink',4); f.part(ell(60,60,2,3.4),'black',2)
    return f
def silke4():
    f=Fig(); c="#38e8ff"; m="#ff4ab8"
    f.aura(75,84,74,76,"#1478b8",.45)
    hexes(f,[(24,34),(36.3,34),(30,45),(126,30),(138,30),(132,41),(20,66),(140,64)],c); 
    for x,y,w,h in ((14,84,26,18),(118,92,30,20)):                        # màn hình
        f.glow([(x,y),(x+w,y),(x+w,y+h),(x,y+h),(x,y)],c,.9,3,back=True)
        for i in range(4): f.dots([(x+3+j,y+4+i*4) for j in range(4+(i*7+x)%(w-9))],"#a8f8ff" if i%2 else m,back=True)
    for i,(x,yy) in enumerate(((52,150),(62,146),(75,152),(88,146),(98,150))):  # dây cáp thay chân
        f.part([q for q in curve([(73+(i-2)*3,104),(x+(4 if i%2 else -4),122),(x,140),(x+(i-2)*7,yy)],8)]+[(q[0]+2.6,q[1]) for q in curve([(73+(i-2)*3,104),(x+(4 if i%2 else -4),122),(x,140),(x+(i-2)*7,yy)],8)][::-1],'dark',1.5)
        f.dots([(x+1,130),(x+1,131),(x+1,136)],c)
    f.part(curve([(66,92),(57,108),(46,126),(60,122),(68,133),(76,125),(84,133),(91,122),(105,126),(94,108),(85,92)]),["#04142c","#0a3a6a","#1470b0","#38c0ec","#c8fbff"],8,folds=.6)
    for y in range(100,126,4): f.dots([(x,y) for x in range(58+(125-y)//3,94-(125-y)//3) if (x*7+y*3)%11<4],"#c8fbff")
    torso(f,'white',-1,97); f.part([(70,76),(81,76),(83,86),(75.5,95),(68,86)],'dark',4); f.glow(ell(75.5,83,2.6),m,1,4,close=True)
    for s in (-1,1): f.glow([(75+s*5,92),(75+s*9,97)],c,.9,2)
    if HOOK: HOOK(f)
    else:
        arm(f,(62,79),(51,85),(42,78),'white','white',7,'dark'); arm(f,(89,79),(100,85),(110,78),'white','white',7,'dark')
        for x in (39,113): f.glow(ell(x,69,4.4),c,1,5,close=True); ring3(f,x,69,10,3.4,m,.8,back=False)
    for s in (-1,1): f.part([(75+s*10,74),(75+s*22,70),(75+s*24,75),(75+s*13,82)],'white',3)
    h_silke(f,[(255,335,.18,1,["#06183a","#0e4c86","#2c9cd8","#b8f4ff"]),(12,60,.5,1,["#0a5a7a","#38e8ff","#c8fbff","#ffffff"])])
    f.glow([(71,63),(73,63)],m,1.6,2); f.glow([(80,63),(82,63)],m,1.6,2)
    for i in range(5): x=76+(i-2)*8; f.glow([(x,44-(2-abs(i-2))*3),(x,33-(2-abs(i-2))*4)],c if i%2 else m,1.2,3,back=True)
    ring3(f,76,41,21,5,c,1.1)
    return f
def silke5():
    f=Fig(); c="#c86aff"; o="#ffb04a"
    f.aura(76,84,76,74,"#6a1cc8",.45)
    # hố đen
    cx,cy=112,50
    for r,k in ((25,"#7a2ce0"),(21,"#ff6ad0"),(17,o)): ring3(f,cx,cy,r,r*.94,k,1.8)
    f.part(ell(cx,cy,12.5),["#000000"]*5,3); f.glow(ell(cx,cy,30,6.2,40,-8,188),o,2.2,4); f.glow(ell(cx,cy,13,13,40,180,360),"#ffe0a0",1,3)
    for i in range(7):
        x,y=P(cx,cy,150+i*31,34+i%3*5); f.part([P(x,y,j*90+i*17,3.4-(j+i)%2) for j in range(4)],'grey',2)
    f.part(curve([(66,88),(55,106),(40,122),(26,130),(46,134),(58,142),(72,134),(84,144),(94,134),(108,136),(98,118),(86,90)]),'void',9,folds=.5)
    rng=np.random.default_rng(7)
    for _ in range(34):
        y=rng.integers(98,136); x=rng.integers(int(60-(y-98)*.6),int(92+(y-98)*.25)); f.dots([(x,y)],["#ffffff","#d8a4ff","#ffb0e8"][rng.integers(3)])
    f.glow(curve([(80,96),(76,112),(64,126),(46,132)]),c,1.3,3)
    torso(f,'void',-1,96); f.part([(66,76),(85,76),(88,83),(82,92),(75.5,96),(69,92),(63,83)],'gold',5); f.part([(69,78),(82,78),(83,84),(75.5,92),(68,84)],'void',4)
    f.glow([(75.5,80),(79,85),(75.5,90),(72,85)],c,1,4,close=True)
    if HOOK: HOOK(f)
    else:
        arm(f,(62,79),(52,90),(43,97),'void','skin',8,'gold')
        for k in range(3): f.glow(ell(38,100,5+k*4,2+k*1.6),[o,"#ff6ad0",c][k],.8,2)
        arm(f,(89,79),(99,82),(106,73),'void','skin',8,'gold')
    f.part(curve([(60,80),(54,70),(58,58),(64,68),(75,76),(87,68),(94,58),(97,70),(91,80),(75,83)]),'gold',4)
    h_silke(f,[(255,335,.18,1,["#0a0420","#2a1262","#6a34c8","#e0b0ff"])])
    f.glow([(71,63),(73,63)],o,1.6,2); f.glow([(80,63),(82,63)],o,1.6,2)
    ring3(f,76,44,30,8,o,1.4,tilt=-10)
    for i in range(3): x=76+(i-1)*9; f.part([(x-2.5,49-(i==1)*2),(x,37-(i==1)*6),(x+2.5,49-(i==1)*2)],'gold',2)
    f.glow([(74,46),(76,42),(78,46),(76,50)],c,1,3,close=True)
    return f
def cross(f,x,y,c="#38c87a",r=3):
    f.part([(x-1.2,y-r),(x+1.2,y-r),(x+1.2,y-1.2),(x+r,y-1.2),(x+r,y+1.2),(x+1.2,y+1.2),(x+1.2,y+r),(x-1.2,y+r),(x-1.2,y+1.2),(x-r,y+1.2),(x-r,y-1.2),(x-1.2,y-1.2)],[c]*5,2,line=False)
def sisa2():
    f=Fig(); g="#2cae6a"
    robe(f,'teal','cream',0); f.part([(67,93),(85,93),(90,124),(62,124)],'white',6,folds=.4)
    torso(f,'teal',-2,96); f.part([(68,79),(83,79),(84,96),(67,96)],'white',4); cross(f,75.5,86,g,4)
    f.part([(64,94),(87,94),(87,98),(64,98)],'brown',2)
    f.part([(80,96),(94,96),(95,110),(79,110)],'brown',4); cross(f,87,103,"#f4e4b8",3)
    if HOOK: HOOK(f)
    else:
        arm(f,(63,79),(56,89),(52,96),'white','skin',7.5,'teal')
        f.part([(46,103),(58,103),(59,116),(45,116)],["#7a3a08","#ffb03a","#ffe07a","#fff6c0","#ffffff"],5); f.part([(44,115),(60,115),(60,118),(44,118)],'gold',1); f.part([(46,100),(58,100),(60,104),(44,104)],'gold',1.5); f.glow(ell(52,109,1.6,3),"#ffd84a",1,7,close=True)
        with grip('hand'):
            arm(f,(88,79),(96,88),(102,82),'white','skin',7.5,'teal')
            f.part([(100,70),(105,70),(105,74),(107,77),(107,86),(98,86),(98,77),(100,74)],["#0a3a24","#1c9a5a","#5af0a0","#c8ffe0","#ffffff"],3); f.part([(100,67),(105,67),(105,71),(100,71)],'brown',1)
    h_sisa(f,[(185,235,.3,1,R['teal'][1:])]); cross(f,77,53,g,2.6)
    return f
def sisa3():
    f=Fig(); g="#48e08a"
    f.part([(50,74),(66,74),(66,103),(50,103)],'olive',5); cross(f,57,88,"#ffffff",4)
    legs(f,'olive','brown',8.5,1,'olive',113)
    torso(f,'olive',0,101); f.part([(66,76),(85,76),(87,96),(64,96)],'camo',5)
    for x in (66,79): f.part([(x,86),(x+6.5,86),(x+6.5,94),(x,94)],'olive',2)
    f.part([(63,97),(88,97),(88,101),(63,101)],'black',2)
    f.part([(63,78),(68,77),(68,83),(63,83)],'white',1); 
    # súng tiêm + máy sốc tim
    if HOOK: HOOK(f)
    else:
        arm(f,(62,81),(55,92),(56,101),'olive','white',7.8)
        f.part([(49,103),(63,103),(63,109),(49,109)],'red',2); f.part([(53,99),(59,99),(59,103),(53,103)],'black',1)
        f.glow([(50,112),(54,117),(57,112),(62,118)],"#7ad8ff",.9,3)
        arm(f,(89,81),(97,90),(105,84),'olive','white',7.8)
        t=T(106,82,-38); f.part(t((-6,-4),(12,-4),(12,2),(0,3),(-2,10),(-6,10)),'white',3); f.part(t((-1,-9),(8,-9),(8,-3),(-1,-3)),["#0a3a24","#1c9a5a","#5af0a0","#c8ffe0","#ffffff"],2); f.part(t((12,-2.2),(20,-1.4),(20,0),(12,1)),'steel',1); f.glow(t((21,-.7),(30,-.7)),g,1,3)
    f.part([(56,78),(66,78),(66,85),(56,85)],'white',2); cross(f,61,81.5,"#1c9a5a",2.6)
    h_sisa(f,[(0,360,0,.2,["#4a5038","#989e80","#d8dcc4","#ffffff"])])
    f.part(curve([(60,60),(59,50),(66,43),(76,41),(87,45),(91,56),(82,52),(72,52)]),'olive',5); f.part(ell(76,48,4.6),'white',2,line=False); cross(f,76,48,"#1c9a5a",3)
    return f
def sisa4():
    f=Fig(); g="#5affb0"
    f.aura(75,86,66,66,"#18a878",.38)
    for s in (-1,1):                                                      # cánh máy
        for k,(a,L) in enumerate(((-52,56),(-26,52),(0,44),(24,34))):
            aa=a if s>0 else 180-a; x,y=75+s*9,84
            f.part([P(x,y,aa-14,10),P(x,y,aa-6,L*.75),P(x,y,aa,L),P(x,y,aa+7,L*.7),P(x,y,aa+16,10)],'white',4); f.glow([P(x,y,aa,16),P(x,y,aa,L*.86)],g,1,2)
    for s in (-1,1): f.part([(75+s*4,106),(75+s*12,106),(75+s*10,122),(75+s*7,137),(75+s*4,122)],'white',4); f.glow([(75+s*7,138),(75+s*7,146)],g,2,4)
    robe(f,'white',None,-5,116,'dark'); f.glow([(76,97),(76,114)],g,1.2,2)
    torso(f,'white',-1.5,96); f.part([(66,93),(85,93),(84,97),(67,97)],'dark',2); f.glow([(75.5,79),(75.5,90)],g,2,3); f.glow([(70,84.5),(81,84.5)],g,2,3)
    if HOOK: HOOK(f)
    else:
        arm(f,(63,79),(54,88),(48,98),'white','dark',7,'dark'); arm(f,(88,79),(98,88),(107,82),'white','dark',7,'dark')
        rng=np.random.default_rng(3)
        for x0,y0,n in ((108,72,34),(46,106,20)):
            for _ in range(n):
                a,r=rng.uniform(0,360),abs(rng.normal(0,9)); x,y=P(x0,y0,a,r); f.dots([(x,y)]+([(x+1,y)] if r<7 else []),["#ffffff","#5affb0","#28c88a"][rng.integers(3)])
            f.glow(ell(x0,y0,2),g,1,5,close=True)
    h_sisa(f,[(185,235,.3,1,["#0a4a38","#1c9a70","#5affb0","#d8fff0"])])
    f.part([(60,56),(64,54),(65,64),(61,65)],'dark',2); f.glow([(64,61),(86,61)],g,2,2,core="#e0fff0"); 
    ring3(f,76,42,17,4.4,g,1.3)
    return f
def sisa5():
    f=Fig(); g="#ffe07a"; p="#ff8ac8"
    f.aura(75,82,78,76,"#d85aa0",.42)
    ring3(f,75,60,40,40,g,1.2)
    for s in (-1,1):
        for k,(a,L,n) in enumerate(((-66,70,4),(-22,64,4),(24,48,3))):
            x,y=75+s*8,84
            for i in range(n):
                aa=a+i*11; aa=aa if s>0 else 180-aa; l=L*(1-.1*i); f.glow([P(x,y,aa,8),P(x,y,aa-6,l*.6),P(x,y,aa,l),P(x,y,aa+6,l*.55)],[g,"#ffb0e0",p][k],1,2,close=True,back=True,power=.3)
    f.part(curve([(66,92),(58,108),(48,130),(58,128),(66,140),(75.5,131),(85,140),(93,128),(103,130),(93,108),(85,92)]),'white',9,folds=.6)
    f.part([(70,94),(81,94),(83,116),(75.5,128),(68,116)],'pink',4); f.part([(74.4,96),(76.6,96),(76.6,118),(75.5,122),(74.4,118)],'gold',1,line=False)
    torso(f,'white',-1.5,96); f.part([(66,76),(85,76),(86,83),(75.5,92),(65,83)],'gold',4); f.glow([(75.5,79),(79,83),(75.5,88),(72,83)],p,1,5,close=True); f.part([(65,93),(86,93),(86,97),(65,97)],'gold',2)
    if HOOK: HOOK(f)
    else:
        arm(f,(63,79),(53,84),(46,76),'white','skin',7,'gold'); 
        with grip('hand'):
            f.part(limb(112,46,3,112,138,3),'gold',2); f.part(ell(112,38,13)+ell(112,38,9.4)[::-1],'gold',2); f.glow([(112,27),(115.5,38),(112,49),(108.5,38)],p,1,6,close=True)
            for s in (-1,1): f.part([(112+s*4,50),(112+s*16,40),(112+s*20,26),(112+s*22,42),(112+s*8,56)],'white',3)
            arm(f,(88,79),(98,88),(111,82),'white','skin',7,'gold')
        f.glow(ell(43,67,4),g,1,6,close=True)
        for a in range(0,360,60): f.dots([P(43,67,a,9)],"#ffffff")
    f.part([(60,79),(54,70),(66,74),(75,78),(85,74),(97,70),(91,79),(75,84)],'gold',3)
    h_sisa(f,[(185,235,.3,1,["#8a2c6a","#e06ab0","#ffb0dc","#ffffff"])])
    f.part([(63,51),(76,46),(90,51),(90,54),(76,50),(63,54)],'gold',1.5); f.glow([(74,47),(76,41),(78,47),(76,52)],p,1,3,close=True)
    ring3(f,76,37,19,5,g,1.8)
    return f
