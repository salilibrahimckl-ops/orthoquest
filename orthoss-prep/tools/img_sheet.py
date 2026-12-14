# Makes 2x2 contact sheets of /tmp/imgdl/picked.json images (/tmp/imgdl/sheet_NN.jpg) so they can be viewed 4 at a time.
import json
from PIL import Image,ImageDraw
p=json.load(open('/tmp/imgdl/picked.json'));items=list(p.items());json.dump([[k,v['file'],v['cat']] for k,v in items],open('/tmp/imgdl/order.json','w'))
for s in range(0,len(items),4):
    W=Image.new('RGB',(840,840),'white');d=ImageDraw.Draw(W)
    for j,(k,v) in enumerate(items[s:s+4]):
        im=Image.open(v['file']).convert('RGB');im.thumbnail((410,395));x=(j%2)*420+5;y=(j//2)*420+20;W.paste(im,(x,y));d.text((x,y-16),f"#{s+j} {v['cat'][:45]}",fill='red')
    W.save(f'/tmp/imgdl/sheet_{s//4:02d}.jpg',quality=80)
print(len(items),'images; view /tmp/imgdl/sheet_*.jpg; index -> /tmp/imgdl/order.json')
