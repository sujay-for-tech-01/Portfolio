"""Original short instrumental sessions. Run from project root. Pure synthesis, no samples."""
import numpy as np, subprocess, random
from scipy.signal import sosfilt,butter
from functools import lru_cache
rate=32000
def filt(x,hz,mode='low'):
 return sosfilt(butter(2,hz,btype=mode,fs=rate,output='sos'),x)
def seconds(d): return np.arange(int(rate*d))/rate
def frequency(note):return 440*2**((note-69)/12)
def envelope(t,a,d):
 return np.minimum(t/a,1)*np.exp(-t/d)
def osc(x):return np.sin(2*np.pi*x)
@lru_cache(None)
def pluck(note,voice):
 f=frequency(note);t=seconds(3.9);bass=voice==0;solo=voice==2
 attack=.006 if bass else .002
 v=t*f+.0011*osc(t*4.7)*(1 if not solo else 5)+.018*(1-np.exp(-t*65))
 if bass:
  return (osc(v)+.39*osc(2*v)+.19*osc(3*v)*np.exp(-t*4)+.1*osc(5*v)*np.exp(-t*12))*envelope(t,.006,1.19)
 delay=.0038*osc(t*1.05)
 a=.23 if solo else .16
 parts=0
 for i in range(1,12):
  amp=np.sin(a*i*np.pi)*np.sin(.35*i*np.pi)/i**1.27
  pitch=i*v*(1+.000026*i*i)
  parts+=amp*(osc(pitch)+.34*osc(pitch+.0016*i*f*t+delay*i))*np.exp(-t*(.79 if solo else 1.22)*(.62+.23*i))
 pick=filt(np.random.randn(len(t)),3500)*np.exp(-t*180)*.114
 return filt(np.tanh((parts+pick)*(2.0 if solo else 1.3)),3100 if solo else 4750)*np.minimum(1,t/attack)
@lru_cache(None)
def drum(kind):
 t=seconds(.74);noise=np.random.randn(len(t))
 if kind=='k':return (osc(49*t-1.14*np.exp(-t*52))*np.exp(-t*9.5)+noise*np.exp(-t*200)*.13)
 if kind=='s':return (.52*osc(174*t-.31*np.exp(-t*22))*np.exp(-t*24)+filt(filt(noise,930,'high'),6700)*np.exp(-t*16))*.74
 return filt(noise,6700,'high')*np.exp(-t*(19 if kind=='o' else 64))
# Individual voicings (E bass to high strings), lead phrase, tempo, syncopation
songs=[
('midnight',84,[(28,47,54,55,62,66),(24,43,52,55,59,64),(31,47,50,57,62,67),(26,45,52,54,57,64)],
[[ (0,71,1.4),(1.5,67,.44),(2,66,.6),(2.75,62,.67)],[(.25,64,2.5),(3.5,59,.4)],[(0,62,.65),(.75,67,1.66),(2.75,69,1)],[(.25,66,1.6),(2.5,64,.6),(3.3,62,.51)]],[0,1.5,2.75]),
('tidal',72,[(26,45,54,57,61,64),(33,52,56,59,61,64),(30,49,52,57,61,68),(28,47,54,56,61,64)],
[[(0,69,2.2),(2.67,64,1)],[(0,61,.57),(.66,64,.66),(1.5,68,1.9)],[(0,66,1.7),(2,61,.45),(2.5,64,.41),(3,69,.72)],[(0,68,2.3),(3,66,.44),(3.5,64,.39)]],[0,2.5]),
('late',94,[(33,48,52,55,59,64),(29,48,52,57,60,67),(26,45,50,53,60,64),(28,47,50,56,59,64)],
[[ (.5,64,.43),(1,67,.4),(1.75,69,.37),(2.25,72,1.09)],[(.5,69,.74),(1.5,67,.35),(2,64,.65),(3,60,1)],[(.75,62,.4),(1.25,65,1.35),(3,64,.7)],[(0,59,.62),(.75,62,1.3),(2.5,64,.94)]],[0,1.75,2.5,3.5]),
('dusk',77,[(25,44,52,56,59,63),(32,47,51,56,58,63),(28,47,52,56,59,66),(30,49,54,59,61,66)],
[[(0,64,2.4),(3.33,66,.44)],[(0,63,1.33),(1.5,59,.9),(2.67,56,1.2)],[(.5,59,1),(1.67,64,1),(3,68,.8)],[(0,66,1.75),(2,61,.6),(2.67,63,.6),(3.33,59,.58)]],[0,1.33,3])]
for idx,(name,tempo,voicings,lead,beats) in enumerate(songs):
 random.seed(idx);np.random.seed(idx);beat=60/tempo;N=round(rate*beat*64)
 guitar=np.zeros((N+rate*5,2));rhythm=guitar.copy()
 def mix(time,buf,loud,pan=0,length=None,r=False):
  start=round(time*rate*beat)
  data=buf if not length else buf[:int(length*rate*beat)]
  if length:
   data=data.copy()
   fall=min(int(.073*rate),len(data));data[-fall:]*=np.linspace(1,0,fall)
  (rhythm if r else guitar)[start:start+len(data)] += data[:,None]*(loud*np.array([1-pan,1+pan]))
 for bar in range(16):
  root,*tones=voicings[bar%4];offset=bar*4
  swing=[0,.036,.07,.16][idx]
  for j in range(8):
   d=offset+j*.5+swing*(j%2)
   timbre=[[0,1,3,2,4,2,3,1],[0,2,3,4,1,2,4,2],[0,2,1,4,3,2,4,1],[0,1,2,4,3,1,4,2]][idx]
   if idx!=2 or j not in [0,3,6]:
    mix(d,pluck(tones[timbre[j]],1),random.uniform(.064,.098),-.32,1.85)
   if bar>=2 or j%2==0:mix(d+.011,drum('o' if j==7 and bar%4==3 else 'h'),.026 if j%2 else .041,.26,r=True)
  for j in [[.03,2.66],[0,2.5],[0,1.5,2,3.5],[0,1.67,3]][idx]:
   for i,tone in enumerate(tones[1:]):
    mix(offset+j+i*.023,pluck(tone,1),.048 if idx!=2 else .076,.46,.49 if idx==2 else 1.62)
  for j,timing in enumerate(beats):
   mix(offset+timing,drum('k'),.33 if not j else .26,r=True)
   note=root+(7 if j==1 and bar%2 else 12 if j==2 and bar%3==1 else 0)
   span=(beats+[4])[j+1]-timing
   mix(offset+timing+.012,pluck(note,0),.21,0,span-.06,True)
  for j in [1.018,3.021]:
   if bar or idx!=1:mix(offset+j,drum('s'),.205,-.05,r=True)
  if bar%4==3:
   for j in [3.51,3.76]:mix(offset+j,drum('s'),.058,r=True)
  if bar>=4 and bar not in [10,11]:
   for j,n,span in lead[bar%4]:
    mix(offset+j+.009,pluck(n-12 if bar in [8,9] else n,2),.12,.02,span)
    if bar>=12:mix(offset+j+.055,pluck(n-12,1),.058,-.21,span)
 for part in [rhythm,guitar]:part[:rate*5]+=part[N:]
 wet=guitar[:N].copy()
 for j in range(1,5):
  wet+=np.roll(guitar[:N,::(-1 if j%2 else 1)],round(beat*rate*.75*j),axis=0)*(.26**j)
 for j in range(16):
  wet+=np.roll(guitar[:N,::-1],int(rate*random.uniform(.024,.284)),axis=0)*.032
 output=filt((rhythm[:N]+wet).T,35,'high').T
 arr=np.tanh(output*1.74)
 subprocess.run(['ffmpeg','-loglevel','error','-y','-f','f32le','-ar',str(rate),'-ac','2','-i','-','-b:a','96k','-metadata','title='+name,'public/sound/'+name+'.mp3'],input=arr.astype('<f4').tobytes(),check=True)
 print(name,round(N/rate,1),round(np.std(arr),3),flush=True)
