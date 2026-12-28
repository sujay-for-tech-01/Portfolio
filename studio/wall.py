def poster(x,z,w,h,m,a=0):
 g=grp((x,4.306,z),(0,a,0))
 box((0,0,0),(w,.035,h),iv,.009,parent=g);box((0,-.022,0),(w-.09,.018,h-.09),m,0,parent=g)
 for i in [-1,1]:box((i*(w*.5-.17),-.04,h/2-.083),(.43,.02,.164),shadow,0,rot=(0,i*.7,0),parent=g)
 return g
p=poster(-5.4,6.45,3.75,5.62,red,-.053)
disc((0,-.044,.45),1.64,.02,gold,parent=p)
def silhouette(points,y=-.063):
 me=b.data.meshes.new('ink');me.from_pydata([(x,y,z) for x,z in points],[],[list(range(len(points)))])
 o=b.data.objects.new('print',me);s.collection.objects.link(o);seto(o,black,parent=p)
silhouette([(-1.94,-1.9),(-1.93,-1.21),(-.68,-.49),(-.51,-.18),(-.79,.44),(-.69,1.03),(.57,.89),(.63,.43),(.88,.13),(.71,.11),(.67,-.28),(.27,-.34),(.48,-.63),(1.85,-1.49),(1.9,-1.93)])
silhouette([(-1.88,1.48),(-1.52,1.34),(-.98,1.28),(-.81,1.97),(-.45,2.01),(.37,1.85),(.55,1.02),(1.75,.89),(1.45,.67),(-.08,.74),(-1.67,1.16)])
txt((-.09,-.092,-1.54),'RED DEAD',.763,iv,parent=p);txt((0,-.098,-2.19),'R E D E M P T I O N   II',.272,black,parent=p)
txt((0,-.096,2.37),'★    W A N T E D    ★',.268,iv,parent=p)
p=poster(-8.46,5.3,2.55,3.44,iv,.037)
box((0,-.047,1.36),(2.4,.06,.54),red,parent=p);txt((0,-.084,1.34),'DEC    2026',.38,iv,parent=p)
for i in range(31):
 x=((i+2)%7-3)*.32;z=.62-((i+2)//7)*.47
 txt((x,-.055,z),str(i+1),.244,red if (i+2)%7==0 else black,parent=p)
p=poster(2.96,7.35,3.23,4.1,black,.08)
for j in range(8):disc((0,-.051-j*.022,.32),1.37-j*.148,.018,[red,gold,iv,blue][j%4],parent=p)
txt((0,-.25,-1.32),'WAVES',.852,white,parent=p)
p=poster(.06,8.68,2.09,1.31,blue,-.08);txt((0,-.055,.05),'NO SIGNAL',.31,iv,parent=p)
