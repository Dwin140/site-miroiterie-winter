# Construit /villes-idf.json (réservation en ligne) : les 1 266 communes d'Île-de-France avec leur code postal
# et la distance à vol d'oiseau depuis Rosny-sous-Bois (km). Paris est découpé en 20 arrondissements (même distance).
# Sources (à télécharger dans le dossier courant avant de lancer) : paquet npm @etalab/decoupage-administratif
# (package/data/communes.json) et les contours des communes de github.com/gregoiredavid/france-geojson (c<dep>.json).
# Lancement : python3 construire_villes_idf.py (puis copier villes.json vers /villes-idf.json en découpant Paris).
import json,glob,math
E={c['code']:c for c in json.load(open('package/data/communes.json')) if c.get('region')=='11' and c.get('type')=='commune-actuelle'}
def cent(g):
    polys=g['coordinates'] if g['type']=='MultiPolygon' else [g['coordinates']]
    A=X=Y=0
    for p in polys:
        r=p[0]
        for (x1,y1),(x2,y2) in zip(r,r[1:]):
            f=x1*y2-x2*y1;A+=f;X+=(x1+x2)*f;Y+=(y1+y2)*f
    return X/(3*A),Y/(3*A)
C={}
for f in glob.glob('c*.json'):
    for ft in json.load(open(f))['features']:
        C[ft['properties']['code']]=cent(ft['geometry'])
R=C['93064']
def km(p):
    dx=(p[0]-R[0])*math.cos(math.radians(48.87))*111.32;dy=(p[1]-R[1])*110.57
    return math.hypot(dx,dy)
out=[]
miss=[k for k in E if k not in C]; print('miss',len(miss),miss[:5])
for k,c in E.items():
    if k not in C: continue
    out.append([c['nom'],c['codesPostaux'][0] if k!='75056' else '75000',round(km(C[k]),1)])
out.sort(key=lambda x:x[0])
json.dump(out,open('villes.json','w'),ensure_ascii=False,separators=(',',':'))
d={o[0]:o[2] for o in out}
for n in ['Rosny-sous-Bois','Montreuil','Paris','Massy','Saint-Germain-lès-Arpajon','Versailles','Fontainebleau','Noisy-le-Grand','Bobigny','Cergy','Provins','Rambouillet','Étampes','Argenteuil','Créteil','Boulogne-Billancourt']:
    print(n,d.get(n))
print(max(o[2] for o in out))
