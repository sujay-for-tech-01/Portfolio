import gzip,struct,json,collections
from mathutils.bvhtree import BVHTree
from mathutils.geometry import normal
b.ops.object.camera_add(location=(10,-26,11));cam=b.context.object;s.camera=cam
cam.rotation_euler=(Vector((.05,-.27,3.30))-cam.location).to_track_quat('-Z','Y').to_euler();cam.data.lens=56.164
lamp((5.83,-.5,3.23),322,'ffb144',.635)
lamp((-3,-5,8),560,'ffcd8c',6,(0,0,3))
lamp((2,4.2,10),680,'ffe197',5,(0,0,3))
lamp((0,-.82,4.26),64,'bbee5c',1.32)
b.ops.object.light_add(type='SUN',location=(6,6,9));ss=b.context.object
ss.rotation_euler=Vector((-7,-7,-6)).to_track_quat('-Z','Y').to_euler()
ss.data.energy=3.1;ss.data.angle=.076;ss.data.color=rgba('ffcf7f')[:3]
s.world=b.data.worlds.new('sundown');s.world.color=(.082,.062,.101)
s.render.engine='CYCLES';s.cycles.samples=128;s.render.resolution_x=3840;s.render.resolution_y=2160
s.view_settings.view_transform='AgX';s.view_settings.look='AgX - Medium High Contrast'
for space in b.context.screen.areas:
 if space.type=='VIEW_3D':
  space.spaces.active.region_3d.view_perspective='CAMERA'
  space.spaces.active.overlay.show_overlays=False
  space.spaces.active.shading.color_type='MATERIAL'
for o in s.objects:
 if o.name in groups:o['assembly']=groups[o.name]
b.ops.file.pack_all()
b.ops.wm.save_as_mainfile(filepath=os.path.abspath('Solstice.blend'),compress=True)
# Bake the axis convention, precision and material constants into indexed geometry.
b.context.view_layer.update()
for o in s.objects:
 if groups.get(o.name,'').startswith('Drape'):o.data.shape_keys.key_blocks[1].value=0
b.context.view_layer.update()
dg=b.context.evaluated_depsgraph_get()
data=collections.defaultdict(list);total=0
for obj in s.objects:
 if obj.name not in groups:continue
 group=groups[obj.name];o=obj.evaluated_get(dg)
 me=o.to_mesh()
 if me is None:continue
 me.transform(o.matrix_world)
 me.calc_loop_triangles()
 mat0=obj.active_material
 n=mat0.node_tree.nodes.get("Principled BSDF")
 color=tuple(int(x**(1/2.2)*255+.5) for x in n.inputs['Base Color'].default_value[:3])
 matcode=9 if group=="DrapeL" else 10 if group=="DrapeR" else 11 if group=="Leaves" else 1 if mat0==oak else 2 if mat0==sky else 3 if group.startswith('Print') and mat0.name.startswith('print') else 4 if mat0 in [mint,amber] else 5 if mat0==opal else 6 if group=='Leaves' else 7 if group=='Lamp' and mat0==white else 8 if mat0==brass else 0
 material=color+(round(n.inputs['Metallic'].default_value*255),round(n.inputs['Roughness'].default_value*255),matcode)
 vs=[v.co.copy() for v in me.vertices]
 ns=[l.vector.copy() for l in me.corner_normals]
 uvs=[l.uv.copy() for l in me.uv_layers.active.data] if matcode==3 else None
 tris=[tuple((int(v),int(l)) for v,l in zip(t.vertices,t.loops)) for t in me.loop_triangles]
 total+=len(tris)
 data[group].append((vs,ns,uvs,tris,material))
 o.to_mesh_clear()
print('Triangles',total,flush=True)
def export(ao):
 stream=bytearray();header=[]
 for group,parts in data.items():
  vs=[];tris=[]
  for pts,_,_,faces,_ in parts:
   base=len(vs);vs.extend(pts)
   tris.extend([tuple(v+base for v,l in f) for f in faces])
  tree=None
  if ao and group not in ['Room','Sky','Leaves','Print0','Print1','Print2','Chain']:
   tree=BVHTree.FromPolygons(vs,tris,all_triangles=True)
  cache={};verts={};idx=[];buf=bytearray()
  for pts,ns,uvs,faces,matdata in parts:
   for face in faces:
    for v,l in face:
     pt=pts[v];norm=ns[l]
     x,y,z=pt;a,d,c=norm
     u,t=uvs[l] if uvs else (0,0)
     key=(round(x*1000),round(z*1000),-round(y*1000),round(a*127),round(c*127),-round(d*127),*matdata,round(u*65535),round(t*65535))
     if key not in verts:
      atten=1
      if tree:
       ak=tuple(round(w*91) for w in pt)+tuple(round(w*4) for w in norm)
       if ak not in cache:
        up=norm.orthogonal().normalized();side=up.cross(norm);origin=pt+.003*norm
        score=0
        for dx,dy,dz in rays:
         dist=tree.ray_cast(origin,up*dx+side*dy+norm*dz,.469)[3]
         if dist!=None:score+=1-(dist/.469)**.48
        cache[ak]=1-.89*score/len(rays)
       atten=cache[ak]
      verts[key]=len(verts)
      buf.extend(struct.pack('<hhhbbbBBBBBBHHB',*key,round(atten*255)))
     idx.append(verts[key])
  header.append([group,len(verts),len(idx)])
  stream.extend(buf)
  stream.extend(struct.pack('<%dI'%len(idx),*idx))
  print(group,len(verts),flush=True)
 manifest=json.dumps(header).encode()
 with gzip.open('../public/room.bin.tmp','wb',compresslevel=5) as fp:
  fp.write(struct.pack('<I',len(manifest)));fp.write(manifest);fp.write(stream)
 os.replace('../public/room.bin.tmp','../public/room.bin')
rays=[(sin(i*2.4)*math.sqrt((i+.5)/18),cos(i*2.4)*math.sqrt((i+.5)/18),math.sqrt(1-(i+.5)/18)) for i in range(18)]
export(False)
if not os.getenv('QUICK'):export(True)
