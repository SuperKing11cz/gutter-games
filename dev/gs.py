import sys
from PIL import Image
o,c,*f=sys.argv[1:];c=int(c);w=960 if c==2 else 640
im=[Image.open(x).convert('RGB') for x in f];im=[i.resize((w,int(i.height*w/i.width))) for i in im];h=im[0].height
s=Image.new('RGB',(w*c,h*((len(im)+c-1)//c)))
for k,i in enumerate(im): s.paste(i,((k%c)*w,(k//c)*h))
s.save(o)
