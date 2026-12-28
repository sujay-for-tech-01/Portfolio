import sunshine as gpu
from sunshine import *
def frame(*args):
 global target,VP
 gpu.frame(*args);target=gpu.target;VP=gpu.VP
def web(im,name,quality=94):
 im.save('public/'+name+'.webp',quality=quality,method=4)
 print(name,flush=True)
def coords(name):
 pos=pts[name]
 r=pos@VP[:,:3].T+VP[:,3]
 q=(r[:,:2]/r[:,3,None]*[.5,-.5]+.5)*target.size
 x,y=np.floor(q.min(0)).astype(int)-3;X,Y=np.ceil(q.max(0)).astype(int)+3
 return int(x),int(y),int(X-x),int(Y-y)
def shot(name):
 # render each object in place, keeping the lighting in world space
 left,top,w,h=coords(name)
 return draw([name],lit,day,(left,target.height-top-h,w,h))
def wide(w,h):
 frame(w,h);M(p,'projectionMatrix',view(eye,aim,18.6*1.4,w/h,True))
# A 4K opening view. The portable build also includes the mobile crop.
if not os.environ.get('FAST'):
 frame(3840,2160)
 im=draw(fixed+props+drapes,0,1).convert('RGB')
 web(im,'solstice',96)
 wide(2814,2048)
 web(draw(fixed+props+drapes,0,1).convert('RGB'),'bay',93)
for day,lit,state in [(1,0,'sun'),(0,0,'moon'),(0,1,'lamplit'),(1,1,'bright')]:
 wide(2604,1840)
 # Leave the clear desk unoccluded beneath movable objects.
 p['contactBoxes'].value=[(40.,40.,1.,1.)]*24
 for idx,vp in enumerate([vp1,vp2]):
  zbuf=ctx.framebuffer(depth_attachment=maps[idx]);zbuf.use();zbuf.clear();M(z,'vp',vp)
  for k in fixed:
   if k!='Sky':groups[k][1].render()
 web(draw(fixed,lit,day).convert('RGB'),state+'-walls',92)
 for idx,vp in enumerate([vp1,vp2]):
  zbuf=ctx.framebuffer(depth_attachment=maps[idx]);zbuf.use();M(z,'vp',vp)
  for k in props:
   if k not in ('Keys','Mouse'):groups[k][1].render()
 W,H=2560,2016
 frame(W,H)
 atlas={};row=0;x=0;y=0;sheet=2840
 for name in sorted(props,key=lambda n:-coords(n)[3]):
  l,t,w,h=coords(name)
  if x+w>sheet:y+=row;x=0;row=0
  atlas[name]=dict(left=l,top=t,x=x,y=y,w=w,h=h)
  row=max(row,h);x+=w
 im=Image.new('RGBA',(sheet,y+row))
 for name,box in atlas.items():
  im.paste(shot(name),(box['x'],box['y']))
 web(im,state+'-items',96)
 if day==0:
  frame(2868,2048);M(p,"projectionMatrix",view(eye,aim,18.6*2868/2048,2868/2048,True))
  pic=draw(drapes,lit,day)
  web(pic.crop((0,0,2868,1080)),state+'-linen',94)
 if state=='sun':
  with open('solstice.json','w') as f:json.dump(atlas,f)
