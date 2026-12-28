exec(open('objects.py').read())
# Orthographic photograph of the binding of a clear library case
acrylic=mat('83929a',.62,.17);edge=mat('cbd1c8',.48,.155);ink=mat('1c1b1a',.22,.23);paper=mat('fff9df',0,.74,grain=13)
box((0,2,0),(10.7,4.2,1.48),ink,.08)
box((0,-.107,0),(10.64,.12,1.435),acrylic,.042)
box((0,-.164,0),(10.38,.059,1.26),shadow,.018)
box((0,-.198,.015),(10.18,.035,1.144),paper,.015)
for a in (-1,1):
 for z,d,m in [(.615,.036,edge),(.651,.033,ink),(.694,.034,steel),(.726,.018,edge)]:
  box((0,-.205,z*a),(10.56,.085,d),m,d*.43)
 for j in range(5):
  box((a*(5.115+.049*j),-.218,0),(.047,.048,1.39),[edge,steel,acrylic,ink,edge][j],.019)
 for j in range(14):
  z=(j-6.5)*.092
  box((5.235*a,-.239,z),(.18,.02,.015),acrylic,.006)
 for k in [-1,1]:
  box((5.005*a,-.225,.47*k),(.17,.019,.12),edge,.009)
  for xx in range(5):box(((4.94+.03*xx)*a,-.241,.47*k),(.018,.022,.11),steel,.007)
 disc((a*5.17,-.25,0),.074,.012,steel)
 disc((a*5.17,-.26,0),.048,.012,acrylic)
for j in range(92):
 x=random.uniform(-5.1,5.1); z=random.uniform(-.71,.71)
 box((x,-.269,z),(random.uniform(.01,.26),.005,.0029),edge,0,rot=(0,random.uniform(-.8,.8),0))
lamp((-4,-5,4.4),420,'ffeaca',4,(0,0,0));lamp((4,-6,1.1),510,'e4ecff',3,(0,0,0))
lamp((0,-4,-4),128,'fff1cc',4,(0,0,0))
b.ops.object.camera_add(location=(0,-17,.01));c=b.context.object;s.camera=c;c.rotation_euler=front;c.data.type='ORTHO';c.data.ortho_scale=10.72
s.render.resolution_x=1440;s.render.resolution_y=200;s.render.resolution_percentage=100
s.render.engine='CYCLES';s.cycles.samples=9;s.cycles.max_bounces=2;s.cycles.use_denoising=False
s.render.film_transparent=True;s.world=b.data.worlds.new('softbox');s.world.color=(.7,.67,.61)
s.render.filepath='//sleeve.png'
b.ops.wm.save_as_mainfile(filepath=os.path.abspath('sleeve.blend'),compress=True)
b.ops.render.render(write_still=True)
