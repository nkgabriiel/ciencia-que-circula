"""Original game sprites drawn on an integer pixel grid from the supplied art direction."""
from PIL import Image, ImageDraw

WIDTH, HEIGHT = 32, 42
COLUMNS = 7
DIRECTIONS = ('down', 'left', 'right', 'up')
INK = '#29252d'
PALE = '#f4debd'
PALE_COAT = '#eee3d0'
COAT_SHADOW = '#a59d99'
STYLES = {
    'explorer': {'skin':('#f1c396','#cc946f'), 'jacket':('#9e5960','#613744'),
                 'hair':('#6f4437','#a2694f','#4b3033'), 'trousers':'#50505d','shoe':'#d9cab6'},
    'iris': {'skin':('#d5a078','#a56c56'), 'jacket':('#698b7c','#415c62'),
             'hair':('#3c3438','#6d5043','#31292e'), 'trousers':'#4c5757','shoe':'#b19575'},
    'delton': {'skin':('#e5b38d','#ba8469'), 'jacket':(PALE_COAT,COAT_SHADOW),
               'hair':('#3e373c','#695758','#2f2a31'), 'trousers':'#56564c','shoe':'#9d8473'},
    'researcher': {'skin':('#edb792','#c18b70'), 'jacket':(PALE_COAT,COAT_SHADOW),
                   'hair':('#5a3e39','#946753','#432e34'), 'trousers':'#4a5554','shoe':'#ac8b75'},
    'assistant': {'skin':('#d9a384','#b17763'), 'jacket':('#eee1cf','#a49c99'),
                  'hair':('#513638','#805449','#3e2b32'), 'trousers':'#6a6251','shoe':'#a38876'},
}

CONTACT = ((0,0,0),(3,-3,0),(2,-1,1),(0,0,1),(-3,3,0),(-1,2,1),(0,0,1))

def rect(draw,x,y,w,h,color):
    draw.rectangle((x,y,x+w-1,y+h-1),fill=color)

def poly(draw,points,color,bob=0,outline=None):
    draw.polygon([(x,y+bob) for x,y in points],fill=color,outline=outline)

def hair_and_face(draw,person,profile,back,bob):
    skin, shade=STYLES[person]['skin']
    hair, high, dark=STYLES[person]['hair']
    bun=person in ('explorer','researcher')
    cap=person=='iris'
    glasses=person in ('delton','researcher')
    if bun:
        poly(draw,[(8,8),(9,5),(13,4),(15,1),(20,1),(24,3),(25,8),(23,12),(13,12)],hair,bob,INK)
        poly(draw,[(11,6),(16,3),(21,3),(23,5),(19,5),(16,7)],high,bob)
    if person=='delton':
        crown=[(5,14),(5,11),(8,8),(13,6),(18,5),(24,2),(26,3),(25,8),(28,11),(28,17),(25,21),(8,21),(5,18)]
    elif cap:
        crown=[(5,15),(7,9),(12,6),(20,6),(25,9),(27,14),(26,20),(22,24),(10,24),(6,20)]
    else:
        crown=[(4,15),(6,10),(10,7),(16,5),(22,6),(26,9),(28,13),(27,20),(23,24),(8,24),(5,21)]
    poly(draw,crown,hair,bob,INK)
    if back:
        poly(draw,[(7,14),(9,10),(15,8),(21,8),(25,11),(21,13),(12,14),(9,17)],high,bob)
        poly(draw,[(7,18),(10,20),(16,21),(23,18),(25,16),(26,20),(22,23),(11,23)],dark,bob)
        if bun:
            poly(draw,[(12,9),(16,6),(20,6),(23,10),(22,16),(19,19),(15,18),(11,14)],hair,bob,dark)
            poly(draw,[(13,11),(16,8),(20,8),(21,10),(17,10),(14,13)],high,bob)
        rect(draw,14,23+bob,4,2,shade)
    elif profile:
        poly(draw,[(16,14),(22,12),(26,14),(26,17),(28,19),(26,20),(25,23),(20,24),(16,21),(15,18)],skin,bob,INK)
        poly(draw,[(18,19),(20,22),(25,22),(24,23),(21,23),(18,21)],shade,bob)
        rect(draw,23,16+bob,2,4,INK)
        poly(draw,[(6,12),(12,8),(18,8),(24,10),(25,13),(22,15),(21,13),(19,15),(17,18),(14,22),(9,21),(7,18)],hair,bob)
        poly(draw,[(8,14),(13,10),(20,9),(23,10),(19,11),(16,13),(13,15),(10,18)],high,bob)
        rect(draw,16,18+bob,2,3,shade)
        rect(draw,17,18+bob,1,2,skin)
    else:
        poly(draw,[(8,14),(12,12),(20,11),(25,15),(25,20),(22,24),(11,24),(8,21)],skin,bob,INK)
        poly(draw,[(10,20),(13,22),(20,22),(24,20),(22,23),(12,23),(10,22)],shade,bob)
        rect(draw,11,17+bob,2,4,INK)
        rect(draw,21,17+bob,2,4,INK)
        rect(draw,15,22+bob,3,1,'#aa6e5c')
        if bun:
            poly(draw,[(5,14),(9,10),(15,7),(22,8),(26,12),(27,16),(24,17),(22,14),(20,12),
                       (17,13),(13,16),(10,21),(6,21),(5,18)],hair,bob)
            poly(draw,[(7,14),(11,10),(17,8),(23,9),(24,11),(20,10),(14,12),(10,15),(7,18)],high,bob)
            rect(draw,7,18+bob,2,3,dark)
        else:
            poly(draw,[(6,13),(10,10),(18,8),(24,9),(27,13),(26,16),(23,14),(21,12),(15,12),(12,14),(9,17),(7,17)],hair,bob)
            poly(draw,[(7,12),(12,9),(19,7),(24,8),(22,9),(16,10),(12,11),(8,14)],high,bob)
    if glasses and not back:
        lenses=(20,) if profile else (8,18)
        for x in lenses:
            rect(draw,x,16+bob,7,5,INK)
            rect(draw,x+1,17+bob,5,3,PALE)
            rect(draw,x+3,17+bob,1,2,'#554147')
        rect(draw,16 if profile else 15,17+bob,4 if profile else 3,1,INK)
    if person=='delton' and not back:
        beard=[(17,21),(20,23),(24,22),(24,24),(21,25),(18,24)] if profile else [(9,21),(12,22),(15,22),(17,23),(20,22),(23,21),(22,24),(19,25),(13,25),(10,24)]
        poly(draw,beard,dark,bob)
        rect(draw,20 if profile else 15,22+bob,2,1,skin)
    if cap:
        if not back:
            rect(draw,7,12+bob,21 if profile else 20,2,'#dec78e')
        poly(draw,[(6,12),(7,9),(11,6),(20,6),(24,8),(26,12),(21,13),(11,13)],'#719581',bob,'#415e5d')
        poly(draw,[(9,10),(13,8),(19,8),(21,9),(15,10),(10,11)],'#aeb78b',bob)

def stance(person,direction,phase=0):
    if direction=='left':
        return stance(person,'right',phase).transpose(Image.Transpose.FLIP_LEFT_RIGHT)
    art=Image.new('RGBA',(WIDTH,HEIGHT))
    draw=ImageDraw.Draw(art)
    palette=STYLES[person]
    jacket,shadow=palette['jacket']
    skin,_=palette['skin']
    profile,back=direction=='right',direction=='up'
    coat=person in ('delton','researcher','assistant')
    swing,rear,bob=CONTACT[phase]
    draw.ellipse((6,36,26,40),fill='#302c3a55')
    for i,move in enumerate((rear,swing)):
        hip=12+7*i
        foot=hip+move if profile else hip
        drop=0 if profile or move>=0 else -2
        poly(draw,[(hip-3,30+bob),(hip+3,30+bob),(foot+3,37+drop),(foot-3,38+drop)],palette['trousers'],outline=INK)
        rect(draw,foot-3,36+drop,7,4,INK)
        rect(draw,foot-2,36+drop,5,2,palette['shoe'])
    if person=='explorer' and (profile or back):
        poly(draw,[(5,26),(8,23),(14,23),(16,27),(15,34),(7,35),(5,32)],'#4b4653',bob,INK)
        poly(draw,[(6,26),(9,24),(13,24),(14,26),(12,28),(7,28)],'#75646d',bob)
    cuff=1 if swing>0 else -1 if swing<0 else 0
    sides=[(6,cuff),(22,-cuff)] if not profile else [(19,cuff)]
    if not profile:
        for x,shift in sides:
            poly(draw,[(x+2,24),(x+6,26),(x+3,32+shift),(x+1,33+shift),(x-1,31+shift)],jacket,bob,INK)
            rect(draw,x,30+shift+bob,3,2,skin)
    hem=35 if coat else 33
    poly(draw,[(8 if not profile else 9,26),(12,22),(20,22),(23,25),(24,29),(23,hem),
               (18,hem),(16,hem-1),(13,hem),(8,hem-1)],jacket,bob,INK)
    poly(draw,[(10,26),(13,24),(14,27),(12,29),(12,hem-2),(9,hem-1)],PALE_COAT if coat else jacket,bob)
    poly(draw,[(21,26),(23,28),(22,hem-1),(19,hem-1),(20,32)],shadow,bob)
    if back:
        if person=='explorer':
            poly(draw,[(10,25),(13,23),(19,23),(22,26),(21,33),(11,33)],'#4b4754',bob,INK)
            rect(draw,12,25+bob,8,2,'#766b74')
            rect(draw,12,30+bob,8,1,'#969087')
        elif coat:
            rect(draw,13,24+bob,7,1,COAT_SHADOW)
            rect(draw,15,28+bob,1,6,COAT_SHADOW)
    elif person=='explorer':
        rect(draw,13,25+bob,5,6,'#ded2ba')
        rect(draw,13,28+bob,5,1,'#c1a892')
        for x in (10,20):
            rect(draw,x,26+bob,1,4,'#766971')
    elif person=='delton':
        rect(draw,13,24+bob,7,9,'#9e6551')
        for y in (25,28,31):
            rect(draw,13,y+bob,6,1,'#cb916e')
        for x in (14,17):
            rect(draw,x,24+bob,1,9,'#6c4b56')
        rect(draw,19,29+bob,3,2,'#ded4bd')
    elif person=='iris':
        rect(draw,13,25+bob,5,2,'#d3a665')
        rect(draw,18,30+bob,4,2,'#a67c56')
    else:
        rect(draw,14,25+bob,4,8,'#6b7e68')
        rect(draw,13,27+bob,6,1,'#adb093')
        if person=='researcher':
            rect(draw,19,30+bob,3,2,'#7f8e91')
    if profile:
        poly(draw,[(19,25),(22,26),(24+cuff,29),(22+cuff,31),(20+cuff,31),(18,28)],jacket,bob,INK)
        rect(draw,21+cuff,29+bob,3,2,skin)
    hair_and_face(draw,person,profile,back,bob)
    return art

def sheet(person):
    atlas=Image.new('RGBA',(COLUMNS*WIDTH,len(DIRECTIONS)*HEIGHT))
    for row,direction in enumerate(DIRECTIONS):
        for phase in range(COLUMNS):
            atlas.paste(stance(person,direction,phase),(phase*WIDTH,row*HEIGHT))
    return atlas

def portrait(person):
    neutral={'explorer':'#e6d1ba','iris':'#d2d8ad','delton':'#bdc9c4'}[person]
    card=Image.new('RGBA',(32,32),neutral)
    draw=ImageDraw.Draw(card)
    rect(draw,2,2,28,28,'#efe1bf' if person=='explorer' else neutral)
    image=stance(person,'down').crop((3,0,30,30)).resize((27,30),Image.Resampling.NEAREST)
    card.alpha_composite(image,(2,2))
    return card

def generate(assets):
    explorer=sheet('explorer')
    explorer.save(assets/'trail-player.png',optimize=True)
    sheet('iris').save(assets/'trail-guide.png',optimize=True)
    sheet('delton').save(assets/'trail-delton.png',optimize=True)
    for person,name in (('iris','trail-iris'),('explorer','trail-explorer-portrait'),('delton','trail-delton-portrait')):
        portrait(person).save(assets/(name+'.png'),optimize=True)
    for person,suffix in (('researcher','a'),('assistant','b')):
        stance(person,'right').crop((3,0,30,40)).save(assets/('lab-character-'+suffix+'.png'),optimize=True)
    return explorer
