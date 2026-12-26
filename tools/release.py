from playwright.sync_api import sync_playwright
from pathlib import Path
import socket,http.client
ip=socket.gethostbyname(socket.gethostname())
c=http.client.HTTPConnection(ip,3000)
c.request('GET','/')
r=c.getresponse()
print(ip,r.status,r.read()[:210])
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium', args=['--no-sandbox','--enable-unsafe-swiftshader'])
 for standalone in [True,False]:
    a=b.new_page(viewport={'width':1360,'height':840})
    a.on('pageerror',lambda e: print(e.stack[:400]))
    a.on('console',lambda msg:print(msg.text[:240]) if msg.type=='error' else None)
    if standalone:
        html=Path('../Neuroatlas.html').read_text()
        a.route('**/*',lambda route:route.fulfill(body=html,content_type='text/html') if route.request.is_navigation_request() else route.abort())
        a.goto('http://localhost:3000/standalone')
    else:
        a.goto('http://localhost:3000/')
    a.wait_for_selector('.ready',timeout=15000)
    a.wait_for_timeout(600)
    a.screenshot(path='single.png' if standalone else '../Neuroatlas.png')
    a.locator('.search input').fill('гиппокамп')
    a.get_by_text('Гиппокамп',exact=True).first.click()
    a.get_by_text('На срезе',exact=True).first.click()
    a.wait_for_timeout(400)
    print(standalone, a.locator('article').inner_text()[:100])
    a.close()
