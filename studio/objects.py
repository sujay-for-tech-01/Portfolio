import bpy as b,math,os,random,sys
from math import sin,cos,pi
from mathutils import Vector
b.ops.wm.read_factory_settings(use_empty=True)
s=b.context.scene
random.seed(5)
def rgba(h):return tuple((a/255)**2.2 for a in bytes.fromhex(h))+(1,)
def mat(h,metal=0,r=.45,light=0,grain=0):
 m=b.data.materials.new(h);m.use_nodes=True
 n=m.node_tree.nodes; link=m.node_tree.links.new;p=n.get('Principled BSDF');p.inputs['Base Color'].default_value=rgba(h)
 p.inputs['Metallic'].default_value=metal;p.inputs['Roughness'].default_value=r
 if light:p.inputs['Emission Color'].default_value=rgba(h);p.inputs['Emission Strength'].default_value=light
 if grain:
  noise=n.new("ShaderNodeTexNoise");noise.inputs['Scale'].default_value=5;noise.inputs['Detail'].default_value=6
  V=n.new("ShaderNodeVectorMath");V.operation='MULTIPLY';V.inputs[1].default_value=(.7,grain,grain)
  link(n.new("ShaderNodeTexCoord").outputs['Generated'],V.inputs[0]);link(V.outputs[0],noise.inputs[0])
  ramp=n.new('ShaderNodeValToRGB');a,d=ramp.color_ramp.elements;a.position=.24;d.position=.73;a.color=rgba(h);d.color=tuple(v*.23 for v in rgba(h)[:3])+(1,)
  link(noise.outputs[0],ramp.inputs[0]);link(ramp.outputs[0],p.inputs[0]);bump=n.new("ShaderNodeBump");bump.inputs['Strength'].default_value=.28;bump.inputs['Distance'].default_value=.011
  link(noise.outputs[0],bump.inputs['Height']);link(bump.outputs[0],p.inputs['Normal'])
 return m
iv=mat('e3d9be'); shadow=mat('897d70'); black=mat('10111c',.12); slate=mat('393840',.1); white=mat('fff5dc'); steel=mat('b2b3bc',.85,.25); dark=mat('323039',.65);gold=mat('f59f1c',.3,.27); red=mat('df2726',.13,.27); blue=mat('157799'); green=mat('00be80'); mint=mat('90ffd3',light=3); amber=mat('ff7e13',light=6)
def seto(o,m,bev=0,rot=(0,0,0),name='piece',parent=None):
 o.name=name;o.rotation_euler=rot
 if parent:o.parent=parent
 if m:o.data.materials.append(m)
 if bev:
  mod=o.modifiers.new('edge','BEVEL');mod.width=bev;mod.segments=4;mod.harden_normals=True
 return o
def grp(pos,rot=(0,0,0),name='group'):
 o=b.data.objects.new(name,None);s.collection.objects.link(o);o.location=pos;o.rotation_euler=rot;return o
def box(pos,size,m,bev=.015,**kw):
 x,y,z=[v/2 for v in size];me=b.data.meshes.new('body')
 me.from_pydata([(i*x,j*y,k*z) for k in (-1,1) for j in (-1,1) for i in (-1,1)],[],[(0,2,3,1),(4,5,7,6),(0,1,5,4),(2,6,7,3),(3,2,0,1),(1,3,7,5)])
 o=b.data.objects.new('part',me);s.collection.objects.link(o);o.location=pos
 return seto(o,m,bev,**kw)
def cyl(pos,r,h,m,top=None,bev=.009,**kw):
 b.ops.mesh.primitive_cone_add(vertices=48,radius1=r,radius2=r if top is None else top,depth=h,location=pos)
 return seto(b.context.object,m,bev,**kw)
front=(pi/2,0,0)
def disc(pos,r,h,m,**kw):return cyl(pos,r,h,m,rot=front,**kw)
def ball(pos,r,m,**kw):
 b.ops.mesh.primitive_uv_sphere_add(segments=32,ring_count=16,location=pos)
 o=b.context.object;o.scale=(r,r,r) if isinstance(r,(float,int)) else r
 for f in o.data.polygons:f.use_smooth=True
 return seto(o,m,**kw)
fonts={}
def txt(pos,t,size,m,rot=front,font='Sans-Bold',**kw):
 if font not in fonts:fonts[font]=b.data.fonts.load('/usr/share/fonts/truetype/dejavu/DejaVu'+font+'.ttf')
 curve=b.data.curves.new('label','FONT');curve.font=fonts[font];curve.align_x='CENTER';curve.align_y='CENTER';curve.size=size;curve.body=t;curve.resolution_u=4
 o=b.data.objects.new('type',curve);s.collection.objects.link(o);o.location=pos;return seto(o,m,rot=rot,**kw)
def wire(pts,r,m,**kw):
 cu=b.data.curves.new('wire','CURVE');cu.dimensions='3D';cu.bevel_depth=r;cu.bevel_resolution=3;sp=cu.splines.new('BEZIER');sp.bezier_points.add(len(pts)-1)
 for p,xyz in zip(sp.bezier_points,pts):p.co=xyz;p.handle_left_type=p.handle_right_type='AUTO'
 o=b.data.objects.new('cord',cu);s.collection.objects.link(o);return seto(o,m,**kw)
def lamp(pos,power,color,r,target=None):
 l=b.data.lights.new('lamp','POINT' if target is None else 'AREA');l.energy=power;l.color=rgba(color)[:3];o=b.data.objects.new('lamp',l);s.collection.objects.link(o);o.location=pos
 if target:l.shape='DISK';l.size=r;o.rotation_euler=(Vector(target)-o.location).to_track_quat('-Z','Y').to_euler()
 else:l.shadow_soft_size=r
def render(pos,target,width,w,h,samples,name,alpha=False):
 b.ops.object.camera_add(location=pos);c=b.context.object;s.camera=c;c.rotation_euler=(Vector(target)-c.location).to_track_quat('-Z','Y').to_euler();c.data.lens=(Vector(target)-c.location).length*36/width
 s.render.resolution_x=w;s.render.resolution_y=h;s.render.resolution_percentage=100;s.render.film_transparent=alpha;s.render.engine='CYCLES';s.cycles.samples=samples;s.cycles.use_denoising=False;s.cycles.max_bounces=4
 s.world=b.data.worlds.new('dusk');s.world.color=(.018,.023,.055) if not alpha else (.32,.29,.27)
 s.view_settings.view_transform='AgX';s.view_settings.look='AgX - Medium High Contrast'
 s.render.filepath=os.path.abspath(name+'.png')
 b.context.view_layer.update()
 from bpy_extras.object_utils import world_to_camera_view
 for xyz in [(-2.84,-.18,5.75),(2.84,-.18,1.59),(0,-4.1,.11),(-4.45,0,2),(4.5,0,1)]:
  a=world_to_camera_view(s,c,Vector(xyz));print('coord',xyz,a.x,1-a.y,flush=True)
 b.ops.wm.save_as_mainfile(filepath=os.path.abspath(name+'.blend'))
 b.ops.render.render(write_still=True)
