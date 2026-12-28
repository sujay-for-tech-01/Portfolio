# The bay window. The jamb leans inward and the sill sits above the books.
for o in list(s.objects):
 if groups.get(o.name)=='Room' and o.location.z>.02:
  del groups[o.name];b.data.objects.remove(o,do_unlink=True)
plaster=mat('eabb74'); wood=mat('a95622'); honey=mat('e39b45')
box((-15.9,4.91,9.62),(20,.42,21),plaster)
box((19.15,4.91,9.62),(20,.42,21),plaster)
box((1.6,4.92,1.91),(15.6,.42,4.5),plaster)
for x0,sgn in [(-5.99,-1),(9.23,1)]:
 frameG=grp((x0,4.39,4.2),(0,sgn*.165,0))
 box((0,0,7),(.76,.87,14),wood,.039,parent=frameG)
 box((0,-.45,7),(.65,.083,14),honey,.043,parent=frameG)
 box((-sgn*.39,0,7),(.089,.29,14),brass,.022,parent=frameG)
for z,y,h,d,m in [(4.03,4.19,.48,.82,wood),(4.24,4.26,.14,.92,honey),(4.31,4.42,.085,.38,brass),(3.776,4.13,.165,1.18,wood),(12.82,4.5,.21,.21,wood)]:
 box((1.476,y,z),(15.83,d,h),m,.027)
box((3.41,3.717,4.04),(1.06,.23,.31),brass,.05)
box((3.49,3.58,4.049),(.57,.16,.18),iv,.045)
collect('Room')
# Full width woven linen panels. A shape key for opening is also in the source file.
linen=mat('dd8843');hem=mat('ffdd96')
for side in [-1,1]:
 points=[];fs=[];opened=[];count=176
 for j in range(25):
  t=j/24
  for k in range(count+1):
   u=k/count
   folds=.156*cos(24*pi*u+.18*sin(t*4))+.036*sin(u*48*pi)
   x=(-6.93+u*8.65) if side<0 else (8.76-u*7.12)
   z=4.028+11*t+.053*cos(24*pi*u)*(1-t)
   points.append((x,3.52+folds,z))
   opened.append(((x-(-6.93 if side<0 else 8.76))*.175+(-6.93 if side<0 else 8.76),3.52+folds,z))
   if j and k:
    idx=len(points)-1;fs.append((idx-count-2,idx-count-1,idx,idx-1))
 o=mesh(points,fs,linen)
 for face in o.data.polygons:face.use_smooth=True
 o.shape_key_add(name='Drawn');key=o.shape_key_add(name='Open')
 for a,c in zip(key.data,opened):a.co=c
 key.value=0.
 collect('DrapeL' if side<0 else 'DrapeR')
