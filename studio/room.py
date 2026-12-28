exec(open('objects.py').read())
# warm oak table, indigo wall, painted trim
wood=mat('a45b30',.03,.36,grain=38)
box((0,0,-.21),(30,14,.42),wood,.08)
box((0,4.5,6),(32,.2,15),mat('34354b'))
for x in [-9.65,-9.43,-9.2,-8.99]:box((x,3.94,5),(.25,.55,11),wood,.06)
box((0,4.3,.32),(30,.15,.64),shadow)
# CRT
box((0,1.52,3.51),(6.55,3.2,5.65),iv,.18)
box((0,.07,3.51),(6.58,.47,5.66),iv,.13)
box((0,-.162,3.67),(5.98,.16,4.52),shadow,.079)
box((0,-.215,3.67),(5.83,.09,4.35),black,.044)
box((0,-.26,3.67),(5.66,.022,4.14),mat('472538',light=.12))
for x in [-3.02,3.02]:box((x,1,.16),(.36,2,.32),black)
box((0,1,.45),(6.8,3.7,.69),iv,.08)
for i in range(9):box((1.41,-.855,.25+i*.054),(3.35,.033,.026),dark,.009)
box((-1.85,-.858,.485),(2.45,.028,.164),shadow);box((-1.85,-.88,.485),(2.29,.04,.062),black)
box((-1.04,-.89,.318),(.36,.086,.105),iv)
for i in range(7):box((-1.83,-.172,.9+i*.06),(2.38,.022,.031),slate)
txt((0,-.17,1.09),'S U J A Y   //   9 8',.185,slate)
for x in [1.65,1.91]:disc((x,-.18,1.07),.092,.07,shadow);disc((x,-.218,1.07),.066,.01,iv)
box((2.72,-.18,1.07),(.45,.07,.28),shadow,.035);box((2.72,-.23,1.07),(.39,.11,.24),iv,.04)
disc((2.34,-.18,1.07),.047,.03,mint);lamp((2.34,-.26,1.07),.32,'34ff94',.05)
# keyboard
box((0,-2.89,.115),(7.37,2.47,.22),iv,.087)
box((0,-2.91,.223),(7.12,2.25,.04),slate)
rows=['Z X C V B N M , . /','A S D F G H J K L ;','Q W E R T Y U I O P','1 2 3 4 5 6 7 8 9 0 - =']
def key(x,y,w,t,m):
 box((x,y,.325),(w-.023,.31,.19),m,.036)
 txt((x,y,.425),t,.139,slate if m!=red else white,rot=(0,0,0))
for k in range(6):
 y=-3.82+k*.35+(.088 if k==5 else 0)
 if k==0:L=[(1.6,'Ctrl'),(1.6,'Alt'),(7.7,''),(1.6,'Alt'),(1.5,'Ctrl'),(1,'Fn')]
 elif k<5:
  R=rows[k-1].split();first=[0,2.3,1.87,1.5,1][k]
  L=[(first,['','Shift','Caps','Tab','~'][k])]+[(1,t) for t in R]+[(15-first-len(R),['','Shift','Enter','[   ]','Back'][k])]
 else:L=[(1,'Esc')]+[(1.16,'F'+str(i+1)) for i in range(12)]
 x=-3.5
 for i,(w,t) in enumerate(L):
  key(x+w*.16,y,w*.32,t,red if t=='Esc' else shadow if t and (w>1.2 or k==5 and i%4==0) else white);x+=w*.32
 for i in range(6):
  x=1.56+i*.324
  key(x,y,.324,('7894561230.+-'[(k*3+i)%13] if i>=3 else ['<','v','>'][i]),shadow if i<3 or k==5 else white)
ball((4.45,-2.92,.18),(.52,.82,.234),iv)
box((4.45,-3.24,.38),(.043,.45,.04),slate)
wire([(4.5,-2.37,.2),(5.1,-1.1,.052),(3.78,-.55,.048),(3.73,2,.07)],.044,slate)
# lamp
x=-4.51
cyl((x,0,.5),.65,1,steel,.376);cyl((x,0,1.2),.384,.4,steel,.61)
cyl((x,0,2.55),.61,2.32,mat('ad2706',.08,.19,light=.8),.25)
cyl((x,0,3.93),.267,.48,steel,.185)
for dx,y,z,r in [(0,-.28,1.54,.35),(-.17,-.36,1.82,.21),(.11,-.42,2.27,.14),(-.02,-.3,2.94,.245),(.12,-.26,3.18,.119)]:
 ball((x+dx,y,z),(r,r*.65,r*1.33),amber)
lamp((x,-.9,2),47,'ff810c',.48);lamp((x,1,2.7),108,'ff8710',.7)
# books, pencils and cup
for i,m in enumerate([slate,red,iv]):
 box((-6.29,.9,.19+i*.36),(2.03,1.5,.345),m,.046,rot=(0,0,.085*i));txt((-6.32,.123,.19+i*.36),['CIRCUIT DESIGN','VOLTAGE','SKETCHBOOK'][i],.19,white if i<2 else black)
cyl((-6.3,-1.02,.7),.51,1.36,mat('275768',.22,.28),.56)
cyl((-6.3,-1.02,1.38),.5,.023,black)
txt((-6.3,-1.595,.81),'ART',.36,white)
for i in range(9):
 h=random.uniform(.91,1.86);d=random.uniform(-.42,.42);a=random.uniform(-.28,.28)
 g=grp((-6.3+random.uniform(-.28,.28),-1.02+random.uniform(-.28,.28),1.34),(a,d,0))
 cyl((0,0,h*.5),.06,h,random.choice([gold,red,white,blue]),parent=g);cyl((0,0,h+.116),.06,.23,iv,.01,parent=g);cyl((0,0,h+.25),.015,.052,black,0,parent=g)
# toy and tapes
for i,m in enumerate([red,iv,gold,slate,blue,white]):
 g=grp((5.91,.55,.16+i*.315),(0,0,random.uniform(-.12,.15)))
 box((0,0,0),(2.52,1.57,.31),black,.045,parent=g);box((0,-.788,0),(2.39,.03,.251),m,parent=g)
 txt((0,-.81,0),['SIDE B   //   1984','STEREO    90','DUSK TILL DAWN','LATE CHECKOUT','TIDAL BLUE','MIDNIGHT DRIVE'][i],.2,black if i in (1,2,5) else white,parent=g)
for i in range(6):
 g=grp((3.58+i*.43,2,1.58),(0,.025*i,0))
 box((0,0,0),(.42,1.76,3.17),[black,red,slate,blue,iv,slate][i],.032,parent=g)
 txt((0,-.9,0),['ROBOTICS','ELECTRONICS','SIGNALS','PAPER','SKETCHES','RADIO'][i],.26,white if i!=4 else black,rot=(pi/2,pi/2,0),parent=g)
for a in range(3):
 for j in range(3):
  for k in range(3):
   if not a and not j and not k:rubik=grp((6.24,.28,2.51),(0,0,-.4))
   box(((a-1)*.409,(j-1)*.409,(k-1)*.409),(.399,)*3,random.choice([gold,blue,green,red,iv]),.041,parent=rubik)
# physical Pip
for a in [-1,1]:
 box((4.05+a*.28,-.98,.13),(.33,.58,.26),dark,.079)
 ball((4.05+a*.57,-.99,.58),(.126,.16,.29),gold)
box((4.05,-.98,.56),(.9,.55,.69),iv,.14);disc((4.05,-1.27,.54),.148,.03,red)
box((4.05,-.98,1.31),(1.41,.94,.94),gold,.2)
box((4.05,-1.43,1.31),(1.15,.169,.69),black,.082)
for a in [-1,1]:
 box((4.05+a*.26,-1.526,1.36),(.084,.022,.222),mint,.01)
 disc((4.05+a*.715,-1.08,1.31),.195,.29,red)
wire([(3.94,-1.535,1.25),(4.05,-1.535,1.19),(4.16,-1.535,1.25)],.016,mint)
wire([(4.05,-.98,1.72),(4.21,-.98,2.023)],.034,steel);ball((4.21,-.98,2.05),.117,red)
# clock
for a in [-1,1]:ball((-2.34+a*.41,.46,6.46),.13,dark)
for y,r,m in [(.46,.718,red),(.18,.66,steel),(.139,.619,iv)]:disc((-2.34,y,7.1),r,.53 if m==red else .046,m)
for i in range(12):
 a=i*pi/6;box((-2.34+.53*sin(a),.111,7.1+.53*cos(a)),(.035,.022,.112),black,rot=(0,a,0))
for a,r,m in [(1,.33,black),(-1.92,.44,slate),(.15,.52,red)]:wire([(-2.34,.077,7.1),(-2.34+sin(a)*r,.077,7.1+cos(a)*r)],.025,m)
# window
box((8,4.28,6.32),(6.45,.2,5.36),mat('102250',.0,1,light=.66))
for x in [4.78,9.02,11.2]:box((x,4.05,6.34),(.2,.41,5.54),iv)
for z in [3.61,8.99]:box((8,4.00,z),(6.8,.68,.26),iv)
for i in range(58):disc((random.uniform(5,10),4.145,random.uniform(5.8,8.92)),random.uniform(.006,.027),.01,mint,bev=0)
disc((7.14,4.11,7.27),.63,.032,mat('c6deff',light=2))
lit=mat('ffa66b',light=1.6)
for i in range(11):
 h=random.uniform(.4,2.27);x=5.12+i*.48
 box((x,4,3.74+h/2),(.481,.15,h),random.choice([black,slate,dark]))
 for k in range(int(h/.22)):
  for j in [-1,1]:
   if random.random()<.48:box((x+j*.099,3.91,3.89+k*.21),(.063,.022,.098),random.choice([lit,mint]),0)
exec(open('wall.py').read())
# hardware details 
for i in [-1,1]:
 for j in [1.05,6.008]:
  disc((3.074*i,-.166,j),.052,.026,shadow)
  box((3.074*i,-.181,j),(.065,.009,.01),dark,0,rot=(0,.7*i,0))
for i in range(4):
 box((-2.79+i*.135,-.171,6.054),(.116,.014,.148),[red,gold,green,blue][i],.004,rot=(0,.28,0))
txt((2.37,-.174,6.068),'S T E R E O   •   C R T',.112,slate)
txt((-.13,-.857,.443),'SP',.239,black)
box((-.131,-.89,.235),(.287,.018,.033),amber)
txt((-2.34,.09,6.86),'TICK',.096,black)
for x in [-.1,.1]: disc((x,-.18,1.28),.016,.033,steel)
# display and VU
box((1.86,.71,6.71),(2.32,1.32,.74),dark,.08)
box((1.86,.038,6.71),(2.18,.098,.61),black,.044)
txt((2.34,-.023,6.72),'PLAY',.217,amber)
for j in range(12):
 for k in range(round(2.65+1.59*sin(j*1.5))):
  box((.997+.081*j,-.024,6.54+.068*k),(.061,.028,.044),mint if k<3 else amber,.004)
# moonlight
lamp((5,2.5,7.1),76,'3863ce',2.6,(3,4,7))
# depth pass for dolly-in
s.use_nodes=True
s.view_layers[0].use_pass_z=True
tree=s.node_tree;viewer=tree.nodes.new('CompositorNodeOutputFile')
viewer.base_path=os.getcwd();viewer.file_slots[0].path='depth'
viewer.format.file_format='PNG';viewer.format.color_mode='BW';viewer.format.color_depth='16'
mapper=tree.nodes.new('CompositorNodeMapRange')
mapper.inputs[1].default_value=8;mapper.inputs[2].default_value=24
tree.links.new(tree.nodes['Render Layers'].outputs['Depth'],mapper.inputs[0])
tree.links.new(mapper.outputs[0],viewer.inputs[0])
s.cycles.sample_clamp_indirect=2.0
s.cycles.max_bounces=3
lamp((6.31,2.53,6.31),510,'519cff',3.5,(1,0,1.2));lamp((7,-3,4.7),325,'459eff',4,(2,0,1))
lamp((-6.72,-3,5.18),248,'ffac53',4,(-3,0,3.2));lamp((0,-5,6.3),66,'ffdedc',5,(0,0,2))
lamp((0,-.51,3.6),75,'ff8078',3.67,(0,-3,0));lamp((0,-3.92,1.75),29,'ff8272',2.66,(0,0,3))
lamp((-2,2,8.8),160,'ff9069',3,(-3,2,4))
render((0,-13,4.25),(0,0,3.06),16,1920,1200,24,'desk')
