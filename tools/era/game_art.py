"""Sinh hình cho game: Accor cầm rìu / cưỡi ngựa, cận vệ hồn, bảng tướng các thời đại sau, quân bản đồ, cảnh nền.
    python3 tools/era/game_art.py forms     Accor + cận vệ -> assets/sliced
    python3 tools/era/game_art.py sheets    bảng tướng thời đại 2..5 -> assets/era/s2..s5.png (khoảng 2 phút)
    python3 tools/era/game_art.py maps      quân bản đồ của các thời đại -> assets/sliced
    python3 tools/era/game_art.py royal 23  chỉ vẽ lại Accor cầm rìu và cưỡi thú của thời đại 2, 3
Xong thì chạy: python3 tools/slice_assets.py --pack-only"""
import os,sys,colorsys
HERE=os.path.dirname(os.path.abspath(__file__)); ROOT=os.path.join(HERE,'..','..'); os.chdir(HERE)
import poses,lord,mount,numpy as np
from poses import *
OUT=os.path.join(ROOT,'assets','sliced')
GAME={'idle_0':'idle0','idle_1':'idle2','atk_0':'wind','atk_1':'wind','atk_2':'run','atk_3':'hit','atk_4':'follow','raise_0':'raise','run_0':'run'}
def small(im,h=23,size=24):
    """Thu nhỏ thành quân trên bản đồ: lấy trung bình vùng rồi chốt lại viền."""
    im=im.crop(im.getbbox()); a=np.asarray(im).astype(float)/255; solid=a[...,3]>.8
    ys,xs=np.where(solid); im=im.crop((xs.min(),ys.min(),xs.max()+1,ys.max()+1)); k=min((h-1)/im.height,(size-1)/im.width) 
    w,hh=max(1,round(im.width*k)),max(1,round(im.height*k)); b=np.asarray(im).astype(float); pre=b.copy(); pre[...,:3]*=b[...,3:]/255
    s=np.asarray(Image.fromarray(pre.clip(0,255).astype('uint8')).resize((w,hh),Image.BOX)).astype(float); al=s[...,3:]; rgbv=np.where(al>0,s[...,:3]*255/np.maximum(al,1),0)
    rgbv=(rgbv-110)*1.28+128; o=np.dstack([rgbv.clip(0,255),np.where(al[...,0]>105,255,0)]).astype('uint8')
    c=np.zeros((size+2,size+2,4),'uint8'); y0,x0=size-hh+1-1,(size-w)//2+1; c[y0:y0+hh,x0:x0+w]=o
    on=c[...,3]>0; e=on.copy(); e[1:]|=on[:-1]; e[:-1]|=on[1:]; e[:,1:]|=on[:,:-1]; e[:,:-1]|=on[:,1:]; c[e&~on]=(20,16,34,255)
    return Image.fromarray(c[1:-1,1:-1])
BIG=dict(axe=(24,24),horse=(28,29))                                        # vua cưỡi thú to hơn quân thường
def trim(im,kind): return im.crop((0,0,198,146 if kind=='horse' else 137))
def hop(im): o=Image.new('RGBA',im.size); o.paste(im,(0,-1)); return o
def form(a):
    kind,s,fr=a; POSE.update(pose('accor2',fr)); return a,trim(cell(mount.king(s,kind,fr).out(),99),kind)
def forms():
    fr=sorted(set(GAME.values())|{'idle1','idle3'}); 
    with Pool(4) as p: im=dict(p.imap(form,[(k,s,f) for k in('axe','horse') for s in(0,1) for f in fr]))
    for k in('axe','horse'):
        for s in(0,1):
            n=('lord','great_lord')[s]+'_'+k
            for g,f in GAME.items(): im[k,s,f].save(f'{OUT}/battle_{n}_{g}.png')
            for i in range(4): small(im[k,s,'idle0' if i%2==0 else 'idle2'],*BIG[k]).save(f'{OUT}/map_{n}_idle_{i}.png'); (small(im[k,s,'idle0'],*BIG[k]) if i%2==0 else hop(small(im[k,s,'idle2'],*BIG[k]))).save(f'{OUT}/map_{n}_side_{i}.png')
    # cận vệ hồn: trọng giáp nhuộm lam, hơi trong suốt
    for f in sorted(os.listdir(OUT)):
        for kind in('battle','map'):
            if f.startswith(kind+'_general_') and '_red_' not in f:
                a=np.asarray(Image.open(f'{OUT}/{f}').convert('RGBA')).astype(float); L=(a[...,:3]@[.3,.59,.11])/255
                r=np.interp(L,[0,.3,.65,1],[14,30,96,236]); g=np.interp(L,[0,.3,.65,1],[24,92,206,255]); b=np.interp(L,[0,.3,.65,1],[62,168,238,255])
                Image.fromarray(np.dstack([r,g,b,a[...,3]*(.86 if kind=='battle' else 1)]).astype('uint8')).save(f'{OUT}/{f.replace("general","spirit")}')
def sheets():
    jobs=[(e,r,f) for e in(2,3,4,5) for r in range(8) for f in range(9)]; os.makedirs(f'{ROOT}/assets/era',exist_ok=True)
    with Pool(4) as p: im=dict(zip(jobs,p.imap(go,jobs,chunksize=4)))
    for e in(2,3,4,5):
        a=Image.new('RGBA',(CW*9,H*10)); [a.paste(im[e,r,f],(f*CW,r*H)) for r in range(8) for f in range(9)]; a.save(f'{ROOT}/assets/era/s{e}.png',optimize=True)
    royal()
def king(a): e,k,f=a; POSE.update(pose('accor%d'%e,F[f])); return a,cell(mount.king(e,k,F[f]).out(),99)
def royal(eras='2345'):
    """Hai hàng cuối của s2..s5: Accor cầm rìu, Accor cưỡi thú; kèm quân bản đồ."""
    for e in map(int,eras):
        with Pool(4) as p: im=dict(p.imap(king,[(e,k,f) for k in('axe','horse') for f in range(9)]))
        p=f'{ROOT}/assets/era/s{e}.png'; a=Image.new('RGBA',(CW*9,H*10)); a.paste(Image.open(p).convert('RGBA').crop((0,0,CW*9,H*8)),(0,0))
        for r,k in enumerate(('axe','horse')):
            for f in range(9): a.paste(im[e,k,f],(f*CW,(8+r)*H))
            for i in range(4):
                for kind,q in(('idle',(0,2)[i%2]),('side',(4,2)[i%2])):
                    z=np.asarray(im[e,k,q]).copy(); z[z[...,3]<200]=0; z=small(Image.fromarray(z),*BIG[k]); (hop(z) if kind=='side' and i%2 else z).save(f'{OUT}/map_era{e}_accor_{k}_{kind}_{i}.png')
        a.save(p,optimize=True)
def maps():
    for e in(2,3,4,5):
        a=Image.open(f'{ROOT}/assets/era/s{e}.png')
        for r,n in enumerate(HN+['foe']):
            if e==2 and n=='foe': continue
            for i,(x,y) in enumerate(((0,0),(2,2),(0,0),(2,2))):
                for kind,col in(('idle',x),('side',y)):
                    c=a.crop((col*CW,r*H,col*CW+CW,r*H+H)); q=np.asarray(c).copy(); q[q[...,3]<200]=0
                    (hop if kind=='side' and i%2 else lambda z:z)(small(Image.fromarray(q),23 if n!='foe' else 24)).save(f'{OUT}/map_era{e}_{n}_{kind}_{i}.png')
if __name__=='__main__': globals()[sys.argv[1]](*sys.argv[2:])
