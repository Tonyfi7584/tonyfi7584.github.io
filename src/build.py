import subprocess,re,os,shutil
from apps import APPS
F='node_modules/@fontsource/'
L='U+20-7E,U+2019,U+2013,U+B7,U+A9'
rd=lambda p:open(p,encoding='utf8').read()
def wr(p,t):
    os.makedirs(os.path.dirname(p) or '.',exist_ok=True);open(p,'w',encoding='utf8').write(t);print(p,len(t))
han=''.join(sorted(set(re.findall(r'[\u4e00-\u9fff]',rd('index.html')+rd('app.html')+rd('apps.py')))))
os.makedirs('../fonts',exist_ok=True)
def face(n,w,src,out,arg):
    subprocess.run(['pyftsubset',F+src,arg,'--flavor=woff2','--output-file=../fonts/'+out,'--layout-features=*'],check=True)
    return f'@font-face{{font-family:"{n}";font-weight:{w};font-display:swap;src:url(/fonts/{out}) format("woff2")}}'
fonts=''.join([face('Cormorant',600,'cormorant/files/cormorant-latin-600-normal.woff2','cormorant-600.woff2','--unicodes='+L),
 face('Alegreya Sans',400,'alegreya-sans/files/alegreya-sans-latin-400-normal.woff2','alegreya-400.woff2','--unicodes='+L),
 face('Alegreya Sans',700,'alegreya-sans/files/alegreya-sans-latin-700-normal.woff2','alegreya-700.woff2','--unicodes='+L),
 face('SVS Han',500,'noto-serif-sc/files/noto-serif-sc-chinese-simplified-500-normal.woff2','han-500.woff2','--text='+han)])
css=lambda t:t.replace('/*FONTS*/',fonts).replace('/*BASE*/',rd('base.css')).replace('/*SITE*/',rd('site.css'))
rows='\n'.join(f'<li><div><h3>{a["what"]}</h3><p class="zh">{a["name"]} <span lang="zh-Hans">{a["han"]}</span></p></div><p class="l">{a["row"]}</p><p class="d">{a["on"]}</p><a class="more" href="/apps/{a["id"]}/" aria-label="More about {a["name"]}">More</a></li>' for a in APPS if a['row'])
wr('../index.html',css(rd('index.html')).replace('/*LIST*/',rows))
wr('../privacy/index.html',css(rd('privacy.html')))
for i,a in enumerate(APPS):
    n=APPS[(i+1)%len(APPS)];cta=''
    if 'cta' in a: cta=f'<a class="go" href="{a["cta"][0]}">{a["cta"][1]}</a>'
    if 'btn' in a: cta=f'<button class="go" type="button" id="{a["btn"][0]}">{a["btn"][1]}</button>'
    p=a.get('pics',[]);m=lambda k,t:t.format(a[k]) if k in a else ''
    v=dict(a,desc=a['lead'],cta=cta,note=m('note','<p class="nt">{}</p>'),fine=m('fine','\n<p class="fine">{}</p>'),extra=a.get('extra',''),
      feats='\n'.join(f'<section><h2>{h}</h2><p>{t}</p></section>' for h,t in a['feats']),
      pics=f'\n<div class="pics{" one" if len(p)==1 else ""}">'+''.join(f'<figure><img src="/img/{f}.webp" width="1080" height="810" loading="lazy" alt="{alt}"><figcaption>{c}</figcaption></figure>' for f,alt,c in p)+'</div>' if p else '',
      nid=n['id'],nname=n['name'],nwhat=n['what'][0].lower()+n['what'][1:],
      toys='<canvas id="snow" aria-hidden="true"></canvas><div id="cat" aria-hidden="true" hidden></div><script src="/js/toys.js"></script>\n' if 'btn' in a else '')
    t=re.sub(r'\{([a-z]+)\}',lambda g:str(v[g[1]]) if g[1] in v else g[0],rd('app.html'))
    wr(f'../apps/{a["id"]}/index.html',css(t))
os.makedirs('../js',exist_ok=True)
for f in('toys.js','home.js'): shutil.copy(f,'../js/'+f)
wr('../icon.svg','''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#33414f"/><circle cx="32" cy="34" r="12" fill="#f4b73b"/><path d="M0 22 32 44 64 22V50a14 14 0 0 1-14 14H14A14 14 0 0 1 0 50Z" fill="#0a0d10"/></svg>''')
