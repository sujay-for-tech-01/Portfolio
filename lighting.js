// Colour-managed lighting on Blender meshes. The per-vertex occlusion belongs
// to each individual object, while the two shadow cameras follow the room.
export const vertexShader=`
attribute vec4 pigment;
attribute vec3 finish;
varying vec4 color0;
varying vec3 world,normalW,properties;
varying vec2 stamp;
void main(){
 vec4 p=modelMatrix*vec4(position,1.);
 world=p.xyz;
 normalW=mat3(modelMatrix)*normal;
 properties=finish;
 stamp=uv;
 color0=pigment;
 gl_Position=projectionMatrix*viewMatrix*p;
}`
export const fragmentShader=`
uniform float lamp, daylight;
uniform vec4 contactBoxes[24];
float floorAO(vec2 p) {
 float fade=1.;
 for (int i=0;i<24;i++){
  vec4 box=contactBoxes[i];
  vec2 d=max(abs(p-box.xy)-box.zw*.81,0.);
  float d2=dot(d,d);
  fade*=1.-.57*exp(-d2*5.5)-.24*exp(-d2*51.);
 }
 return fade;
}
uniform vec3 bulb;
uniform mat4 sunVP,topVP;
uniform sampler2D art, sunMap,topMap;
varying vec4 color0;
varying vec3 world,normalW,properties;
varying vec2 stamp;
float sat(float a){return clamp(a,0.,1.);}
float lobe(float x,float p){return pow(sat(x),p);}
float h(vec2 p){vec3 a=fract(p.xyx*vec3(.1031,.103,.0973));a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
float noise(vec2 p){
 vec2 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);
 return mix(mix(h(i),h(i+vec2(1,0)),u.x),mix(h(i+vec2(0,1)),h(i+vec2(1)),u.x),u.y);
}
float cloud(vec2 p){
 float n=0.;float s=.58;
 for(int i=0;i<5;i++){n+=s*noise(p);s*=.48;p=p*2.031+vec2(3.6,23.);}
 return n;
}
vec3 sky(vec2 p){
 float z=smoothstep(2.,12.4,p.y);
 vec3 c=mix(vec3(1.,.35,.14),vec3(1.35,.52,.193),smoothstep(1.4,3.9,p.y));
 c=mix(c,vec3(.139,.669,1.53),smoothstep(3.6,6.47,p.y));
 float field=cloud(p*vec2(.41,1.14)+vec2(4.32,1.72))-.084*z;
 float density=smoothstep(.506,.637,field);
 vec3 cumulus=mix(vec3(2.9,1.89,1.25),vec3(1.24,.69,.61),smoothstep(.54,.766,field));
 c=mix(c,cumulus,.82*density);
 float r=length(p-vec2(3.72,5.66));
 return c+vec3(1.,.58,.18)*(.04+2.5/(r*r+.32))+vec3(4.,4.,2.)*(1.-smoothstep(.627,.659,r));
}
float shadow(vec4 q,sampler2D tex,float width,float bias){
 vec3 p=(q.xyz/q.w)*.5+.5;
 if(any(greaterThan(abs(p.xy-.5),vec2(.496))))return 1.;
 float sum=0.;
 for(int i=0;i<12;i++){
 float v=float(i)+.5;
 vec2 offset=vec2(sin(v*2.4),cos(v*2.4))*sqrt(v/12.)*width;
 float z=texture2D(tex,p.xy+offset).x;
 sum+=smoothstep(-.00044,.00064,z+bias-p.z);
 }
 return sum/12.;
}
void main(){
 vec3 p=world,N=normalize(normalW),V=normalize(cameraPosition-p);
 if(dot(N,V)<0.)N=-N;
 float metal=properties.x,rough=properties.y,m=floor(properties.z+.5);
 vec3 alb=pow(color0.rgb,vec3(2.2));
 float ao=color0.a;
 if(m==1.){
 vec2 w=p.xz+vec2(0.,p.y*.5);
 float fiber=w.y*22.+1.6*noise(w*vec2(.33,1.4))+.23*sin(w.x*2.77);
 alb*=.71+.22*noise(vec2(w.x*.86,fiber*4.))+.11*sin(fiber*3.)+.07*sin(fiber*5.3);
 }
 if(m==3.)alb=pow(texture2D(art,stamp).rgb,vec3(2.2));
 vec3 L=normalize(vec3(.67,.77,-.961));
 float ndl=max(0.,dot(N,L));
 float shade=shadow(sunVP*vec4(p+.024*N,1.),sunMap,.00183,.00053);
 float occ=shadow(topVP*vec4(p+N*.014,1.),topMap,.006,.00096);
 float horizon=sat(.53+.51*N.y);
 vec3 fill=mix(vec3(.135,.044,.045),vec3(.223,.257,.43),horizon);
 vec3 honey=vec3(1.,.518,.154);
 float ndv=max(0.,dot(V,N));
 float rim=lobe(1.-ndv,3.);
 float above=sat(.55+.32*p.y);
 float gate=smoothstep(-4.42,-3.74,p.x+(.67/.961)*(p.z+4.6))*(1.-smoothstep(6.9,7.35,p.x+(.67/.961)*(p.z+4.6)));
 vec3 D=bulb-p;
 float dist=dot(D,D);
 vec3 B=normalize(D+.0001);
 float pool=lamp*(.21+smoothstep(-.1,.46,B.y)*1.21);
 float power=pool*23./(1.+dist);
 float scr=1./(1.+dot((p-vec3(0.,4.15,1.13))*vec3(.37,.67,1.),(p-vec3(0.,4.15,1.13))*vec3(.37,.67,1.)));
 vec3 glow=vec3(.439,.773,.156)*scr*scr*.68;
 float key=daylight*shade*(.16+.84*gate);
 vec3 ambient=fill*(.43+.51*occ)+vec3(.106,.063,.079)*max(0.,N.z)+vec3(.26,.113,.044)*lamp+glow;
 float right=smoothstep(-8.,.1,p.x);
 ambient=mix(vec3(.029,.029,.063)+glow+.55*lamp*vec3(.345,.166,.059),ambient,daylight);
 ambient+=daylight*(vec3(.17,.098,.024)+vec3(.438,.274,.087)*right+vec3(.19,.141,.031)*horizon)*(.22+.78*occ);
 vec3 lighting=ambient*(.85+.15*shade)+honey*(key*7.45*ndl+power*(.126+.861*max(dot(N,B),0.)));
 lighting+=vec3(.756,.396,.137)*lamp*max(.0,dot(N,normalize(vec3(.7,.8,.48))));
 vec3 spec=mix(vec3(.052),alb,metal);
 vec3 reflection=reflect(-V,N);
 float windowLit=smoothstep(.29,.9,-reflection.z)*smoothstep(-.4,.14,reflection.y);
 float strip=lobe(dot(reflection,normalize(vec3(-.55,.771,.42))),19.);
 vec3 gleam=vec3(.65,.78,1.)*(.051+strip*4.91+smoothstep(.78,.99,reflection.y)*.78)+vec3(1.,.75,.39)*windowLit*2.7;
 gleam*=.14+.86*daylight;
 gleam+=vec3(1.,.59,.21)*(.075+lamp*.44)*lobe(dot(N,normalize(V+B)),24.)*65./(1.+dist);
 gleam+=honey*key*11.*lobe(dot(normalize(L+V),N),mix(143.,13.,rough));
 vec3 color=alb*lighting*(1.-metal*.75);
 color+=gleam*spec*(1.09-rough)+rim*vec3(.08,.056,.029)*above;
 color*=ao*(.54+.46*occ);
 if(m==3.)color+=alb*(.12+.88*daylight)*vec3(.42,.325,.234);
 if(m==11.)color=alb*vec3(2.3,2.05,.72)*(.74+.52*horizon)+vec3(.183,.11,.028)*max(dot(N,L),0.);
 if(m==9.||m==10.){
  float warp=cos(216.*p.x)*.023+sin(276.*p.y)*.016;
  float trim=step(.45,cos(37.*(p.y-4.15)))*(1.-smoothstep(.132,.152,abs(p.y-4.25)));
  float hem=1.-smoothstep(.0,.09,abs(p.y-4.385));
  float litFold=clamp(.16+.31*N.z+.34*N.x+1.9*(p.z+3.52),.031,1.);
  vec3 fabric=mix(vec3(.84,.284,.082),vec3(1.,.776,.352),max(trim,hem));
  color=fabric*(litFold+.042+warp)*(.18+daylight*1.16+lamp*.42)+vec3(.017,.025,.04);
 }
 if(m==12.){float y=p.y;float foil=1.-smoothstep(.008,.018,min(abs(y-.64),abs(y-.697)));color*=.86+.17*noise(p.xy*112.);color=mix(color,vec3(.87,.49,.18)*(.13+.54*daylight+.51*lamp),foil*.82);}
 if(m==13.)color+=alb*(.31*daylight+.19*lamp+.04);
 if(m==2.)color=sky(p.xy);
 if(m==4.)color=alb*2.42;
 if(m==5.)color=color*vec3(.107,.746,.533)+vec3(.0,.156,.049)*(.26+lamp)*(.4+.84*max(0.,1.-N.y))+vec3(.79,1.,.895)*lobe(dot(reflection,normalize(vec3(-.32,.941,-.15))),36.);
 if(m==7.)color+=lamp*vec3(5.,3.13,1.4);
 if(m==6.)color+=alb*honey*.81;
 if(m==14.){
  float rib=abs(stamp.x-.5);
  float vein=1.-smoothstep(.006,.032,rib);
  float detail=.065*noise(stamp*65.)+.083*lobe(cos((stamp.y-rib*.43)*44.),10.);
  float translucency=.21+.79*shade;
  color=alb*(vec3(.26,.43,.37)+vec3(1.44,1.07,.35)*translucency*(.44+.95*abs(dot(N,L)))+detail);
  color+=vec3(.19,.137,.019)*(vein*.54+rib*rim)*translucency;
 }
 // Backlight in the window recess, and narrow sunbeams through the frame.
 vec2 glass=p.xy+vec2(-.26,.24)*(p.z+4.);
 float haze=max(.0,1.-.21*length((glass-vec2(3.37,6.18))*vec2(.83,.94)));
 float beam=p.x-.761*p.y+.33*p.z;
 float rays=lobe(cos(beam*2.55),12.)*.38+lobe(cos(beam*4.04+.56),11.)*.28+lobe(cos(beam*1.79),3.)*.54;
 color+=vec3(1.,.499,.149)*daylight*haze*(.156+.32*rays);
 color+=vec3(1.,.71,.42)*daylight*rays*.104*smoothstep(-2.,2.,p.y)*smoothstep(-6.,1.,p.x)*(1.-smoothstep(1.,4.,p.z));
 if(m==1.&&p.y<.005)color*=floorAO(p.xz);
 if(p.y<.62&&p.y>.004)color*=.51+.49*smoothstep(.01,.62,p.y);
 if(m!=2.)color*=mix(.68,1.,smoothstep(-11.,-4.,p.x));
 float vignette=smoothstep(3.,11.,length((p-vec3(0.,4.,0.)).xy));
 color*=mix(1.,.45,vignette);
 if(m==8.)color+=honey*(.34*lobe(cos(atan(N.x,N.z)*8.),13.)+.077);
 if(m!=2.&&m!=4.)color*=mix(vec3(.979,.913,.827),vec3(1.05,1.,.95),lamp);
 if(m!=2.&&m!=4.&&m!=9.&&m!=10.)color+=lamp*vec3(1.,.42,.126)*.287/(.41+dist);
 if(m==2.)color*=1.34;
 if(m==5.)color*=vec3(.66,1.88,1.22);
 if(m==1.)color*=1.06;
 if(m==0.&&alb.g>alb.r*1.4)color*=vec3(1.47,1.87,1.29);
 if(m==8.)color*=1.33;
 vec3 outCol=1.-exp(-color*1.12);
 gl_FragColor=vec4(pow(max(vec3(0.),outCol),vec3(.458)),1.);
}`
