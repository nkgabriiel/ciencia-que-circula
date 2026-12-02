"""Build the original pixel sprites used by Trilha da Luz (Pillow)."""
from pathlib import Path
import math
import random
import re
from PIL import Image, ImageDraw
from characters import generate as make_characters, WIDTH as CHARACTER_WIDTH, HEIGHT as CHARACTER_HEIGHT

ROOT = Path(__file__).resolve().parents[1]
TILE = 16
MAP = re.findall(r'^  "([TgcpW=]+)",$', (ROOT / 'rules/expedition.lua').read_text(), re.M)
WIDTH, HEIGHT = len(MAP[0]) * TILE, len(MAP) * TILE
ASSETS = ROOT / 'assets'
rng = random.Random(48)


def box(d, x, y, w, h, color):
    d.rectangle((x, y, x + w - 1, y + h - 1), fill=color)


def line(d, points, color, width=1):
    d.line(points, fill=color, width=width)


def tree(d, x, y, variant=0):
    """Three canopy silhouettes with lit leaves and a shaded southern edge."""
    palette = [
        ('#294d3b','#467355','#6f9a62','#a0bc70'),
        ('#2d5444','#4e8161','#7fa86c','#acc780'),
        ('#2c5147','#477469','#68a18c','#8db39a'),
    ]
    ink, mid, light, highlight = palette[variant]
    d.ellipse((x+2,y+11,x+22,y+19),fill='#708655')
    box(d,x+9,y+10,3,9,'#665e45')
    box(d,x+10,y+11,1,7,'#a18b63')
    shapes = [
        [(0,10),(2,6),(5,5),(7,1),(13,0),(15,3),(18,5),(19,9),(21,12),(18,16),(12,17),(8,18),(3,16),(1,14)],
        [(0,11),(2,8),(4,8),(4,4),(8,1),(12,2),(14,0),(18,2),(19,5),(22,7),(23,13),(19,17),(15,19),(11,17),(8,19),(3,17)],
        [(2,12),(4,8),(6,6),(7,1),(11,-1),(14,1),(15,4),(19,6),(18,9),(21,12),(17,17),(7,18),(3,16)],
    ]
    d.polygon([(x+dx,y+dy) for dx,dy in shapes[variant]],fill=ink)
    crowns = [(4,9,6,5),(7,3,8,7),(12,5,7,5),(13,10,7,4),(7,10,6,4)]
    for cx,cy,w,h in crowns:
        d.ellipse((x+cx-1,y+cy-1,x+cx+w,y+cy+h+2),fill=mid)
        d.ellipse((x+cx,y+cy,x+cx+w-1,y+cy+h),fill=light)
        box(d,x+cx+2,y+cy+1,max(2,w-4),1,highlight)
        box(d,x+cx+1,y+cy+2,1,1,highlight)
    box(d,x+7,y+15,8,1,mid)


image = Image.new('RGB',(WIDTH,HEIGHT),'#a4c381')
d = ImageDraw.Draw(image)
for ty,row in enumerate(MAP):
    for tx,tile in enumerate(row):
        x,y=tx*TILE,ty*TILE
        if tile == 'W' or tile == '=':
            box(d,x,y,16,16,'#689a94')
            if tx == 15:
                box(d,x,y,3,16,'#e2d4a3')
                box(d,x+3,y,3,16,'#8ab0a1')
                box(d,x+5,y,2,16,'#548982')
            if tx == 17:
                box(d,x+12,y,4,16,'#e2d4a3')
                box(d,x+10,y,2,16,'#8ab0a1')
            for _ in range(9):
                dx,dy=rng.randrange(1,14),rng.randrange(16)
                box(d,x+dx,y+dy,min(16-dx,rng.randint(1,5)),1,rng.choice(('#84b1a6','#a4c8b4','#598982','#75a89e')))
            continue
        if tile == 'T':
            box(d,x,y,16,16,'#678d64')
        else:
            box(d,x,y,16,16,rng.choice(('#a5bf7e','#a9c383','#adc786','#a7c181')))
        for _ in range(7):
            dx,dy=rng.randrange(16),rng.randrange(16)
            box(d,x+dx,y+dy,1,1,rng.choice(('#a0b978','#91ab72','#b9ce8d','#bfd598')))
        if tile != 'p':
            for _ in range(2):
                dx,dy=rng.randrange(2,14),rng.randrange(2,14)
                line(d,[(x+dx-1,y+dy-1),(x+dx,y+dy),(x+dx+1,y+dy-2)],'#8eab69')

# Broad, quantized pools of light keep the path edges crisp and the clearing bright.
for y in range(HEIGHT):
    for x in range(WIDTH):
        tile = MAP[y//TILE][x//TILE]
        if tile not in 'gc':
            continue
        morning = max(0, 1-((x-165)/136)**2-((y-85)/90)**2)
        clearing = max(0, 1-((x-348)/65)**2-((y-113)/91)**2)
        shade = max(0, 1-((x-203)/50)**2-((y-172)/51)**2)
        light = round(max(clearing,morning)*6) * 4
        cool = round(shade*6) * 3
        red,green,blue = image.getpixel((x,y))
        image.putpixel((x,y),(min(255,red+light-cool),min(255,green+light//2-cool//2),blue-light//5))

# One continuous trail. Rounded transitions are built from the walkable tiles.
for ty,row in enumerate(MAP):
    for tx,tile in enumerate(row):
        if tile!='p':
            continue
        x,y=tx*16,ty*16
        for dx,dy,length,breadth in [(1,3,14,10),(3,1,10,14)]:
            box(d,x+dx,y+dy,length,breadth,'#d5c18d')
        box(d,x+3,y+3,10,10,'#ead6a3')
        for dx,dy,ww,hh in [(0,-1,10,4),(0,1,10,4),(-1,0,4,10),(1,0,4,10)]:
            if 0<=ty+dy<len(MAP) and 0<=tx+dx<len(row) and MAP[ty+dy][tx+dx] in 'p=':
                box(d,x+(0 if dx<0 else 12 if dx>0 else 3),y+(0 if dy<0 else 12 if dy>0 else 3),ww,hh,'#ead6a3')
        for _ in range(9):
            dx,dy=rng.randrange(3,13),rng.randrange(3,13)
            box(d,x+dx,y+dy,rng.choice((1,2)),1,rng.choice(('#d9c397','#efdcb0','#ddc795','#f1dfb3')))

for ty,row in enumerate(MAP):
    for tx,tile in enumerate(row):
        if tile=='T':
            tree(d,tx*16-4+(tx%3),ty*16-6+(ty*tx)%3,(tx*7+ty*2)%3)
        if tile=='g' and rng.random()<.32:
            x,y=tx*16+rng.randrange(4,11),ty*16+rng.randrange(3,12)
            if rng.random()<.57:
                box(d,x,y,1,4,'#698b59')
                box(d,x-1,y,3,2,rng.choice(('#f5e4ac','#dfa885','#e5bc7f')))
                box(d,x,y+1,1,1,'#f3e6ae')
            else:
                box(d,x,y+3,6,2,'#8ca46c')
                d.polygon([(x,y+3),(x+2,y),(x+4,y),(x+6,y+3)],fill='#c0b796')
                box(d,x+2,y+1,2,1,'#e1d1a7')

# Prominent walkable thresholds, boardwalk shadows, and colored trail signs.
for x,y,color in [(119,112,'#d3be91'),(119,117,'#d9c495'),(119,122,'#e5d1a1'),(119,127,'#d0b689')]:
    box(d,x-5,y,13,4,'#b4a479')
    box(d,x-5,y,12,2,color)
for x,y in [(211,136),(222,136),(232,136),(291,136),(301,136)]:
    box(d,x-3,y+3,8,4,'#9b9b70')
    box(d,x-4,y,8,5,'#b6ab82')
    box(d,x-3,y,5,1,'#cebd8e')
for x,y in [(30,178),(228,123),(305,110)]:
    box(d,x+1,y+4,2,10,'#766449')
    box(d,x-4,y,12,7,'#705a43')
    box(d,x-3,y+1,10,4,'#d7a36f')
    box(d,x-1,y+2,5,1,'#f1d4a2')

# Bridge and edge posts.
box(d,237,134,52,11,'#845b44')
box(d,237,131,52,11,'#c59b67')
for x in range(239,288,5):
    box(d,x,132,1,9,'#805b46')
    box(d,x+1,133,2,6,'#d9ad76')
for x in (238,252,273,286):
    for y in (129,143):
        box(d,x,y,3,5,'#694e40')
        box(d,x,y,3,1,'#e1b180')

# Station benches, potted specimens and patch markers. Schematic pixel foliage.
def station(tx,ty,kind):
    x,y=tx*16,ty*16
    box(d,x-1,y+12,18,4,'#83995f')
    if kind in ('leaf','sun','shade'):
        d.polygon([(x+1,y+9),(x+3,y+4),(x+12,y+4),(x+15,y+8),(x+12,y+11),(x+2,y+11)],fill='#6f7250')
        box(d,x+2,y+7,12,4,'#d6c290')
        box(d,x+3,y+6,10,2,'#f1dcaa')
    else:
        box(d,x-2,y+9,20,5,'#765c40')
        box(d,x,y+12,2,5,'#665340')
        box(d,x+14,y+12,2,5,'#665340')
        box(d,x-2,y+6,20,5,'#c99c63')
        box(d,x+2,y+1,12,9,'#528377')
        box(d,x+3,y+2,10,6,'#c6e1cb')
        box(d,x+5,y+4,6,2,'#6c9c8b')

for x,y,kind in [(2,8,'leaf'),(7,11,'leaf'),(12,10,'shade'),(21,6,'sun'),(21,10,'viewer')]:
    station(x,y,kind)

# A few hand placed shade trees and reeds preserve the trail silhouette.
for x,y,v in [(194,143,2),(202,147,2),(302,38,1),(338,36,1),(311,177,0),(275,162,2),
              (14,155,1),(31,186,0),(208,183,1),(6,123,2),(21,99,1)]:
    tree(d,x,y,v)
for x,y in [(238,53),(281,101),(237,179),(279,188),(239,101),(280,55)]:
    for dx,dy in [(0,0),(2,-3),(4,1)]:
        box(d,x+dx,y+dy,1,5,'#6b9270')
        box(d,x+dx,y+dy-2,1,2,'#a9a772')

# Small terrain vignettes place warm meadow light beside the cool stream.
# The plants in the map are schematic scenery; the herbarium uses photographs.
for x,y,pattern in [(94,56,0),(71,76,1),(169,77,1),(200,53,0),(209,104,2),
                    (310,58,2),(319,152,1),(339,100,0),(225,203,0),(76,185,2)]:
    palettes=[('#657d58','#8aa65f','#c3bb77'),('#4e7770','#70a18b','#b9c08d'),
              ('#756f4c','#ae9d60','#dfbe79')]
    dark, body, lit=palettes[pattern]
    for dx,dy,size in [(-9,0,5),(-3,-5,7),(4,-6,6),(7,0,5),(-1,3,7)]:
        d.polygon([(x+dx-3,y+dy+2),(x+dx,y+dy-size),(x+dx+size-2,y+dy-2),
                   (x+dx+size,y+dy+2)],fill=dark)
        d.line((x+dx+1,y+dy-1,x+dx+size-3,y+dy-2),fill=body,width=2)
        box(d,x+dx+1,y+dy-3,2,1,lit)
for x,y in [(55,76),(65,83),(174,104),(219,152),(301,124),(322,102),(346,158)]:
    box(d,x,y+2,5,2,'#829062')
    d.polygon([(x,y+2),(x+1,y),(x+4,y),(x+5,y+2)],fill='#c1bc9b')
    box(d,x+1,y,3,1,'#d4c7a5')
# A bank shadow connects water and woodland. Reflections have broken edges.
for y in range(32,210):
    if 127<=y<153:
        continue
    d.point((241+(y//7)%3,y),fill='#74a899')
    d.point((287-(y//11)%3,y),fill='#d1c79f')
for x,y,w in [(254,64,9),(272,78,6),(260,94,15),(250,163,9),(269,177,13),(256,199,7)]:
    box(d,x,y,w,1,'#b5ccc0')
    box(d,x+2,y+2,max(2,w-4),1,'#87b0a3')
image.save(ASSETS/'trail-map.png',optimize=True)

# The coordinates correspond to tiles 5..9, 3..6 in the expedition.
# Both frames are authored at map resolution. The front threshold is centered
# on the door tile, while the cutaway gives the bench and the player room.
CW, CH = 5*TILE, 4*TILE
cabin = Image.new('RGBA', (CW*2, CH))

def cabin_frame(opened):
    frame = Image.new('RGBA', (CW, CH))
    c = ImageDraw.Draw(frame)
    c.polygon([(1,51),(9,35),(68,35),(78,51),(76,58),(62,62),(11,62)], fill='#475f4a65')
    # Stone foundation and front sill.
    box(c,5,34,70,24,'#4f5050')
    box(c,7,36,66,19,'#9b977d')
    for x in range(8,71,7):
        box(c,x,53,5,4,'#adb098' if x%2 else '#c4baa0')
        box(c,x+1,54,3,1,'#cec7ac')
    box(c,31,52,18,12,'#806f57')
    box(c,32,53,16,10,'#b9a783')
    for y in (55,58,61):
        box(c,32,y,16,1,'#e2c997')
    if opened:
        box(c,2,20,76,9,'#3e5051')
        box(c,5,23,70,30,'#b99a71')
        for iy,y in enumerate(range(24,54,5)):
            box(c,6,y,68,4,'#dfc695' if iy%2 else '#d0b284')
            for x in range(9+(iy%2)*6,73,12):
                box(c,x,y,1,4,'#b99b75')
        box(c,5,24,3,30,'#54615a')
        box(c,72,24,3,30,'#52615c')
        box(c,5,23,70,2,'#93a394')
        box(c,7,27,66,13,'#635045')
        box(c,8,26,64,11,'#ac7752')
        box(c,9,27,62,2,'#dfb482')
        box(c,30,28,24,11,'#36615a')
        box(c,31,28,22,1,'#8eb6a0')
        box(c,34,29,16,7,'#8dbaa5')
        box(c,35,30,12,5,'#adceb4')
        box(c,36,30,10,1,'#d9e1b5')
        for x,color in [(9,'#76935b'),(23,'#ad9368'),(67,'#a8c5bf')]:
            box(c,x,34,3,4,color)
        box(c,32,50,16,8,'#b17653')
        box(c,34,51,12,8,'#cf9c6e')
    else:
        box(c,5,28,70,28,'#614e44')
        box(c,7,31,66,22,'#be8e65')
        box(c,7,31,66,3,'#947057')
        for y in (36,41,46,51):
            box(c,8,y,64,1,'#98745a')
            box(c,9+(y%3)*4,y+1,10,1,'#cc9e74')
        for x in (14,57):
            box(c,x,34,10,12,'#434f50')
            box(c,x+1,35,8,9,'#f2d396')
            box(c,x+2,36,2,6,'#f8e3a7')
            box(c,x+5,36,1,7,'#806449')
            box(c,x-1,44,12,2,'#d6b487')
        box(c,29,33,22,19,'#4b514c')
        box(c,31,34,18,18,'#626b55')
        box(c,33,35,14,16,'#768068')
        box(c,34,36,12,3,'#a2a36f')
        box(c,35,40,9,1,'#879074')
        box(c,44,45,2,2,'#ead093')
        c.polygon([(0,32),(4,25),(15,8),(25,4),(59,4),(69,12),(79,29),(79,34),(1,34)],fill='#3b4850')
        c.polygon([(3,30),(17,9),(26,6),(58,6),(67,14),(76,30)],fill='#688185')
        c.polygon([(5,27),(18,10),(29,7),(57,7),(66,13),(70,19),(33,18)],fill='#89a09a')
        for y,left,right,tone in [(10,17,61,'#a1afa0'),(14,14,67,'#6d8585'),(18,11,69,'#577176'),
                                  (22,8,72,'#4c676e'),(26,6,74,'#4b626b')]:
            box(c,left,y,right-left,1,tone)
            for x in range(left+6+y%5,right-2,8):
                box(c,x,y+1,1,2,'#506a6f')
                box(c,x+1,y+2,3,1,'#7d9391')
        box(c,3,30,74,2,'#9fab98')
        box(c,2,32,77,2,'#44575a')
        box(c,61,1,9,11,'#6d665a')
        box(c,62,4,6,8,'#a49678')
        box(c,60,0,11,3,'#d0ac85')
        box(c,6,48,4,6,'#907258')
        box(c,70,48,4,6,'#8a765a')
    return frame

cabin.paste(cabin_frame(False),(0,0))
cabin.paste(cabin_frame(True),(CW,0))
cabin.save(ASSETS/'trail-cabin.png', optimize=True)

# A close view of the same room. The back wall and floor are rendered separately
# from the actor, front threshold and bench pieces.
interior=Image.new('RGB',(384,224),'#3e4b49')
c=ImageDraw.Draw(interior)
c.polygon([(21,19),(362,19),(378,36),(378,191),(360,211),(23,211),(5,192),(5,38)], fill='#343e41')
c.polygon([(29,26),(355,26),(368,39),(368,187),(351,201),(34,201),(16,187),(16,43)], fill='#916d54')
box(c,37,38,311,105,'#b6936c')
for y in range(40,129,7):
    box(c,38,y,309,6,rng.choice(('#ab8864','#b79670','#ba9770')))
    box(c,37,y+5,311,1,'#947657')
    for x in range(44+(y%6)*6,346,26):
        box(c,x,y+2,rng.choice((3,7,10)),1,'#c59e78')
box(c,37,30,311,10,'#614e45')
box(c,37,38,311,2,'#d6aa79')
c.polygon([(16,44),(37,39),(37,126),(17,164)],fill='#705746')
c.polygon([(348,39),(368,41),(367,157),(348,127)],fill='#6c5848')
c.polygon([(37,125),(348,125),(367,161),(367,186),(349,200),(35,200),(17,185),(17,161)],fill='#c7a478')
for row,y in enumerate(range(127,199,8)):
    left=max(20,37-(y-125)//2)
    box(c,left,y,384-2*left,7,'#c5a37a' if row%2 else '#dbb98b')
    box(c,left,y+7,384-2*left,1,'#aa8560')
    for x in range(left+12+(row%2)*10,384-left-5,29):
        box(c,x,y,1,7,'#b38b63')
c.polygon([(137,128),(250,128),(273,158),(114,158)],fill='#c7ad78')
c.polygon([(121,154),(265,154),(275,177),(108,177)],fill='#dfbf88')
for x in (71,274):
    box(c,x-6,51,65,46,'#705447')
    box(c,x-2,54,57,38,'#ac805a')
    box(c,x+3,57,47,30,'#6a8e86')
    box(c,x+6,59,40,25,'#b5c8a1')
    c.polygon([(x+6,71),(x+28,62),(x+45,67),(x+45,84),(x+6,84)],fill='#8eaa92')
    box(c,x+24,57,3,30,'#7e6f51')
    box(c,x+3,71,47,2,'#7e6f51')
    box(c,x-9,91,71,4,'#d3a77b')
for x in (49,284):
    box(c,x,106,51,27,'#695746')
    box(c,x+2,108,47,19,'#b99165')
    box(c,x+2,108,46,2,'#d4ad7b')
    box(c,x+5,113,42,2,'#8e6c55')
    box(c,x+5,124,42,2,'#8e6c55')
    for dx,tone in [(8,'#698575'),(18,'#decdaa'),(29,'#ba8a60'),(38,'#8dac9e')]:
        box(c,x+dx,115,5,8,tone)
box(c,139,94,106,43,'#665248')
box(c,143,98,98,34,'#a77955')
box(c,145,99,94,20,'#dbb17b')
box(c,142,118,100,4,'#986e52')
box(c,148,123,8,17,'#705442')
box(c,227,123,7,17,'#705442')
box(c,178,78,27,16,'#7d5e4b')
box(c,184,80,16,11,'#e9d799')
box(c,187,82,10,1,'#f1e0a5')
box(c,179,173,26,4,'#aa8761')
box(c,129,185,125,2,'#9b7b5a')
box(c,23,189,144,12,'#705747')
box(c,219,189,143,12,'#705747')
box(c,23,189,144,3,'#b48c66')
box(c,219,189,143,3,'#b48c66')
box(c,167,193,52,21,'#86724e')
box(c,174,196,38,15,'#c6a772')
for y in range(201,213,4):
    box(c,174,y,38,1,'#e5c690')
interior.save(ASSETS/'trail-cabin-room.png',optimize=True)

TW, TH = 76, 44
assembly = Image.new('RGB',(TW*4,TH),'#b79068')
for layers in range(4):
    frame = Image.new('RGB',(TW,TH),'#ba9470')
    c = ImageDraw.Draw(frame)
    for y in range(3,TH,9):
        box(c,0,y,TW,1,'#bc9a75')
        box(c,4+(y%5)*7,y+2,15,1,'#d0a881')
    slab=[(30,8),(59,11),(68,25),(54,35),(18,34),(9,26),(16,15)]
    c.polygon([(x+2,y+3) for x,y in slab],fill='#8a6b57')
    c.polygon(slab,fill='#59817d',outline='#3f6264')
    c.polygon([(30,10),(58,13),(64,24),(52,32),(19,31),(12,25),(18,16)],
              fill='#a1c0ae',outline='#d5e5be')
    line(c,[(15,24),(21,18),(30,15)],'#e9e7c6',2)
    line(c,[(51,30),(58,27),(61,23)],'#d5e4b5')
    if layers>=1:
        shape=[(28,28),(24,25),(24,22),(30,17),(38,15),(48,15),(54,13),
               (54,19),(51,24),(45,27),(37,29),(32,29)]
        c.polygon(shape,fill='#7b9957',outline='#526b49')
        line(c,[(22,29),(32,26),(44,21),(51,16)],'#d0c381')
        for x,y,dx,dy in [(32,25,-3,-4),(39,23,0,-5),(45,20,0,-4),(35,25,4,1),(41,22,5,1)]:
            line(c,[(x,y),(x+dx,y+dy)],'#acc27a')
    if layers>=2:
        c.polygon([(23,16),(45,14),(54,17),(55,25),(46,30),(25,29),(19,25)],
                  fill='#d8d7ab',outline='#f4eac1')
        c.polygon([(36,22),(32,18),(28,18),(27,21),(30,24),(28,27),(32,27),
                   (36,24),(40,26),(44,23),(42,21),(45,19),(44,17),(40,17)],
                  fill='#42514a')
        line(c,[(37,20),(36,23),(37,26)],'#344942',2)
    if layers==3:
        c.line(slab+[slab[0]],fill='#e0e9ce',width=2)
        line(c,[(17,23),(23,18),(29,17)],'#f4ebcb',2)
        line(c,[(19,27),(23,24)],'#e6e9cf')
        line(c,[(47,30),(54,28),(61,22)],'#f1ead0')
    assembly.paste(frame,(layers*TW,0))
assembly.save(ASSETS/'trail-assembly.png',optimize=True)

sprites=make_characters(ASSETS)

props=Image.new('RGBA',(8*20,20))
for i in range(8):
    icon=Image.new('RGBA',(20,20))
    p=ImageDraw.Draw(icon)
    br='#596347'
    cream='#f8e7b5'
    if i==0:
        p.polygon([(4,16),(5,10),(10,5),(16,4),(15,10),(9,15)],fill='#335844')
        p.polygon([(5,14),(7,10),(11,6),(15,5),(14,10),(9,13)],fill='#9ab965')
        line(p,[(4,16),(14,7)],cream)
    if i in (1,2,3):
        box(p,2,5,16,11,br)
        box(p,3,6,14,9,'#f1dfaf' if i==1 else '#adc9bd')
        box(p,4,7,12,1,cream)
        if i==1:
            p.polygon([(6,8),(9,9),(10,12),(11,9),(14,8),(13,12),(10,13),(7,12)],fill='#46574b')
        elif i==2:
            line(p,[(6,13),(12,7)],'#eef5d8',2)
            line(p,[(10,13),(15,9)],'#dae8cd')
        else:
            box(p,5,8,10,5,'#5e826b')
            if i==3:
                box(p,9,8,2,5,cream)
    if i==4:
        box(p,8,3,3,2,cream)
        box(p,8,15,3,2,cream)
        box(p,3,8,2,3,cream)
        box(p,15,8,2,3,cream)
        box(p,6,6,8,8,'#e3b350')
        box(p,7,7,6,6,'#f7dc86')
    if i==5:
        box(p,3,7,14,8,'#637b64')
        box(p,4,6,11,4,'#87a56d')
        box(p,6,10,9,5,'#58715d')
        box(p,9,14,2,4,'#9b7d55')
    if i==6:
        box(p,5,4,11,12,'#654e41')
        box(p,7,5,7,8,'#dfa875')
        box(p,8,7,1,6,'#efc88b')
        box(p,12,10,1,1,cream)
    if i==7:
        for y in (7,11,15):
            line(p,[(3,y),(7,y-1),(12,y),(16,y-1)],'#e2e7b9',1)
    props.paste(icon,(20*i,0))
props.save(ASSETS/'trail-props.png',optimize=True)

cover = image.convert('RGBA')
cover.alpha_composite(cabin.crop((0,0,CW,CH)),(80,48))
cover.alpha_composite(sprites.crop((0,2*CHARACTER_HEIGHT,CHARACTER_WIDTH,3*CHARACTER_HEIGHT)),(71,144))
cover.convert('RGB').save(ASSETS/'game-cover.webp',lossless=True)

# Museum inspired by archival blue and warm glass lighting. The specimens
# are deliberately brighter than the architecture, just as in a display case.
hall=Image.new('RGB',(WIDTH,HEIGHT),'#bfc0a9')
h=ImageDraw.Draw(hall)
for y in range(39,HEIGHT,7):
    for x in range(-16,WIDTH,16):
        ox=x+(8 if (y//7)%2 else 0)
        tone=['#d1c4a5','#d6c8aa','#c8bfa6','#d0bea2'][(x*7+y*3+x//16)%4]
        box(h,ox,y,16,7,tone)
        box(h,ox,y,15,1,'#e0d2b3')
        box(h,ox+1,y+5,2,1,'#b6a78b')
box(h,0,0,WIDTH,42,'#355461')
box(h,0,30,WIDTH,13,'#304a57')
box(h,0,39,WIDTH,2,'#8a8e7c')
box(h,0,42,WIDTH,2,'#e0b982')
box(h,0,44,WIDTH,2,'#9d8b71')
box(h,0,0,14,HEIGHT,'#3f5963')
box(h,WIDTH-14,0,14,HEIGHT,'#3e5660')
box(h,14,43,2,HEIGHT-43,'#cda779')
box(h,WIDTH-16,43,2,HEIGHT-43,'#9f907a')
for x in (54,127,256,331):
    for radius,bottom,tone in [(21,40,'#263d4a'),(19,39,'#718993'),(16,39,'#9aa9a7'),(14,37,'#425968')]:
        h.ellipse((x-radius,-2,x+radius,36),fill=tone)
        box(h,x-radius,18,radius*2+1,bottom-17,tone)
    box(h,x-12,20,25,13,'#536d77')
    box(h,x-12,32,24,1,'#a4afaa')
    for y,width in [(8,3),(12,9),(18,15),(26,22)]:
        box(h,x-width//2,y,width,1,'#788d93')
    box(h,x-1,4,2,29,'#82999b')
    box(h,x-21,39,43,2,'#d4af7b')
    box(h,x-20,42,41,1,'#e8c58e')
for x in (90,164,221,295):
    box(h,x-3,3,7,37,'#617783')
    box(h,x-2,4,2,33,'#a5a9a3')
    box(h,x-5,3,11,3,'#8d9a9c')
    box(h,x-5,36,11,3,'#89959a')
box(h,179,13,29,16,'#2c454e')
box(h,181,15,25,11,'#bd966c')
for x,w in [(185,7),(194,8),(204,2)]:
    box(h,x,20,w,1,'#efe0b3')

for x,y,w,height in [(170,177,45,47),(22,96,340,28)]:
    box(h,x,y,w,height,'#949582')
    box(h,x+2,y+2,w-4,height-4,'#597d80')
    box(h,x+4,y+4,w-8,height-8,'#839c97')
    for dx in range(5,w-3,7):
        box(h,x+dx,y+4,2,2,'#b2bfad')

def vitrine(tx,ty,pool,w=42):
    x, y = tx*16+8, ty*16+8
    box(h,x-w//2-3,y-1,w+6,5,'#ac9880')
    box(h,x-w//2,y-22,w,22,'#554b46')
    box(h,x-w//2+2,y-23,w-4,19,'#9a785f')
    box(h,x-w//2+3,y-24,w-6,15,'#e5bf88')
    box(h,x-w//2+5,y-22,w-10,11,pool)
    box(h,x-w//2+4,y-23,w-8,1,'#f2d6a4')
    box(h,x-w//2+5,y-11,w-10,2,'#987358')
    box(h,x-w//2+4,y-8,w-8,2,'#e3b785')
    box(h,x-w//2+1,y-3,5,6,'#594e48')
    box(h,x+w//2-6,y-3,5,6,'#594e48')
    box(h,x-4,y-4,9,3,'#e4ce9c')

for tx,ty,tone in [(5,4,'#ebcb86'),(12,4,'#d6deaf'),(19,4,'#dfbd93'),(5,9,'#f0d292'),(12,9,'#d0d9a8'),(19,9,'#e7c096')]:
    vitrine(tx,ty,tone)
for tx,tone in [(8,'#d0b48d'),(16,'#a3b4bf')]:
    vitrine(tx,7,tone,36)
for x,y in [(28,92),(352,92),(31,146),(348,146),(39,199),(345,199),(152,199),(229,199)]:
    box(h,x,y+6,10,8,'#a17457')
    box(h,x+2,y+11,6,4,'#735949')
    for dx,dy in [(0,-4),(3,-9),(7,-5)]:
        h.ellipse((x+dx,y+dy,x+dx+4,y+dy+8),fill='#698579')
        box(h,x+dx+1,y+dy+2,2,3,'#a2aa8b')
box(h,0,211,WIDTH,13,'#355260')
box(h,0,212,WIDTH,1,'#b0a584')
box(h,183,211,34,13,'#668989')
box(h,185,211,30,3,'#d9b788')
hall.save(ASSETS/'trail-museum.png',optimize=True)

# Educational pixel illustrations, with a cutaway of the same ammonite.
FOSSIL_W, FOSSIL_H = 62, 44
fossil=Image.new('RGB',(FOSSIL_W*2,FOSSIL_H),'#998376')
for index in range(2):
    im=Image.new('RGB',(FOSSIL_W,FOSSIL_H),'#ad9784')
    f=ImageDraw.Draw(im)
    for _ in range(160):
        x,y=rng.randrange(FOSSIL_W),rng.randrange(FOSSIL_H)
        box(f,x,y,rng.randint(1,4),1,rng.choice(('#9a8477','#b5a294','#c1a892','#ab9180')))
    f.ellipse((14,5,51,40),fill='#6d5651')
    f.ellipse((16,5,49,37),fill='#ddbc88' if index else '#c28c63')
    points=[]
    for i in range(135):
        angle=6.9*i/134
        radius=2.3+14*i/134
        points.append((round(31+radius*math.cos(angle)),round(22+radius*math.sin(angle))))
    f.line(points,fill='#684f46',width=2)
    for i in range(13):
        angle=2*math.pi*i/13
        inner=10 if i<9 else 8
        a=(round(31+inner*math.cos(angle)),round(22+inner*math.sin(angle)))
        b=(round(31+16*math.cos(angle+.08)),round(22+16*math.sin(angle+.08)))
        f.line([a,b],fill='#795f4e' if index else '#e9ba8d',width=1)
    if index:
        for x,y in ((37,23),(24,28),(26,13),(40,14)):
            box(f,x,y,2,2,'#fff0b9')
    fossil.paste(im,(index*FOSSIL_W,0))
fossil.save(ASSETS/'trail-fossil.png', optimize=True)

sky=Image.new('RGB',(62,44),'#2c465e')
k=ImageDraw.Draw(sky)
for x,y in [(6,8),(11,18),(19,5),(27,10),(51,6),(43,23),(55,28),(17,29),(7,23)]:
    box(k,x,y,1,1,'#f4ddaa')
box(k,49,13,5,1,'#f7e9b8')
box(k,51,11,1,5,'#f7e9b8')
k.ellipse((31,5,43,17),fill='#d4ac7f')
k.ellipse((27,3,39,15),fill='#2c465e')
k.polygon([(0,40),(11,35),(22,31),(35,34),(49,32),(61,35),(61,43),(0,43)],fill='#4d6d6a')
line(k,[(25,38),(25,34),(32,27),(33,25),(38,23)],'#253747',2)
line(k,[(31,29),(35,38)],'#c0a286',1)
sky.save(ASSETS/'trail-sky.png', optimize=True)

# The dome and silhouettes situate the schematic sky on the project terrace.
night = Image.new('RGB',(256,114),'#242d53')
n = ImageDraw.Draw(night)
for y in range(71):
    glow = (y//8)
    box(n,0,y,256,1,(28+glow*2,38+glow*2,71+glow*3))
for _ in range(114):
    sx,sy=rng.randrange(256),rng.randrange(67)
    n.point((sx,sy),fill=rng.choice(('#7087aa','#a0a8bc','#999fb6','#dde3c9')))
for offset,tone in [(0,'#3e526e'),(11,'#333e59'),(19,'#294254')]:
    n.polygon([(0,62+offset),(18,58+offset),(35,61+offset),(52,56+offset),(71,61+offset),
               (93,55+offset),(116,64+offset),(138,52+offset),(151,55+offset),
               (177,62+offset),(193,54+offset),(216,58+offset),(233,50+offset),(255,59+offset),
               (255,113),(0,113)],fill=tone)
for y in range(78,109,7):
    box(n,0,y,256,6,'#8b8581' if y%2 else '#9c9083')
    for x in range((y%3)*7,256,17):
        box(n,x,y,1,6,'#696c74')
box(n,0,108,256,6,'#637c60')
line(n,[(74,79),(255,79)],'#524d50',3)
for x in range(74,255,16):
    box(n,x,71,3,19,'#625b55')
    box(n,x,71,1,15,'#ba9a75')
box(n,94,75,162,2,'#ad957d')
# Observatory dome, shutter, plaster and illuminated window.
box(n,9,63,63,41,'#6b6b79')
box(n,12,64,55,36,'#aaa296')
box(n,13,65,16,35,'#bdb1a0')
n.ellipse((7,32,74,91),fill='#5d637c')
n.ellipse((10,35,71,89),fill='#858ba3')
n.polygon([(48,36),(58,39),(68,48),(72,60),(46,60),(43,46)],fill='#263449')
n.polygon([(13,53),(24,41),(34,37),(44,36),(38,44),(35,56),(34,61),(10,61)],fill='#a0a1b2')
line(n,[(23,61),(25,50),(32,41),(44,35)],'#62697e',2)
line(n,[(40,61),(42,47),(49,37)],'#adaab7',2)
box(n,7,60,67,6,'#9c9aa2')
box(n,8,61,66,2,'#d2c2a7')
box(n,7,66,67,3,'#6f7181')
box(n,10,69,61,34,'#a79b8d')
box(n,42,74,18,29,'#5e5459')
box(n,44,76,14,25,'#826c62')
box(n,17,78,14,16,'#6f605b')
box(n,19,80,10,11,'#f2cb84')
box(n,23,80,1,11,'#a78465')
box(n,19,85,10,1,'#a78465')
box(n,37,69,6,7,'#f3d295')
line(n,[(54,58),(56,52),(64,46)],'#c2b9ad',3)
# A second telescope on the terrace and circles of warm lamplight.
for x,y in ((89,67),(225,72)):
    n.ellipse((x-12,y+15,x+14,y+23),fill='#bda079')
    box(n,x,y,2,21,'#43454e')
    box(n,x-2,y+18,6,4,'#51505a')
    box(n,x-3,y-4,8,9,'#5f5754')
    box(n,x-1,y-3,4,6,'#ffdea0')
    n.point((x,y-2),fill='#fff2b3')
line(n,[(170,84),(161,105),(170,84),(177,105),(170,84),(170,104)],'#464955',3)
line(n,[(160,85),(179,76)],'#464859',8)
line(n,[(161,83),(178,75)],'#c9c2ad',5)
line(n,[(164,82),(175,76)],'#e4d4b7',2)
box(n,179,72,3,6,'#7c8196')
for x,y in [(0,86),(1,95),(244,90),(236,102),(6,105),(112,109),(205,106)]:
    n.polygon([(x-9,y+5),(x-2,y-5),(x+2,y-8),(x+10,y-2),(x+13,y+5)],fill='#3f5b55')
    line(n,[(x-5,y+2),(x+1,y-4),(x+8,y)],'#718c67',2)
night.save(ASSETS/'trail-observation-deck.png',optimize=True)

# Gallery. The frames and furniture align with interaction tiles in Lua.
gallery=Image.new('RGB',(WIDTH,HEIGHT),'#d8ae86')
a=ImageDraw.Draw(gallery)
for y in range(64,224,7):
    box(a,0,y,384,6,['#d2ae85','#ddb68a','#d7ad82','#e3bf94'][y%4])
    box(a,0,y+6,384,1,'#b48e69')
    for x in range((y%4)*5,384,27):
        box(a,x,y,1,6,'#c39b72')
box(a,0,0,384,53,'#63778b')
box(a,0,51,384,7,'#3b5264')
box(a,0,57,384,5,'#b37b60')
box(a,0,0,14,224,'#3b5366')
box(a,369,0,15,224,'#3b5366')
box(a,0,211,384,13,'#3b5366')
box(a,180,211,35,13,'#708a88')
box(a,184,211,28,2,'#ecc296')
for x in (41,145,256,357):
    box(a,x-1,5,2,12,'#405864')
    box(a,x-4,12,8,4,'#d7b08c')
    box(a,x-3,15,6,2,'#edd4a3')
box(a,159,87,68,124,'#a46d56')
box(a,162,90,62,121,'#ba8566')
for x in range(165,224,6):
    for y in (93,107,141,176,207): box(a,x,y,2,2,'#eac6a2')
for x in (88,200,312):
    box(a,x-25,29,51,24,'#4e4e59')
    box(a,x-24,27,48,24,'#ac7957')
    box(a,x-20,29,40,18,'#ebbd8e')
    box(a,x-17,30,34,15,'#b9c8a3')
    box(a,x-16,31,5,1,'#e7dcab')
    box(a,x-7,49,13,3,'#efcd9d')
    box(a,x-23,55,47,19,'#cc9d75')
    box(a,x-21,59,43,10,'#966b50')
    box(a,x-20,57,41,8,'#c59969')
for x,tone in [(88,'#a3a87d'),(312,'#d9a580')]:
    box(a,x-20,129,39,14,'#84614e')
    box(a,x-19,127,38,10,tone)
    box(a,x-18,127,35,1,'#ebd2a3')
    box(a,x-16,137,3,15,'#6b5549')
    box(a,x+15,137,3,15,'#6b5549')
    box(a,x-14,130,10,5,'#e2bf94')
    box(a,x+5,130,10,5,'#d8c59b')
for x in (24,345):
    for y in (84,187):
        box(a,x+2,y+6,9,9,'#9b6553')
        box(a,x+2,y+13,8,3,'#715748')
        for dx,dy in [(0,-4),(4,-8),(8,-5)]:
            a.ellipse((x+dx,y+dy,x+dx+5,y+dy+13),fill='#789679')
            box(a,x+dx+2,y+dy+3,1,4,'#bbbc89')
gallery.save(ASSETS/'trail-gallery.png',optimize=True)
