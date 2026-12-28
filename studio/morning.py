# Sujay Paul / sunroom workstation
exec(open('objects.py').read())
exec(open("primitives.py").read())
from mathutils import Euler
cream=mat('ede3bf',.07,.39); ash=mat('c8bb9c'); olive=mat('3c493b',.21,.35)
taupe=mat('8f8060'); tangerine=mat('f67934',.07,.31); pine=mat('005543',.19,.25)
brass=mat('dba650',.89,.205); hardware=mat('292b24',.55,.28)
oak=mat('bb7042',.01,.39,grain=53); trim=mat('8c4829',0,.39,grain=19)
ink=mat('272f2d'); coal=mat('191c16'); sun=mat('ffc43f',.15); sea=mat('20635d',.09); ochre=mat('e19928')
def bar(p1,p2,r,m,parent=None):
 a=Vector(p1);d=Vector(p2)-a
 return cyl(a+d*.5,r,d.length,m,rot=d.to_track_quat('Z','Y').to_euler(),parent=parent)
def mesh(points,fs,m,parent=None):
 me=b.data.meshes.new('facets');me.from_pydata(points,[],fs)
 o=b.data.objects.new('custom',me);s.collection.objects.link(o);return seto(o,m,parent=parent)
def frame(x,y,z,w,h,a,m,p=None,d=.02):
 for k in [-1,1]:
  box((x+k*w/2,y,z),(a,d,h+a),m,.008,parent=p);box((x,y,z+k*h/2),(w,d,a),m,.008,parent=p)
# hardwood and window
box((0,-4,-.34),(38,27,.68),oak,.115)
for y in [-.82,-2.41,-4.01,-5.63,-7.25,-8.86,-10.48]:
 box((0,y,.001),(33,.012,.004),trim,0)
box((-10.87,4.68,9),(12.1,.42,23),mat('dfb274',grain=1))
box((4.33,4.7,.66),(18.45,.46,4.2),mat('deaa6d'))
box((3.71,4.23,2.81),(17.73,.57,.34),trim,.06)
box((3.71,4.28,3.04),(17.61,.26,.13),oak,.02)
box((-4.69,4.41,11.22),(.51,.52,16.73),oak,.065)
box((-4.36,4.44,11.22),(.16,.18,16.76),trim,.02)
box((9.87,4.34,10.76),(.64,.49,16),trim,.04)
box((1.42,4.35,3.22),(.92,.23,.262),ash,.06)
box((1.42,4.16,3.30),(.32,.31,.163),brass,.049)
# sky, blue at the top and turquoise at the horizon
sky=mat('000000',light=1.13); n=sky.node_tree.nodes; lk=sky.node_tree.links.new
r=n.new('ShaderNodeValToRGB');e=r.color_ramp.elements
e[0].position=.04;e[0].color=rgba('94e9ff');e[1].position=.42;e[1].color=rgba('0673da')
e.new(.257).color=rgba('329cfc')
sp=n.new('ShaderNodeSeparateXYZ');lk(n.new('ShaderNodeTexCoord').outputs['Generated'],sp.inputs[0]);lk(sp.outputs[2],r.inputs[0]);lk(r.outputs[0],n.get('Principled BSDF').inputs['Emission Color'])
skyObj=box((0,8,11),(42,.4,23),sky,0);skyObj.visible_shadow=False;skyObj.visible_diffuse=False
# handcut western print
exec(open('wall.py').read().split("p=poster(-5.4")[0])
p=poster(-7.41,5.31,4.24,6.07,red,-.059)
p.location.y=4.407
disc((0,-.044,.45),1.64,.02,gold,parent=p)
exec("def silhouette"+open('wall.py').read().split("def silhouette")[1].split('p=poster(-8.46')[0])
# workstation on integrated audio/electronics base
box((0,.98,.105),(6.16,3.41,.21),coal,.09)
box((0,.95,.63),(6.46,4.06,.98),ash,.12)
box((0,.95,1.039),(6.48,4.085,.18),iv,.061)
box((0,.95,.935),(6.502,4.063,.034),taupe,.01)
for k in range(17):box((3.23,-.59+.18*k,.64),(.028,.085,.43),ink,.013)
for z in [.38,.72]:
 box((-2.16,-1.087,z),(1.58,.044,.235),taupe,.06)
 box((-2.16,-1.116,z),(1.51,.038,.167),coal,.039)
 for k in range(14):box((-2.819+k*.103,-1.15,z),(.035,.022,.14),slate,.009)
box((.021,-1.094,.558),(1.99,.035,.54),ink,.036);box((.021,-1.111,.558),(1.84,.036,.41),pine,.018)
txt((.021,-1.147,.55),'S P    /    A N A L O G',.195,cream)
for j in range(4):disc((1.39+j*.205,-1.117,.524),.053,.033,mint if j<2 else olive)
box((2.58,-1.102,.58),(.82,.078,.47),taupe,.044);box((2.58,-1.185,.58),(.667,.17,.319),tangerine,.04)
# Slanted mixing console
p=grp((0,-.47,1.365),(.368,0,0),'Studio controls')
box((0,0,0),(6.35,1.82,.42),iv,.084,parent=p)
box((0,0,.22),(6.06,1.555,.051),ash,.027,parent=p)
box((-2.11,.44,.29),(1.63,.315,.106),tangerine,.033,parent=p)
txt((-2.11,.445,.35),'A U D I O    /    M I X',.138,white,rot=(0,0,0),parent=p)
for i in range(5):
 x=-2.734+i*.309
 box((x,-.191,.26),(.088,.79,.047),coal,.021,parent=p)
 for j in range(7):box((x+.088,-.489+j*.101,.256),(.04,.017,.023),ink,.003,parent=p)
 box((x,-.21+.256*sin(i*2.39),.337),(.18,.24,.156),slate,.02,parent=p)
 box((x,-.21+.256*sin(i*2.39),.417),(.17,.036,.012),white,.003,parent=p)
for i,t in enumerate(['VOLUME','BASS','TREBLE','TUNING']):
 x=-.696+i*1.019
 cyl((x,.245,.262),.343,.056,ink,parent=p)
 cyl((x,.245,.383),.307,.192,steel,.278,parent=p)
 cyl((x,.245,.474),.246,.043,cream,parent=p)
 a=sin(i*1.71)*1.75
 box((x+.142*sin(a),.245+.142*cos(a),.504),(.067,.274,.032),hardware,.01,rot=(0,0,-a),parent=p)
 txt((x,-.21,.258),t,.128,ink,rot=(0,0,0),parent=p)
for i in range(9):
 x=-.983+i*.437
 box((x,-.51,.282),(.388,.256,.083),ink,.022,parent=p)
 box((x,-.52,.356),(.345,.239,.123),[iv,iv,cream,cream,taupe,taupe,slate,slate,tangerine][i],.027,parent=p)
# Thick enclosure with rounded panel and recesses
box((0,1.652,3.94),(6.33,3.06,4.91),ash,.221)
box((0,1.702,6.27),(6.192,2.95,.263),cream,.108)
for j in range(19):
 box((3.165,.571+.119*j,4.74),(.038,.064,2.13),ink,.017)
for i in range(3):box((3.165,1.62,2.21+.159*i),(.032,2.29,.084),taupe,.012)
# large side tuning dial
for x,r,d,m in [(3.16,.619,.104,olive),(3.263,.553,.223,ash),(3.401,.477,.205,cream)]:
 cyl((x,1.32,3.459),r,d,m,rot=(0,pi/2,0))
for j in range(40):
 a=j*pi/20
 bar((3.215,1.32+.555*sin(a),3.459+.555*cos(a)),(3.382,1.32+.555*sin(a),3.459+.555*cos(a)),.024,iv)
monitor=grp((0,.016,4.02),(-.08,0,0),'CRT cabinet')
for y,w,h,d,c,m in [(0,6.39,4.824,.73,.197,cream),(-.337,6.096,4.558,.119,.059,iv),(-.403,5.798,3.64,.098,.049,ash),(-.44,5.628,3.524,.095,.046,taupe),(-.472,5.499,3.405,.108,.051,olive),(-.508,5.324,3.243,.098,.046,mat('364923'))]:
 box((0,y,.266 if w<6 else 0),(w,d,h),m,c,parent=monitor)
for j in range(4):
 x=-2.52+j*.425
 disc((x,-.408,-1.923),.156,.063,taupe,parent=monitor)
 disc((x,-.458,-1.923),.119,.104,steel,parent=monitor)
 disc((x,-.526,-1.923),.10,.044,iv,parent=monitor)
 txt((x,-.558,-1.914),['◀','●','■','▶'][j],.106,slate,parent=monitor)
box((.108,-.415,-1.923),(1.876,.064,.422),ink,.031,parent=monitor)
for j in range(25):
 box((-.695+j*.068,-.453,-1.927),(.051,.015,.128+.057*sin(j)),mint if j<17 else amber if j<20 else olive,.004,parent=monitor)
txt((1.826,-.424,-1.942),'S U J A Y   /   8 6',.208,ink,parent=monitor)
disc((2.623,-.42,-1.94),.064,.051,amber,parent=monitor)
# A pair of die-cut stickers
disc((2.736,-.466,2.061),.323,.024,white,parent=monitor)
disc((2.736,-.483,2.061),.294,.02,sun,parent=monitor)
for a in [-1,1]:ball((2.725+.096*a,-.507,2.138-a*.011),(.029,.016,.066),coal,parent=monitor)
wire([(2.542,-.505,2.076),(2.66,-.505,1.929),(2.824,-.505,1.923),(2.92,-.505,2.002)],.022,coal,parent=monitor)
q=grp((-2.72,-.562,2.009),(0,-.18,0),'Printed circuit decal');q.parent=monitor
box((0,0,0),(.79,.029,.566),white,.02,parent=q);box((0,-.021,0),(.711,.027,.506),pine,.018,parent=q)
for a in [-1,1]:
 for j in [-1,0,1]:
  wire([(0,-.044,j*.067),(.18*a,-.04,j*.07),(.244*a,-.045,j*.142),(.29*a,-.043,j*.14)],.012,iv,parent=q)
  disc((.29*a,-.05,j*.14),.023,.01,ochre,parent=q)
box((0,-.07,0),(.21,.034,.23),ink,parent=q)
# Green opaline shade with open underside, reflected brass and pull chain
g=grp((5.32,.28,0),(0,0,-.31),'Banker')
opal=mat('057146',.19,.165)
for z,r,h,r1,m in [(.102,1.09,.204,1.09,brass),(.229,1.084,.066,.972,hardware),(.322,.982,.134,.835,brass),(.484,.846,.212,.39,brass),(.629,.385,.099,.299,hardware),(.704,.336,.099,.297,brass),(.989,.221,.543,.221,brass),(1.31,.33,.12,.322,brass),(1.49,.205,.221,.158,brass)]:cyl((0,0,z),r,h,m,r1,.027,parent=g)
ball((0,0,1.6),.209,brass,parent=g)
wire([(0,0,1.48),(0,.35,2.35),(0,.754,3.27),(0,.74,3.72)],.099,brass,parent=g)
for a in [-1,1]:
 wire([(0,.72,3.62),(a*1.355,.74,3.71),(a*1.625,.58,3.688),(a*1.646,-.198,3.698),(a*1.453,-.32,3.698)],.069,brass,parent=g)
 bar((1.3*a,-.32,3.698),(a*1.574,-.32,3.698),.135,brass,g)
# rounded continuous shell, rolled rim and white enamel lining
def shell(scale,material,lower):
 pts=[];faces=[];l=65
 for i in range(39):
  v=-pi/2+pi*i/38
  x=1.45*math.copysign(abs(sin(v))**.52,sin(v))
  for j in range(l):
   t=pi*j/(l-1);r=max(.001,cos(v))**.52
   pts.append((x*scale,-.28+.978*r*cos(t)*scale,3.37+lower+.74*scale*r*sin(t)**.67+.175*r*cos(t)))
   if i*j:
    k=len(pts)-1;faces.append((k-l-1,k-l,k,k-1))
 o=mesh(pts,faces,material,g)
 for f in o.data.polygons:f.use_smooth=True
 if scale==1:
  wire(pts[0::l]+pts[l-1::l][::-1],.029,opal,parent=g)
shell(1,opal,0);shell(.975,cream,-.036)
ball((0,-.26,3.315),(.338,.308,.256),white,parent=g)
wire([(-.83,-.629,3.45),(-.83,-.629,1.91)],.014,brass,parent=g)
for k in range(23):ball((-.83,-.629,3.408-.066*k),.03,brass,parent=g)
ball((-.83,-.629,1.88),(.093,.093,.143),brass,parent=g)
# collectible car, teal plastic glass and racing stripe
def car(pos,angle,scale,body):
 q=grp(pos,(0,0,angle),'Tiny racer');q.scale=(scale,)*3
 box((0,0,.26),(1.94,.906,.37),body,.13,parent=q)
 box((-.092,0,.502),(1.11,.817,.417),body,.13,parent=q)
 box((-.075,0,.539),(1.13,.839,.218),olive,.063,parent=q)
 for a in [-1,1]:
  box((-.069,.426*a,.529),(.069,.036,.22),body,.01,parent=q)
  box((.61,a*.107,.454),(.652,.089,.021),iv,parent=q)
  box((-.093,a*.107,.717),(.901,.089,.022),iv,parent=q)
  box((a*.962,0,.171),(.133,.913,.093),steel,parent=q)
  bar((.935,.267*a,.318),(.978,.267*a,.318),.093,white,q)
  for i in [-1,1]:
   disc((i*.601,a*.44,.219),.22,.165,coal,parent=q)
   disc((i*.601,a*.523,.219),.137,.02,iv,parent=q)
   disc((i*.601,a*.54,.219),.079,.03,steel,parent=q)
car((-1.998,.463,6.422),-.34,.787,red)
car((-4.664,-1.265,.012),-.24,1.038,ochre)
# robot hand with orange joints
q=grp((-.139,.614,6.424),(0,.04,.155),'Servo')
cyl((0,0,.047),.457,.094,slate,parent=q)
cyl((0,0,.139),.282,.131,steel,parent=q)
box((0,0,.421),(.609,.287,.467),white,.076,parent=q)
box((0,-.159,.421),(.368,.06,.191),ink,.05,parent=q)
for a in range(4):
 x=(a-1.5)*.154; h=[.384,.55,.607,.521][a]
 for j in range(3):
  u=(1+j*.105)*x;z=.664+j*h/3
  ball((u,0,z),.069,hardware,parent=q)
  bar((u,0,z+.025),(u+x*.103,0,z+h/3),.061,iv,q)
  disc((u,-.064,z),.023,.015,tangerine,parent=q)
ball((.329,0,.39),.089,ink,parent=q)
bar((.342,0,.408),(.471,0,.611),.081,white,q);ball((.474,0,.618),.071,ink,parent=q);bar((.482,0,.618),(.536,0,.774),.063,iv,q)
# Pip
q=grp((1.658,.432,6.428),(0,0,-.069),'Pip')
for a in [-1,1]:
 box((a*.212,0,.091),(.256,.467,.181),ink,.05,parent=q)
 ball((a*.409,0,.385),(.096,.126,.204),gold,parent=q)
box((0,0,.39),(.667,.442,.522),iv,.08,parent=q)
disc((0,-.235,.399),.11,.06,red,parent=q)
box((0,0,.906),(1.079,.639,.676),sun,.15,parent=q)
box((0,-.307,.906),(.877,.117,.494),coal,.058,parent=q)
for a in [-1,1]:box((a*.198,-.367,.946),(.064,.019,.161),mint,parent=q)
wire([(-.091,-.372,.851),(0,-.372,.803),(.091,-.372,.851)],.017,mint,parent=q)
bar((0,0,1.219),(.07,0,1.381),.022,ink,q);ball((.07,0,1.421),.072,red,parent=q)
# tape collection
for i,t in enumerate(['NEIL YOUNG','THE CHURCH','DAVID BOWIE','PINK FLOYD','RADIOHEAD']):
 q=grp((-5.74,.76,.175+.35*i),(0,0,.037+random.uniform(-.1,.17)),'Mixtape')
 box((0,0,0),(2.889,1.771,.347),hardware,.053,parent=q)
 box((0,-.888,0),(2.79,.022,.281),white if i!=2 else black,parent=q)
 box((-1.204,-.907,0),(.36,.024,.262),[red,blue,sun,black,red][i],parent=q)
 txt((-1.204,-.931,0),'90',.159,iv,parent=q);txt((.12,-.917,0),t,.207,red if i in [1,4] else iv if i==2 else black,parent=q)
 box((0,0,.175),(2.698,1.529,.03),iv,parent=q)
 for j in range(3):box((0,.293+j*.213,.196),(2.678,.203,.016),[tangerine,red,blue][j],parent=q)
# sketchbook & pencils
q=grp((-5.843,-3.642,.139),(0,0,.348),'Sketchbook')
box((0,0,0),(3.722,2.192,.274),coal,.044,parent=q)
box((0,0,.06),(3.691,2.157,.209),iv,parent=q)
box((0,0,.182),(3.709,2.177,.043),mat('ba581e',grain=1),parent=q)
for i in range(14):
 x=-1.601+i*.246
 wire([(x,.899,.208),(x,1.100,.306),(x,1.183,.015),(x,.975,-.126)],.031,ink,parent=q)
txt((-.161,.21,.212),'SKETCHBOOK',.399,white,rot=(0,0,0),parent=q)
txt((-.161,-.187,.213),'S U J A Y    P A U L',.179,white,rot=(0,0,0),parent=q)
for j in range(2):
 pen=grp((.32,-.628-j*.181,.297),(0,pi/2,-.071+.045*j));pen.parent=q
 cyl((0,0,0),.082,2.61,[sun,iv][j],parent=pen)
 cyl((0,0,-1.446),.021,.282,iv,.08,parent=pen);cyl((0,0,-1.62),0,.082,coal,.024,parent=pen)
 cyl((0,0,1.23),.086,.164,steel,parent=pen);cyl((0,0,1.373),.079,.132,red,parent=pen)
# PCB
q=grp((4.829,-2.257,.14),(0,0,-.255),'Prototype')
box((0,0,0),(2.32,1.427,.092),pine,.045,parent=q)
for k in range(14):
 x=-.976+k*.153
 box((x,.493,.069),(.127,.159,.123),ink,parent=q)
 cyl((x,.495,.135),.028,.041,brass,parent=q)
 for a in [-1,1]:
  box((x,a*.317,.053),(.029,.45,.011),gold,.004,parent=q)
  cyl((x,a*.581,.051),.035,.011,iv,parent=q)
for i in range(9):
 x=-.566+i*.121
 for a in [-1,1]:box((x,-.07+a*.265,.108),(.035,.119,.075),steel,parent=q)
box((-.069,-.07,.153),(1.098,.43,.198),coal,.032,parent=q)
txt((-.069,-.074,.256),'SP-08',.162,white,rot=(0,0,0),parent=q)
for i in range(2):cyl((.819,-.303+i*.42,.209),.183,.316,hardware,parent=q);cyl((.819,-.303+i*.42,.37),.169,.019,steel,parent=q)
box((-.947,0,.186),(.563,.577,.311),steel,parent=q)
# keyboard on felt
box((-.14,-2.59,.031),(7.5,2.736,.062),mat('243334'),.095)
q=grp((-.39,-2.555,.262),(0,0,-.027),'Mechanical keys')
box((0,0,0),(6.244,2.196,.312),iv,.102,parent=q)
box((0,0,.151),(6,.0+1.988,.06),ink,.031,parent=q)
for j,row in enumerate(['Ctrl Alt _ Alt Fn ◀ ▼ ▶','⇧ Z X C V B N M , . / ⇧ ▲','Caps A S D F G H J K L ; Enter','Tab Q W E R T Y U I O P [ ]','Esc 1 2 3 4 5 6 7 8 9 0 - = ◀']):
 words=row.split();units=[6 if t=='_' else 1.65 if t in ('Tab','Caps','⇧','Enter','Ctrl') else 1 for t in words]; x=-2.96
 for i,t in enumerate(words):
  w=units[i]*5.92/sum(units); y=(j-2)*.386
  m=tangerine if t in ('Esc','Enter') else sea if t in ['◀','▶','▲','▼'] else ash if len(t)>1 else white
  box((x+w/2,y,.276),(w-.033,.35,.225),m,.046,parent=q)
  if t!='_':txt((x+w/2,y,.393),t,.128,ink if m in [white,ash] else white,rot=(0,0,0),parent=q)
  x+=w
ball((3.12,-2.849,.203),(.437,.652,.196),cream)
wire([(3.12,-3.409,.298),(3.12,-3.151,.389),(3.12,-2.766,.405)],.016,slate)
wire([(3.12,-2.277,.175),(3.6,-1.697,.064),(3.523,-.89,.086),(3.366,1,.263)],.034,slate)
# Sun plus window fill
lamp((5.7,3.41,10.24),1400,'fff0c2',3.6,(0,0,.4))
lamp((-3.7,-6,7.87),600,'ffe2bc',5,(0,0,3.3))
lamp((6,-4,5.32),330,'fff4db',4,(0,1,2))
lamp((-6.8,1,5.22),220,'ffbf80',3,(-3,0,3))
b.ops.object.light_add(type='SUN',location=(7,4,9));ss=b.context.object
ss.rotation_euler=Vector((-7,-5,-7)).to_track_quat('-Z','Y').to_euler()
ss.data.energy=5;ss.data.angle=.061;ss.data.color=rgba('ffedbf')[:3]
s.world=b.data.worlds.new('day');s.world.color=(.132,.178,.25)
b.ops.object.camera_add(location=(4.6,-19,7.94));c=b.context.object;s.camera=c
direction=Vector((0,0,3.252))-c.location;c.rotation_euler=direction.to_track_quat('-Z','Y').to_euler()
c.data.lens=direction.length*36/16.615;c.data.sensor_fit='HORIZONTAL'
s.render.resolution_x=1760;s.render.resolution_y=1100;s.render.resolution_percentage=100
s.render.engine='CYCLES';s.cycles.samples=14;s.cycles.use_denoising=False;s.cycles.max_bounces=3
s.cycles.sample_clamp_indirect=1.9
s.view_settings.view_transform='AgX';s.view_settings.look='AgX - Medium High Contrast'
b.context.view_layer.update()
from bpy_extras.object_utils import world_to_camera_view
for pt in [monitor.matrix_world@Vector((x,-.56,z)) for x,z in [(-2.669,1.896),(2.669,1.896),(2.669,-1.362),(-2.669,-1.362)]]+[(1.65,.43,7.2),(5.32,0,2.1),(4.32,.07,1.88),(-5.74,.76,1.21),(-.39,-2.56,.376)]:
 v=world_to_camera_view(s,c,Vector(pt));print('point %.5f %.5f'%(v.x,1-v.y),flush=True)
s.use_nodes=True;s.view_layers[0].use_pass_z=True
tree=s.node_tree;viewer=tree.nodes.new('CompositorNodeOutputFile');viewer.base_path='//';viewer.file_slots[0].path='sunZ'
viewer.format.file_format='PNG';viewer.format.color_mode='BW';viewer.format.color_depth='16'
mapper=tree.nodes.new('CompositorNodeMapRange')
mapper.inputs[1].default_value=13;mapper.inputs[2].default_value=28
tree.links.new(tree.nodes['Render Layers'].outputs['Depth'],mapper.inputs[0]);tree.links.new(mapper.outputs[0],viewer.inputs[0])
s.render.filepath='//morning.png'
b.ops.file.pack_all()
b.ops.wm.save_as_mainfile(filepath=os.path.abspath('morning.blend'),compress=True)
s.use_nodes=False;s.render.filepath='//draft.png';s.cycles.samples=2;s.render.resolution_percentage=43
b.ops.render.render(write_still=True)
