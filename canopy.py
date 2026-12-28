"""Rebuild the window canopy in the room's indexed mesh format."""
import struct,gzip,json,random,math
import numpy as np
from math import sin,cos,pi
R=random.Random(41)
rand=R.uniform
verts=bytearray();ids=[]
def unit(p):return p/np.linalg.norm(p)
def vertex(p,n,col,u=.5,v=.5,m=14):
 i=len(verts)//20
 verts.extend(struct.pack('<3h3b6B2HB',*np.rint(p*1000).astype(int),*np.rint(n*126).astype(int),*np.clip(col,0,255).astype(int),0,190,m,round(u*65535),round(v*65535),255))
 return i
def quad(a,b,c,d):ids.extend([a,b,c,c,d,a])
def twig(a,b,w):
 axis=unit(b-a)
 x=unit(np.cross(axis,[0,0,1]));y=np.cross(axis,x)
 for i in range(6):
  normal=cos(i*pi*.4)*x+sin(i*pi*.4)*y
  k=vertex(a+normal*w,normal,[79,53,30],m=0)
  vertex(b+normal*w*.63,normal,[103,67,34],m=0)
  if i:quad(k-2,k-1,k+1,k)
def leaf(p,d,length):
 d=unit(d);cross=unit(np.cross(d,[rand(-.7,.7),rand(-.9,.8),1]))
 n=np.cross(cross,d)
 a=rand(-1.5,1.5)
 x=cross*cos(a)+n*sin(a);z=np.cross(x,d)
 tint=rand(0,1)
 c=np.array([34+128*tint**2,80+101*tint,40+6*tint])*rand(.65,1.18)
 bend=rand(-.28,.28);wide=rand(.13,.27)
 for i in range(7):
  t=i/6
  b=sin(t*pi)
  mid=p+length*(d*t+z*bend*b+np.array([0,-.21*t*t,0]))
  for j in (-1,0,1):
   pos=mid+length*wide*b**.78*(j*x+.41*abs(j)*z)
   normal=unit(z-d*bend*cos(pi*t)*pi-j*.41*x)
   k=vertex(pos,normal,c*(.67+t*.52),.5+j*.5,t)
   if j!=-1 and i:quad(k-4,k-3,k,k-1)
def sprig(p,d,length,w,level):
 d=unit(d)
 for i in range(5):
  q=p+d*length/5
  twig(p,q,w*(1-i*.14))
  side=np.array([-d[1],d[0],rand(-.74,.74)])*(-1)**i
  if level and i>=1:
   sprig(q,side*rand(.85,1.62)+d,length*rand(.31,.58),w*.46,level-1)
  if not level:
   for a in (-1,1):
    offset=unit(d*.8+side*a+np.array([rand(-.3,.3),rand(-.38,.3),rand(-.9,.9)]))
    leaf(q,offset,rand(.19,.55))
  d=unit(d+np.array([rand(-.18,.18),rand(-.19,.12),rand(-.16,.16)]))
  p=q
for x,y,z,dx,dy,l in [(-8,7.1,-6.4,1,.14,3.45),(-7.3,9.4,-6,1,-.6,3.54),(-6,5.7,-7.6,1,.18,2.5),(8.9,8.9,-6.2,-1,-.31,4.55),(8.4,5,-6.4,-1,.45,2.55),(6.6,10.6,-7.6,-1,-.51,4.08),(-5,11,-7.3,1,-.44,3.78),(8.7,4,-7.3,-1,.02,4.3)]:
 sprig(np.array([x,y,z]),np.array([dx,dy,-.17]),l,.067,2)
raw=gzip.open('public/room.bin','rb').read()
i=4+int.from_bytes(raw[:4],'little');header=json.loads(raw[4:i]);out=bytearray()
for part in header:
 name,n,m=part;size=n*20+m*4
 if name=='Leaves':
  part[1:]=[len(verts)//20,len(ids)]
  out.extend(verts);out.extend(np.array(ids,dtype='<u4').tobytes())
 else:out.extend(raw[i:i+size])
 i+=size
head=json.dumps(header).encode()
with gzip.open('public/room.bin','wb',compresslevel=6) as f:f.write(struct.pack('<I',len(head))+head+out)
