# textures procédurales photoréalistes, raccordables (tuilables) : asphalte, herbe, béton
import numpy as np,cv2,base64,json
rng=np.random.default_rng(7); S=1024
def fbm(s,beta=2.0):
    f=np.fft.fftfreq(s); k=np.sqrt(f[:,None]**2+f[None,:]**2); k[0,0]=1
    sp=(rng.normal(size=(s,s))+1j*rng.normal(size=(s,s)))/k**(beta/2); sp[0,0]=0
    n=np.real(np.fft.ifft2(sp)); return (n-n.mean())/n.std()
def cailloux(s,n,rmin,rmax,val):
    H=np.zeros((s,s),np.float32); A=np.zeros((s,s),np.float32); M=np.zeros((s,s),np.float32)
    for _ in range(n):
        x,y=rng.uniform(0,s,2); a,b=rng.uniform(rmin,rmax),rng.uniform(rmin,rmax); ang=rng.uniform(0,180); v=val(); h=rng.uniform(.5,1)
        for dx in (-s,0,s):
            for dy in (-s,0,s):
                cx,cy=x+dx,y+dy
                if -rmax<cx<s+rmax and -rmax<cy<s+rmax:
                    c=(int(cx*4),int(cy*4)); ax=(int(a*4),int(b*4))
                    cv2.ellipse(H,c,ax,ang,0,360,h,-1,cv2.LINE_AA,2); cv2.ellipse(A,c,ax,ang,0,360,v,-1,cv2.LINE_AA,2); cv2.ellipse(M,c,ax,ang,0,360,1,-1,cv2.LINE_AA,2)
    return H,A,M
def normale(h,force):
    gx=(np.roll(h,-1,1)-np.roll(h,1,1))*force; gy=(np.roll(h,-1,0)-np.roll(h,1,0))*force
    n=np.dstack([-gx,-gy,np.ones_like(h)]); n/=np.linalg.norm(n,axis=2,keepdims=True); return ((n*.5+.5)*255).astype(np.uint8)
def jpg(img,q=88,r=None):
    if r: img=cv2.resize(img,(r,r),interpolation=cv2.INTER_AREA)
    return jpg0(img,q)
def jpg0(img,q): return 'data:image/jpeg;base64,'+base64.b64encode(cv2.imencode('.jpg',img,[cv2.IMWRITE_JPEG_QUALITY,q])[1]).decode()
T={}
# --- asphalte : liant sombre + granulats de tailles et teintes variées
H,A,Mk=cailloux(S,26000,1.2,4.5,lambda: rng.choice([rng.uniform(.28,.45),rng.uniform(.5,.75)],p=[.8,.2]))
H2,A2,M2=cailloux(S,9000,.6,1.4,lambda: rng.uniform(.25,.6))
H=np.maximum(H,H2*.6); A=np.where(M2>.5,A2,A); Mk=np.maximum(Mk,M2)
H=cv2.GaussianBlur(H,(0,0),1.1); low=fbm(S,2.6)
alb=(.17+.05*low)*(1-Mk)+A*Mk*(.9+.08*low); alb+= .02*rng.normal(size=(S,S))
alb=alb/alb.mean(); alb=1+(alb-1)*.6; alb=np.clip(alb*127,0,255).astype(np.uint8)  # détail centré sur 0,5 (multiplié par 2 dans le shader)
T['asph']=jpg(cv2.cvtColor(np.dstack([alb]*3),cv2.COLOR_RGB2BGR)); T['asph_n']=jpg(cv2.cvtColor(normale(H+.15*fbm(S,1.6),6),cv2.COLOR_RGB2BGR),90,512)
rough=np.clip((.92-.22*Mk*H+.05*low)*255,0,255).astype(np.uint8); T['asph_r']=jpg(np.dstack([rough]*3),85,512)
cv2.imwrite('/tmp/asph.jpg',np.hstack([np.dstack([alb]*3),cv2.cvtColor(normale(H,6),cv2.COLOR_RGB2BGR)])[:512,:1024])
# --- herbe : brins et touffes
s2=512; G=np.zeros((s2,s2,3),np.float32); base=fbm(s2,2.2)
G[:]=np.dstack([.16+.03*base,.26+.05*base,.08+.02*base])
for _ in range(60000):
    x,y=rng.integers(0,s2,2); l=rng.integers(3,9); ang=rng.uniform(-.6,.6); c=np.array([rng.uniform(.08,.2),rng.uniform(.22,.45),rng.uniform(.05,.12)])*rng.uniform(.7,1.3)
    x2,y2=int(x+np.sin(ang)*l),int(y-np.cos(ang)*l)
    for dx in (-s2,0,s2):
        for dy in (-s2,0,s2): cv2.line(G,(x+dx,y+dy),(x2+dx,y2+dy),c.tolist(),1,cv2.LINE_AA)
T['herbe']=jpg(cv2.cvtColor(np.clip(G*255,0,255).astype(np.uint8),cv2.COLOR_RGB2BGR))
# --- béton (murs, trottoirs, tribunes)
b=fbm(S,2.4); f=fbm(S,1.2); con=np.clip((.62+.05*b+.03*f)*255,0,255).astype(np.uint8)
H3,A3,M3=cailloux(S,3000,.5,1.2,lambda: rng.uniform(.4,.8)); con=np.where(M3>.5,(con*.85).astype(np.uint8),con)
T['beton']=jpg(np.dstack([con]*3),85,512); T['beton_n']=jpg(cv2.cvtColor(normale(.2*b+.6*H3,3),cv2.COLOR_RGB2BGR),88,512)
open('/home/claude/course/d_tex.js','w').write('export default '+json.dumps(T)+';\n')
print({k:len(v)//1024 for k,v in T.items()})
# --- arbres en cartes : feuillus et sapins dessinés feuille par feuille, avec lumière venant du haut
def arbre(kind,W=512,Hh=768):
    im=np.zeros((Hh,W,4),np.float32); cx=W/2
    tr=(.24,.17,.11)
    if kind=='feuillu':
        cv2.line(im,(int(cx),Hh),(int(cx),int(Hh*.45)),(*tr,1),14,cv2.LINE_AA)
        for _ in range(8):
            a=rng.uniform(-.7,.7); l=rng.uniform(50,105); y0=rng.uniform(Hh*.5,Hh*.62)
            cv2.line(im,(int(cx),int(y0)),(int(cx+np.sin(a)*l),int(y0-np.cos(a)*l*.8)),(*tr,1),int(rng.uniform(3,7)),cv2.LINE_AA)
        cen=[(cx+rng.normal(0,46),Hh*.42+rng.normal(0,50)) for _ in range(11)]
        for _ in range(22000):
            c=cen[rng.integers(len(cen))]; r=rng.uniform(0,125)**.95; a=rng.uniform(0,6.3); x=c[0]+np.cos(a)*r; y=c[1]+np.sin(a)*r*.85
            if not(10<x<W-10 and 10<y<Hh*.74): continue
            lum=np.clip(.55+.5*(1-y/(Hh*.75))-.25*(r/150)+rng.normal(0,.12),.15,1.1)
            col=np.array([.22,.38,.12])*lum*rng.uniform(.8,1.15); col[0]+=rng.uniform(0,.04)
            cv2.ellipse(im,(int(x),int(y)),(int(rng.uniform(3,7)),int(rng.uniform(2,4))),rng.uniform(0,180),0,360,(*col.tolist(),1),-1,cv2.LINE_AA)
    else:
        cv2.line(im,(int(cx),Hh),(int(cx),int(Hh*.05)),(*tr,1),9,cv2.LINE_AA)
        ys=np.arange(Hh*.07,Hh*.9,17)
        for y in ys:
            f=(y-Hh*.05)/(Hh*.85); half=(14+f*200)*rng.uniform(.8,1.08)
            for sgn in (-1,1):
                L=half*rng.uniform(.85,1.05); n=int(L*1.6)
                for k in range(n):
                    u=rng.uniform(0,1); bx=cx+sgn*u*L; by=y+ (u**1.4)*L*.32 + rng.normal(0,3)
                    nl=rng.uniform(5,13); ang=rng.uniform(.35,1.35)
                    lum=np.clip(.62-.35*u+.25*(1-f)+rng.normal(0,.1),.12,1)
                    col=np.array([.13,.27,.14])*lum*rng.uniform(.8,1.25)
                    cv2.line(im,(int(bx),int(by)),(int(bx+sgn*np.cos(ang)*nl*rng.uniform(.3,1)),int(by+np.sin(ang)*nl)),(*col.tolist(),1),2,cv2.LINE_AA)
    im[...,3]=np.clip(im[...,3],0,1); rgb=np.clip(im[...,:3]*255,0,255).astype(np.uint8); a=(im[...,3]*255).astype(np.uint8)
    # dilate color into transparent area to avoid dark fringes
    bg=cv2.dilate(rgb,np.ones((5,5),np.uint8)); rgb=np.where(a[...,None]>8,rgb,bg)
    out=np.dstack([rgb[...,::-1],a]); return 'data:image/png;base64,'+base64.b64encode(cv2.imencode('.png',out)[1]).decode(), out
T['feuillu'],f1=arbre('feuillu'); T['sapin'],f2=arbre('sapin')
cv2.imwrite('/tmp/arbres.png',np.hstack([f1,f2]))
open('/home/claude/course/d_tex.js','w').write('export default '+json.dumps(T)+';\n')
print('arbres',len(T['feuillu'])//1024,len(T['sapin'])//1024)
# --- flaques : masque basse fréquence (blanc = flaque)
fl=fbm(256,3.2); fl=(fl-fl.min())/(fl.max()-fl.min()); T['flaques']=jpg(np.dstack([(fl*255).astype(np.uint8)]*3),85)
open('/home/claude/course/d_tex.js','w').write('export default '+json.dumps(T)+';\n'); print('flaques ok')
