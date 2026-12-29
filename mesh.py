# Convert the CC0 MakeHuman basemesh head into compact local geometry.
import json
vertices=[];faces=[];ids={};points=[];body=False
for line in open("references/human.obj"):
 if line.startswith("v "):vertices.append([float(i) for i in line.split()[1:]])
 if line.startswith('g '):body=line.strip()=='g body'
 if line.startswith('f ') and body:
  f=[int(i.split('/')[0])-1 for i in line.split()[1:]]
  if min(vertices[i][1] for i in f)<6:continue
  for i in f:
   if i not in ids:
    ids[i]=len(ids);x,y,z=vertices[i];points.extend([round(x*105),round((y-7.2)*105),round((z-.55)*105)])
  for j in range(1,len(f)-1):faces.extend([ids[f[0]],ids[f[j]],ids[f[j+1]]])
print(len(ids),vertices[13606:13608])
json.dump([points,faces],open('face.json','w'),separators=(',',':'))
