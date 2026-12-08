#!/usr/bin/env python3
"""Install the independent front-end overlay in the selected HTML directory."""
from pathlib import Path
import argparse, shutil, re
p=argparse.ArgumentParser(description=__doc__)
p.add_argument('index', type=Path, help='Path to the actual deployed index.html')
a=p.parse_args(); index=a.index.resolve()
if not index.is_file(): p.error(f'File not found: {index}')
source=Path(__file__).resolve().parent/'alusora-catalog'
if not source.is_dir(): p.error('Extract the full ZIP before running this script.')
text=index.read_text(encoding='utf-8')
if not re.search(r'</head\s*>',text,re.I) or not re.search(r'</body\s*>',text,re.I): p.error('The HTML must contain closing head and body tags.')
backup=index.with_suffix(index.suffix+'.before-alusora')
if not backup.exists(): shutil.copy2(index,backup)
shutil.copytree(source,index.parent/'alusora-catalog',dirs_exist_ok=True)
if 'alusora-catalog/catalog.css' not in text:
 text=re.sub(r'</head\s*>','  <link rel="stylesheet" href="./alusora-catalog/catalog.css">\n</head>',text,count=1,flags=re.I)
if 'alusora-catalog/catalog.js' not in text:
 text=re.sub(r'</body\s*>','  <script src="./alusora-catalog/catalog.js" defer></script>\n</body>',text,count=1,flags=re.I)
index.write_text(text,encoding='utf-8')
print('Overlay installed in:',index)
print('Backup:',backup)
print('Test the catalogue and quote form locally before deployment. This does not change server-side catalogue data.')
