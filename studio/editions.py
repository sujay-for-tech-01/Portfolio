# Individual cassette J-cards and case lips
foils=[mat(k) for k in ['d3d6ca','555055','997850']]
for id0,f in [('Italic','LiberationSerif-Italic'),('Bold','LiberationSans-Bold'),('Slab','LiberationSerif-Bold'),('Courier','LiberationMono-Bold')]:
 fonts[id0]=b.data.fonts.load('/usr/share/fonts/truetype/liberation/'+f+'.ttf')
for i,(artist,track,font) in enumerate([('NEIL YOUNG','LIVE RUST','Bold'),('THE CHURCH','SEANCE','Sans-Bold'),('BOWIE','HEROES','Italic'),('PINK FLOYD','WISH YOU WERE HERE','Slab'),('RADIOHEAD','THE BENDS','Bold')]):
 g=grp((-5.43+.034*sin(i),1.81,.18+.372*i),(0,0,.19+.047*sin(i*2)),'Tape '+str(i))
 label=[sun,iv,ink,white,mat('ece8db')][i]
 textcol=[coal,walnut,white,coal,mat('bf1917')][i]
 stripe=[coal,red,sun,red,blue][i]
 box((0,0,0),(2.968,1.792,.367),hardware,.045,parent=g)
 box((0,-.909,0),(2.854,.018,.304),label,.009,parent=g)
 for a in [-1,1]:
  box((0,-.913,.159*a),(2.884,.057,.021),steel,.009,parent=g)
  box((1.447*a,-.89,0),(.064,.092,.324),foils[0],.018,parent=g)
  for j in range(4):box((1.445*a,-.942,-.079+.049*j),(.044,.02,.019),slate,.005,parent=g)
 box((-1.222,-.927,0),(.37,.023,.271),stripe,.009,parent=g)
 txt((-1.227,-.949,.048),'TDK' if i%2 else 'SONY',.101,iv,font='Sans-Bold',parent=g)
 txt((-1.221,-.949,-.049),'D90' if i%2 else 'C60',.088,iv,font='Courier',parent=g)
 txt((-.369,-.938,0),artist,.194 if i!=2 else .258,textcol,font=font,parent=g)
 if i==3:
  for j,m in enumerate([red,sun,green,blue]):box((.367,-.944,.079-.041*j),(.18,.015,.032),m,.001,parent=g)
 txt((.792,-.937,.034),track,.072 if i==3 else .11,textcol,font='Bold',parent=g)
 txt((.793,-.937,-.062),'STEREO    •    '+str(9174+i),.055,textcol,font='Courier',parent=g)
 for k in range(9):box((1.169+.023*k,-.949,0),(.012+.007*cos(k*4),.011,.174),textcol,.001,parent=g)
 box((0,0,.173),(2.698,1.529,.03),label,parent=g)
 for j in range(3):box((0,.293+j*.185,.19),(2.678,.18,.016),[tangerine,red,blue][j],parent=g)
collect('Tapes')
# Individual jackets, cloth hinges, gilded titles and printed publisher marks
books=[
 ('DUNE','FRANK HERBERT','1a262c','efa444','Bold',.59,3.88),
 ('1984','ORWELL','ab241e','fff0d4','Courier',.482,3.46),
 ('The Hobbit','J.R.R. TOLKIEN','e0a528','321b19','Slab',.72,3.96),
 ('COSMOS','CARL SAGAN','123842','e5eeec','Sans',.531,3.59),
 ('Frankenstein','MARY SHELLEY','e9d3a8','2a1f20','Italic',.572,3.33),
 ('THE SHINING','STEPHEN KING','241e22','eb6236','Bold',.738,3.93),
 ('THE MARTIAN','ANDY WEIR','c66335','fdf3e9','Sans-Bold',.47,3.6),
 ('Dracula','BRAM STOKER','5c1524','ffdca6','Slab',.602,3.51),
 ('IKIGAI','GARCÍA  MIRALLES','c1dbdc','1a2c2e','Serif',.43,3.27)]
x=3.584
for i,(title,author,base,stamp,font,w,h) in enumerate(books):
 col=mat(base);foil=mat(stamp,.18,.32); d=2.18+.11*sin(i*8)
 lean=-.104 if i==2 else 0
 if i==2:x+=.424
 g=grp((x+w/2,2.61+.145*sin(i*1.9),.006+abs(sin(lean))*w/2),(0,lean,0),'Book '+title)
 box((0,0,h*.499),(w-.078,d-.11,h-.11),vanilla,.018,parent=g)
 for j in range(1,9):box(((w-.114)*(j/9-.5),0,h-.051),(.006,d-.216,.007),shadow,.001,parent=g)
 for a in [-1,1]:
  box((a*(w/2-.019),0,h/2),(.042,d,h),col,.015,parent=g)
  box((a*(w/2-.043),-d/2-.06,h/2),(.011,.012,h-.06),hardware,.003,parent=g)
 box((0,-d/2,h*.5),(w,.158,h),col,.079,parent=g)
 def spine(t,z,size,f,m=foil):
  return txt((0,-d/2-.091,z),t,size,m,rot=(pi/2,pi/2,0),font=f,parent=g)
 for z in ([.113,.148,h-.16,h-.115] if i in [2,4,7] else [.19,h-.084]):
  box((0,-d/2-.08,z),(w*.805,.009,.015),foil,.003,parent=g)
 if i in [1,3,5,8]:
  box((0,-d/2-.082,h-.55),(w*.8,.013,.77),foil,.006,parent=g)
  spine(author,h-.55,.109 if len(author)<10 else .084,'Bold',col)
 else:spine(author,h-.59,.129 if len(author)<12 else .1,'Bold')
 spine(title,h*.478,[.573,.421,.413,.323,.298,.258,.235,.424,.288][i],font)
 if i%3==0:
  for j in range(3):box((0,-d/2-.088,.26+.049*j),(w*.54,.012,.021),foil,.001,parent=g)
 else:
  disc((0,-d/2-.095,.388),w*.186,.022,foil,parent=g)
  txt((0,-d/2-.109,.395),'P' if i%2 else '★',.125,col,font='Serif-Bold' if i%2 else 'Sans',parent=g)
 collect('Book'+str(i));x+=w+.028
# Arching heart leaves, folded midrib and herringbone veins
random.seed(361)
greens=[mat(c) for c in ['15462e','286341','49842f','519a44','275833','668934','89ac46']]
vein=mat('96b953')
def leaf(start,axis,length,width,normal,m,parent=None,veins=False):
 a=Vector(axis).normalized();b0=a.cross(Vector(normal)).normalized();n=b0.cross(a)
 def pos(t,u):
  breadth=width*(max(.00012,sin(t*pi))**.72)*(1.41-.99*t)
  return Vector(start)+length*(t*a+n*(.197*sin(t*pi)-.089*t*t-.072*abs(u)))+b0*(u*breadth)
 ps=[];fs=[]
 for j in range(13):
  for k in range(7):
   ps.append(pos(j/12,k/3-1))
   if k*j:
    ii=len(ps)-1;fs.append((ii-8,ii-7,ii,ii-1))
 o=mesh(ps,fs,m,parent)
 for f in o.data.polygons:f.use_smooth=True
 if veins:
  wire([pos(j/8,0)+n*.008 for j in range(9)],.008,vein,parent=parent)
  for j in range(1,5):
   for k in [-1,1]:wire([pos(j*.144+.155*u,u*k)+n*.009 for u in [0,.3,.76]],.004,vein,parent=parent)
g=grp((-8.927,1.96,1.258),name='Golden pothos')
jade=mat('218477',.14,.24)
cyl((0,0,.568),.651,1.117,jade,.862,.052,parent=g)
for i in range(10):cyl((0,0,.213+i*.076),.696+.0145*i,.024,mat('449384'),bev=.011,parent=g)
cyl((0,0,1.09),.877,.123,iv,bev=.05,parent=g)
cyl((0,0,1.147),.778,.031,walnut,parent=g)
for j in range(21):
 a=j*2.4;d=.5+.565*((j*7)%17)/16;h=1.5+.098*j
 p=(d*cos(a),d*sin(a),h)
 wire([(0,0,1.09),(.49*p[0],.51*p[1],1.08+(h-1.08)*.73),p],.023,greens[2],parent=g)
 leaf(p,(cos(a),sin(a),-.69 if j<14 else .631),1.05+.27*sin(j),.396,(.4,-.86,1),greens[j%7],g,True)
collect('Succulent')
# four split tiles with a live local time overlay in the browser
g=grp((-5.666,1.597,1.871),(0,0,.24),'Walnut clock')
box((0,0,.574),(2.58,1.028,1.117),mat('8d3b19'),.169,parent=g)
box((0,-.449,.574),(2.48,.177,1.012),brass,.085,parent=g)
box((0,-.498,.574),(2.408,.139,.948),coal,.069,parent=g)
for i in range(4):
 for j in [-1,1]:
  box(((i-1.5)*.543+.051*(-1 if i<2 else 1),-.564,.574+.193*j),(.51,.067,.374),mat('28222a' if j<0 else '3a3335'),.03,parent=g)
for a in [-1,1]:
 cyl((a*.866,.017,.027),.128,.054,ink,parent=g)
 cyl((a*1.257,0,.51),.21,.169,brass,rot=(0,pi/2,0),parent=g)
box((0,0,1.169),(.904,.312,.127),brass,.061,parent=g)
collect('Clock')
