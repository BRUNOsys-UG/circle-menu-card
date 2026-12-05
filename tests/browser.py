#!/usr/bin/env python3
"""Browser regressions against v1, using real pointer hit-testing and a stub HA API."""
import os
import subprocess
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
OLD = subprocess.check_output(["git", "show", "adee52fb1086c7f63b6f4a1b6408a972ace38cd3:circle-menu-card.js"], cwd=ROOT, text=True)
NEW = (ROOT / "circle-menu-card.js").read_text()
HTML = """<!doctype html><style>:root{--primary-color:#3498db;--text-primary-color:white;--accent-color:#ffc107}
body{margin:0;font-size:16px}ha-icon{display:inline-block;width:24px;height:24px}</style><main></main>"""
SETUP = """() => {window.calls=[];window.info=[];window.events=[];
window.make=(cfg)=>{document.querySelector('circle-menu-card')?.remove();
const card=document.createElement('circle-menu-card'); card.setConfig(cfg);
document.querySelector('main').append(card);card.hass={states:{'light.a':{state:'off'}},callService:(...args)=>{calls.push(args);return Promise.resolve()}};window.card=card;return card;};
document.addEventListener('hass-more-info',e=>info.push(e.detail.entityId));
window.addEventListener('location-changed',()=>events.push(location.pathname));}"""
ITEM = {"icon":"mdi:lightbulb","action":{"action":"call-service","service":"light.turn_on","service_data":{"entity_id":"light.a"}}}

def page_for(browser, source, width=390, height=740):
    page = browser.new_page(viewport={"width":width,"height":height}, reduced_motion="reduce")
    page.route("http://circle.test/",lambda route:route.fulfill(status=200,content_type="text/html",body=HTML))
    page.goto("http://circle.test/")
    page.add_script_tag(content=source)
    page.evaluate(SETUP)
    return page

def geometry(page, count, left, font):
    page.evaluate("(font)=>document.body.style.fontSize=font+'px'",font)
    page.evaluate("(cfg)=>window.make(cfg)",{"left":left,"icon":"mdi:menu","items":[ITEM]*count})
    page.locator("circle-menu-card .floating-btn").click()
    page.wait_for_timeout(450)
    return page.evaluate("""() => {const root=card.shadowRoot;const rect=n=>{let r=n.getBoundingClientRect();return [r.x,r.y,r.width,r.height]};
    const menu=root.querySelector('.circular-menu');return [rect(root.querySelector('.floating-btn')),...Array.from(root.querySelectorAll('.menu-item'),rect),getComputedStyle(menu,'::after').transform]}""")

def assert_geometry(a,b):
    assert len(a)==len(b),(a,b)
    for x,y in zip(a[:-1],b[:-1]):
        assert all(abs(i-j)<.25 for i,j in zip(x,y)),(x,y)
    assert a[-1]==b[-1],(a[-1],b[-1])

def suite(browser, name):
    old=page_for(browser,OLD)
    new=page_for(browser,NEW)
    for font in (14,16):
        for count in range(1,5):
            for left in (False,True):
                assert_geometry(geometry(old,count,left,font),geometry(new,count,left,font))
    old.close()
    new.evaluate("()=>document.body.style.fontSize='16px'")
    new.evaluate("cfg=>window.make(cfg)",{"items":[ITEM]})
    assert new.locator("circle-menu-card .close").evaluate("n=>getComputedStyle(n).display")=="none"
    new.locator("circle-menu-card .floating-btn").click()
    new.locator("circle-menu-card .menu-item").click()
    assert new.evaluate("calls.at(-1)") == ["light","turn_on",{"entity_id":"light.a"}]
    new.mouse.click(20,20)
    assert not new.locator("circle-menu-card .circular-menu").evaluate("n=>n.classList.contains('active')")
    group=lambda items,**extra:{"icon":"mdi:dots-horizontal","alt":"Group",**extra,"items":items}
    cfg={"items":[group([{"icon":"mdi:home","action":{"action":"more-info","entity":"light.a"}}]),ITEM]}
    new.evaluate("cfg=>window.make(cfg)",cfg)
    main=new.locator("circle-menu-card .floating-btn")
    main.click()
    outer=new.locator("circle-menu-card .cm-outer")
    assert outer.evaluate("n=>getComputedStyle(n).pointerEvents")=="none"
    inner=new.locator("circle-menu-card .menu-item:not(.cm-outer)")
    inner.first.click()
    new.wait_for_timeout(350)
    assert outer.evaluate("n=>getComputedStyle(n).pointerEvents")=="auto"
    outer.click()
    assert new.evaluate("info.at(-1)")=="light.a"
    inner.nth(1).click()
    assert new.evaluate("calls.at(-1)") == ["light","turn_on",{"entity_id":"light.a"}]
    main.click()
    assert not outer.evaluate("n=>n.getAttribute('aria-hidden')==='false'")
    # Both rings remain accessible in actual browser hit testing, not just class checks.
    for pos in ("bottom-left","bottom-right","top-left","top-right"):
        new.evaluate("cfg=>window.make(cfg)",{"position":pos,"items":[group([ITEM]*6)]+[ITEM]*4})
        new.locator("circle-menu-card .floating-btn").click()
        new.locator("circle-menu-card .menu-item:not(.cm-outer)").first.click()
        new.wait_for_timeout(350)
        buttons=new.locator("circle-menu-card .menu-item:not([hidden])")
        assert buttons.count()==11
        for button in buttons.all():
            assert button.evaluate("""n=>{const r=n.getBoundingClientRect();let hit=n.getRootNode().elementFromPoint(r.x+r.width/2,r.y+r.height/2);return n===hit||n.contains(hit)}"""),(pos,button.bounding_box())
    new.evaluate("cfg=>window.make(cfg)",{"items":[ITEM,ITEM]})
    new.evaluate("()=>{card.hass={...card._hass,states:{'light.a':{state:'on'}}}}")
    assert new.locator("circle-menu-card .menu-item.active").count()==2
    new.evaluate("cfg=>window.make(cfg)",{"auto_close":100,"items":[ITEM]})
    new.locator("circle-menu-card .floating-btn").click()
    new.wait_for_timeout(200)
    assert not new.locator("circle-menu-card .circular-menu").evaluate("n=>n.classList.contains('active')")
    # Measure actual rendered circles and submenu buttons, not just the layout variables.
    for config in (
        {"items":[group([ITEM]*3),ITEM,ITEM]},
        {"items":[group([ITEM]*4,outer_radius=240,outer_item_size=52),ITEM,ITEM]},
        {"position":"top-left","button_size":64,"item_size":44,"outer_item_size":50,"items":[group([ITEM]*4),ITEM]},
        {"items":[group([ITEM]*3)]},
    ):
        new.evaluate("cfg=>window.make(cfg)",config)
        new.locator("circle-menu-card .floating-btn").click()
        new.locator("circle-menu-card .menu-item:not(.cm-outer)").first.click()
        gaps=new.evaluate("""() => {
          const root=card.shadowRoot, menu=root.querySelector('.circular-menu');
          const base=root.querySelector('.floating-btn').getBoundingClientRect();
          const cx=base.x+base.width/2, cy=base.y+base.height/2;
          const edge=pseudo=>{const s=getComputedStyle(menu,pseudo);const m=new DOMMatrixReadOnly(s.transform);return parseFloat(s.width)/2*m.a};
          const inner=edge('::after'),outer=edge('::before');
          return [...root.querySelectorAll('.cm-outer:not([hidden])')].map(n=>{
            const b=n.getBoundingClientRect(),r=Math.hypot(b.x+b.width/2-cx,b.y+b.height/2-cy);
            return [r-b.width/2-inner,outer-r-b.width/2];
          });
        }""")
        assert gaps and all(abs(a-b)<0.25 and a>=17.75 for a,b in gaps),gaps
    # Only the submenu disk is translucent; both rings' buttons stay opaque.
    new.evaluate("cfg=>window.make(cfg)",{"items":[group([ITEM])]})
    new.locator("circle-menu-card .floating-btn").click()
    new.locator("circle-menu-card .menu-item:not(.cm-outer)").click()
    opacity=lambda pseudo: new.locator("circle-menu-card .circular-menu").evaluate("(n,p)=>getComputedStyle(n,p).opacity",pseudo)
    assert opacity("::before")=="0.8"
    assert opacity("::after")=="1"
    assert new.locator("circle-menu-card .menu-item").evaluate_all("ns=>ns.every(n=>getComputedStyle(n).opacity==='1')")
    # Switching groups replaces the submenu without moving the main ring.
    new.evaluate("cfg=>window.make(cfg)",{"items":[
        group([ITEM],color="#aabbcc"),
        group([{"icon":"mdi:play","action":{"action":"more-info","entity":"media_player.b"}}],outer_radius=240,outer_item_size=52,outer_opacity=0.55,color="#123456")
    ]})
    main=new.locator("circle-menu-card .floating-btn")
    main.click()
    inner=new.locator("circle-menu-card .menu-item:not(.cm-outer)")
    original=[x.bounding_box() for x in inner.all()]
    inner.first.click()
    outer=new.locator("circle-menu-card .cm-outer:visible")
    assert outer.count()==1
    outer.click()
    assert new.evaluate("calls.at(-1)") == ["light","turn_on",{"entity_id":"light.a"}]
    inner.nth(1).click()
    assert outer.count()==1
    assert outer.locator("ha-icon").get_attribute("icon")=="mdi:play"
    assert [x.bounding_box() for x in inner.all()]==original
    assert new.locator("circle-menu-card .circular-menu").evaluate("n=>n.style.getPropertyValue('--cm-outer-color')")=="#123456"
    assert opacity("::before")=="0.55"
    outer.click()
    assert new.evaluate("info.at(-1)")=="media_player.b"
    inner.nth(1).click()
    assert new.locator("circle-menu-card .circular-menu").evaluate("n=>!n.classList.contains('cm-outer-open')&&n.classList.contains('active')")
    main.click()
    editor_suite(new)
    new.close()
    print("PASS",name,"v1 geometry (16 configurations), submenu hit targets, legacy service, state, timer, editor")

def editor_suite(page):
    """The visual editor without Home Assistant's own elements (plain input fallback)."""
    page.route("http://circle.test/shared.json",lambda route:route.fulfill(status=200,content_type="application/json",
        body='{"items":[{"icon":"mdi:home","alt":"Home"},{"icon":"mdi:music","alt":"Media","items":[{"icon":"mdi:play"}]}]}'))
    page.evaluate("""cfg=>{card.remove();document.querySelector('circle-menu-card-editor')?.remove();window.changes=[];
    const e=document.createElement('circle-menu-card-editor');e.setConfig(cfg);
    e.addEventListener('config-changed',ev=>{window.edited=ev.detail.config;changes.push(ev.detail.config);e.setConfig(ev.detail.config)});
    document.querySelector('main').append(e);window.editor=e;}""",
        {"type":"custom:circle-menu-card","items":[{"icon":"mdi:home","alt":"A","extra":"keep","action":{"action":"none"}},{"icon":"mdi:lightbulb","alt":"B","action":{"action":"none"}}]})
    ed=page.locator("circle-menu-card-editor")
    rows=ed.locator(".row-text")
    assert rows.all_inner_texts()[0].startswith("A")
    # Edit an entry in its own view, then return to the list.
    rows.first.click()
    name=ed.locator("label").filter(has_text="Name").locator("input")
    name.fill("Edited");name.press("Tab")
    assert page.evaluate("edited.items[0].alt")=="Edited"
    ed.get_by_role("button",name="Back").click()
    ed.get_by_role("button",name="Move down").first.click()
    assert page.evaluate("edited.items[1].alt")=="Edited"
    assert page.evaluate("edited.items[1].extra")=="keep"
    # A group is a plain entry with its own entries; it never needs an expand action.
    ed.get_by_role("button",name="Add group").click()
    assert page.evaluate("edited.items[2].items")==[]
    ed.locator("label").filter(has_text="Name").locator("input").fill("Lights")
    ed.locator("label").filter(has_text="Name").locator("input").press("Tab")
    ed.get_by_role("button",name="Back").click()
    assert ed.locator(".children").count()==1
    ed.locator(".children").get_by_role("button",name="Add entry").click()
    assert page.evaluate("edited.items[2].items.length")==1
    assert "action" not in page.evaluate("edited.items[2]")
    # Entries can be moved between the main menu and groups.
    ed.locator("label").filter(has_text="Show in").locator("select").select_option("main")
    assert page.evaluate("edited.items.length")==4 and page.evaluate("edited.items[2].items")==[]
    ed.locator("label").filter(has_text="Show in").locator("select").select_option("2")
    assert page.evaluate("edited.items.length")==3 and page.evaluate("edited.items[2].items.length")==1
    ed.get_by_role("button",name="Back").click()
    # Shared file: preview, page-specific appearance and copying entries into the card.
    ed.get_by_role("radio",name="Shared file").click()
    url=ed.locator("label").filter(has_text="File URL").locator("input")
    url.fill("/shared.json");url.press("Tab")
    assert page.evaluate("edited.json_config")=="/shared.json"
    ed.get_by_text("This card has its own entries").wait_for()
    ed.get_by_role("button",name="Use entries from the file").click()
    assert "items" not in page.evaluate("edited")
    ed.get_by_text("Entries in the file").wait_for()
    assert ed.locator(".row-text").all_inner_texts()[0].startswith("Home")
    assert ed.locator(".children .row").count()==1
    ed.get_by_role("button",name="Copy entries into this card").click()
    assert "json_config" not in page.evaluate("edited")
    assert page.evaluate("edited.items[1].items[0].icon")=="mdi:play"
    # Beta configurations are stored in the new format once the editor opens.
    page.evaluate("""()=>{changes=[];editor.setConfig({items:[{icon:'mdi:music',action:{action:'expand'},secondary:{items:[{icon:'mdi:play'}]}}]})}""")
    page.wait_for_function("changes.length===1")
    assert page.evaluate("edited.items[0]")=={"icon":"mdi:music","items":[{"icon":"mdi:play"}]}

if __name__=="__main__":
    with sync_playwright() as p:
        for name in os.getenv("BROWSERS","chromium,webkit").split(","):
            browser=getattr(p,name).launch()
            try:
                suite(browser,name)
            finally:
                browser.close()
