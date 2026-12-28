# Render two extra regions above and below the original 16:10 gate for phones.
exec(open('objects.py').read().replace('b.ops.wm.read_factory_settings(use_empty=True)',''))
c=s.camera
s.use_nodes=False
s.render.resolution_x=672;s.render.resolution_y=504
c.data.sensor_fit='HORIZONTAL';c.data.lens*=16/10.24
s.cycles.samples=6;s.cycles.max_bounces=2
s.cycles.sample_clamp_indirect=1
# brass fairy lights above workbench
box((0,4.56,14),(27,.3,14),mat('302f45'))
wire([(-9,3.58,13.4),(-4,3.58,11.29),(0,3.58,10.37),(4,3.58,11.29),(9,3.58,13.4)],.033,black)
for i in range(-6,7):
 x=i*1.07;z=10.37+.058*x*x-.06
 cyl((x,3.58,z-.045),.081,.184,black)
 ball((x,3.58,z-.219),.133,mat('ffbd6b',light=9))
 lamp((x,3.5,z-.39),10,'ffaf53',.19)
for x in [-3.5,3.5]:
 box((x,4.13,11.8),(6.94,.24,.25),shadow)
for i in range(54):
 x=random.uniform(-7,7);z=random.uniform(12.1,19.2)
 disc((x,4.36,z),.028,.05,mat('88b7e8',light=.6))
lamp((-2,2,12),155,'ff8253',2.7,(0,4,11))
lamp((5,2,12.3),167,'527bff',2.7,(2,4,11.7))
# desktop sketchpad
box((0,-9.15,-.21),(26,4.32,.42),mat('8d4827',grain=28))
g=grp((1.5,-6.39,.07),(0,0,-.27))
box((0,0,0),(3.32,3.01,.124),black,parent=g)
box((0,0,.09),(3.24,2.92,.063),iv,parent=g)
for i in range(13):
 x=-1.365+i*.223
 cyl((x,1.26,.13),.056,.011,black,parent=g)
 wire([(x,1.26,.14),(x,1.42,.225),(x,1.536,.036)],.025,steel,parent=g)
txt((0,.745,.134),'SKETCHBOOK',.37,black,rot=(0,0,0),parent=g)
txt((0,.436,.134),'S U J A Y   / /   9 8',.134,slate,rot=(0,0,0),parent=g)
for i in range(3):
 box((0,.18-.13*i,.14),(2.73,.064,.01),[red,gold,blue][i],.002,parent=g)
for i,m in enumerate([gold,red,blue]):
 g=grp((-1.44+i*.23,-6.11+.14*sin(2*i),.071),(pi/2,0,.42+i*.045))
 cyl((0,0,0),.069,2.55,m,parent=g);cyl((0,0,-1.42),.01,.29,iv,.069,parent=g);cyl((0,0,-1.576),0,.044,black,.021,parent=g)
lamp((-4.3,-5,1.75),94,'ff8231',2.2,(0,-6,0));lamp((4.1,-5,2.33),70,'3299ff',2.6,(1,-6,0))
for name,sign in [('upper',1),('lower',-1)]:
 c.data.shift_y=sign*(5+3.84)/10.24
 s.render.filepath=os.path.abspath(name+'.png')
 b.ops.render.render(write_still=True)
