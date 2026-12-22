import os, sys
from lib import OUT
from PIL import Image

dst = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../public/block')
for name in sys.argv[1:]:
    for mode in ('day', 'night'):
        im = Image.open(f'{OUT}/{name}_{mode}.png').convert('RGB')
        im.save(f'{dst}/{name}-{mode}.webp', quality=82, method=6)
        im.resize((im.width // 2, im.height // 2), Image.LANCZOS).save(f'{dst}/{name}-{mode}-s.webp', quality=80, method=6)
