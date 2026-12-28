"""Offline 4K render and software graphics layers. Use the real-time shaders."""
import moderngl as gl,numpy as np,gzip,json,os,sys,time
from PIL import Image
out='.renders/'
os.makedirs(out,exist_ok=True)
os.environ['MESA_SHADER_CACHE_DIR']='/tmp/mesa-solstice'
ctx=gl.create_context(standalone=True,backend='egl')
from numpy import array as a
def norm(x):return x/np.linalg.norm(x)
def view(eye,aim,span,ratio=1,perspective=False):
 f=norm(aim-eye);r=norm(np.cross(f,[0,1,0]));u=np.cross(r,f)
 V=np.eye(4);V[:3,:3]=np.stack([r,u,-f]);V[:3,3]=-V[:3,:3]@eye
 n,d=.1,49
 P=np.diag([2./span,2.*ratio/span,-2/(d-n),1.]);P[2,3]=-(d+n)/(d-n)
 if perspective:
  P[:2]*=np.linalg.norm(eye-aim);P[2,2]=-(d+n)/(d-n);P[2,3]=-2*d*n/(d-n);P[3]=[0,0,-1,0]
 return P@V
eye=a([10.,11.,26.]);aim=a([.05,3.3,.27])
def M(p,k,m):
 if k in p:p[k].write(np.ascontiguousarray(m.T,dtype='f4').tobytes())
vp1=view(a([12.06,16.06,-17.3]),a([0,2.2,0]),24)
vp2=view(a([1.4,23.,1.3]),a([0,2.2,0]),22)
s=open('lighting.js').read().split('`')
vert='#version 330\nin vec3 position,normal; in vec2 uv; uniform mat4 modelMatrix,viewMatrix,projectionMatrix;\n'+s[1].replace('attribute','in').replace('varying','out')
frag='#version 330\nout vec4 result;uniform vec3 cameraPosition;\n'+s[3].replace('varying','in').replace('gl_FragColor','result').replace('texture2D','texture')
p=ctx.program(vertex_shader=vert,fragment_shader=frag)
z=ctx.program(vertex_shader='#version 330\nin vec3 position;uniform mat4 vp; void main(){gl_Position=vp*vec4(position,1);}',fragment_shader='#version 330\nvoid main(){}')
M(p,'modelMatrix',np.eye(4));M(p,'viewMatrix',np.eye(4));M(p,'topVP',vp2);M(p,'sunVP',vp1)
p['cameraPosition'].value=tuple(eye);p['bulb'].value=(6.58,3.48,.718)
art=Image.open('public/prints.webp').convert('RGB').transpose(Image.Transpose.FLIP_TOP_BOTTOM)
tex=ctx.texture(art.size,3,art.tobytes());tex.build_mipmaps();p['art'].value=0
with gzip.open('public/room.bin') as f:
 groups={};pts={};ct=[]
 for name,n,m in json.loads(f.read(int.from_bytes(f.read(4),'little'))):
  raw=f.read(n*20)
  def data(k,c,t='u1'):return np.ndarray((n,c),t,buffer=raw,offset=k,strides=(20,np.dtype(t).itemsize)).astype('f4')
  pos=data(0,3,'<i2')/1000;pts[name]=pos.copy()
  col=np.hstack([data(9,3),data(19,1)])/255
  info=np.hstack([data(12,2)/255,data(14,1)])
  b=ctx.buffer(np.hstack([pos,data(6,3,'i1')/127,col,info,data(15,2,'<u2')/65535]).astype('f4').tobytes())
  idx=ctx.buffer(f.read(m*4));groups[name]=(ctx.vertex_array(p,[(b,'3f 3f 4f 3f 2f','position','normal','pigment','finish','uv')],idx),ctx.vertex_array(z,[(b,'3f 48x','position')],idx))
  l=pos.min(0);h=pos.max(0);x,y,w=(l+h)*.5;rx,_,rw=(h-l)*.5
  if l[1]<.17 and name!='Room':ct.append((x,w,rx,rw) if name!='Lamp' else (6.62,.49,.84,.84))
p['contactBoxes'].value=(ct+[(40.,40.,1.,1.)]*24)[:24]
ctx.enable(gl.DEPTH_TEST)
fixed=['Room','Leaves','Sky','Print0','Print1','Print2']
drapes=['DrapeL','DrapeR']
props=[k for k in groups if k not in fixed+drapes]
maps=[]
for idx,(vp,n,uniform) in enumerate([(vp1,2048,'sunMap'),(vp2,1536,'topMap')]):
 t=ctx.depth_texture((n,n));t.compare_func='';t.filter=(gl.NEAREST,gl.NEAREST);t.repeat_x=t.repeat_y=False
 maps.append(t);rt=ctx.framebuffer(depth_attachment=t);rt.use();rt.clear();M(z,'vp',vp)
 for k in fixed+props:
  if k!='Sky':groups[k][1].render()
 p[uniform].value=idx+1
def frame(W,H):
 global target,VP
 target=ctx.simple_framebuffer((W,H),components=4);target.use()
 VP=view(eye,aim,18.6,W/H,True);M(p,'projectionMatrix',VP)
def draw(names,lit=0,day=1,rect=None):
 target.use();tex.use(0);maps[0].use(1);maps[1].use(2)
 p['daylight'].value=float(day);p['lamp'].value=float(lit)
 target.clear(0,0,0,0)
 for k in names:
  if k in drapes:
   mat=np.eye(4);mat[0,0]=(.225 if k=='DrapeL' else .329) if day else 1;mat[0,3]=(-7.33 if k=='DrapeL' else 10.64)*(1.-mat[0,0])
   M(p,'modelMatrix',mat)
  groups[k][0].render()
  if k in drapes:M(p,'modelMatrix',np.eye(4))
 if rect is None:rect=(0,0,*target.size)
 return Image.frombytes('RGBA',rect[2:],target.read(viewport=rect,components=4)).transpose(Image.Transpose.FLIP_TOP_BOTTOM)
def render(W,H,name,lit=0,day=1):
 frame(W,H);im=draw(fixed+props+drapes,lit,day)
 im.convert('RGB').save(out+name+'.jpg',quality=97,subsampling=0)
 print(name,flush=True)
if __name__=='__main__':
 render(1280,720,'try');render(1280,720,'closed',0,0);render(1280,720,'cozy',1,0)
