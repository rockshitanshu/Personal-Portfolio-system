"""End-to-end browser checks for the portfolio.

Run (from the repo root):
    pip install playwright && playwright install chromium
    python3 -m http.server 8765 &
    python3 tests/e2e_test.py
"""
from playwright.sync_api import sync_playwright
import re, sys
URL="http://localhost:8765/"
fails=[]
def check(name, cond, extra=""):
    print(("PASS " if cond else "FAIL ")+name+(" "+str(extra) if extra else ""))
    if not cond: fails.append(name)

with sync_playwright() as p:
    b=p.chromium.launch()
    ctx=b.new_context(viewport={"width":1440,"height":900}, accept_downloads=True)
    pg=ctx.new_page()
    errors=[]
    pg.on("console", lambda m: errors.append(m.text) if m.type=="error" else None)
    pg.on("pageerror", lambda e: errors.append(str(e)))
    pg.goto(URL, wait_until="load")

    # Trie demo
    pg.fill("#trieInput","rea")
    words=[t.split("\n")[0] for t in pg.locator("#trieResults li").all_inner_texts()]
    print("rea ->", words)
    check("trie 'rea' top is react", words and words[0]=="react")
    check("trie returns <=6", 0<len(words)<=6)
    pg.fill("#trieInput","REA")
    check("trie case-insensitive", pg.locator("#trieResults li").count()>0)
    pg.fill("#trieInput","zzz")
    check("trie unknown prefix message", "No words start with" in pg.inner_text("#trieResults"))
    pg.fill("#trieInput","<b>")
    check("trie escapes html", pg.locator("#trieResults b").count()==0)
    pg.fill("#trieInput","")
    check("trie empty clears", pg.locator("#trieResults li").count()==0)

    # theme toggle + persistence
    t0=pg.get_attribute("html","data-theme")
    pg.click("#themeToggle")
    t1=pg.get_attribute("html","data-theme")
    check("theme toggles", t0!=t1, f"{t0}->{t1}")
    pg.reload()
    check("theme persists", pg.get_attribute("html","data-theme")==t1)
    pg.click("#themeToggle")

    # internal anchors resolve
    hrefs=pg.eval_on_selector_all("a[href^='#']","els=>els.map(e=>e.getAttribute('href'))")
    bad=[h for h in hrefs if h!="#" and pg.locator(h).count()==0]
    check("all #anchors resolve", not bad, bad)

    # resume download
    with pg.expect_download() as d:
        pg.click("text=Download resume")
    dl=d.value
    path=dl.path()
    check("resume downloads as PDF", open(path,'rb').read(5)==b'%PDF-', dl.suggested_filename)

    # contact form validation
    pg.click("#contactForm button[type=submit]")
    check("form shows 3 errors", sum(1 for i in ["cNameErr","cEmailErr","cMsgErr"] if pg.inner_text("#"+i).strip())==3)
    pg.fill("#cName","Test User"); pg.fill("#cEmail","bad-email"); pg.fill("#cMsg","short")
    pg.click("#contactForm button[type=submit]")
    check("bad email rejected", "valid email" in pg.inner_text("#cEmailErr"))
    check("short msg rejected", "at least 10" in pg.inner_text("#cMsgErr"))
    pg.fill("#cEmail","test@example.com"); pg.fill("#cMsg","Hello, this is a test message.")
    nav=[]
    pg.route("mailto:**", lambda r: r.abort())
    try:
        with pg.expect_request(lambda r: True, timeout=1500): pass
    except Exception: pass
    pg.click("#contactForm button[type=submit]")
    check("valid form clears errors", not any(pg.inner_text("#"+i).strip() for i in ["cNameErr","cEmailErr","cMsgErr"]))

    # overflow checks at multiple widths
    for w,h in [(1440,900),(1024,768),(768,1024),(390,844),(320,640)]:
        pg.set_viewport_size({"width":w,"height":h})
        pg.wait_for_timeout(150)
        ov=pg.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth")
        check(f"no horizontal overflow @{w}", ov<=0, ov)

    # mobile nav
    pg.set_viewport_size({"width":390,"height":844})
    check("hamburger visible on mobile", pg.is_visible("#navToggle"))
    check("menu hidden initially", not pg.is_visible("#navLinks"))
    pg.click("#navToggle")
    check("menu opens", pg.is_visible("#navLinks") and pg.get_attribute("#navToggle","aria-expanded")=="true")
    pg.click("#navLinks a[href='#projects']")
    pg.wait_for_timeout(700)
    check("menu closes after link", not pg.is_visible("#navLinks"))
    pg.click("#navToggle"); pg.keyboard.press("Escape")
    check("Escape closes menu", not pg.is_visible("#navLinks"))
    pg.set_viewport_size({"width":1440,"height":900})
    check("hamburger hidden on desktop", not pg.is_visible("#navToggle"))

    # scroll spy
    pg.evaluate("window.scrollTo(0, document.querySelector('#education').offsetTop)")
    pg.wait_for_timeout(500)
    act=pg.eval_on_selector_all("#navLinks a.active","e=>e.map(x=>x.textContent)")
    check("scroll-spy marks Education", act==["Education"], act)

    check("no console/page errors", not errors, errors)
    b.close()
print("\nFAILS:", fails if fails else "none")
sys.exit(1 if fails else 0)
