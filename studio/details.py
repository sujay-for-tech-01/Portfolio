# instant camera, stepped lens barrel and viewfinder
g=grp((-7.46,-.821,.593),(0,0,.811),'35mm')
box((0,0,0),(1.879,.82,1.04),coal,.073,parent=g)
for j in [-1,1]:
 box((0,0,j*.45),(1.912,.873,.249),ash,.071,parent=g)
box((0,0,.524),(.68,.782,.439),iv,.069,parent=g)
box((0,-.421,.562),(.388,.063,.21),hardware,.028,parent=g)
for i,(r,m) in enumerate([(.455,steel),(.416,ink),(.395,black),(.374,steel),(.339,black),(.296,slate),(.244,coal),(.178,sea)]):
 disc((0,-.462-i*.09,0),r,.096,m,parent=g)
disc((.687,-.421,.136),.079,.052,red,parent=g)
cyl((.637,0,.612),.141,.102,red,parent=g)
collect('Camera')
# Enamel mug on the right, dark coffee, small starburst
g=grp((4.269,-.411,.012),(0,0,-.047),'Coffee')
cyl((0,0,.607),.501,1.209,mat('cc4124'),.561,.061,parent=g)
cyl((0,0,1.221),.578,.078,cream,bev=.033,parent=g)
cyl((0,0,1.265),.489,.015,walnut,parent=g)
wire([(.46,0,.92),(.843,0,.916),(.866,.01,.546),(.455,0,.324)],.082,red,parent=g)
disc((0,-.521,.701),.285,.064,iv,parent=g)
for i in range(3):
 box((0,-.558,.699),(.066,.023,.441),red,.007,rot=(0,i*pi/3,0),parent=g)
txt((0,-.535,.238),'S U J A Y',.132,cream,parent=g)
collect('Coffee')
exec(open('spring.py').read())
# A luminous sunset canvas outside
sky=mat('f8b684',light=.83)
sky.name='sky'
box((0,9.5,7.08),(44,.04,23.7),sky,0)
collect('Sky')

# A linen bound reference stack under the succulent

for j,(title,m) in enumerate([('A BRIEF HISTORY OF TIME',ink),('THE ART OF ELECTRONICS',pine),('STEAL LIKE AN ARTIST',red)]):
 g=grp((-8.861,1.93,.215+j*.414),(0,0,.22-j*.072),title)
 box((0,0,0),(3.011,1.824,.338),paper,.046,parent=g)
 box((0,-.936,0),(3.081,.089,.399),m,.042,parent=g)
 for a in [-1,1]:box((0,0,a*.181),(3.078,1.883,.052),m,.021,parent=g)
 txt((0,-.986,0),title,.174,iv,parent=g)
 collect('Volume'+str(j))
