# Mesh construction without refreshing Blender's UI for every screw
import bmesh
def geom(pos,m,method,params,bev,kw):
 bm=bmesh.new();method(bm,**params)
 me=b.data.meshes.new('turned');bm.to_mesh(me);bm.free()
 o=b.data.objects.new('turned',me);s.collection.objects.link(o);o.location=pos
 return seto(o,m,bev,**kw)
def cyl(pos,r,h,m,top=None,bev=.009,**kw):
 return geom(pos,m,bmesh.ops.create_cone,dict(cap_ends=True,segments=40,radius1=r,radius2=r if top is None else top,depth=h),bev,kw)
def ball(pos,r,m,**kw):
 o=geom(pos,m,bmesh.ops.create_uvsphere,dict(u_segments=28,v_segments=16,radius=1.),0,kw);o.scale=(r,r,r) if isinstance(r,(float,int)) else r
 for f in o.data.polygons:f.use_smooth=True
 return o
