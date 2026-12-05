# 2.0.0-beta.5

- Simpler submenus: an entry with its own `items` is a group, and tapping it opens its submenu. No `expand` action or `secondary` block is needed.
- New card options `outer_background_color`, `outer_opacity`, `outer_radius`, `outer_item_size`, `outer_opening_angle`; per group `color` and the same `outer_*` keys.
- Rebuilt visual editor: menu as a list with drag and drop, a separate view per entry, rarely used options under “More options”, Home Assistant's own selectors and panels, English and German labels.
- Shared menus: choose “Shared file” to preview the entries of a `json_config` file, export a card's menu as a shared file, or copy a shared menu into a card.
- Breaking for beta users: the card-wide outer ring (`secondary`, `open`, `swipe_to_expand`) and the `expand` action were removed. `items[].secondary` from beta.2–beta.4 is converted automatically.

# 2.0.0-beta.4

- Center outer menu buttons radially between the inner and outer disk boundaries, with equal clearance even for custom radii and sizes.
- Preserve original inner ring geometry and add rendered browser clearance tests.

# 2.0.0-beta.3

- Outer ring background is 80% opaque by default, independently configurable for each ring. Inner ring and menu buttons remain unchanged.
- Add opacity control in visual editor and regression tests.

# 2.0.0-beta.2

- Every inner item may define a fully independent outer ring with its own geometry, colors, icons and actions.
- Switch rings directly, toggle the selected ring, retain inner geometry and original explicit actions; edit nested rings visually.
- Add contextual ring logic and browser regression coverage.

# 2.0.0

- Preserve the original one-ring menu and configuration; add an opt-in concentric outer ring with automatic, manual and swipe opening.
- Add configurable geometry, additional positions, item colors, entity state overrides, conditions, badges, HA actions and optional gestures.
- Add a visual configuration editor with native HA selectors and editable ring items.
- Fix closed-state close icon, action duplication, timers, lifecycle, external JSON races/errors and duplicate entity highlights; remove unsafe dynamic HTML interpolation.
- Add dependency-free logic tests and browser regression tests for the original geometry.

### [1.0.3](https://github.com/bhuebschen/circle-menu-card/compare/v1.0.2...v1.0.3) (2024-05-27)

* Menu items can show the state of an entity
* 'positive' entities can have a custom color
* Configuration can be stored in /www and loaded with 'json_config'.
* 'Visual Editor' shows JSON-Configuration.
* 'positive States' can be customized

### [1.0.2](https://github.com/bhuebschen/circle-menu-card/compare/v1.0.1...v1.0.2) (2024-05-24)

* Menu item positions are now calculated.
* Clicking outside the menu now closes it.
* The floating button now displays an "x" to indicate the close behavior upon clicking.
* Default colors now follow the theme-based colors.
* Added the "auto-close on timeout" feature (thanks to @ngocjohn).

### [1.0.1](https://github.com/bhuebschen/circle-menu-card/compare/v1.0.0...v1.0.1) (2024-05-22)

* Made Circle-Menu-Card discoverable in the "ADD CARD" list.
* Removed blurry edge on Safari.
* The card now provides a stub configuration when added to the dashboard.

### 1.0.0 (2024-05-22)

Initial release
