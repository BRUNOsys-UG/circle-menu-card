# Circle Menu Card

[![hacs][hacs-image]][hacs-url]
[![GitHub Sponsors][gh-sponsors-image]][gh-sponsors-url]

![preview]

The Circle Menu Card is a custom Lovelace card for Home Assistant that allows you to create a circular menu of actions or shortcuts. This card provides a visually appealing way to access common actions or navigate to different parts of your Home Assistant dashboard.

### Features:
- **Customization:** Configure the icons, colors, and positions of the floating button and menu items to match your dashboard's theme.
- **Multiple Actions:** Each menu item can perform various actions, such as toggling lights, controlling media players, or navigating to specific dashboards.
- **Responsive Design:** The circular menu adjusts its position based on the configuration, ensuring compatibility with different screen sizes and layouts.

### Installation:

### [HACS](hacs) (Home Assistant Community Store)

1. Go to HACS page on your Home Assistant instance
1. Add this repository (https://github.com/BRUNOsys-UG/circle-menu-card) via HACS Custom repositories [How to add Custom Repositories](https://hacs.xyz/docs/faq/custom_repositories/)
1. Select `Frontend`
1. Press add icon and search for `Circle Menu Card`
1. Select Circle Menu Card repo and install
1. Force refresh the Home Assistant page (<kbd>Ctrl</kbd> + <kbd>F5</kbd> / (<kbd>Shift</kbd> +) <kbd>⌘</kbd> + <kbd>R</kbd>)
1. Add circle-menu-card to your page

[![Open your Home Assistant instance and open a repository inside the Home Assistant Community Store.](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=BRUNOsys-UG&repository=circle-menu-card&category=plugin)

### Manual

1. Download the 'circle-menu-card.js' from the latest [release][latest-release] (with right click, save link as)
1. Place the downloaded file on your Home Assistant machine in the `config/www` folder (when there is no `www` folder in the folder where your `configuration.yaml` file is, create it and place the file there)
1. In Home Assistant go to `Configuration->Lovelace Dashboards->Resources` (When there is no `resources` tag on the `Lovelace Dashboard` page, enable advanced mode in your account settings, and retry this step)
1. Add a new resource
   1. Url = `/local/circle-menu-card.js`
   1. Resource type = `module`
1. Force refresh the Home Assistant page (<kbd>Ctrl</kbd> + <kbd>F5</kbd> / (<kbd>Shift</kbd> +) <kbd>⌘</kbd> + <kbd>R</kbd>)
1. Add circle-menu-card to your page

### Configuration:
Here's an example configuration for the Circle Menu Card:

```yaml
type: 'custom:circle-menu-card'
left: false # Position the menu on the left
icon: 'mdi:menu' # Floating button icon
button_color: '#3498db' # Button background color
icon_color: 'white' # Icon color
menu_background_color: '#3498db' # Menu background color
items:
  - icon: mdi:lightbulb
    alt: Lights on...
    action:
      action: call-service
      service: light.turn_on
      service_data:
        entity_id: light.living_room
  - icon: mdi:thermometer
    alt: Default Dashboard
    action:
      action: navigate
      navigation_path: /lovelace/0
  - icon: mdi:music
    alt: Music Control
    action:
      action: call-service
      service: media_player.media_play_pause
      service_data:
        entity_id: media_player.living_room
  - icon: mdi:fan
    alt: Fan Control
    action:
      action: call-service
      service: fan.turn_on
      service_data:
        entity_id: fan.living_room
  # In v2, an entry with its own items is a group with a submenu
```
### Options:

| Name                   | Description                                                                                           | Default Value                |
|------------------------|-------------------------------------------------------------------------------------------------------|------------------------------|
| `left`                 | Whether to position the menu on the left side of the screen                                           | `false`                      |
| `icon`                 | The icon to be displayed on the floating button                                                       | `'mdi:menu'`                 |
| `button_color`         | Background color of the floating button                                                               | var(--primary-color)         |
| `icon_color`           | Color of the icon on the floating button                                                              | var(--text-primary-color)    |
| `menu_background_color`| Background color of the menu                                                                          | var(--primary-color)         |
| `auto_close`           | Closes the menu after a timeout in milliseconds                                                       | ``                           |
| `json_config`          | Load an external json-file with the menu and items configuration                                      | ``                           |
| `item_active_color`    | When using call_service, this defines the background color of a menu item whose destination entity is 'positive'. | var(--accent-color)                           |
| `positive_states`      | Defines an array of 'positive' states for entities to be highlighted. | 'true', 'on', 'open', 'active', 'detected', 'occupied', 'unlocked', 'home', 'above_horizon', 'ready' |
| `items`                | Array of menu items. Each item should contain `icon`, `alt`, and `action` properties.                 | `[]`                         |
| `items[].icon`         | Icon for the menu item                                                                                | `''`                         |
| `items[].alt`          | Alt text for the menu item                                                                            | `''`                         |
| `items[].action`       | Action to be performed when the menu item is clicked. Can be either `'navigate'` or `'call-service'`. | `''`                         |
| `items[].action.navigation_path` | Path to navigate to if `action` is `'navigate'`                                                   | `''`                         |
| `items[].action.service`         | Service to call if `action` is `'call-service'`                                                   | `''`                         |
| `items[].action.service_data`    | Service data to pass if `action` is `'call-service'`                                              | `{}`                         |

### Usage:
1. Clicking the floating button toggles the visibility of the circular menu.
2. Each menu item performs a predefined action, such as controlling devices or navigating to other dashboards.

### Global configuration:
You can store the configuration in a JSON file to provide a global setup for all menus. Use json_config to load the configuration into the circle-menu-card instance.

Any additional parameters provided will override the parameters from the JSON configuration.


## Version 2: groups with a submenu

Existing v1 YAML continues to work. The default bottom-right position, button and item sizes, the menu disk, 1–4 item coordinates, service calls, navigation and theme colors are unchanged.

New in v2: an entry with its own `items` is a **group**. Tapping a group opens its submenu as a second ring around the menu; tapping it again closes the submenu, tapping another group switches to its submenu. Groups cannot be nested further.

```yaml
type: custom:circle-menu-card
items:
  - icon: mdi:lightbulb-group
    alt: Lights
    items:                      # a group: tapping opens this submenu
      - icon: mdi:sofa
        entity: light.living_room
        tap_action:
          action: toggle
      - icon: mdi:ceiling-light
        entity: light.kitchen
        tap_action:
          action: toggle
  - icon: mdi:music
    alt: Media
    color: '#175579'            # optional: submenu color of this group
    items:
      - icon: mdi:play-pause
        tap_action:
          action: perform-action
          perform_action: media_player.media_play_pause
          target:
            entity_id: media_player.living_room
  - icon: mdi:home              # a plain entry
    tap_action:
      action: navigate
      navigation_path: /lovelace/home
```

A group always opens its submenu on tap, so it has no `tap_action`; `hold_action` and `double_tap_action` remain available (for example `more-info` of the group's `entity`).

### One shared menu for several dashboards

Store the menu in a JSON file in `/config/www/` and point every card to it with `json_config`. Keys set on the card itself (for example `position` or colors) override the file for that card only.

```yaml
type: custom:circle-menu-card
json_config: /local/circle-menu.json
position: bottom-left   # only on this dashboard
```

In the visual editor, choose **Shared file** as menu source to see the entries of the file. **Export as shared file** downloads the menu of a card as `circle-menu.json`, and **Copy entries into this card** turns a shared menu into a card-specific one. The editor cannot write to `/config/www/` itself; upload the exported file there (e.g. with the File editor add-on or Samba).

### Visual editor

The editor shows the menu as a list: drag entries to reorder them, open an entry to change its name, icon, entity and tap action, and move it into or out of a group. Hold and double-tap actions, colors, state overrides, conditions and badges are under **More options**. Position, button icon and colors are under **Appearance**; auto-close and close-after-action under **Behavior**. The editor is available in English and German.

### Additional card options

| Key | Meaning / default |
| --- | --- |
| `position` | bottom-right, bottom-left, top-right, top-left. Overrides the original `left` option if provided. |
| `button_size`, `item_size` | Pixel diameters; defaults are 3.5em and 3em. |
| `offset_x`, `offset_y` | Pixel distance from the selected screen edges; defaults to 1em. |
| `radius` | Requested item center radius in pixels; default 7em. Increased automatically where needed to prevent overlap. |
| `opening_angle` | Custom arc span in degrees, greater than 0 and at most 180. Without it, 1–4 items use the original coordinates; larger lists use an inward 80° span. |
| `outer_background_color` | Color of all submenus; default: menu color. A group's `color` overrides it. |
| `outer_opacity` | Opacity of the submenu background (0–1); default 0.8. Buttons and icons stay opaque. |
| `outer_radius`, `outer_item_size`, `outer_opening_angle` | Geometry of the submenus. The radius is increased automatically so that the submenu buttons sit centered between both disk edges. |
| `safe_area` | Opt-in iOS safe-area offsets, default false. |
| `close_icon` | Default mdi:close. |
| `close_on_action` | Close after successful item action, default false (v1 behavior). |
| `haptic` | HA haptic feedback, false by default; true uses light, or supply an HA feedback type. |
| `tap_action`, `hold_action`, `double_tap_action` | Optional actions on the main button. Default tap opens/closes the menu. Hold threshold 500 ms; double-tap window 260 ms. |
| `item_background_color` | Optional default inactive item color. |

A group accepts the same `outer_opacity`, `outer_radius`, `outer_item_size` and `outer_opening_angle` keys to override the card-wide values for its own submenu.

### Upgrading from 2.0.0-beta.1 – beta.4

- `items[].secondary` is converted automatically: its `items` become the group's `items`, `menu_background_color` becomes `color`, and `opacity`, `radius`, `item_size`, `opening_angle` become `outer_opacity`, `outer_radius`, `outer_item_size`, `outer_opening_angle`. Opening and saving the card in the visual editor stores the new format.
- The `expand` action is no longer needed and has been removed.
- The card-wide outer ring (top-level `secondary` with `open` and `swipe_to_expand`) has been removed. Move its entries into a group.

### Actions

Each item accepts the original `action` object, or `tap_action` (takes precedence), plus optional `hold_action` and `double_tap_action`.

| Action | Fields |
| --- | --- |
| `call-service` | Legacy `service`, `service_data`; optional `target` |
| `perform-action` | `perform_action`, optional `data`, `target` |
| `toggle` | `entity` on the item or action |
| `more-info` | `entity` on the item or action |
| `navigate` | `navigation_path`, optional `navigation_replace` |
| `url` | HTTP(S) `url_path`, opens a new tab |
| `menu` | Toggle the entire menu |
| `none` | No action |

An optional `confirmation` (boolean or object with text and user exemptions) uses a browser confirmation dialog. Haptic feedback is forwarded to Home Assistant; availability depends on the client. Actions and their failures use the connected HA instance; no additional dependencies or services are needed.

### Entity states, conditions and badges

An explicit `entity` is preferred, but the card also recognizes entity IDs from legacy service data, modern action data or target. Multiple targeted entities highlight the item when any is in a positive state. State overrides are keyed by the first entity's actual state. Missing/unavailable entities do not throw. Item colors, `positive_states`, `close_on_action` and `haptic` can be overridden per item.

```yaml
items:
  - icon: mdi:lightbulb-outline
    entity: light.living_room
    action:
      action: toggle
    icon_color: white
    active_color: orange
    states:
      "on":
        icon: mdi:lightbulb-on
        background_color: '#f9a825'
      unavailable:
        icon: mdi:alert-circle-outline
    conditions:
      - condition: state
        entity: binary_sensor.living_room_available
        state: "on"
    badge:
      entities:
        - light.living_room
        - light.kitchen
      positive_states: ["on"]
      hide_zero: true
```

Conditions support `state` (`state` / `state_not`, optional attribute), `numeric_state` (above/below, optional attribute) and nested `and`, `or`, `not` groups. Top-level conditions are ANDed. Badges accept static text/numbers, `{entity, attribute}`, or `{entities, positive_states}`, plus `hide_zero`, `color`, `background_color`. State overrides can also set alt, icon_color and badge.

### External configuration details

When using `json_config`, inline top-level keys override the fetched JSON, including the entire `items` value. External JSON is fetched once per configured URL per card instance, with error handling and cancellation on reconfiguration/disconnect.

### Development and tests

The production card is a single dependency-free JavaScript file, directly installable as a Lovelace resource. No bundler is required.

```sh
npm test
python3 -m pip install playwright
python3 -m playwright install chromium webkit
python3 tests/browser.py
```

The browser suite compares v2 geometry with the original v1 source at commit `adee52fb1086c7f63b6f4a1b6408a972ace38cd3` and exercises groups and submenus, actions, state, gestures, external JSON and editor behavior in Chromium and WebKit using a mocked HA interface. A running Home Assistant instance is not required by the automated suite.

### Credits:
- The Circle Menu Card is inspired by various circular menu implementations and is built as a custom Lovelace card for Home Assistant.

### Issues & Contributions:
If you encounter any issues or have suggestions for improvements, feel free to [open an issue](https://github.com/BRUNOsys-UG/circle-menu-card/issues) or submit a pull request.

## License

MIT © [Benedikt Hübschen][bhuebschen]

<!-- Badges -->

[hacs-url]: https://github.com/hacs/integration
[hacs-image]: https://img.shields.io/badge/hacs-custom-orange.svg?style=flat-square
[gh-sponsors-url]: https://github.com/sponsors/bhuebschen
[gh-sponsors-image]: https://img.shields.io/github/sponsors/bhuebschen?style=flat-square

<!-- References -->

[preview]: https://github.com/BRUNOsys-UG/circle-menu-card/assets/1864448/39352877-43fa-49ce-a517-079e3783a95d
[home-assistant]: https://www.home-assistant.io/
[hacs]: https://hacs.xyz
[latest-release]: https://github.com/BRUNOsys-UG/circle-menu-card/releases/latest
[ha-scripts]: https://www.home-assistant.io/docs/scripts/
[edit-readme]: https://github.com/BRUNOsys-UG/circle-menu-card/edit/master/README.md
