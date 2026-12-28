"""Coordenadas de carácter en las transcripciones de diseño fijo de Poppler."""
import re,json
from pathlib import Path
def lines(f):
 return Path('ref/baremos/'+f+'.txt').read_text().split('\n')
ids=[14,15,*range(18,27),30,32,35,36,41,42,45,51,52,53,58,59,62,69,70,72,73,74,80,81,85,86,101,102,103,104,112,113,114,117,118,123,124,150,151,152,153,156,161,162,164,166,167,168]
from PIL import Image
# filas entre las líneas horizontales de cada tabla
blocks=[[2,3,2,4,2,4,1,3,3,4,5,4,3,2,2,5,6],
 [3,2,2,3,2,4,1,6,1,6,4,2,7,9,11,2,9,3],
 [4,4,1,3,3,3,3,1,2,10,10,2,1,2,4,1,2,4,2,1,2,1,2]]
def extract(f):
 short=f=='menos50E'
 l=lines(f)
 out=[]
 for page in ([0] if short else [1,2]):
  a=Image.open(f'ref/baremos/{f}-{page or 1}.png').convert('L')
  x,end,first=[(174,437,141),(160,395,133),(193,429,134)][page]
  ys=[y for y in range(first,775) if sum(a.getpixel((i,y))<180 for i in range(x,end))>(end-x)*.8]
  rows=[]
  for top,bottom,k in zip(ys,ys[1:],blocks[page]):
   assert 7<(bottom-top)/k<12,(f,top,bottom,k)
   rows.extend(top+(i+.5)*(bottom-top)/k for i in range(k))
  for i,n in enumerate(ids):
   if page and (n>100)!=(page==2):continue
   y=round(rows[i if short else n-(11 if page==1 else 101)])
   s=l[i+12 if short else n]
   vals=[int(m[0]) for m in re.finditer(r'\d+',s) if m.start()>50]
   # Centros de las columnas de P5 a P95 en el PNG
   xs=[250,264,277,291,304,318,332,346,360,374,388,401,415,429] if short else [v+(33 if page==2 else 0) for v in [234,247,260,275,290,304,318,331,346,360,381]]
   filled=[sum(a.getpixel((u,v))<210 for u in range(c-5,c+5) for v in range(y-3,y+3))>=4 for c in xs]
   cuts=[]
   for start in ([0,4,11] if short else [0,3,8]):
    count=sum(filled[start:])
    cuts.append(vals[-count] if count and count<=len(vals) else None)
   out.append(cuts)
 return out
files=['menos50E','ec2n','ec4n','ec3n']
data=[extract(f) for f in files]
for i,r in enumerate(zip(*data)): print(i,lines(files[0])[12+i].strip()[:15].strip(),*r)
