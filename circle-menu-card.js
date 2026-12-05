/* Circle Menu Card v2 — dependency-free, backward-compatible Home Assistant card. */
(() => {
'use strict';
const VERSION = '2.0.0-beta.5';
const POSITIVE_STATES = [true, 'true', 'on', 'open', 'active', 'detected', 'occupied', 'unlocked', 'home', 'above_horizon', 'ready'];
const POSITIONS = ['bottom-right', 'bottom-left', 'top-right', 'top-left'];
const ACTIONS = ['none', 'menu', 'navigate', 'call-service', 'perform-action', 'toggle', 'more-info', 'url'];
const HA_ACTIONS = ['none', 'navigate', 'perform-action', 'toggle', 'more-info', 'url'];
const CSS_TEXT = `
        .circular-menu {
          position: fixed;
          bottom: 1em;
          right: 1em;
          display: flex;
          flex-direction: column;
          align-items: center;
          z-index: 1024;
        }
        .circular-menu .floating-btn {
          display: block;
          width: var(--cm-button-size, 3.5em);
          height: var(--cm-button-size, 3.5em);
          border-radius: 50%;
          background-color: var(--cm-button-color, var(--primary-color));
          box-shadow: 0 2px 5px 0 rgba(0, 0, 0, 0.26);
          color: var(--cm-icon-color, var(--text-primary-color)) !important;
          text-align: center;
          line-height: 2.6;
          cursor: pointer;
          outline: 0;
        }
        .circular-menu.active .floating-btn {
          box-shadow: inset 0 0 3px rgba(0, 0, 0, 0.3);
        }
        .circular-menu .floating-btn:active {
          box-shadow: 0 4px 8px 0 rgba(0, 0, 0, 0.4);
        }
        .circular-menu menu ha-icon, .circular-menu menu ha-icon ha-svg-icon {
          color: var(--cm-item-icon-color, inherit); fill: var(--cm-item-icon-color, var(--cm-icon-color, var(--text-primary-color)));
        }
        .circular-menu .floating-btn ha-icon {
          font-size: 1.3em;
          transition: transform .2s;
        }
        .circular-menu.active .floating-btn a {
          transform: rotate(-45deg);
        }
        .circular-menu:after {
          display: block;
          content: ' ';
          width: var(--cm-button-size, 3.5em);
          height: var(--cm-button-size, 3.5em);
          border-radius: 50%;
          position: absolute;
          top: 0;
          right: 0;
          z-index: -2;
          background-color: var(--cm-menu-color, var(--primary-color));
          transition: all .3s ease;
        }
        .circular-menu.active:after {
          transform: scale(var(--cm-inner-scale, 5.5));
          transition-timing-function: cubic-bezier(0.68, 1.55, 0.265, 1);
        }
        .circular-menu .items-wrapper {
          padding: 0;
          margin: 0;
        }
        .circular-menu .menu-item {
          position: absolute;
          top: .2em;
          right: .2em;
          z-index: -1;
          display: block;
          text-decoration: none;
          color: white;
          font-size: 1em;
          width: var(--cm-item-size, 3em);
          height: var(--cm-item-size, 3em);
          border-radius: 50%;
          text-align: center;
          line-height: 2.8;
          background-color: var(--cm-item-background, rgba(0, 0, 0, 0.1));
          transition: transform .3s ease, background .2s ease;
          cursor: pointer;
        }
        .circular-menu .menu-item:hover {
          background-color: rgba(0, 0, 0, 0.3);
        }
        .circular-menu .menu-item.active {
          background-color: var(--cm-active-color, var(--cm-item-active-color, var(--accent-color)));
        }
        .circular-menu.active .menu-item {
          transition-timing-function: cubic-bezier(0.175, 0.885, 0.32, 1.275);
        }
        .circular-menu.circular-menu-left {
          right: auto;
          left: 1em;
        }
        .circular-menu.circular-menu-left.active .floating-btn a {
          transform: rotate(45deg);
        }
        .circular-menu.active ha-icon {
          transition: all 3s ease;
        }
        .circular-menu.active .floating-btn ha-icon.icon {
          display: none;
        }
        .circular-menu.active .floating-btn ha-icon.close {
          display: block;
        }
        .circular-menu.active .menu-item { transform: translate(var(--x), var(--y)); }
      
        .circular-menu { bottom: var(--cm-offset-y, 1em); right: var(--cm-offset-x, 1em); }
        .circular-menu.circular-menu-left { left: var(--cm-offset-x, 1em); }
        .circular-menu.cm-top { bottom: auto; top: var(--cm-offset-y, 1em); }
        .circular-menu.cm-safe { bottom: max(var(--cm-offset-y, 1em), env(safe-area-inset-bottom)); right: max(var(--cm-offset-x, 1em), env(safe-area-inset-right)); }
        .circular-menu.cm-safe.circular-menu-left { right: auto; left: max(var(--cm-offset-x, 1em), env(safe-area-inset-left)); }
        .circular-menu.cm-safe.cm-top { bottom: auto; top: max(var(--cm-offset-y, 1em), env(safe-area-inset-top)); }
        .circular-menu .floating-btn { touch-action: manipulation; }
        .circular-menu .floating-btn ha-icon.close { display: none; }
        .circular-menu.active .floating-btn ha-icon.close { display: inline-block; }
        .circular-menu .floating-btn:focus-visible, .circular-menu .menu-item:focus-visible { outline: 2px solid var(--primary-text-color, currentColor); outline-offset: 2px; }
        .circular-menu .menu-item {
          top: var(--cm-item-offset, .2em); right: var(--cm-item-offset, .2em);
          visibility: hidden; pointer-events: none; touch-action: manipulation;
          transition: transform .3s ease, background .2s ease, visibility 0s .3s;
        }
        .circular-menu.active .menu-item:not([hidden]) {
          visibility: visible; pointer-events: auto;
          transition-delay: 0s; transform: translate(var(--x), var(--y));
        }
        .circular-menu .menu-item[hidden] { display: none; }
        .circular-menu::before {
          content: ''; display: block; position: absolute; top: 0; right: 0;
          width: var(--cm-button-size, 3.5em); height: var(--cm-button-size, 3.5em);
          border-radius: 50%; background: var(--cm-outer-color, var(--cm-menu-color, var(--primary-color)));
          opacity: var(--cm-outer-opacity, 0.8);
          z-index: -4; visibility: hidden; pointer-events: none;
          transition: transform .3s ease, visibility 0s .3s;
        }
        .circular-menu.active.cm-outer-open::before {
          visibility: visible; pointer-events: auto; transition-delay: 0s;
          transform: scale(var(--cm-outer-scale));
          transition-timing-function: cubic-bezier(0.68, 1.55, 0.265, 1);
        }
        .circular-menu .menu-item.cm-outer { z-index: -3; }
        .circular-menu.active:not(.cm-outer-open) .menu-item.cm-outer {
          visibility: hidden; pointer-events: none; transform: none; transition-delay: 0s, 0s, .3s;
        }
        .circular-menu .menu-item.cm-outer { background-color: var(--cm-item-background, rgba(0, 0, 0, 0.1)); }
        .circular-menu .menu-item.cm-outer:hover { background-color: rgba(0, 0, 0, 0.3); }
        .circular-menu .menu-item.cm-outer.active { background-color: var(--cm-active-color, var(--cm-item-active-color, var(--accent-color))); }
        .circular-menu .menu-item .cm-badge {
          position: absolute; top: -.25em; right: -.25em; border-radius: 1em; min-width: 1.3em;
          padding: 0 .25em; font-size: .7em; line-height: 1.4; text-align: center;
          color: var(--cm-badge-color, white); background: var(--cm-badge-background, var(--error-color, #db4437));
          box-sizing: border-box; pointer-events: none;
        }
        .circular-menu .cm-badge[hidden] { display: none; }
        .circular-menu.cm-custom-size .floating-btn,
        .circular-menu.cm-custom-size .menu-item, .circular-menu .menu-item.cm-context-size { display: flex; align-items: center; justify-content: center; }
        .circular-menu.cm-custom-size .menu-item[hidden], .circular-menu .menu-item.cm-context-size[hidden] { display: none; }
        .circular-menu.cm-custom-size.active .floating-btn ha-icon.close { display: inline-block; }
        .cm-error { position: fixed; bottom: 5em; right: 1em; max-width: min(24em, 85vw);
          background: var(--card-background-color, white); color: var(--error-color, #b00020);
          padding: .75em; border-radius: .5em; z-index: 1025; }
        .cm-error[hidden] { display: none; }
        @media (prefers-reduced-motion: reduce) {
          .circular-menu::before, .circular-menu::after, .circular-menu .menu-item,
          .circular-menu ha-icon { transition-duration: 0s !important; transition-delay: 0s !important; }
        }
`;
const own = (object, key) => Object.prototype.hasOwnProperty.call(object, key);
const record = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const clone = value => JSON.parse(JSON.stringify(value));
const list = value => Array.isArray(value) ? value : value == null ? [] : [value];
const positive = (value, fallback) => typeof value === 'number' && Number.isFinite(value) && value > 0 ? value : fallback;
const element = (tag, className, text) => {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
};
const emit = (target, type, detail) => target.dispatchEvent(new CustomEvent(type, { detail, bubbles: true, composed: true }));
const NUMBER_KEYS = ['radius', 'item_size', 'button_size', 'opening_angle', 'outer_radius', 'outer_item_size', 'outer_opening_angle'];
const GESTURES = ['action', 'tap_action', 'hold_action', 'double_tap_action'];
const isGroup = item => record(item) && Array.isArray(item.items);
const tapOf = item => item.tap_action || item.action;
function checkAction(value, key, where) {
  if (value === undefined) return;
  if (!record(value)) throw new Error(where + key + ' must be an object');
  if (value.action === 'expand') throw new Error('The "expand" action was removed in 2.0.0-beta.5 (' + where + key + '). Give the item its own "items" instead: a group opens its submenu when tapped.');
  if (!ACTIONS.includes(value.action)) throw new Error('Unknown action "' + value.action + '" in ' + where + key);
}
function checkNumbers(scope, where) {
  for (const key of NUMBER_KEYS) {
    if (scope[key] !== undefined && (!positive(scope[key], 0) || (key.endsWith('opening_angle') && scope[key] > 180))) throw new Error('Invalid ' + where + key);
  }
  const opacity = scope.outer_opacity;
  if (opacity !== undefined && (typeof opacity !== 'number' || !Number.isFinite(opacity) || opacity < 0 || opacity > 1)) throw new Error(where + 'outer_opacity must be a number between 0 and 1');
}
function validateItems(items, where, nested) {
  if (items === undefined) return;
  if (!Array.isArray(items)) throw new Error(where + 'items must be a list');
  items.forEach((item, index) => {
    const at = where + 'items[' + index + '].';
    if (!record(item)) throw new Error('Each menu item must be an object (' + at.slice(0, -1) + ')');
    if (item.secondary !== undefined) throw new Error(at + 'secondary must be an object with items');
    if (item.positive_states !== undefined && !Array.isArray(item.positive_states)) throw new Error(at + 'positive_states must be a list');
    if (item.conditions !== undefined && !Array.isArray(item.conditions)) throw new Error(at + 'conditions must be a list');
    if (item.states !== undefined && !record(item.states)) throw new Error(at + 'states must be an object');
    for (const key of GESTURES) checkAction(item[key], key, at);
    if (item.items === undefined) return;
    if (nested) throw new Error('Submenus cannot be nested (' + at + 'items). A group may only contain plain entries.');
    const tap = tapOf(item);
    if (tap && tap.action !== 'none') throw new Error('A group opens its submenu when tapped, so it cannot have its own tap action (' + at + 'tap_action). Use hold_action or double_tap_action instead.');
    checkNumbers(item, at);
    validateItems(item.items, at, true);
  });
}
function validate(config) {
  if (!record(config)) throw new Error('Circle Menu Card: configuration must be an object');
  if (config.position !== undefined && !POSITIONS.includes(config.position)) throw new Error('Invalid position');
  if (config.json_config !== undefined && typeof config.json_config !== 'string') throw new Error('json_config must be a URL');
  if (config.secondary !== undefined) throw new Error('The global outer ring ("secondary") was removed in 2.0.0-beta.5. Move its entries into a group: an item with its own "items".');
  if (config.positive_states !== undefined && !Array.isArray(config.positive_states)) throw new Error('positive_states must be a list');
  checkNumbers(config, '');
  validateItems(config.items, '', false);
  for (const key of ['tap_action', 'hold_action', 'double_tap_action']) checkAction(config[key], key, '');
  return config;
}
// 2.0.0-beta.2–4 described submenus as items[].secondary. Convert them to groups.
const RING_KEYS = { menu_background_color: 'color', opacity: 'outer_opacity', radius: 'outer_radius', item_size: 'outer_item_size', opening_angle: 'outer_opening_angle' };
function withoutExpand(item) {
  if (!record(item)) return item;
  const next = { ...item };
  for (const key of GESTURES) if (next[key]?.action === 'expand') delete next[key];
  return next;
}
function migrate(config) {
  if (!record(config) || !Array.isArray(config.items) || !config.items.some(item => record(item) && record(item.secondary))) return config;
  console.warn('[Circle Menu Card] items[].secondary is deprecated and was converted to a group (items[].items). Save the card once to store the new format.');
  return { ...config, items: config.items.map(item => {
    if (!record(item) || !record(item.secondary)) return item;
    const { secondary, ...rest } = item;
    const group = withoutExpand(rest);
    for (const [from, to] of Object.entries(RING_KEYS)) if (secondary[from] !== undefined && group[to] === undefined) group[to] = secondary[from];
    group.items = Array.isArray(secondary.items) ? secondary.items.map(withoutExpand) : [];
    return group;
  }) };
}
function ringOptions(config, group) {
  const pick = key => group?.['outer_' + key] ?? config['outer_' + key];
  return { radius: pick('radius'), item_size: pick('item_size'), opening_angle: pick('opening_angle'),
    opacity: pick('opacity') ?? 0.8, color: group?.color ?? config.outer_background_color };
}
const hexToRgb = value => typeof value === 'string' && /^#[0-9a-f]{6}$/i.test(value) ? [1, 3, 5].map(i => parseInt(value.slice(i, i + 2), 16)) : undefined;
const rgbToHex = value => Array.isArray(value) && value.length === 3 ? '#' + value.map(v => Math.max(0, Math.min(255, Math.round(Number(v) || 0))).toString(16).padStart(2, '0')).join('') : undefined;
function angles(count, openingAngle) {
  if (!count) return [];
  // Preserve the exact v1 angles for every existing 1–4 item configuration.
  if (openingAngle === undefined && count <= 4) {
    const offset = [47, 6, -1, -7][count - 1];
    return Array.from({ length: count }, (_, i) => 140 / count * i - 90 + offset);
  }
  if (count === 1) return [-45];
  const span = openingAngle ?? 80;
  return Array.from({ length: count }, (_, i) => -45 - span / 2 + span * i / (count - 1));
}
function minimumRadius(values, diameter) {
  if (values.length < 2) return 0;
  const delta = Math.min(...values.slice(1).map((value, index) => Math.abs(value - values[index])));
  return (diameter + 4) / (2 * Math.sin(delta * Math.PI / 360));
}
function layout(count, scope, fallback, diameter, legacy) {
  const values = angles(count, scope.opening_angle);
  const requested = positive(scope.radius, fallback);
  const radius = legacy && scope.radius === undefined && scope.opening_angle === undefined && count <= 4
    ? fallback : Math.max(requested, minimumRadius(values, diameter));
  return { values, radius };
}
function entityIds(item) {
  const action = item.tap_action || item.action || {};
  return list(item.entity ?? action.entity ?? action.target?.entity_id ?? action.data?.entity_id ?? action.service_data?.entity_id)
    .filter(value => typeof value === 'string');
}
function matches(condition, states) {
  if (!record(condition)) return false;
  const type = condition.condition || 'state';
  if (type === 'and' || type === 'or' || type === 'not') {
    if (!Array.isArray(condition.conditions)) return false;
    const values = condition.conditions.map(child => matches(child, states));
    return type === 'and' ? values.every(Boolean) : type === 'or' ? values.some(Boolean) : !values.every(Boolean);
  }
  const ids = list(condition.entity);
  if (!ids.length) return false;
  return ids.every(id => {
    const state = states[id];
    if (!state) return false;
    const value = condition.attribute ? state.attributes?.[condition.attribute] : state.state;
    if (value === undefined) return false;
    if (type === 'state') {
      return (condition.state === undefined || list(condition.state).includes(value)) &&
        (condition.state_not === undefined || !list(condition.state_not).includes(value)) &&
        (condition.state !== undefined || condition.state_not !== undefined);
    }
    if (type === 'numeric_state') {
      const numeric = value === '' || value === null ? NaN : Number(value);
      return Number.isFinite(numeric) && (condition.above !== undefined || condition.below !== undefined) &&
        (condition.above === undefined || numeric > Number(condition.above)) &&
        (condition.below === undefined || numeric < Number(condition.below));
    }
    return false;
  });
}
function badgeValue(badge, states, defaults) {
  if (!record(badge)) return badge;
  if (Array.isArray(badge.entities)) {
    const positives = badge.positive_states || defaults;
    return badge.entities.filter(id => positives.includes(states[id]?.state)).length;
  }
  const state = states[badge.entity];
  return badge.entity ? (badge.attribute ? state?.attributes?.[badge.attribute] : state?.state) : badge.value;
}
function setVar(node, name, value) {
  if (value === undefined || value === null || value === '') node.style.removeProperty(name);
  else node.style.setProperty(name, String(value));
}
function length(value) { return typeof value === 'number' && Number.isFinite(value) && value >= 0 ? value + 'px' : undefined; }
function configureColors(node, config, mapping) {
  Object.entries(mapping).forEach(([key, variable]) => setVar(node, variable, config[key]));
}


const GROUP_TAP = { action: 'cm-group' };
class CircleMenuCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this._config = null;
    this._localConfig = {};
    this._hass = null;
    this._entries = [];
    this._open = false;
    this._group = null;
    this._timers = new Set();
    this._gestures = [];
    this._generation = 0;
    this._documentClick = event => {
      if (this._open && !event.composedPath().includes(this._menu)) this._close();
    };
    this._escape = event => {
      if (event.key === 'Escape' && this._open && event.composedPath().includes(this)) {
        this._close(); this._button?.focus(); event.stopPropagation();
      }
    };
    this._resize = () => this._layout();
  }
  connectedCallback() {
    document.addEventListener('click', this._documentClick);
    this.addEventListener('keydown', this._escape);
    window.addEventListener('resize', this._resize);
    if (this._config) {
      if (!this._menu) this._render();
      this._refresh();
      if (this._config.json_config && !this._loaded && !this._request) this._loadExternal();
    }
  }
  disconnectedCallback() {
    document.removeEventListener('click', this._documentClick);
    this.removeEventListener('keydown', this._escape);
    window.removeEventListener('resize', this._resize);
    this._cancelExternal();
    this._close();
    this._clearTimers();
  }
  setConfig(config) {
    if (!record(config)) validate(config);
    const next = validate(migrate(clone(config)));
    if (this._config && JSON.stringify(next) === JSON.stringify(this._config)) return;
    const previousUrl = this._config?.json_config;
    this._config = next;
    if (previousUrl !== next.json_config) {
      this._cancelExternal(); this._external = null; this._loaded = false;
    }
    this._localConfig = validate({ ...(this._external || {}), ...next });
    this._render();
    if (next.json_config && !this._loaded && !this._request) this._loadExternal();
  }
  _cancelExternal() {
    this._generation++;
    this._request?.abort();
    this._request = null;
  }
  async _loadExternal() {
    const generation = ++this._generation;
    const controller = new AbortController();
    this._request = controller;
    try {
      const response = await fetch(this._config.json_config, { signal: controller.signal });
      if (!response.ok) throw new Error('HTTP ' + response.status);
      const external = validate(migrate(await response.json()));
      if (generation !== this._generation) return;
      const merged = validate({ ...external, ...this._config });
      this._external = external;
      this._localConfig = merged;
      this._loaded = true;
      this._render();
    } catch (error) {
      if (generation === this._generation && error.name !== 'AbortError') {
        this._error('Unable to load JSON configuration: ' + error.message);
      }
    } finally {
      if (generation === this._generation) this._request = null;
    }
  }
  _later(callback, delay) {
    const id = setTimeout(() => { this._timers.delete(id); callback(); }, delay);
    this._timers.add(id);
    return id;
  }
  _cancel(id) { if (id != null) { clearTimeout(id); this._timers.delete(id); } }
  _clearTimers() { this._timers.forEach(clearTimeout); this._timers.clear(); this._closeTimer = null; }
  _resetCloseTimer() {
    this._cancel(this._closeTimer); this._closeTimer = null;
    const delay = this._localConfig.auto_close;
    if (this._open && typeof delay === 'number' && delay > 0 && !this._hovering) {
      this._closeTimer = this._later(() => this._close(), delay);
    }
  }
  _close() {
    this._open = false; this._hovering = false;
    this._cancel(this._closeTimer); this._closeTimer = null;
    for (const cancel of this._gestures) cancel(false);
    if (this._group) { this._group = null; this._refresh(); } else this._syncOpen();
  }
  _toggle() {
    if (this._open) { this._close(); return; }
    this._open = true; this._group = null;
    this._refresh(); this._resetCloseTimer();
  }
  // Tapping a group opens its submenu; tapping it again closes only the submenu.
  _toggleGroup(group) {
    this._open = true;
    const next = this._group === group ? null : group;
    for (const entry of this._entries) if (entry.outer && entry.parent !== next) entry.cancelGesture?.();
    this._group = next;
    this._refresh(); this._resetCloseTimer();
  }
  _syncOpen() {
    if (!this._menu) return;
    this._menu.classList.toggle('active', this._open);
    this._menu.classList.toggle('cm-outer-open', this._open && Boolean(this._group));
    this._button.setAttribute('aria-expanded', String(this._open));
    this._button.setAttribute('aria-label', this._open ? 'Close menu' : 'Open menu');
    for (const entry of this._entries) {
      const accessible = this._open && !entry.node.hidden;
      entry.node.tabIndex = accessible ? 0 : -1;
      entry.node.setAttribute('aria-hidden', String(!accessible));
      if (!entry.outer && isGroup(entry.item)) entry.node.setAttribute('aria-expanded', String(this._open && this._group === entry.item));
    }
  }
  _render() {
    this._clearTimers();
    for (const cancel of this._gestures) cancel();
    this._gestures = []; this._open = false; this._group = null; this._hovering = false;
    const config = this._localConfig;
    const style = element('style', null, CSS_TEXT);
    this._menu = element('div', 'circular-menu');
    this._menu.id = 'circularMenu';
    this._position = config.position || (config.left ? 'bottom-left' : 'bottom-right');
    this._menu.classList.toggle('circular-menu-left', this._position.endsWith('left'));
    this._menu.classList.toggle('cm-top', this._position.startsWith('top'));
    this._menu.classList.toggle('cm-safe', config.safe_area === true);
    this._menu.classList.toggle('cm-custom-size', config.button_size !== undefined || config.item_size !== undefined || config.outer_item_size !== undefined);
    configureColors(this._menu, config, {
      button_color: '--cm-button-color', icon_color: '--cm-icon-color',
      menu_background_color: '--cm-menu-color', item_active_color: '--cm-item-active-color',
      item_background_color: '--cm-item-background',
    });
    setVar(this._menu, '--cm-offset-x', length(config.offset_x));
    setVar(this._menu, '--cm-offset-y', length(config.offset_y));
    setVar(this._menu, '--cm-button-size', length(config.button_size));
    this._button = element('a', 'floating-btn');
    this._button.setAttribute('role', 'button'); this._button.tabIndex = 0;
    const icon = element('ha-icon', 'icon');
    icon.setAttribute('icon', config.icon || 'mdi:menu');
    const closeIcon = element('ha-icon', 'close');
    closeIcon.setAttribute('icon', config.close_icon || 'mdi:close');
    this._button.append(icon, closeIcon);
    this._wrapper = element('menu', 'items-wrapper');
    this._wrapper.setAttribute('aria-label', 'Menu actions');
    this._menu.append(this._button, this._wrapper);
    this._errorNode = element('div', 'cm-error');
    this._errorNode.setAttribute('role', 'alert'); this._errorNode.hidden = true;
    this.shadowRoot.replaceChildren(style, this._menu, this._errorNode);
    this._entries = [];
    const items = config.items || [];
    for (const group of items.filter(isGroup)) {
      group.items.forEach((item, index) => this._addItem(item, true, group, index));
    }
    items.forEach((item, index) => this._addItem(item, false, null, index));
    this._bindGesture(this._button, config, action => this._runAction(action || { action: 'menu' }, null));
    this._wrapper.addEventListener('pointerenter', event => {
      if (event.pointerType !== 'mouse') return;
      this._hovering = true; this._resetCloseTimer();
    });
    this._wrapper.addEventListener('pointerleave', event => {
      if (event.pointerType !== 'mouse') return;
      this._hovering = false; this._resetCloseTimer();
    });
    this._menu.addEventListener('click', event => event.stopPropagation());
    this._refresh();
  }
  _addItem(item, outer, parent, index) {
    const node = element('div', 'menu-item' + (outer ? ' cm-outer' : ''));
    node.setAttribute('role', 'button');
    const icon = element('ha-icon');
    const badge = element('span', 'cm-badge'); badge.hidden = true;
    node.append(icon, badge);
    const entry = { node, icon, badge, item, outer, parent, index };
    this._entries.push(entry);
    this._wrapper.append(node);
    const gestures = isGroup(item) ? { ...item, action: undefined, tap_action: GROUP_TAP } : item;
    if (outer && parent.outer_item_size !== undefined) node.classList.add('cm-context-size');
    entry.cancelGesture = this._bindGesture(node, gestures, action => this._runAction(action, entry));
  }
  _bindGesture(node, config, run) {
    let holdTimer = null, tapTimer = null, start = null, held = false, suppress = false;
    const tap = tapOf(config);
    const hold = config.hold_action;
    const double = config.double_tap_action;
    const cancelHold = () => { this._cancel(holdTimer); holdTimer = null; start = null; };
    const cancel = (reset = true) => {
      cancelHold(); this._cancel(tapTimer); tapTimer = null;
      if (reset) { held = false; suppress = false; }
    };
    this._gestures.push(cancel);
    node.addEventListener('pointerdown', event => {
      if (event.button !== 0 || !event.isPrimary) return;
      cancelHold(); held = false; suppress = false; start = [event.clientX, event.clientY];
      if (hold && hold.action !== 'none') {
        holdTimer = this._later(() => {
          holdTimer = null; held = true;
          this._cancel(tapTimer); tapTimer = null;
          run(hold);
        }, 500);
      }
    });
    node.addEventListener('pointermove', event => {
      if (!start) return;
      if (Math.hypot(event.clientX - start[0], event.clientY - start[1]) <= 12) return;
      suppress = true; start = null;
      this._cancel(holdTimer); holdTimer = null;
    });
    node.addEventListener('pointerup', cancelHold);
    node.addEventListener('pointercancel', () => { suppress = true; cancelHold(); });
    node.addEventListener('pointerleave', cancelHold);
    if (hold && hold.action !== 'none') node.addEventListener('contextmenu', event => event.preventDefault());
    node.addEventListener('click', event => {
      event.stopPropagation();
      if (held || suppress) { held = false; suppress = false; return; }
      if (!double || double.action === 'none' || event.detail === 0) { run(tap); return; }
      if (tapTimer !== null) {
        this._cancel(tapTimer); tapTimer = null; run(double);
      } else {
        tapTimer = this._later(() => { tapTimer = null; run(tap); }, 260);
      }
    });
    node.addEventListener('keydown', event => {
      if ((event.key === 'Enter' || event.key === ' ') && !event.repeat) {
        event.preventDefault(); event.stopPropagation(); run(tap);
      }
    });
    return cancel;
  }
  async _runAction(action, entry) {
    if (!action || !this.isConnected) return;
    if (action.action === 'none') return;
    if (entry && (entry.node.hidden || !this._open || (entry.outer && entry.parent !== this._group))) return;
    const item = entry ? entry.item : this._localConfig;
    try {
      if (action.action === 'cm-group') { this._toggleGroup(item); return; }
      if (action.confirmation) {
        const confirmation = action.confirmation;
        const exempt = record(confirmation) && list(confirmation.exemptions).some(value => value.user === this._hass?.user?.id);
        if (!exempt && !window.confirm(confirmation.text || 'Are you sure?')) return;
      }
      const feedback = item.haptic ?? this._localConfig.haptic;
      if (feedback) emit(this, 'haptic', feedback === true ? 'light' : feedback);
      switch (action.action) {
        case 'menu': this._toggle(); return;
        case 'navigate': {
          if (!action.navigation_path) throw new Error('navigation_path is required');
          const url = new URL(action.navigation_path, location.href);
          if (url.origin !== location.origin || !['http:', 'https:'].includes(url.protocol)) throw new Error('Navigation must stay within Home Assistant');
          history[action.navigation_replace ? 'replaceState' : 'pushState'](null, '', action.navigation_path);
          window.dispatchEvent(new Event('location-changed', { bubbles: true, composed: true }));
          break;
        }
        case 'call-service':
        case 'perform-action': {
          const name = action.action === 'call-service' ? action.service : action.perform_action;
          if (typeof name !== 'string' || !/^[a-zA-Z0-9_]+\.[a-zA-Z0-9_]+$/.test(name)) throw new Error('Invalid service/action name');
          if (!this._hass?.callService) throw new Error('Home Assistant is not connected');
          const [domain, service] = name.split('.');
          const data = action.action === 'call-service' ? action.service_data || action.data || {} : action.data || {};
          if (action.target !== undefined) await this._hass.callService(domain, service, data, action.target);
          else await this._hass.callService(domain, service, data);
          break;
        }
        case 'toggle': {
          const entity = action.entity ?? item.entity;
          if (!entity) throw new Error('An entity is required for toggle');
          if (!this._hass?.callService) throw new Error('Home Assistant is not connected');
          await this._hass.callService('homeassistant', 'toggle', { entity_id: entity });
          break;
        }
        case 'more-info': {
          const entityId = action.entity ?? item.entity;
          if (typeof entityId !== 'string') throw new Error('An entity is required for more-info');
          emit(this, 'hass-more-info', { entityId });
          break;
        }
        case 'url': {
          if (!action.url_path) throw new Error('url_path is required');
          const url = new URL(action.url_path, location.href);
          if (!['https:', 'http:'].includes(url.protocol)) throw new Error('Invalid URL protocol');
          window.open(url.href, '_blank', 'noopener,noreferrer');
          break;
        }
        default: throw new Error('Unsupported action: ' + action.action);
      }
      if (entry?.outer && entry.parent !== this._group) return;
      if (item.close_on_action ?? this._localConfig.close_on_action) this._close();
      else this._resetCloseTimer();
    } catch (error) {
      this._error(error.message || String(error));
      this._resetCloseTimer();
    }
  }
  _error(message) {
    if (this._errorNode) {
      this._errorNode.textContent = message; this._errorNode.hidden = false;
      this._cancel(this._errorTimer);
      this._errorTimer = this._later(() => { if (this._errorNode) this._errorNode.hidden = true; }, 6000);
    }
    console.warn('[Circle Menu Card]', message);
  }
  set hass(hass) { this._hass = hass; this._refresh(); }
  _refresh() {
    if (!this._menu) return;
    const states = this._hass?.states || {};
    const visible = item => (item.conditions || []).every(condition => matches(condition, states));
    // A group that disappears (conditions) closes its submenu.
    if (this._group && !(visible(this._group) && this._entries.some(entry => !entry.outer && entry.item === this._group))) {
      for (const entry of this._entries) if (entry.outer) entry.cancelGesture?.();
      this._group = null;
    }
    for (const entry of this._entries) {
      const { item, node, icon, badge } = entry;
      const ids = entityIds(item);
      const positives = item.positive_states || this._localConfig.positive_states || POSITIVE_STATES;
      const state = states[ids[0]]?.state;
      const override = state !== undefined && own(item.states || {}, state) && record(item.states[state]) ? item.states[state] : {};
      node.hidden = (entry.outer && entry.parent !== this._group) || !visible(item);
      node.classList.toggle('active', ids.some(id => positives.includes(states[id]?.state)));
      node.title = override.alt || item.alt || 'Item ' + (entry.index + 1);
      node.setAttribute('aria-label', node.title);
      icon.setAttribute('icon', override.icon || item.icon || states[ids[0]]?.attributes?.icon || (isGroup(item) ? 'mdi:dots-horizontal' : 'mdi:circle-outline'));
      setVar(node, '--cm-item-icon-color', override.icon_color ?? item.icon_color);
      setVar(node, '--cm-item-background', override.background_color ?? item.background_color);
      setVar(node, '--cm-active-color', override.background_color ?? item.active_color);
      const badgeConfig = own(override, 'badge') ? override.badge : item.badge;
      const value = badgeValue(badgeConfig, states, positives);
      badge.hidden = value === undefined || value === null || value === false || value === '' || (record(badgeConfig) && badgeConfig.hide_zero && Number(value) === 0);
      badge.textContent = badge.hidden ? '' : String(value);
      setVar(node, '--cm-badge-color', record(badgeConfig) ? badgeConfig.color : undefined);
      setVar(node, '--cm-badge-background', record(badgeConfig) ? badgeConfig.background_color : undefined);
    }
    const ring = ringOptions(this._localConfig, this._group);
    setVar(this._menu, '--cm-outer-color', ring.color);
    setVar(this._menu, '--cm-outer-opacity', ring.opacity);
    this._layout(); this._syncOpen();
  }
  _layout() {
    if (!this._menu) return;
    const config = this._localConfig;
    const font = parseFloat(getComputedStyle(this._menu).fontSize) || 16;
    const button = positive(config.button_size, 3.5 * font);
    const diameter = positive(config.item_size, 3 * font);
    const ring = ringOptions(config, this._group);
    const outerDiameter = positive(ring.item_size, diameter);
    const inner = this._entries.filter(entry => !entry.outer && !entry.node.hidden);
    const outer = this._entries.filter(entry => entry.outer && !entry.node.hidden);
    const first = layout(inner.length, config, 7 * font, diameter, config.item_size === undefined);
    const innerMargin = Math.max(1.125 * font, button / 2 - diameter / 2);
    const firstEdge = Math.max(button / 2, first.radius + diameter / 2 + innerMargin);
    // Use the inner ring's margin as the minimum clearance on BOTH sides of the outer buttons.
    const outerMinimum = firstEdge + outerDiameter / 2 + innerMargin;
    const outerScope = { opening_angle: ring.opening_angle ?? 80, radius: Math.max(positive(ring.radius, 11.5 * font), outerMinimum) };
    const second = layout(outer.length, outerScope, outerMinimum, outerDiameter, false);
    // The button center is exactly halfway between the two concentric disk edges.
    const secondEdge = 2 * second.radius - firstEdge;
    setVar(this._menu, '--cm-inner-scale', firstEdge * 2 / button);
    setVar(this._menu, '--cm-outer-scale', secondEdge * 2 / button);
    for (const [entries, placement, size] of [[inner, first, diameter], [outer, second, outerDiameter]]) {
      entries.forEach((entry, index) => {
        const angle = placement.values[index] * Math.PI / 180;
        const x = placement.radius * Math.cos(angle) * (this._position.endsWith('left') ? 1 : -1);
        const y = placement.radius * Math.sin(angle) * (this._position.startsWith('top') ? -1 : 1);
        setVar(entry.node, '--x', x + 'px'); setVar(entry.node, '--y', y + 'px');
        // Center the outer hit target on the actual disk origin, not the legacy .2em offset.
        if (entry.outer) setVar(entry.node, '--cm-item-offset', (button - size) / 2 + 'px');
        if (config.button_size !== undefined || config.item_size !== undefined || (entry.outer && ring.item_size !== undefined)) {
          setVar(entry.node, '--cm-item-size', size + 'px');
          if (!entry.outer) setVar(entry.node, '--cm-item-offset', (button - size) / 2 - .05 * font + 'px');
        }
      });
    }
  }
  getCardSize() { return 0; }
  static getStubConfig() {
    return { icon: 'mdi:menu', items: [{ icon: 'mdi:home', alt: 'Home', tap_action: { action: 'navigate', navigation_path: '/lovelace/0' } }] };
  }
  static getConfigElement() { return document.createElement('circle-menu-card-editor'); }
}

const TEXT = {
  en: {
    source: 'Menu source', own: 'This card', global: 'Shared file',
    ownHelp: 'The entries are stored in this card.',
    globalHelp: 'Load the menu from a JSON file, so several dashboards share one menu.',
    url: 'File URL', urlHelp: 'e.g. /local/circle-menu.json (the file is stored in /config/www/)',
    loading: 'Loading the file…', loadError: 'The file could not be loaded: {0}', retry: 'Try again',
    enterUrl: 'Enter the URL of the shared file.', preview: 'Entries in the file',
    adopt: 'Copy entries into this card', adoptHelp: 'Use the file as a starting point and change the entries for this card only.',
    overrideWarn: 'This card has its own entries. They replace the entries of the file.', removeOverride: 'Use entries from the file',
    entries: 'Entries', noEntries: 'No entries yet.', addItem: 'Add entry', addGroup: 'Add group', addChild: 'Add entry',
    export: 'Export as shared file', exportHelp: 'Downloads circle-menu.json. Store it in /config/www/ and choose “Shared file” on your other dashboards.',
    groupCount: '{0} entries', groupCountOne: '1 entry', groupEmpty: 'Group · empty',
    edit: 'Edit', remove: 'Remove', moveUp: 'Move up', moveDown: 'Move down', back: 'Back', drag: 'Drag to reorder',
    entry: 'Entry', group: 'Group', groupHint: 'Tapping a group opens its submenu with the entries below it.',
    icon: 'Icon', name: 'Name', entity: 'Entity (optional)', entityHelp: 'Highlights the entry while the entity is on.',
    tap: 'Tap action', hold: 'Hold action', double: 'Double-tap action',
    location: 'Show in', mainLevel: 'Main menu', inGroup: 'Group “{0}”',
    subColor: 'Submenu color', reset: 'Reset to default', default: 'Default',
    more: 'More options', iconColor: 'Icon color', background: 'Background color', activeColor: 'Color when on',
    closeOnAction: 'Close the menu after this action', inherit: 'Like the card', yes: 'Yes', no: 'No',
    states: 'Different look per state (YAML)', conditions: 'Show only when (YAML)', badge: 'Badge (YAML)',
    appearance: 'Appearance', appearanceGlobal: 'Appearance on this dashboard',
    appearanceGlobalHelp: 'These settings override the shared file for this card only.',
    position: 'Position', 'bottom-right': 'Bottom right', 'bottom-left': 'Bottom left', 'top-right': 'Top right', 'top-left': 'Top left',
    mainIcon: 'Button icon', buttonColor: 'Button color', menuColor: 'Menu color', outerColor: 'Submenu color',
    behavior: 'Behavior', autoClose: 'Close automatically after', autoCloseHelp: 'Seconds. Leave empty to keep the menu open.',
    closeAfter: 'Close the menu after an action', deleteItem: 'Delete entry', deleteGroup: 'Delete group',
    action: { none: 'No action', toggle: 'Toggle', 'more-info': 'Show details', navigate: 'Opens {0}', url: 'Opens a link',
      'perform-action': 'Runs {0}', 'call-service': 'Runs {0}', menu: 'Opens/closes the menu' },
  },
  de: {
    source: 'Menü-Quelle', own: 'Diese Karte', global: 'Gemeinsame Datei',
    ownHelp: 'Die Einträge werden in dieser Karte gespeichert.',
    globalHelp: 'Das Menü wird aus einer JSON-Datei geladen. So nutzen mehrere Dashboards dasselbe Menü.',
    url: 'Datei-URL', urlHelp: 'z. B. /local/circle-menu.json (die Datei liegt in /config/www/)',
    loading: 'Datei wird geladen …', loadError: 'Die Datei konnte nicht geladen werden: {0}', retry: 'Erneut versuchen',
    enterUrl: 'Gib die URL der gemeinsamen Datei ein.', preview: 'Einträge aus der Datei',
    adopt: 'Einträge in diese Karte übernehmen', adoptHelp: 'Die Datei dient als Vorlage, die Einträge gelten dann nur für diese Karte.',
    overrideWarn: 'Diese Karte hat eigene Einträge. Sie ersetzen die Einträge aus der Datei.', removeOverride: 'Einträge aus der Datei verwenden',
    entries: 'Einträge', noEntries: 'Noch keine Einträge.', addItem: 'Eintrag hinzufügen', addGroup: 'Gruppe hinzufügen', addChild: 'Eintrag hinzufügen',
    export: 'Als gemeinsame Datei exportieren', exportHelp: 'Lädt circle-menu.json herunter. Lege sie in /config/www/ ab und wähle auf den anderen Dashboards „Gemeinsame Datei“.',
    groupCount: '{0} Einträge', groupCountOne: '1 Eintrag', groupEmpty: 'Gruppe · leer',
    edit: 'Bearbeiten', remove: 'Entfernen', moveUp: 'Nach oben', moveDown: 'Nach unten', back: 'Zurück', drag: 'Zum Sortieren ziehen',
    entry: 'Eintrag', group: 'Gruppe', groupHint: 'Ein Tippen auf die Gruppe öffnet ihr Untermenü mit den Einträgen darunter.',
    icon: 'Icon', name: 'Name', entity: 'Entität (optional)', entityHelp: 'Der Eintrag wird hervorgehoben, solange die Entität an ist.',
    tap: 'Aktion beim Tippen', hold: 'Aktion beim Halten', double: 'Aktion beim Doppeltippen',
    location: 'Anzeigen in', mainLevel: 'Hauptmenü', inGroup: 'Gruppe „{0}“',
    subColor: 'Farbe des Untermenüs', reset: 'Auf Standard zurücksetzen', default: 'Standard',
    more: 'Weitere Optionen', iconColor: 'Icon-Farbe', background: 'Hintergrundfarbe', activeColor: 'Farbe, wenn an',
    closeOnAction: 'Menü nach dieser Aktion schließen', inherit: 'Wie die Karte', yes: 'Ja', no: 'Nein',
    states: 'Aussehen je Zustand (YAML)', conditions: 'Nur anzeigen, wenn (YAML)', badge: 'Badge (YAML)',
    appearance: 'Darstellung', appearanceGlobal: 'Darstellung auf diesem Dashboard',
    appearanceGlobalHelp: 'Diese Einstellungen überschreiben die gemeinsame Datei nur für diese Karte.',
    position: 'Position', 'bottom-right': 'Unten rechts', 'bottom-left': 'Unten links', 'top-right': 'Oben rechts', 'top-left': 'Oben links',
    mainIcon: 'Icon des Buttons', buttonColor: 'Buttonfarbe', menuColor: 'Menüfarbe', outerColor: 'Farbe der Untermenüs',
    behavior: 'Verhalten', autoClose: 'Automatisch schließen nach', autoCloseHelp: 'Sekunden. Leer lassen, damit das Menü offen bleibt.',
    closeAfter: 'Menü nach einer Aktion schließen', deleteItem: 'Eintrag löschen', deleteGroup: 'Gruppe löschen',
    action: { none: 'Keine Aktion', toggle: 'Umschalten', 'more-info': 'Zeigt Details', navigate: 'Öffnet {0}', url: 'Öffnet einen Link',
      'perform-action': 'Führt {0} aus', 'call-service': 'Führt {0} aus', menu: 'Öffnet/schließt das Menü' },
  },
};
const EDITOR_CSS = `
:host{display:block}
.editor{display:flex;flex-direction:column;gap:20px}
.section{display:flex;flex-direction:column;gap:10px}
.title{font-size:16px;font-weight:500;color:var(--primary-text-color)}
.hint{margin:0;font-size:13px;line-height:1.45;color:var(--secondary-text-color)}
.segmented{display:flex;border:1px solid var(--divider-color);border-radius:20px;overflow:hidden}
.segmented button{flex:1;min-height:40px;padding:0 12px;border:0;background:none;color:var(--primary-text-color);font:inherit;font-weight:500;cursor:pointer}
.segmented button+button{border-left:1px solid var(--divider-color)}
.segmented button.selected{background:var(--primary-color);color:var(--text-primary-color,#fff)}
.list{display:flex;flex-direction:column}
.row{display:flex;align-items:center;gap:12px;min-height:56px}
.handle{flex:none;cursor:grab;color:var(--secondary-text-color);padding:4px}
.row-icon{flex:none;width:40px;height:40px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:var(--secondary-background-color,rgba(127,127,127,.15));color:var(--primary-text-color)}
.row-icon.group{background:var(--primary-color);color:var(--text-primary-color,#fff)}
.row-text{flex:1;min-width:0;cursor:pointer;outline:0}
.row-text:focus-visible .primary{text-decoration:underline}
.primary,.secondary{overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
.primary{color:var(--primary-text-color)}
.secondary{font-size:12px;color:var(--secondary-text-color)}
.children{margin:0 0 8px 19px;padding-left:20px;border-left:2px solid var(--divider-color)}
.children .row{min-height:48px}
.children .row-icon{width:32px;height:32px}
.actions{display:flex;flex-wrap:wrap;gap:8px}
.text-btn{display:inline-flex;align-items:center;gap:6px;min-height:36px;padding:0 14px;border-radius:18px;border:1px solid var(--divider-color);background:none;color:var(--primary-color);font:inherit;font-size:14px;font-weight:500;cursor:pointer}
.text-btn.plain{border-color:transparent;padding:0 8px}
.text-btn:hover{background:rgba(var(--rgb-primary-color,3,169,244),.08)}
.text-btn.danger{color:var(--error-color,#db4437)}
.text-btn ha-icon{--mdc-icon-size:18px}
.icon-btn{flex:none;display:inline-flex;align-items:center;justify-content:center;width:40px;height:40px;border:0;border-radius:50%;background:none;color:var(--secondary-text-color);cursor:pointer}
.icon-btn:hover{background:rgba(127,127,127,.12)}
ha-icon-button{flex:none;color:var(--secondary-text-color)}
.field{display:flex;flex-direction:column;gap:4px}
.field ha-selector{display:block}
.color{display:flex;align-items:center;gap:12px;min-height:48px}
.color-text{flex:1;min-width:0}
.swatch{flex:none;position:relative;width:32px;height:32px;border-radius:50%;border:1px solid var(--divider-color);box-sizing:border-box;cursor:pointer;overflow:hidden}
.swatch.empty{background:repeating-linear-gradient(45deg,transparent 0 4px,var(--divider-color) 4px 5px)}
.swatch input{position:absolute;inset:0;width:100%;height:100%;opacity:0;cursor:pointer;border:0;padding:0}
.swatch:focus-within{outline:2px solid var(--primary-color);outline-offset:2px}
.panel-body{display:flex;flex-direction:column;gap:14px;padding:8px 12px 14px}
ha-expansion-panel .panel-body{padding:8px 0 12px}
details.panel{border:1px solid var(--divider-color);border-radius:12px}
details.panel>summary{padding:12px;font-weight:500;cursor:pointer}
.header{display:flex;align-items:center;gap:4px;margin:-4px 0 -6px -8px}
.header .title{font-size:18px}
.notice{padding:12px;border-radius:12px;font-size:13px;line-height:1.45;background:rgba(var(--rgb-warning-color,255,166,0),.15);color:var(--primary-text-color)}
.problem{color:var(--error-color,#db4437)}
.error{padding:12px;border-radius:12px;background:rgba(var(--rgb-error-color,219,68,55),.12);color:var(--error-color,#db4437)}
.error:empty{display:none}
label.field>span{font-size:13px;color:var(--secondary-text-color)}
label.field input:not([type=checkbox]),label.field select,label.field textarea{font:inherit;color:var(--primary-text-color);background:var(--card-background-color);border:1px solid var(--divider-color);border-radius:6px;padding:8px;box-sizing:border-box;width:100%}
label.field input[type=checkbox]{align-self:start}
small.helper{font-size:12px;color:var(--secondary-text-color)}
`;
// Load the editor building blocks Home Assistant only loads on demand (selectors, sortable list).
let haElements;
function loadHaElements() {
  haElements ||= (async () => {
    try {
      const helpers = await window.loadCardHelpers?.();
      const card = await helpers?.createCardElement({ type: 'entities', entities: [] });
      await card?.constructor?.getConfigElement?.();
    } catch (_) { /* Optional: the editor falls back to plain inputs. */ }
  })();
  return haElements;
}
class CircleMenuCardEditor extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this._view = null;
    this._mode = null;
    this._panels = new Set();
    this._remote = new Map();
  }
  set hass(hass) {
    const first = !this._hass;
    this._hass = hass;
    for (const selector of this.shadowRoot.querySelectorAll('ha-selector')) selector.hass = hass;
    if (first && this._config) this._render();
  }
  setConfig(config) {
    // Invalid YAML makes Home Assistant show the code editor with this message.
    const next = validate(record(config) ? migrate(clone(config)) : config);
    if (this._config && JSON.stringify(next) === JSON.stringify(this._config)) return;
    this._config = next;
    if (this._view && !record(this._value(this._view))) this._view = null;
    this._render();
    // Store submenus converted from the beta syntax in the new format.
    if (record(config) && next !== config && JSON.stringify(next) !== JSON.stringify(config)) {
      Promise.resolve().then(() => emit(this, 'config-changed', { config: clone(this._config) }));
    }
  }
  connectedCallback() {
    if (this._config) this._render();
    loadHaElements();
    for (const name of ['ha-selector', 'ha-sortable', 'ha-expansion-panel', 'ha-icon-button']) {
      if (!customElements.get(name)) {
        customElements.whenDefined(name).then(() => { if (this.isConnected && this._config) this._render(); });
      }
    }
  }
  _t(key, ...args) {
    const language = String(this._hass?.locale?.language || this._hass?.language || globalThis.navigator?.language || 'en');
    const lookup = table => key.split('.').reduce((value, part) => value?.[part], table);
    const text = lookup(TEXT[language.toLowerCase().startsWith('de') ? 'de' : 'en']) ?? lookup(TEXT.en) ?? key;
    return args.reduce((result, value, index) => result.replace('{' + index + '}', value), text);
  }
  _value(path, source = this._config) { return path.reduce((target, key) => target?.[key], source); }
  // Apply a change, validate it and pass it to Home Assistant.
  _update(mutate, rebuild = true) {
    const draft = clone(this._config);
    const next = mutate(draft) || draft;
    try { validate(next); } catch (error) { this._showError(error.message); return false; }
    this._showError('');
    this._config = next;
    emit(this, 'config-changed', { config: clone(next) });
    if (rebuild) this._render();
    return true;
  }
  _set(path, value, rebuild = false) {
    return this._update(next => {
      let target = next;
      for (const key of path.slice(0, -1)) {
        if (!record(target[key]) && !Array.isArray(target[key])) target[key] = {};
        target = target[key];
      }
      const key = path[path.length - 1];
      if (value === undefined || value === null || value === '') delete target[key]; else target[key] = value;
    }, rebuild);
  }
  _showError(message) { if (this._error) this._error.textContent = message; }
  _list(next, path) {
    let target = next;
    for (const key of path) {
      if (target[key] === undefined) target[key] = [];
      target = target[key];
    }
    return target;
  }
  // ---- building blocks -------------------------------------------------
  _field(parent, { path, selector, label, helper, value, toConfig = v => v, onChange, rebuild = false, required = false }) {
    const current = value !== undefined || !path ? value : this._value(path);
    const change = input => onChange ? onChange(input) : this._set(path, toConfig(input), rebuild);
    const field = element('div', 'field');
    if (customElements.get('ha-selector')) {
      const node = element('ha-selector');
      node.hass = this._hass; node.selector = selector; node.value = current;
      node.label = label; node.required = required;
      if (helper) node.helper = helper;
      node.addEventListener('value-changed', event => { event.stopPropagation(); change(event.detail.value); });
      field.append(node);
    } else field.append(this._fallback(selector, label, helper, current, change));
    parent.append(field);
    return field;
  }
  _fallback(selector, label, helper, current, change) {
    const row = element('label', 'field');
    row.append(element('span', null, label));
    const type = Object.keys(selector)[0];
    let input;
    if (type === 'boolean') {
      input = element('input'); input.type = 'checkbox'; input.checked = current === true;
      input.addEventListener('change', () => change(input.checked));
    } else if (type === 'select') {
      input = element('select');
      for (const option of selector.select.options) {
        const node = element('option', null, option.label); node.value = option.value; input.append(node);
      }
      input.value = current ?? '';
      input.addEventListener('change', () => change(input.value));
    } else if (type === 'number') {
      input = element('input'); input.type = 'number';
      input.min = String(selector.number.min ?? 0); input.step = String(selector.number.step ?? 'any');
      input.value = current ?? '';
      input.addEventListener('change', () => change(input.value === '' ? undefined : Number(input.value)));
    } else if (type === 'color_rgb') {
      input = element('input'); input.type = 'color';
      input.value = rgbToHex(current) || '#000000';
      input.addEventListener('change', () => change(hexToRgb(input.value)));
    } else if (type === 'ui_action' || type === 'object') {
      input = element('textarea'); input.rows = 3;
      input.value = current === undefined ? '' : JSON.stringify(current, null, 2);
      input.addEventListener('change', () => {
        try { change(input.value.trim() ? JSON.parse(input.value) : undefined); } catch (error) { this._showError('JSON: ' + error.message); }
      });
    } else {
      input = element('input'); input.type = 'text'; input.value = current ?? '';
      input.addEventListener('change', () => change(input.value));
    }
    row.append(input);
    if (helper) row.append(element('small', 'helper', helper));
    return row;
  }
  // A compact color row: shows “Default” until a color is chosen, and can be reset.
  _color(parent, path, label) {
    const value = this._value(path);
    const row = element('div', 'color');
    const text = element('div', 'color-text');
    text.append(element('div', 'primary', label), element('div', 'secondary', typeof value === 'string' ? value : this._t('default')));
    const swatch = element('label', 'swatch' + (value === undefined ? ' empty' : ''));
    if (value !== undefined) swatch.style.background = value;
    const input = element('input'); input.type = 'color';
    input.value = hexToRgb(value) ? value : '#3498db';
    input.setAttribute('aria-label', label);
    input.addEventListener('change', () => this._set(path, input.value, true));
    swatch.append(input);
    row.append(text, swatch);
    if (value !== undefined) row.append(this._iconButton('mdi:backup-restore', this._t('reset'), () => this._set(path, undefined, true)));
    parent.append(row);
  }
  _action(parent, path, key, label) {
    const item = this._value(path);
    const legacy = key === 'tap_action' && !own(item, 'tap_action') && own(item, 'action');
    const value = item[legacy ? 'action' : key];
    const supported = value === undefined || HA_ACTIONS.includes(value.action) || value.action === 'call-service';
    const display = value?.action === 'call-service'
      ? { ...value, action: 'perform-action', perform_action: value.service, data: value.service_data || value.data, service: undefined, service_data: undefined }
      : value;
    this._field(parent, {
      label, value: display,
      selector: supported ? { ui_action: { actions: HA_ACTIONS, default_action: 'none' } } : { object: {} },
      onChange: input => this._update(next => {
        const target = this._value(path, next);
        if (key === 'tap_action') delete target.action;
        if (input === undefined || input === null) delete target[key]; else target[key] = input;
      }, false),
    });
  }
  _iconButton(icon, label, onClick) {
    let button;
    if (customElements.get('ha-icon-button')) {
      button = element('ha-icon-button'); button.label = label;
    } else {
      button = element('button', 'icon-btn'); button.type = 'button';
      button.setAttribute('aria-label', label); button.title = label;
    }
    const glyph = element('ha-icon'); glyph.setAttribute('icon', icon); button.append(glyph);
    button.addEventListener('click', event => { event.stopPropagation(); onClick(); });
    return button;
  }
  _textButton(label, icon, onClick, className = '') {
    const button = element('button', ('text-btn ' + className).trim()); button.type = 'button';
    if (icon) { const glyph = element('ha-icon'); glyph.setAttribute('icon', icon); button.append(glyph); }
    button.append(element('span', null, label));
    button.addEventListener('click', onClick);
    return button;
  }
  _panel(parent, title, key, build) {
    const body = element('div', 'panel-body');
    let panel;
    if (customElements.get('ha-expansion-panel')) {
      panel = element('ha-expansion-panel');
      panel.header = title; panel.outlined = true; panel.expanded = this._panels.has(key);
      panel.addEventListener('expanded-changed', event => {
        if (event.target !== panel) return;
        if (event.detail.expanded) this._panels.add(key); else this._panels.delete(key);
      });
      panel.append(body);
    } else {
      panel = element('details', 'panel'); panel.open = this._panels.has(key);
      panel.addEventListener('toggle', () => { if (panel.open) this._panels.add(key); else this._panels.delete(key); });
      panel.append(element('summary', null, title), body);
    }
    panel.setAttribute('data-panel', key);
    build(body);
    parent.append(panel);
  }
  // ---- descriptions ----------------------------------------------------
  _name(item, index) {
    const entity = item.entity && this._hass?.states?.[item.entity];
    return item.alt || entity?.attributes?.friendly_name || (isGroup(item) ? this._t('group') : this._t('entry')) + ' ' + (index + 1);
  }
  _icon(item) {
    return item.icon || this._hass?.states?.[item.entity]?.attributes?.icon || (isGroup(item) ? 'mdi:dots-horizontal' : 'mdi:circle-outline');
  }
  _describe(item) {
    if (isGroup(item)) {
      const count = item.items.length;
      return count === 0 ? this._t('groupEmpty') : this._t('group') + ' · ' + (count === 1 ? this._t('groupCountOne') : this._t('groupCount', count));
    }
    const action = tapOf(item) || { action: 'none' };
    const target = action.navigation_path || action.perform_action || action.service || '';
    const text = TEXT.en.action[action.action] ? this._t('action.' + action.action, target) : action.action;
    const entity = action.entity || item.entity;
    return entity ? text + ' · ' + entity : text;
  }
  // ---- views -----------------------------------------------------------
  _render() {
    if (!this._config) return;
    const root = element('div', 'editor');
    this._error = element('div', 'error'); this._error.setAttribute('role', 'alert');
    root.append(this._error);
    this._previewNode = null;
    if (this._view) this._renderEntry(root); else this._renderMain(root);
    this.shadowRoot.replaceChildren(element('style', null, EDITOR_CSS), root);
  }
  _source() { return this._config.json_config !== undefined ? 'global' : this._mode || 'own'; }
  _renderMain(root) {
    const shared = this._source() === 'global';
    const source = element('div', 'section');
    source.append(element('div', 'title', this._t('source')));
    const switcher = element('div', 'segmented'); switcher.setAttribute('role', 'radiogroup');
    for (const mode of ['own', 'global']) {
      const button = element('button', this._source() === mode ? 'selected' : '', this._t(mode));
      button.type = 'button'; button.setAttribute('role', 'radio');
      button.setAttribute('aria-checked', String(this._source() === mode));
      button.addEventListener('click', () => this._setSource(mode));
      switcher.append(button);
    }
    source.append(switcher, element('p', 'hint', this._t(shared ? 'globalHelp' : 'ownHelp')));
    root.append(source);
    if (shared) this._renderShared(root); else this._renderEntries(root);
    this._panel(root, this._t(shared ? 'appearanceGlobal' : 'appearance'), 'appearance', body => this._renderAppearance(body, shared));
    this._panel(root, this._t('behavior'), 'behavior', body => this._renderBehavior(body));
  }
  _setSource(mode) {
    this._mode = mode;
    if (mode === 'own' && this._config.json_config !== undefined) this._update(next => { delete next.json_config; });
    else this._render();
  }
  _renderEntries(root) {
    const section = element('div', 'section');
    section.append(element('div', 'title', this._t('entries')));
    const items = this._config.items || [];
    if (items.length) section.append(this._tree(['items'], items, 0, true));
    else section.append(element('p', 'hint', this._t('noEntries')));
    const actions = element('div', 'actions');
    actions.append(
      this._textButton(this._t('addItem'), 'mdi:plus', () => this._add(['items'], { icon: 'mdi:gesture-tap', tap_action: { action: 'none' } })),
      this._textButton(this._t('addGroup'), 'mdi:folder-plus-outline', () => this._add(['items'], { icon: 'mdi:dots-horizontal', items: [] })));
    section.append(actions);
    root.append(section);
    if (items.length) {
      const share = element('div', 'section');
      const exportButton = this._textButton(this._t('export'), 'mdi:download', () => this._export(), 'plain');
      exportButton.style.alignSelf = 'flex-start';
      share.append(exportButton, element('p', 'hint', this._t('exportHelp')));
      root.append(share);
    }
  }
  _tree(path, items, level, editable) {
    const container = element('div', 'list');
    const sortable = editable && Boolean(customElements.get('ha-sortable'));
    items.forEach((item, index) => container.append(this._row([...path, index], item, index, items.length, level, editable, sortable)));
    if (!sortable) return container;
    const wrapper = element('ha-sortable');
    wrapper.handleSelector = '.handle-' + level;
    wrapper.setAttribute('handle-selector', '.handle-' + level);
    wrapper.append(container);
    wrapper.addEventListener('item-moved', event => {
      event.stopPropagation();
      if (event.target === wrapper) this._move(path, event.detail.oldIndex, event.detail.newIndex);
    });
    return wrapper;
  }
  _row(path, item, index, count, level, editable, sortable) {
    const entry = element('div', 'entry');
    entry.setAttribute('data-path', JSON.stringify(path));
    const row = element('div', 'row');
    if (sortable) {
      const handle = element('ha-icon', 'handle handle-' + level);
      handle.setAttribute('icon', 'mdi:drag'); handle.title = this._t('drag');
      row.append(handle);
    }
    const badge = element('div', 'row-icon' + (isGroup(item) ? ' group' : ''));
    const glyph = element('ha-icon'); glyph.setAttribute('icon', this._icon(item)); badge.append(glyph);
    const text = element('div', 'row-text');
    text.append(element('div', 'primary', this._name(item, index)), element('div', 'secondary', this._describe(item)));
    row.append(badge, text);
    if (editable) {
      text.setAttribute('role', 'button'); text.tabIndex = 0;
      text.addEventListener('click', () => this._open(path));
      text.addEventListener('keydown', event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); this._open(path); } });
      const parent = path.slice(0, -1);
      if (!sortable && index > 0) row.append(this._iconButton('mdi:arrow-up', this._t('moveUp'), () => this._move(parent, index, index - 1)));
      if (!sortable && index < count - 1) row.append(this._iconButton('mdi:arrow-down', this._t('moveDown'), () => this._move(parent, index, index + 1)));
      row.append(this._iconButton('mdi:pencil', this._t('edit'), () => this._open(path)),
        this._iconButton('mdi:delete-outline', this._t('remove'), () => this._remove(path)));
    }
    entry.append(row);
    if (isGroup(item) && level === 0) {
      const children = element('div', 'children');
      if (item.items.length) children.append(this._tree([...path, 'items'], item.items, 1, editable));
      if (editable) {
        const add = this._textButton(this._t('addChild'), 'mdi:plus', () => this._add([...path, 'items'], { icon: 'mdi:gesture-tap', tap_action: { action: 'none' } }), 'plain');
        add.style.alignSelf = 'flex-start';
        children.append(add);
      }
      entry.append(children);
    }
    return entry;
  }
  _open(path) { this._view = path; this._render(); this.scrollIntoView?.({ block: 'nearest' }); }
  _add(path, item) {
    let index;
    if (this._update(next => { const items = this._list(next, path); index = items.length; items.push(item); }, false)) this._open([...path, index]);
  }
  _remove(path) {
    this._update(next => { this._value(path.slice(0, -1), next).splice(path[path.length - 1], 1); }, false);
    this._view = null;
    this._render();
  }
  _move(path, from, to) {
    if (from === to) { this._render(); return; }
    this._update(next => {
      const items = this._value(path, next);
      items.splice(to, 0, items.splice(from, 1)[0]);
    });
  }
  _relocate(path, target) {
    const destination = target === 'main' ? ['items'] : ['items', Number(target), 'items'];
    if (JSON.stringify(destination) === JSON.stringify(path.slice(0, -1))) return;
    let index;
    this._update(next => {
      const [item] = this._value(path.slice(0, -1), next).splice(path[path.length - 1], 1);
      // Removing an entry from the main menu can shift the index of the target group.
      const shifted = target !== 'main' && path.length === 2 && path[1] < Number(target) ? ['items', Number(target) - 1, 'items'] : destination;
      const items = this._list(next, shifted);
      index = items.length; items.push(item);
      destination.splice(0, destination.length, ...shifted);
    }, false);
    this._view = [...destination, index];
    this._render();
  }
  _export() {
    const data = clone(this._config);
    delete data.type; delete data.json_config;
    const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2) + '\n'], { type: 'application/json' }));
    const link = element('a'); link.href = url; link.download = 'circle-menu.json';
    this.shadowRoot.append(link); link.click(); link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  // ---- shared file -----------------------------------------------------
  _renderShared(root) {
    this._mode = 'global';
    const section = element('div', 'section');
    this._field(section, {
      label: this._t('url'), helper: this._t('urlHelp'), selector: { text: {} }, value: this._config.json_config ?? '',
      onChange: value => {
        this._set(['json_config'], typeof value === 'string' ? value.trim() : undefined);
        clearTimeout(this._previewTimer);
        this._previewTimer = setTimeout(() => this._renderPreview(), 500);
      },
    });
    if (this._config.items !== undefined) {
      const notice = element('div', 'notice');
      notice.append(element('div', null, this._t('overrideWarn')));
      const keep = this._textButton(this._t('removeOverride'), null, () => this._update(next => { delete next.items; }), 'plain');
      keep.style.marginTop = '4px';
      notice.append(keep);
      section.append(notice);
    }
    this._previewNode = element('div', 'section');
    section.append(this._previewNode);
    root.append(section);
    this._renderPreview();
  }
  _renderPreview() {
    const node = this._previewNode;
    if (!node) return;
    const url = this._config.json_config;
    node.replaceChildren();
    if (!url) { node.append(element('p', 'hint', this._t('enterUrl'))); return; }
    if (!this._remote.has(url)) this._fetchRemote(url);
    const remote = this._remote.get(url);
    if (remote.status === 'loading') { node.append(element('p', 'hint', this._t('loading'))); return; }
    if (remote.status === 'error') {
      node.append(element('p', 'hint problem', this._t('loadError', remote.error)));
      const retry = this._textButton(this._t('retry'), 'mdi:refresh', () => { this._remote.delete(url); this._renderPreview(); }, 'plain');
      retry.style.alignSelf = 'flex-start';
      node.append(retry);
      return;
    }
    node.append(element('div', 'title', this._t('preview')));
    const items = remote.config.items || [];
    node.append(items.length ? this._tree(['items'], items, 0, false) : element('p', 'hint', this._t('noEntries')));
    const adopt = this._textButton(this._t('adopt'), 'mdi:content-copy', () => {
      this._mode = 'own';
      this._update(next => { const merged = { ...clone(remote.config), ...next }; delete merged.json_config; return merged; });
    }, 'plain');
    adopt.style.alignSelf = 'flex-start';
    node.append(adopt, element('p', 'hint', this._t('adoptHelp')));
  }
  _fetchRemote(url) {
    this._remote.set(url, { status: 'loading' });
    fetch(url, { cache: 'no-store' })
      .then(response => { if (!response.ok) throw new Error('HTTP ' + response.status); return response.json(); })
      .then(json => this._remote.set(url, { status: 'ok', config: validate(migrate(json)) }))
      .catch(error => this._remote.set(url, { status: 'error', error: error.message || String(error) }))
      .then(() => { if (this._config?.json_config === url) this._renderPreview(); });
  }
  // ---- card options ----------------------------------------------------
  _renderAppearance(body, shared) {
    if (shared) body.append(element('p', 'hint', this._t('appearanceGlobalHelp')));
    const position = this._config.position || (this._config.left ? 'bottom-left' : this._config.left === false || !shared ? 'bottom-right' : undefined);
    this._field(body, {
      label: this._t('position'), value: position, required: !shared,
      selector: { select: { mode: 'dropdown', options: POSITIONS.map(value => ({ value, label: this._t(value) })) } },
      onChange: value => this._update(next => { delete next.left; if (value) next.position = value; else delete next.position; }, false),
    });
    this._field(body, { path: ['icon'], label: this._t('mainIcon'), selector: { icon: {} } });
    this._color(body, ['button_color'], this._t('buttonColor'));
    this._color(body, ['menu_background_color'], this._t('menuColor'));
    this._color(body, ['outer_background_color'], this._t('outerColor'));
  }
  _renderBehavior(body) {
    const delay = this._config.auto_close;
    this._field(body, {
      label: this._t('autoClose'), helper: this._t('autoCloseHelp'),
      value: typeof delay === 'number' && delay > 0 ? delay / 1000 : undefined,
      selector: { number: { min: 0, max: 600, step: 1, mode: 'box', unit_of_measurement: 's' } },
      onChange: value => this._set(['auto_close'], typeof value === 'number' && value > 0 ? Math.round(value * 1000) : undefined),
    });
    this._field(body, { path: ['close_on_action'], label: this._t('closeAfter'), selector: { boolean: {} }, toConfig: value => value === true ? true : undefined });
  }
  _renderEntry(root) {
    const path = this._view;
    const item = this._value(path);
    const group = isGroup(item);
    const header = element('div', 'header');
    header.append(this._iconButton('mdi:arrow-left', this._t('back'), () => { this._view = null; this._render(); }),
      element('div', 'title', this._name(item, path[path.length - 1])));
    root.append(header);
    const main = element('div', 'section');
    if (group) main.append(element('p', 'hint', this._t('groupHint')));
    this._field(main, { path: [...path, 'alt'], label: this._t('name'), selector: { text: {} } });
    this._field(main, { path: [...path, 'icon'], label: this._t('icon'), selector: { icon: {} } });
    this._field(main, { path: [...path, 'entity'], label: this._t('entity'), helper: this._t('entityHelp'), selector: { entity: {} } });
    if (group) this._color(main, [...path, 'color'], this._t('subColor'));
    else this._action(main, path, 'tap_action', this._t('tap'));
    const groups = (this._config.items || []).map((entry, index) => [entry, index]).filter(([entry]) => isGroup(entry));
    if (!group && groups.length) {
      this._field(main, {
        label: this._t('location'), value: path.length > 2 ? String(path[1]) : 'main', required: true,
        selector: { select: { mode: 'dropdown', options: [{ value: 'main', label: this._t('mainLevel') },
          ...groups.map(([entry, index]) => ({ value: String(index), label: this._t('inGroup', this._name(entry, index)) }))] } },
        onChange: value => value && this._relocate(path, value),
      });
    }
    root.append(main);
    this._panel(root, this._t('more'), 'entry-more', body => {
      this._action(body, path, 'hold_action', this._t('hold'));
      this._action(body, path, 'double_tap_action', this._t('double'));
      this._color(body, [...path, 'icon_color'], this._t('iconColor'));
      this._color(body, [...path, 'background_color'], this._t('background'));
      this._color(body, [...path, 'active_color'], this._t('activeColor'));
      if (!group) {
        const close = item.close_on_action;
        this._field(body, {
          label: this._t('closeOnAction'), value: close === true ? 'yes' : close === false ? 'no' : 'inherit', required: true,
          selector: { select: { mode: 'dropdown', options: ['inherit', 'yes', 'no'].map(value => ({ value, label: this._t(value) })) } },
          onChange: value => this._set([...path, 'close_on_action'], value === 'yes' ? true : value === 'no' ? false : undefined),
        });
      }
      this._field(body, { path: [...path, 'states'], label: this._t('states'), selector: { object: {} } });
      this._field(body, { path: [...path, 'conditions'], label: this._t('conditions'), selector: { object: {} } });
      this._field(body, { path: [...path, 'badge'], label: this._t('badge'), selector: { object: {} } });
    });
    const remove = this._textButton(this._t(group ? 'deleteGroup' : 'deleteItem'), 'mdi:delete-outline', () => this._remove(path), 'danger plain');
    remove.style.alignSelf = 'flex-start';
    root.append(remove);
  }
}
if (!customElements.get('circle-menu-card')) customElements.define('circle-menu-card', CircleMenuCard);
if (!customElements.get('circle-menu-card-editor')) customElements.define('circle-menu-card-editor', CircleMenuCardEditor);
window.customCards = window.customCards || [];
if (!window.customCards.some(card => card.type === 'circle-menu-card')) window.customCards.push({
  type: 'circle-menu-card', name: 'Circle Menu Card',
  description: 'A customizable floating circular menu card with actions.', preview: false,
  documentationURL: 'https://github.com/BRUNOsys-UG/circle-menu-card'
});
console.info('%c  CIRCLE-MENU-CARD  \n%c   Version: ' + VERSION + '   ', 'color: white; background: #3498db; font-weight: bold; padding: 5px 0;', 'color: white; background: #333; font-weight: bold; padding: 5px 0;');
})();
