"""Regenerate the README screenshots from the local production build on port 3000."""
from pathlib import Path
from shutil import which

from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
docs = root / 'docs'
docs.mkdir(exist_ok=True)
errors = []
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=which('chromium'),
                                args=['--enable-unsafe-swiftshader'])
    page = browser.new_page(viewport={'width': 1320, 'height': 904})
    page.on('pageerror', lambda error: errors.append(str(error)))
    response = page.goto('http://localhost:3000/')
    assert response.ok and response.body() == (root / 'dist/index.html').read_bytes()
    page.wait_for_selector('.viewport.ready')
    page.evaluate('document.fonts.ready')

    def capture(name, selector=None):
        page.mouse.move(2, 2)
        # Allow the WebGL canvas and the font-dependent layout to settle.
        page.evaluate('new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done(true))))')
        target = page.locator(selector) if selector else page
        target.screenshot(path=docs / (name + '.png'), animations='disabled')
        print(name, flush=True)

    def click(text):
        page.get_by_text(text, exact=True).first.click()

    def tab(text):
        page.locator('nav').get_by_text(text, exact=True).click()

    capture('preview')
    page.locator('.search input').fill('гиппокамп')
    click('Гиппокамп')
    capture('hippocampus')
    click('Изолировать')
    capture('isolated')
    click('На срезе')
    capture('sagittal')
    click('Корональный')
    capture('coronal')
    click('Аксиальный')
    capture('axial')
    tab('Карта')
    capture('function-speech')
    click('Долговременная память')
    capture('function-memory')
    click('Анатомия')
    capture('map')

    tab('ЭЭГ и ERP')
    capture('n400')
    click('Позже')
    page.get_by_label('Электрод Cz', exact=True).click()
    assert page.locator('.home-site').inner_text() == 'Вернуть CPz'
    capture('erp-delay', '.chart')
    capture('electrodes', '.topography')
    click('Вернуть CPz')
    assert page.locator('.transport b').inner_text() == '480 мс'
    click('Сбросить N400')
    assert page.locator('.transport b').inner_text() == '400 мс'

    tab('Травмы')
    capture('broca')
    capture('speech-broca', '.scene')
    page.locator('.contrast').click()
    capture('speech-wernicke', '.scene')
    page.locator('.by button').last.click()
    capture('by-area')
    for key in ['neglect', 'vision']:
        page.goto('http://localhost:3000/#trauma/' + key)
        page.wait_for_selector('.exercise')
        capture(key, '.scene')
    page.goto('http://localhost:3000/#trauma/faces')
    page.locator('button.cue').click()
    capture('faces')
    page.set_viewport_size({'width': 390, 'height': 844})
    tab('Травмы')
    capture('phone-trauma')
    tab('ЭЭГ и ERP')
    capture('phone-erp')
    tab('3D-модель')
    capture('phone-model')
    assert not errors, errors
    browser.close()
