import rig, h1, h2, h3, foes, os, numpy as np
from rig import *
from multiprocessing import Pool
HN=['accor','silke','dean','sisa','lucas','rina','boren']; CW,AX=208,99
F=['idle0','idle1','idle2','idle3','run','wind','hit','follow','raise']
base=dict(lean=0,crouch=0,step=0,arm=0,wr=0,gun=0,wind=0,ph=0,piv=(89,80),grip=None,back=0,punch=(0,0))
B={'idle0':{},'idle1':dict(crouch=1,ph=1.6,wind=.6),'idle2':dict(crouch=1.6,ph=3.1,wind=1),'idle3':dict(crouch=.8,ph=4.7,wind=.5),
 'run':dict(lean=15,crouch=5,step=7,arm=26,wr=22,gun=8,wind=15,ph=1,back=30),'wind':dict(lean=-8,crouch=4,step=4,arm=-70,wr=-6,gun=-16,wind=-3,ph=2,back=-14),
 'hit':dict(lean=13,crouch=7,step=9,arm=18,wr=52,gun=27,wind=12,ph=4,back=34),'follow':dict(lean=10,crouch=9,step=10,arm=52,wr=70,gun=17,wind=7,ph=5,back=22),
 'raise':dict(lean=-4,crouch=0,step=3,arm=-62,wr=20,gun=-22,wind=7,ph=3,back=-10)}
GUNS={'dean2','dean3','dean4','silke3','lucas3','boren3'}
def pose(k,f):
    q={**base,**B[f],'ph':B[f].get('ph',0),'fire':f=='hit'}
    if k in GUNS and f in('hit','follow'): q.update(lean={'hit':-3,'follow':-9}[f],crouch=4,step=6,gun={'hit':26,'follow':14}[f],back=0,wind=4)
    if k in('silke3','boren3'): q['gun']={'hit':13,'follow':5}.get(f,q['gun']*.6)
    if k in('lucas2','lucas3'): q.update(step=0,crouch=min(q['crouch'],2),lean=q['lean']*.3,back=0)
    if k=='lucas2': q['piv']=(85,66)
    if k.startswith('lucas') and k!='lucas3': q.update({'wind':dict(arm=-26,wr=-6),'hit':dict(arm=14,wr=16),'run':dict(arm=16,wr=14),'follow':dict(arm=22,wr=24),'raise':dict(arm=-46,wr=-6)}.get(f,{}))
    if k=='lucas5' and f in('hit','run','follow'): q['wr']+=22
    if k=='boren5': q['piv']=(102,82); q.update({'hit':dict(arm=8,wr=74),'follow':dict(arm=22,wr=88),'wind':dict(arm=-40,wr=-28),'raise':dict(arm=-58,wr=26)}.get(f,{}))
    if k=='boren2': q['gun']={'wind':-52,'hit':58,'follow':74,'raise':-40,'run':6}.get(f,0)
    if k in('silke4','silke5','sisa4','sisa5','boren4','dean5'): q['step']=q['step']*(.5 if k in('boren4','dean5') else .2)
    if k in('silke5','dean5'): q.update(arm=0,back=0 if k=='dean5' else q['back'])
    if k in('silke4','sisa4'): q['arm']=q['arm']*.35
    if k in('silke2','sisa2','sisa5'): q['arm']={'wind':-34,'hit':22,'follow':30,'raise':-30,'run':8}.get(f,0)
    if k=='boren4': q['punch']={'wind':(-9,-10),'hit':(24,-34),'follow':(18,-26),'run':(12,-18),'raise':(-2,-34)}.get(f,(0,0))
    if k=='sisa3': q['wr']=q['wr']*.5
    return q
A=lambda *n:dict(zip(F,('idle_0','idle_1','idle_0','idle_1')+n))
OLD=[A('atk_1','atk_2','atk_3','atk_4','atk_2'),A('idle_1','atk_0','atk_3','atk_4','atk_1'),A('atk_4','atk_1','atk_3','atk_4','atk_2'),A('idle_1','atk_0','atk_3','recover_0','atk_2'),A('atk_1','atk_0','atk_2','atk_4','recover_0'),A('atk_4','atk_1','atk_3','atk_4','atk_0'),A('atk_1','atk_0','atk_4','atk_3','recover_0')]
NM=[('lord','great_lord'),('mage','sage'),('archer','sniper'),('cleric','bishop'),('cavalier','paladin'),('samurai','swordmaster'),('halberd','sentinel')]
def cell(s,ax): c=Image.new('RGBA',(CW,H)); c.paste(s,(AX-ax,133-s.height if s.height<156 else 0)); return c
def oldf(n,l):
    s=Image.open(f''+os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','assets')+f'/sliced/battle_{n}_{l}.png').convert('RGBA'); return cell(s,93 if s.width==176 else s.width//2)
def go(a):
    e,r,f=a; fr=F[f]
    if r<7 and e<2: return oldf(NM[r][e],OLD[r][fr])
    if r==7 and e<3:
        im=oldf(['skeleton','general','garm_fury'][e],{'hit':'recover_0','follow':'recover_0','wind':'atk_0','raise':'atk_1','run':'atk_1'}.get(fr,'idle_1' if fr in('idle1','idle3') else 'idle_0')).transpose(0)
        o=Image.new('RGBA',(CW,H)); o.paste(im,(2*AX-CW,0)); return o
    if r==7:
        q={**base,**B[fr]}; q.update(arm=0,wr=0,back=0); 
        if fr in('hit','follow'): q.update(lean=-14 if fr=='hit' else -9,crouch=5,step=4,wind=-6)
        if e==3: q.update(step=0,lean=q['lean']*.35,crouch=q['crouch']*.6)
        POSE.update(q); im=cell(getattr(foes,'foe%d'%e)().out(),99).transpose(0); o=Image.new('RGBA',(CW,H)); o.paste(im,(2*AX-CW,0)); return o
    k=HN[r]+str(e); POSE.update(pose(k,fr)); fn=next(getattr(m,k) for m in (h1,h2,h3) if hasattr(m,k)); return cell(fn().out(),99)
if __name__=='__main__':
    import sys; ES=[int(x) for x in sys.argv[1]]
    jobs=[(e,r,f) for e in ES for r in range(8) for f in range(9)]
    with Pool(4) as p: im=dict(zip(jobs,p.imap(go,jobs,chunksize=4)))
    for e in ES:
        a=Image.new('RGBA',(CW*9,H*8)); [a.paste(im[e,r,f],(f*CW,r*H)) for r in range(8) for f in range(9)]; a.save(f'page/s{e}.png',optimize=True)
