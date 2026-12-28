import gzip,json,struct
from pathlib import Path
src=Path('studio/base-room.bin')
buf=bytearray(gzip.decompress(src.read_bytes()))
i=4+int.from_bytes(buf[:4],'little')
jackets=['1a262c','ab241e','e0a528','123842','e9d3a8','241e22','c66335','5c1524','c1dbdc']
cloth=['143648','bb3021','f3b93f','156356','efd6a3','191e32','ac4421','681632','add8d0']
for name,n,m in json.loads(buf[4:i]):
 if name.startswith('Drape'):
  for j in range(i,i+n*20,20):
   x=struct.unpack_from('<h',buf,j)[0]
   x=1640+(x-1640)*(10640-1640)/7120 if name=='DrapeR' else 1720+(x-1720)*(1720+7330)/8650
   struct.pack_into('<h',buf,j,round(x))
 if name.startswith('Book'):
  k=int(name[4:])
  for j in range(i,i+n*20,20):
   rgb=buf[j+9:j+12].hex()
   if rgb==jackets[k]:
    buf[j+9:j+12]=bytes.fromhex(cloth[k]);buf[j+14]=12
   elif rgb not in ['897d70','292b24','f9d9a1']:
    buf[j+12]=15;buf[j+14]=13
 i+=20*n+4*m
Path('public/room.bin').write_bytes(gzip.compress(buf,mtime=0))
