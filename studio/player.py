exec(open('objects.py').read())
maple=mat('d8945f',.03,.37); cream=mat('fff1ca');chrome=mat('aaaaae',.47,.23)
box((0,0,0),(4.05,1,3.67),maple,.092)
box((0,-.51,.26),(3.94,.126,2.93),dark,.055)
box((0,-.58,-1.22),(2.99,.186,1.08),slate,.064)
# transport keys
box((0,0,1.84),(3.72,.81,.15),black,.054)
for x,w,m,label in [(-1.12,1.39,red,'RECORD'),(-.034,.632,white,'◀◀'),(.697,.63,white,'▶ II'),(1.43,.63,white,'▶▶')]:
 box((x,0,2.038),(w,.681,.325),m,.048)
 txt((x,0,2.207),label,.163,white if m==red else black,rot=(0,0,0))
for x in [-2.03,2.03]:
 box((x,0,1.154),(.04,.68,.571),dark)
 cyl((x,0,1.16),.251,.395,black)
 for i in range(9):cyl((x,0,.99+i*.042),.256,.013,chrome)
 txt((x*1.01,0,.693),'VOL',.135,black,rot=(pi/2,0,pi/2 if x>0 else -pi/2))
# tape with ridges, label, screws
g=grp((0,0,0),name='Cassette')
def T(*args,**kw):return box(*args,parent=g,**kw)
T((0,-.762,.354),(3.91,.432,2.522),black,.091)
for k in range(16):T((0,-.973,-.85+.033*k),(3.754,.027,.017),slate,.006)
T((0,-.988,.599),(3.657,.057,1.599),cream,.026)
for i,m in enumerate([red,gold,green,blue]):T((0,-1.02,.876-.144*i),(3.65,.012,.145),m,.001)
T((0,-1.027,.614),(2.977,.039,.707),slate,.018)
T((0,-1.05,.614),(2.875,.019,.646),black,.009)
T((0,-1.061,.614),(.943,.012,.358),dark)
for i in range(-4,5):T((i*.102,-1.07,.61),(.014,.009,.087+.111*(i%2)),white,0)
for x,m in [(-.886,blue),(.886,green)]:
 disc((x,-1.061,.61),.35,.027,slate,parent=g)
 disc((x,-1.084,.61),.304,.031,m,parent=g)
 disc((x,-1.11,.61),.186,.032,black,parent=g)
 f=grp((x,-1.144,.61),name='Reel');f.parent=g
 for k in range(6):
  a=pi*k/3;box((.209*sin(a),0,.209*cos(a)),(.083,.063,.16),cream,.012,rot=(0,a,0),parent=f)
for x in [-1.788,1.788]:
 for z in [-.743,1.479,-1.56]:
  parent=g if z>-1 else None
  y=-.988 if parent else -.514
  disc((x,y,z),.065,.021,chrome,parent=parent)
  for a in [0,pi/2]:box((x,y-.014,z),(.019,.006,.093),black,0,rot=(0,a+.23,0),parent=parent)
for x,t,z,sz,m in [(-1.421,'C-90',1.185,.304,black),(.43,'S U J A Y   / /   M I X',1.16,.222,blue),(-1.588,'A',.043,.295,black),(-.698,'LOW NOISE',.043,.157,slate),(1.124,'STEREO   ▶',.043,.159,black)]:
 txt((x,-1.031,z),t,sz,m,parent=g)
T((.414,-1.024,1.013),(2.47,.009,.019),blue,0)
T((0,-.999,-.644),(2.58,.088,.486),black,.042)
for x in [-.982,-.578,.578,.982]:
 disc((x,-1.048,-.699),.088,.043,slate,parent=g);disc((x,-1.073,-.699),.051,.021,black,parent=g)
for x in [-1.25,-.77,.64,1.25]:
 box((x,-.78,-1.041),(.11,.1,.373),chrome)
for x in [-.87,.87]:disc((x,-.709,-1.444),.107,.092,black)
for i,m in enumerate([red,black]):wire([(-.41,-.771,-1.024),(.09,-.839,-1.546-i*.081),(1.82,-.711,-1.77-i*.068),(2.061,-.122,-1.429),(1.57,.611,-.93)],.023,m)
# back battery and brass folding carry loop
box((0,.583,0),(3.382,.182,2.33),slate,.047)
for z in [-.496,.496]:
 cyl((0,.872,z),.358,2.88,black,rot=(0,pi/2,0))
 cyl((-1.134,.872,z),.361,.543,maple,rot=(0,pi/2,0))
box((0,1.24,0),(.924,.087,1.8),dark)
for i in range(7):box((0,1.294,-.36+i*.12),(.753,.064,.037),chrome)
wire([(-1.63,-.05,-1.79),(-1.627,-.05,-2.087),(-1.39,-.05,-2.233),(1.39,-.05,-2.233),(1.627,-.05,-2.087),(1.63,-.05,-1.79)],.061,chrome)
# convert text and curves to meshes
b.ops.object.select_all(action='DESELECT')
for o in s.objects:
 if o.type in ('FONT','CURVE'):o.select_set(True);b.context.view_layer.objects.active=o
b.ops.object.convert(target='MESH')
b.ops.export_scene.gltf(filepath=os.path.abspath('player.glb'),export_format='GLB',export_apply=True)
lamp((-4,-6,6),680,'ffdbab',5,(0,0,0));lamp((5,-3,4),499,'d3ebff',3,(0,0,0));lamp((0,4,3),500,'ff9966',3,(0,0,0))
render((-6,-13,6),(0,0,0),6.68,820,820,10,'player',True)
