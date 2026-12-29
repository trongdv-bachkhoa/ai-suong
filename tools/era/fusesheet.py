"""Đóng tấm hợp thể assets/era/f<e>.png: 7 hàng tướng, 7 khung giao tranh 208x196 rồi 2 khung bản đồ 40x40. python3 fusesheet.py [thời...]"""
import os, sys; os.environ['RIG_H']='196'
import numpy as np, longde, fuse
from game_art import small
from rig import *
from poses import CW
from multiprocessing import Pool
WHO=['accor','dean','lucas','rina','sisa','silke','boren']; FR=['idle0','idle1','run','wind','hit','follow','raise']; M=40
OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','assets','era')
def draw(a): n,e,f=a; return longde.shot((e,f)) if n=='accor' else fuse.shot((n,e,f))
def tiny(im): z=np.asarray(im).copy(); z[z[...,3]<200]=0; return small(Image.fromarray(z),35,M)
if __name__=='__main__':
    for e in map(int,sys.argv[1:] or '12345'):
        J=[(n,e,f) for n in WHO for f in FR]; s=Image.new('RGBA',(CW*len(FR)+M*2,H*len(WHO)))
        with Pool(4) as p:
            for (n,_,f),im in zip(J,p.imap(draw,J)):
                y=WHO.index(n)*H; i=FR.index(f); s.paste(im,(i*CW,y))
                if i<2: s.paste(tiny(im),(len(FR)*CW+i*M,y))
        s.save(f'{OUT}/f{e}.png',optimize=True); print(e,s.size,flush=True)
