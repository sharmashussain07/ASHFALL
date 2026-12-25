# ASHFALL: REIGN OF DEMONS

A 3D dark fantasy action RPG built with Three.js.

Developed by Sharmas Hussain  
GitHub: https://github.com/sharmashussain07  

Copyright © 2026 Sharmas Hussain  

## Running Locally

Open a terminal in the `Reforged` folder and run:

```bash
python -m http.server 8000 --bind 127.0.0.1
```

Then visit `http://127.0.0.1:8000` in a modern desktop browser with WebGL enabled. No build step or external network dependency is required.

## Controls

| Action | Key / Input |
| :--- | :--- |
| Move | `W` / `A` / `S` / `D` |
| Sprint | Hold `Shift` |
| Camera Orbit / Pitch | `Mouse` |
| Toggle Target Lock-On | `Tab` / `V` / `Middle Click` |
| Light Attack (3-Hit Combo) | `Left Click` or `J` |
| Heavy Attack | `Right Click` |
| Leap Overhead Strike | `K` |
| Dodge Roll | `Space` |
| Jump | `C` |
| Equipped Special Ability | `E` |
| Ultimate Ability (100% Energy) | `Q` |
| Awakened Form (50% Energy) | `F` |
| Pause / Resume | `P` |
| Graphics Quality | `1` (Low) / `2` (Med) / `3` (High) |

## Progression Systems

- **10 Campaign Levels**: Unique demon bosses, realms, and multi-phase transformations.
- **Demon Souls Economy**: Earned from first clears, 40% replay rewards, and performance bonuses.
- **Interactive 3D Sword Forge**: 10 evolving blades (*Ash Blade* to *God Slayer*) with cinematic evolution.
- **7 Character Upgrades**: Vitality, Endurance, Iron Ward, Lethality, Breath of Ash, Arcane Power, and Shadowstep.
- **Save System & New Game Plus**: Versioned `localStorage` persistence and NG+ unlocked after Level 10.

## Licensing

Original game code and content are licensed under the [MIT License](LICENSE).  
Third-party libraries and assets are attributed in [CREDITS.txt](CREDITS.txt) and [libraries/THREE-LICENSE.txt](libraries/THREE-LICENSE.txt).
