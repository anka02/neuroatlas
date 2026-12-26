from playwright.sync_api import sync_playwright
import sys
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium', args=['--no-sandbox','--enable-unsafe-swiftshader'])
 a=b.new_page(viewport={'width':int(sys.argv[2]),'height':int(sys.argv[3])})
 a.on('console',lambda msg:print(msg.text[:240]))
 a.on('pageerror',lambda e: print(e.stack))
 a.goto(sys.argv[1] if sys.argv[1].startswith('file:') else 'http://localhost:5173/'+sys.argv[1])
 a.wait_for_selector('.ready',timeout=12000)
 a.wait_for_timeout(600)
 a.screenshot(path='snap.png')
