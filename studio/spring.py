# Branches outside, lit from behind
random.seed(199)
for x,y,z,sign in [(-7.3,5.95,8.49,1),(9.76,5.44,7.16,-1),(9.9,5.51,5.88,-1),(-8.01,5.63,6.87,1)]:
 for j in range(5):
  o=Vector((x,y,z));a=random.uniform(-1.21,1.23)
  d=Vector((sign*random.uniform(1.6,3.4),.412,a-.84))
  wire([o,o+.53*d+Vector((0,0,.33)),o+d],.025,walnut)
  for k in range(15):
   f=k/14;start=o+f*d+Vector((0,0,.325*sin(pi*f)))
   axis=Vector((sign*random.uniform(.21,.89),random.random()-.5,(-1)**k*random.random()-.21))
   leaf(start,axis,random.uniform(.326,.712),random.uniform(.086,.187),(.23,-.78,.57),random.choice(greens))
collect('Leaves')
# Studio essentials on the left
g=grp((-10.32,-.461,0),name='Brush tin')
cyl((0,0,.854),.558,1.7,mat('b13428'),bev=.057,parent=g)
for z in [.08,.142,1.623,1.686]:cyl((0,0,z),.573,.041,iv,parent=g)
cyl((0,0,1.698),.512,.027,coal,parent=g)
for j in range(13):
 a=j*2.399;r=.17+(j%4)*.08;h=2.52+.617*sin(4*j)
 q=grp((r*cos(a),r*sin(a),1.71),(.39*sin(a),-.37*cos(a),0));q.parent=g
 cyl((0,0,(h-1.79)/2),.056,h-1.63,[red,blue,cream,tangerine,green,sun][j%6],parent=q)
 cyl((0,0,(h-1.71)+.112),.057,.225,vanilla,.008,parent=q)
 cyl((0,0,(h-1.71)+.236),.016,.055,coal,.001,parent=q)
collect('Brushes')
# loose chrome tape, moulded holes, hubs and leader
g=grp((6.947,-2.409,.156),(0,0,.135),'C90')
g.scale=(.89,.89,.89)
box((0,0,0),(2.249,1.429,.276),slate,.068,parent=g)
box((0,0,.141),(2.145,1.312,.041),ink,.053,parent=g)
box((0,.155,.174),(1.946,.907,.017),cream,.03,parent=g)
box((0,.061,.19),(1.46,.448,.02),coal,.033,parent=g)
for i,m in enumerate([sun,tangerine,red]):
 box((0,.312+.052*i,.196),(1.942,.055,.015),m,.002,parent=g)
for k in [-1,1]:
 cyl((k*.486,.066,.213),.144,.029,iv,parent=g)
 cyl((k*.486,.066,.231),.09,.02,ink,parent=g)
 for j in [-1,1]:cyl((k*1.004,j*.559,.176),.033,.033,steel,parent=g)
txt((0,.529,.206),'A     /     SUJAY     90     •     HIGH BIAS',.111,coal,rot=(0,0,0),parent=g)
box((0,-.454,.184),(1.61,.32,.049),slate,.029,parent=g)
collect('C90')
# The table edge
for y in [-4.98,-5.061]:box((0,y,.012),(39,.059,.018),brass,.006)
collect('Room')
