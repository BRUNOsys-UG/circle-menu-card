'use strict';
// The exported suite runs the actual production source with a minimal DOM/HA double.
// Browser geometry and hit testing are covered separately by browser.py.
async function run(source, baseline) {
  const assert = (condition, message) => { if (!condition) throw Error(message); };
  const same = (a, b, message) => assert(JSON.stringify(a) === JSON.stringify(b), message + ': ' + JSON.stringify(a));
  const passed = [];
  const check = (name, callback) => { callback(); passed.push(name); };
  class Classes {
    constructor(node) { this.node = node; }
    values() { return this.node.className.split(/\s+/).filter(Boolean); }
    contains(key) { return this.values().includes(key); }
    toggle(key, state) {
      const values = new Set(this.values());
      if (state ?? !values.has(key)) values.add(key); else values.delete(key);
      this.node.className = [...values].join(' '); return values.has(key);
    }
    add(key) { this.toggle(key, true); }
    remove(key) { this.toggle(key, false); }
  }
  class Node {
    constructor(tag = '') {
      this.tagName = tag; this.children = []; this.className = ''; this.classList = new Classes(this);
      this.attrs = {}; this.listeners = {}; this.isConnected = true; this.hidden = false;
      const vars = {};
      this.style = {setProperty: (k,v) => vars[k] = v, removeProperty: k => delete vars[k], getPropertyValue: k => vars[k] || ''};
    }
    append(...nodes) { this.children.push(...nodes); }
    replaceChildren(...nodes) { this.children = nodes; }
    attachShadow() { this.shadowRoot = new Node('shadow'); return this.shadowRoot; }
    addEventListener(type, cb) { (this.listeners[type] ||= []).push(cb); }
    removeEventListener(type, cb) { this.listeners[type] = (this.listeners[type] || []).filter(x => x !== cb); }
    dispatchEvent(e) { for (const cb of this.listeners[e.type] || []) cb(e); return true; }
    event(type, extra = {}) { this.dispatchEvent({type, detail:0, button:0, isPrimary:true, pointerType:'mouse', clientX:0,clientY:0,stopPropagation(){},preventDefault(){},composedPath:()=>[this],...extra}); }
    setAttribute(k,v) { this.attrs[k] = String(v); }
    getAttribute(k) { return this.attrs[k]; }
    focus() { this.focused = true; }
    querySelectorAll(tag) { return this.children.flatMap(n => [...(n.tagName === tag ? [n] : []), ...n.querySelectorAll(tag)]); }
  }
  const registry = {};
  const customElements = {get: k => registry[k], define: (k,v) => registry[k] = v};
  const document = new Node('document');
  document.createElement = tag => registry[tag] ? new registry[tag]() : new Node(tag);
  const window = new Node('window'); window.customCards = [];
  const calls = [];
  const hass = (states = {}) => ({states, callService: (...args) => { calls.push(args); return Promise.resolve(); }});
  const requests = [];
  const fetch = (url, {signal}) => new Promise((resolve, reject) => requests.push({url,signal,resolve,reject}));
  class AbortController { constructor() { this.signal = {aborted:false}; } abort() { this.signal.aborted = true; } }
  class Event { constructor(type, options) { Object.assign(this, options, {type}); } }
  let now = 0, sequence = 0;
  const timers = new Map();
  const later = (callback, delay) => { timers.set(++sequence, {callback,at: now+delay}); return sequence; };
  const cancel = id => timers.delete(id);
  function advance(ms) {
    const end = now + ms;
    while (true) {
      const next = [...timers].sort((a,b) => a[1].at-b[1].at).find(x=>x[1].at<=end);
      if (!next) break;
      now=next[1].at; timers.delete(next[0]); next[1].callback();
    }
    now=end;
  }
  const flush = async () => { for (let n=0;n<6;n++) await Promise.resolve(); };
  // Capture otherwise private helpers without changing any production method.
  const instrumented = source.replace("if (!customElements.get('circle-menu-card'))", "capture({angles,layout,matches,badgeValue,validate,migrate}); if (!customElements.get('circle-menu-card'))");
  let helpers;
  new Function('HTMLElement','document','customElements','window','console','getComputedStyle','setTimeout','clearTimeout','fetch','AbortController','CustomEvent','Event','capture',instrumented)(
    Node,document,customElements,window,{info(){},warn(){}},()=>({fontSize:'16px'}),later,cancel,fetch,AbortController,Event,Event,v=>helpers=v);
  const Card = registry['circle-menu-card'];
  const serviceItem = {icon:'mdi:lightbulb',action:{action:'call-service',service:'light.turn_on',service_data:{entity_id:'light.a'}}};
  const make = config => { const card = new Card(); card.setConfig(config); card.connectedCallback(); card.hass=hass(); return card; };
  const item = card => card._entries.find(e=>!e.outer).node;
  const main = card => card._button;

  const group = (items, extra = {}) => ({icon:'mdi:dots-horizontal',alt:'Group',...extra,items});
  const inner = card => card._entries.filter(e=>!e.outer);
  const outer = card => card._entries.filter(e=>e.outer);
  const visible = card => outer(card).filter(e=>!e.node.hidden).map(e=>e.icon.getAttribute('icon'));
  const rejects = (cfg, pattern) => { let message='';try{helpers.validate(helpers.migrate(cfg))}catch(error){message=error.message} assert(message && (!pattern || pattern.test(message)),'accepted '+JSON.stringify(cfg)+' '+message); };
  check('register card and editor once',()=>{ assert(Card && registry['circle-menu-card-editor'],'registration'); same(window.customCards.length,1,'metadata'); });
  check('v1 geometry exact for every supported count',()=>{
    for(let n=1;n<=4;n++) {
      const expected = Array.from({length:n},(_,i)=>140/n*i-90+[47,6,-1,-7][n-1]);
      same(helpers.angles(n),expected,'legacy angles');
      const l=helpers.layout(n,{},112,48,true); same(l.radius,112,'legacy radius');
    }
  });
  check('dynamic spacing for 5–12 items',()=>{
    for(let n=5;n<=12;n++) { const l=helpers.layout(n,{},112,48,false); assert(2*l.radius*Math.sin((l.values[1]-l.values[0])*Math.PI/360)>=52-1e-7,'overlap'); }
  });
  check('legacy open and close, exact CSS coordinates and disk scale',()=>{
    const c=make({items:[serviceItem]});
    assert(!c._open && item(c).tabIndex===-1,'initial state');
    same(c._menu.style.getPropertyValue('--cm-inner-scale'),'5.5','scale');
    main(c).event('click'); assert(c._open && item(c).tabIndex===0,'open');
    same(item(c).style.getPropertyValue('--x'),(-112*Math.cos(-43*Math.PI/180))+'px','x');
    main(c).event('click'); assert(!c._open,'close'); c.disconnectedCallback();
  });
  check('a group opens its submenu on tap and keeps the main menu open',()=>{
    const c=make({items:[group([serviceItem,{icon:'mdi:home',action:{action:'none'}}]),serviceItem]});
    main(c).event('click'); assert(c._open&&!c._group,'opened without submenu');
    same(visible(c),[],'submenu hidden');
    assert(outer(c).every(e=>e.node.tabIndex===-1),'hidden submenu not focusable');
    inner(c)[0].node.event('click'); same(visible(c),['mdi:lightbulb','mdi:home'],'submenu');
    assert(c._menu.classList.contains('cm-outer-open'),'outer disk'); same(inner(c)[0].node.getAttribute('aria-expanded'),'true','aria');
    outer(c)[0].node.event('click'); same(calls.at(-1),['light','turn_on',{entity_id:'light.a'}],'submenu action');
    inner(c)[1].node.event('click'); assert(c._group,'plain item keeps submenu open');
    inner(c)[0].node.event('click'); assert(c._open&&!c._group,'second tap closes only the submenu');
    inner(c)[0].node.event('click'); main(c).event('click'); assert(!c._open&&!c._group,'closing resets');
    c.disconnectedCallback(); assert(!c._open,'disconnect');
  });
  check('legacy service call and modern target',()=>{
    const c=make({items:[serviceItem,{action:{action:'perform-action',perform_action:'light.toggle',data:{brightness:100},target:{entity_id:'light.b'}}}]});
    main(c).event('click');
    c._entries[0].node.event('click'); c._entries[1].node.event('click');
    same(calls.slice(-2),[['light','turn_on',{entity_id:'light.a'}],['light','toggle',{brightness:100},{entity_id:'light.b'}]],'service calls');
    c.disconnectedCallback();
  });
  check('first hass update, duplicate entities and state overrides',()=>{
    const c=make({items:[serviceItem,{...serviceItem,states:{on:{icon:'mdi:lightbulb-on'}}}]});
    c.hass=hass({'light.a':{state:'on'}});
    assert(c._entries.every(e=>e.node.classList.contains('active')),'duplicate highlights');
    same(c._entries[1].icon.getAttribute('icon'),'mdi:lightbulb-on','dynamic icon');
    c.hass=hass({}); assert(c._entries.every(e=>!e.node.classList.contains('active')),'missing state');
    c.disconnectedCallback();
  });
  check('conditions and badges',()=>{
    const c=make({items:[{...serviceItem,conditions:[{entity:'light.a',state:'on'}],badge:{entities:['light.a','light.b']}}]});
    assert(item(c).hidden,'missing entity');
    c.hass=hass({'light.a':{state:'on'},'light.b':{state:'on'}});
    assert(!item(c).hidden,'visible'); same(c._entries[0].badge.textContent,'2','badge');
    c.disconnectedCallback();
  });
  check('double tap and long press suppress single tap',()=>{
    const c=make({tap_action:{action:'menu'},hold_action:{action:'menu'},double_tap_action:{action:'perform-action',perform_action:'script.night'},items:[serviceItem]});
    main(c).event('click',{detail:1}); assert(!c._open,'deferred tap');
    main(c).event('click',{detail:2}); assert(!c._open,'double'); same(calls.at(-1),['script','night',{}],'double action');
    main(c).event('pointerdown'); advance(500); assert(c._open,'hold opens');
    main(c).event('pointerup'); main(c).event('click',{detail:1}); advance(300); assert(c._open,'no phantom tap');
    c.disconnectedCallback();
  });
  check('a group keeps hold and double-tap actions',()=>{
    const c=make({items:[group([serviceItem],{entity:'light.g',hold_action:{action:'more-info'}})]});
    const events=[]; c.addEventListener('hass-more-info',e=>events.push(e.detail.entityId));
    main(c).event('click');
    item(c).event('pointerdown'); advance(500); same(events,['light.g'],'hold'); assert(!c._group,'hold does not open');
    item(c).event('pointerup'); item(c).event('click'); assert(!c._group,'no tap after hold');
    item(c).event('click'); assert(c._group,'tap opens');
    c.disconnectedCallback();
  });
  check('auto-close timers and outside click lifecycle',()=>{
    const c=make({auto_close:100,items:[serviceItem]});
    main(c).event('click'); advance(99); assert(c._open,'not yet');
    advance(1); assert(!c._open,'auto-close');
    main(c).event('click'); document.event('click'); assert(!c._open,'outside');
    main(c).event('click'); c.disconnectedCallback(); assert(timers.size===0,'cleanup');
  });
  const c=make({json_config:'/first.json',items:[serviceItem]});
  const first=requests.at(-1);
  c.setConfig({json_config:'/second.json',items:[serviceItem]});
  const second=requests.at(-1);
  assert(first.signal.aborted,'cancel stale request');
  second.resolve({ok:true,json:async()=>({icon:'mdi:home',items:[]})}); await flush();
  first.resolve({ok:true,json:async()=>({icon:'mdi:wrong'})}); await flush();
  same(c._localConfig.icon,'mdi:home','latest config only'); same(c._entries.length,1,'inline override');
  c.disconnectedCallback(); passed.push('external JSON cancellation and precedence');
  const shared=make({json_config:'/shared.json',position:'top-left'});
  requests.at(-1).resolve({ok:true,json:async()=>({icon:'mdi:menu',items:[{icon:'mdi:music',secondary:{items:[serviceItem]}}]})}); await flush();
  same(shared._position,'top-left','inline appearance overrides the file');
  assert(helpers.validate(shared._localConfig).items[0].items.length===1,'beta file migrated');
  shared.disconnectedCallback(); passed.push('shared file with page-specific appearance');
  const empty=make({json_config:'/empty.json'}); const req=requests.at(-1);
  req.resolve({ok:true,json:async()=>({})}); await flush();
  const n=requests.length; empty.connectedCallback(); same(requests.length,n,'no empty loop');
  empty.disconnectedCallback(); passed.push('empty external JSON is cached');
  const failed=make({json_config:'/missing.json'}); requests.at(-1).resolve({ok:false,status:404}); await flush();
  assert(!failed._errorNode.hidden,'visible error'); failed.disconnectedCallback(); passed.push('JSON failure displayed');
  check('reject malformed configuration with clear messages',()=>{
    rejects({items:{}}); rejects({position:'center'}); rejects({items:[{action:{action:'unknown'}}]},/Unknown action/);
    rejects({secondary:{items:[serviceItem]}},/global outer ring/);
    rejects({items:[{action:{action:'expand'}}]},/expand/);
    rejects({items:[group([group([])])]},/cannot be nested/);
    rejects({items:[group([],{tap_action:{action:'toggle'}})]},/cannot have its own tap action/);
    rejects({items:[group([],{outer_opacity:2})]},/outer_opacity/);
    helpers.validate({items:[group([],{tap_action:{action:'none'},hold_action:{action:'toggle'}})]});
  });
  check('migrate beta items[].secondary into groups',()=>{
    const beta={items:[
      {icon:'mdi:lightbulb',secondary:{menu_background_color:'#aabbcc',opacity:0.6,radius:200,item_size:50,opening_angle:90,items:[serviceItem,{icon:'mdi:x',action:{action:'expand'}}]}},
      {icon:'mdi:music',action:{action:'expand'},hold_action:{action:'expand'},secondary:{items:[serviceItem]}},
      serviceItem]};
    const migrated=helpers.validate(helpers.migrate(JSON.parse(JSON.stringify(beta))));
    same(migrated.items[0],{icon:'mdi:lightbulb',color:'#aabbcc',outer_opacity:0.6,outer_radius:200,outer_item_size:50,outer_opening_angle:90,items:[serviceItem,{icon:'mdi:x'}]},'converted ring');
    same(migrated.items[1],{icon:'mdi:music',items:[serviceItem]},'expand removed');
    same(migrated.items[2],serviceItem,'plain item kept');
    const c=make(beta); main(c).event('click'); inner(c)[1].node.event('click');
    same(visible(c),['mdi:lightbulb'],'migrated card works'); c.disconnectedCallback();
  });
  check('switching groups replaces the submenu without moving the main ring',()=>{
    const a=group([{icon:'mdi:lamp',action:{action:'call-service',service:'light.turn_on',service_data:{entity_id:'light.a'}}}],{color:'#aabbcc',outer_radius:190});
    const b=group([{icon:'mdi:play',action:{action:'call-service',service:'media_player.media_play',service_data:{entity_id:'media_player.b'}}},{icon:'mdi:stop',action:{action:'none'}}],{color:'#123456',outer_radius:230,outer_item_size:54});
    const c=make({outer_background_color:'#000000',items:[a,b,serviceItem]});
    const coordinates=()=>inner(c).map(e=>[e.node.style.getPropertyValue('--x'),e.node.style.getPropertyValue('--y')]);
    main(c).event('click'); const original=coordinates();
    inner(c)[0].node.event('click'); same(visible(c),['mdi:lamp'],'first'); same(c._menu.style.getPropertyValue('--cm-outer-color'),'#aabbcc','first color');
    const lamp=outer(c).find(e=>e.icon.getAttribute('icon')==='mdi:lamp');
    inner(c)[1].node.event('click'); same(visible(c),['mdi:play','mdi:stop'],'second');
    same(coordinates(),original,'inner positions unchanged');
    same(c._menu.style.getPropertyValue('--cm-outer-color'),'#123456','second color');
    const count=calls.length; lamp.node.event('click'); same(calls.length,count,'inactive submenu cannot execute');
    outer(c).find(e=>e.icon.getAttribute('icon')==='mdi:play').node.event('click');
    same(calls.at(-1),['media_player','media_play',{entity_id:'media_player.b'}],'second service');
    c.setConfig({outer_background_color:'#000000',items:[group([serviceItem])]}); main(c).event('click'); item(c).event('click');
    same(c._menu.style.getPropertyValue('--cm-outer-color'),'#000000','card-wide submenu color');
    c.disconnectedCallback();
  });
  check('hidden conditional group closes its submenu',()=>{
    const c=make({items:[group([serviceItem],{conditions:[{entity:'light.a',state:'on'}]})]});
    c.hass=hass({'light.a':{state:'on'}}); main(c).event('click'); item(c).event('click');
    assert(c._group,'opened'); c.hass=hass({'light.a':{state:'off'}});
    assert(!c._group&&c._entries.every(e=>e.node.hidden),'conditional group and entries hidden');
    c.disconnectedCallback();
  });
  check('submenu opacity defaults, card-wide and per-group overrides',()=>{
    const c=make({items:[group([serviceItem]),group([serviceItem],{outer_opacity:0}),group([serviceItem],{outer_opacity:0.6})]});
    const opacity=()=>c._menu.style.getPropertyValue('--cm-outer-opacity');
    main(c).event('click'); inner(c)[0].node.event('click'); same(opacity(),'0.8','default opacity');
    inner(c)[1].node.event('click'); same(opacity(),'0','zero opacity');
    inner(c)[2].node.event('click'); same(opacity(),'0.6','group opacity');
    c.setConfig({outer_opacity:1,items:[group([serviceItem])]}); main(c).event('click'); item(c).event('click'); same(opacity(),'1','card-wide');
    c.disconnectedCallback();
  });
  check('submenu buttons have equal radial clearance at both edges',()=>{
    for (const config of [
      {items:[group([serviceItem])]},
      {items:[group([serviceItem,serviceItem],{outer_radius:250,outer_item_size:60}),serviceItem,serviceItem]},
      {items:[group(Array(8).fill(serviceItem)),...Array(5).fill(serviceItem)]},
      {button_size:64,item_size:40,position:'top-left',outer_item_size:50,items:[group([serviceItem])]},
      {items:[group([serviceItem],{outer_radius:240,outer_item_size:54})]}
    ]) {
      const c=make(config); main(c).event('click'); inner(c)[0].node.event('click');
      const button=config.button_size??56;
      const innerDiameter=config.item_size??48;
      const firstEdge=Number(c._menu.style.getPropertyValue('--cm-inner-scale'))*button/2;
      const secondEdge=Number(c._menu.style.getPropertyValue('--cm-outer-scale'))*button/2;
      const margin=Math.max(18,button/2-innerDiameter/2);
      const shown=outer(c).filter(e=>!e.node.hidden); assert(shown.length,'submenu visible');
      for (const entry of shown) {
        const size=entry.parent.outer_item_size??config.outer_item_size??innerDiameter;
        const radius=Math.hypot(parseFloat(entry.node.style.getPropertyValue('--x')),parseFloat(entry.node.style.getPropertyValue('--y')));
        const a=radius-size/2-firstEdge, b=secondEdge-radius-size/2;
        assert(Math.abs(a-b)<1e-7,'unequal radial clearance');
        assert(a>=margin-1e-7,'insufficient clearance');
        same(parseFloat(entry.node.style.getPropertyValue('--cm-item-offset')),(button-size)/2,'centered origin');
      }
      c.disconnectedCallback();
    }
  });
  return passed;
}
module.exports = run;
if (require.main === module) {
  const fs = require('node:fs');
  run(fs.readFileSync(require('node:path').join(__dirname,'../circle-menu-card.js'),'utf8')).then(results => {
    results.forEach(name => console.log('PASS',name)); console.log(results.length + ' passed');
  }).catch(error => { console.error(error); process.exitCode=1; });
}
