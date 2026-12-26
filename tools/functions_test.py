"""Functional map, anatomical search and emergency dialog on a production build."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import sys

with sync_playwright() as p:
    browser = p.chromium.launch(executable_path='/usr/bin/chromium', args=['--enable-unsafe-swiftshader'])
    page = browser.new_page(viewport={'width':1360,'height':845})
    page.set_default_timeout(12000)
    errors = []
    page.on('pageerror', lambda e: errors.append(e.stack))
    if '--offline' in sys.argv:
        html = Path('../Neuroatlas.html').read_text()
        page.route('**/*',lambda route:route.fulfill(body=html,content_type='text/html') if route.request.is_navigation_request() else route.abort())
    base = 'http://localhost:3000/'
    page.goto(base+'#model')
    page.wait_for_selector('.viewport.ready')
    def snap(name):
        if '--screens' in sys.argv:
            page.wait_for_timeout(220)
            page.screenshot(path=name+'.png')
    def text(label):
        page.get_by_text(label,exact=True).first.click()
    def tab(label):
        page.locator('nav').get_by_text(label,exact=True).click()
    def emergency():
        before=page.url
        page.locator('button.urgent').click()
        dialog=page.get_by_role('dialog', name='Когда нужна срочная помощь')
        dialog.wait_for()
        assert dialog.locator('strong').is_visible()
        assert dialog.locator('strong').bounding_box()['y'] < page.viewport_size['height']
        snap('urgent'+str(page.viewport_size['width']))
        page.keyboard.press('Escape')
        dialog.wait_for(state='hidden')
        assert page.url==before
        page.locator('button.urgent').click()
        dialog.locator('.urgent-close').click()
        assert not dialog.is_visible()
    tab('Карта')
    page.locator('.function-detail').wait_for()
    snap('fn-speech')
    page.locator('canvas').wait_for()
    page.mouse.click(486,423)
    assert page.locator(".roles [aria-pressed=true] b").inner_text()=="Зона Брока"
    text("Все области")
    assert page.locator('.function-list button').count()==9
    for name in ['Зона Брока','Зона Вернике']:
        page.locator('.roles').get_by_text(name,exact=True).click()
        assert page.locator('.roles [aria-pressed=true] b').inner_text()==name
        text('Изолировать')
        text('Все области')
        assert page.locator('.roles [aria-pressed=true]').count()==0
    for i in range(1,9):
        page.locator('.function-list button').nth(i).click()
        print(page.locator('.function-detail h2').inner_text(),flush=True)
        if i in (1,6):snap('fn'+str(i))
    page.locator('.roles button').first.click()
    page.locator('.anatomy-links button').first.click()
    page.locator('.planes').wait_for()
    assert 'Постцентральная' in page.locator('article').inner_text()
    tab('Карта')
    text('Анатомия')
    assert page.locator('.eye').count()>0
    tab('3D-модель')
    search=page.locator('.search input')
    for term in ['зрительная кора','область Брока','Вернике']:
        search.fill(term)
        search.press('Enter')
        assert page.locator('.function-detail').is_visible()
    assert 'Вернике' in page.locator('.roles [aria-pressed=true]').inner_text()
    search.fill('память')
    assert page.locator('.function-list button').count()==3
    text('Долговременная память')
    page.locator('.roles button').first.click()
    page.locator('.function-detail .contrast').click()
    assert 'амнезия' in page.locator('.case-heading h2').inner_text()
    emergency()
    text('По области')
    emergency()
    page.set_viewport_size({'width':390,'height':844})
    tab('Карта')
    snap('fn-mobile')
    text('Функции')
    text('Зрение')
    page.locator('.roles button').first.click()
    snap('fn-v1')
    text('Все области')
    assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
    tab('Травмы')
    emergency()
    text('Выбрать')
    text('По области')
    emergency()
    if '--offline' not in sys.argv:
        page.goto(base+'#map/working')
        page.locator('.function-detail h2').get_by_text('Рабочая память',exact=True).wait_for()
    assert not errors,errors
    browser.close()
    print('OK')
