"""Amber hour. Run in Blender 4.3 from this directory."""
import os,sys,math,random
from mathutils import Vector, Euler
source=open('morning.py').read()
def part(a,c):
 return source[source.index(a):source.index(c)]
exec(open('objects.py').read().replace('mod.segments=4','mod.segments=3 if bev>.045 else 2').replace('cu.bevel_resolution=3','cu.resolution_u=7;cu.bevel_resolution=2').replace('curve.resolution_u=4','curve.resolution_u=3'))
exec(open('primitives.py').read().replace('segments=40','segments=28 if r>.1 else 12').replace('u_segments=28,v_segments=16','u_segments=18,v_segments=10'))
exec(part('cream=mat','# hardwood'))
groups={}
def collect(name):
 for o in s.objects:
  if o.type!='EMPTY' and o.name not in groups:groups[o.name]=name
walnut=mat('653628');vanilla=mat('f9d9a1');paper=mat('ffe4a6')
oak=mat('ac6135',.04,.45,grain=53)
plaster=mat('bc7742')
# Continuous wall and sash with a deep sill, brass lock and layered mouldings
box((0,-3,-.31),(46,21,.62),oak,.095)
for y in [-1.27,-3.39,-5.5,-7.6,-9.7]:
 box((0,y,.001),(44,.016,.004),walnut,0)
box((-12,4.92,9),(16,.48,23),plaster)
box((15.56,4.92,9),(20,.48,23),plaster)
box((1.5,4.92,1.25),(11,.48,4.1),plaster)
for x in [-4,5.56]:
 box((x,4.43,9),(.46,.87,18),walnut,.06)
 box((x,4,9),(.31,.11,18),oak,.032)
 for n in [-1,1]:box((x+n*.19,4.062,9),(.052,.081,18),brass,.015)
for z,y,h,d,m in [(3.22,4.32,.48,.78,walnut),(3.42,4.35,.15,.81,oak),(3.53,4.4,.081,.34,brass),(3.026,4.248,.16,1.09,oak),(12.82,4.5,.21,.21,walnut)]:
 box((0.8,y,z),(10.22,d,h),m,.027)
box((.7,3.87,3.262),(.88,.23,.284),brass,.071)
box((.7,3.72,3.263),(.39,.23,.16),iv,.037)
for x in [-4.24,7.19]:
 for j in range(6):
  ball((x+j*.128,4.113,5.91),(.008,.008,.008),iv)
collect('Room')
# Pigment prints with bent paper corners and translucent cream masking tape
exec(open('sunroom.py').read())
atlas=b.data.images.load(os.path.abspath('prints.png'))
def printsheet(idx,x,z,w,h,angle):
 g=grp((x,4.59,z),(0,angle,0),'Print')
 m=mat('ffffff');m.name='print'+str(idx)
 im=m.node_tree.nodes.new('ShaderNodeTexImage');im.image=atlas
 m.node_tree.links.new(im.outputs[0],m.node_tree.nodes.get('Principled BSDF').inputs[0])
 pts=[];fs=[];uv=[]
 for j in range(9):
  for i in range(9):
   u=i/8;v=j/8
   pts.append(((u-.5)*w,-.019*sin(u*7+v*6)-.087*(1-v)**6*(u**6+(1-u)**6),(v-.5)*h))
   uv.append(((idx+.002+.996*u)/3,.001+.998*v))
   k=len(pts)-1
   if i*j:fs.append((k-10,k-9,k,k-1))
 o=mesh(pts,fs,m,g)
 layer=o.data.uv_layers.new()
 for l in o.data.loops:layer.data[l.index].uv=uv[l.vertex_index]
 for sign in [-1,1]:
  box((sign*(w/2-.145),-.04,h/2-.103),(.714,.021,.168),paper,.005,rot=(0,sign*-.63,0),parent=g)
 box((.12,-.04,-h/2),(.513,.02,.162),paper,.004,rot=(0,.109,0),parent=g)
 collect('Print'+str(idx))
printsheet(1,-9.532,5.64,2.84,3.95,-.055)
printsheet(0,-12.66,4.93,3.249,4.7,.051)
printsheet(2,-7.067,5.296,2.359,3.98,.027)
# Workstation, with a deeper bezel and translated control bed
exec(part('# workstation','# Green opaline').replace("mat('364923')","mat('314728')"))
for o in s.objects:
 if o.parent==monitor and o.name.startswith('piece') and abs(o.location.z-.266)<.0001:
  o.scale.x*=.89;o.scale.z*=.853;o.location.z=.287
collect('Station')
# Two dog-eared reminders and indicators
q=grp((-2.835,-.574,2.19),(-.16,.171,0),'Memo');q.parent=monitor
box((0,0,0),(1.22,.022,1.08),paper,.012,parent=q)
box((0,-.018,.48),(.57,.018,.182),vanilla,.005,rot=(0,-.07,0),parent=q)
for j,t in enumerate(['TO DO','01   BUILD','02   DRAW','03   REPEAT']):
 txt((-.041,-.022,.265-j*.18),t,.139,walnut,parent=q)
for j in range(3):box((.014,-.021,.16-j*.18),(.962,.009,.009),ochre,0,parent=q)
box((2.788,-.526,2.08),(.704,.027,.819),paper,.013,rot=(0,-.195,0),parent=monitor)
for o in s.objects:
 if o.parent==monitor and o.location.x>2.49 and o.location.z>1.7 and o.location.y>-.521:o.location.y-=.109
for o in s.objects:
 if o.name=='Printed circuit decal':o.location.x=-2.85;o.location.z=1.605;o.location.y=-.64;o.scale=(.62,)*3
 if o.parent==monitor and o.location.x>2.49 and o.location.z>1.7 and o.type=='MESH' and o.location.y<-.57: o.location.y-=.01
 if o.parent==monitor and o.type=='CURVE':o.location.y-=.112
collect('Station')
# Green lamp including individually strung chain beads
exec(part('# Green opaline','wire([(-.83').replace('(5.32,.28,0)','(6.62,-.49,0)').replace('(0,0,-.31)','(0,0,-.12)').replace('l=65','l=41').replace('range(39)','range(25)').replace('i/38','i/24'))
g.scale=(.881,.881,1.068)
collect('Lamp')
exec(part('wire([(-.83','# collectible car').replace(".014,brass",".022,hardware").replace(".03,brass",".037,brass"))
bar((-.83,-.629,1.79),(-.83,-.629,1.982),.094,brass,g)
ball((-.83,-.629,1.716),(.128,.128,.154),mat("89331b"),parent=g)
collect('Chain')
exec(part('# collectible car','car((-1.998'))
car((-1.93,.921,6.57),-.56,.798,red)
cyl((-1.93,.921,6.48),.825,.131,ink,bev=.046)
collect('Racer')
car((-4.63,-1.265,.022),-.471,.866,ochre)
collect('Taxi')
exec(part('# robot hand','# Pip'))
collect('Hand')
exec(part('# Pip','# tape collection').replace('(1.658,.432,6.428)','(1.658,.823,6.547)'))
cyl((1.658,.823,6.474),.696,.142,pine,bev=.038)
collect('Pip')
exec(open('editions.py').read())
exec(part('# sketchbook','# PCB').replace('(-5.843,-3.642,.139)','(-5.813,-3.429,.139)').replace('(0,0,.348)','(0,0,.232)'))
q.scale=(.803,)*3
collect('Sketch')
exec(part('# PCB','# keyboard').replace('(4.829,-2.257,.14)','(4.463,-2.614,.059)'))
q.scale=(.909,)*3
collect('Board')
exec(part('# keyboard','q=grp((-.39').replace('(-.14,-2.59,.031)','(-.16,-2.899,.031)').replace('7.5,2.736','6.86,2.83'))
collect('Mat')
exec(part('q=grp((-.39','ball((3.12').replace('(-.39,-2.555,.262)','(-.681,-2.861,.213)').replace('-.027','-.059'))
q.scale=(.809,.81,.906)
for x,m in [(2.674,red),(2.221,gold)]:
 cyl((x,.77,.41),.134,.121,m,bev=.048,parent=q)
collect('Keys')
ball((2.542,-2.901,.284),(.425,.636,.209),cream)
wire([(2.542,-3.431,.372),(2.542,-3.066,.491),(2.542,-2.778,.494)],.018,slate)
collect('Mouse')
exec(open('details.py').read())
for o in s.objects:
 if o.type=='MESH' and len(o.data.vertices)>22 and o.name not in ('custom',):
  for f in o.data.polygons:
   if len(f.vertices)==4:f.use_smooth=True
  if o.modifiers:
   o.modifiers[0].harden_normals=False
   wn=o.modifiers.new('Studio normals','WEIGHTED_NORMAL')
   wn.keep_sharp=True
 if o.type=='MESH' and o.active_material:
  o.active_material.diffuse_color=o.active_material.node_tree.nodes.get('Principled BSDF').inputs[0].default_value

for o in list(s.objects):
 if groups.get(o.name,'').startswith('Drape') and o.type=='MESH':
  o.data.shape_keys.key_blocks[1].value=1
exec(open('pack.py').read())
