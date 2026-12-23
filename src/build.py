import subprocess,base64,re
F='node_modules/@fontsource/'
L='U+20-7E,U+2019,U+2013,U+B7,U+A9'
han=''.join(sorted(set(re.findall(r'[\u4e00-\u9fff]',open('index.html').read()))))
def sub(src,arg):
    subprocess.run(['pyftsubset',F+src,arg,'--flavor=woff2','--output-file=/tmp/s.woff2','--layout-features=*'],check=True)
    return base64.b64encode(open('/tmp/s.woff2','rb').read()).decode()
def face(n,w,b): return f'@font-face{{font-family:"{n}";font-weight:{w};font-display:swap;src:url(data:font/woff2;base64,{b}) format("woff2")}}'
latin=face('Cormorant',600,sub('cormorant/files/cormorant-latin-600-normal.woff2','--unicodes='+L))+face('Alegreya Sans',400,sub('alegreya-sans/files/alegreya-sans-latin-400-normal.woff2','--unicodes='+L))+face('Alegreya Sans',700,sub('alegreya-sans/files/alegreya-sans-latin-700-normal.woff2','--unicodes='+L))
h=face('SVS Han',500,sub('noto-serif-sc/files/noto-serif-sc-chinese-simplified-500-normal.woff2','--text='+han))
base=open('base.css').read()
for s,o,f in(('index.html','../index.html',latin+h),('privacy.html','../privacy/index.html',latin)):
    t=open(s).read().replace('/*FONTS*/',f).replace('/*BASE*/',base);open(o,'w').write(t);print(o,len(t))
open('../icon.svg','w').write('''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#33414f"/><circle cx="32" cy="34" r="12" fill="#f4b73b"/><path d="M0 22 32 44 64 22V50a14 14 0 0 1-14 14H14A14 14 0 0 1 0 50Z" fill="#0a0d10"/></svg>''')
