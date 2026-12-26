"""Bundle the production build and the two volumes as a single offline HTML file."""
import base64, json, re
from pathlib import Path
dist=Path('dist')
def embed(path,mime):
    return 'data:'+mime+';base64,'+base64.b64encode((dist/path).read_bytes()).decode()
html=(dist/'index.html').read_text()
css=next((dist/'assets').glob('*.css')).read_text()
css=re.sub(r'url\(/(assets/[^)]+)\)',lambda m:'url('+embed(m[1],'font/woff2')+')',css)
js=next((dist/'assets').glob('*.js')).read_text()
html=re.sub('<script type="module"[^<]*</script>','',html)
html=re.sub('<link rel="stylesheet"[^>]+>',lambda m:'<style>'+css+'</style>',html)
logo=embed('brain.svg','image/svg+xml')
html=html.replace('./brain.svg',logo)
js=js.replace('./brain.svg',logo).replace('./MNI-LICENSE.txt','#license')
assets={'./'+path:embed(path,'application/octet-stream') for path in ['volume.gz','meshes.gz','labels.tsv']}
code='const assets='+json.dumps(assets)+';const fetch=url=>window.fetch(assets[url]||url);\n'+js.replace('</script','<\\/script')
notice='\n\n'.join((dist/file).read_text() for file in ['MNI-LICENSE.txt','NOTICE.txt'])
html=html.replace('</body>','<script type="module">'+code+'</script></body>')+'\n<!--\n'+notice.replace('--','—')+'\n-->'
html=html.replace('<body ','''<body onclick="if(event.target.getAttribute('href')==='#license'){event.preventDefault();document.querySelector('dialog').showModal()}" ''')
html=html.replace('<div id="root">','<dialog style="max-width:75vw;max-height:65vh;white-space:pre-wrap"><form method="dialog"><button>Закрыть</button></form>'+notice.replace('<','&lt;')+'</dialog><div id="root">')
Path('../Neuroatlas.html').write_text(html)
