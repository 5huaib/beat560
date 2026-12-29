import xml.etree.ElementTree as ET,json
r=ET.parse('map.osm')
p={n.get('id'):(round((float(n.get('lon'))-77.566)*108500,1),round((12.941-float(n.get('lat')))*111200,1)) for n in r.findall('node')}
def tags(n):return {t.get('k'):t.get('v') for t in n.findall('tag')}
build=[]
for n in r.findall('way'):
 t=tags(n);a=[p[x.get('ref')] for x in n.findall('nd')]
 if 'building'in t:build.append(a)
 if 'Bull Temple Road'==t.get('name') or 'BMS College of Engineering'==t.get('name'):print(t.get('lanes'),a[:30])
for n in r.findall('node'):
 if tags(n).get('barrier')=='gate':print('gate',p[n.get('id')])
json.dump(build,open('build.json','w'));print(len(build))
