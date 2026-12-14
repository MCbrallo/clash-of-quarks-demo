<picture><source media="(max-width: 700px) and (prefers-color-scheme: dark)" srcset=".github/header-narrow-dark.svg"><source media="(max-width: 700px)" srcset=".github/header-narrow-light.svg"><source media="(prefers-color-scheme: dark)" srcset=".github/header-wide-dark.svg"><img src=".github/header-wide-light.svg" width="100%" alt="Clash of Quarks. An arcade game where the physics of each particle decides which weapon works."></picture>

**[Play the demo](https://clash-of-quarks.vercel.app)**

![The Clash of Quarks main menu](docs/menu.jpg)

Clash of Quarks is an arcade game about particle physics. You fight creatures based on real particles, such as protons, pions, kaons and muons. Each creature is only affected by some of the fundamental forces, so you have to pick the right weapon for each one. The weapons are the photon, the gluon and the W.

The demo has three levels of ten waves, with a boss at the end of each level, a tutorial and a bestiary with a card for each particle. It runs in the browser on computers and phones. The physics in the game is checked against the Particle Data Group. The notes, in Spanish, are in [docs/ciencia](docs/ciencia).

## Built with

JavaScript and WebGL2, with no dependencies. The characters were modelled in Blender and turned into pixel art sprites. A Python script builds the game.

## Run it

You need Python 3 and Node.

```bash
pip install pillow numpy fonttools brotli
python game/construye.py          # game/jugable.html, a single file that works offline
python game/construye.py --web    # web_vercel/, the version that is published online
```

The first build takes a few minutes because it converts the textures to WebP. After that it takes seconds.

## How the code is organised

All files in `game/src` share the global scope and are joined in the order listed in `ORDEN` in `game/construye.py`.

| File | What it does |
|---|---|
| `principal.js` | Start-up, loading, saving, input (keyboard, mouse, touch and gamepad) and the main loop |
| `juego.js` | The simulation, at 60 steps per second |
| `pinta.js` | The WebGL2 renderer |
| `dibuja.js` | What is drawn each frame |
| `interfaz.js`, `hud.js`, `kit.js`, `pixel.js` | Menus, HUD and interface pieces |
| `niveles.js` | Levels, waves and bosses |
| `bestiario.js`, `ente_*.js` | Each particle: its drawing, behaviour and bestiary card |
| `jefe_*.js` | The bosses |
| `armas*.js`, `tecnica_*.js`, `ulti_*.js` | Weapons, skills and ultimates |
| `armas_demo.js` | What the demo shows and what it keeps locked |
| `tuto.js`, `practica.js` | The tutorial and the bestiary practice rooms |

Code comments are in Spanish. Everything the player sees is in English.

## How it was made

I designed the game, its particles, weapons and levels, and checked the physics it teaches. The code was written by AI coding agents working from my instructions. I reviewed what they produced and tested it before publishing.

This repository is a public copy of the demo. Development happens in a private repository.

## Licence

No licence yet, so all rights are reserved. The fonts are under the SIL Open Font License. The full list is in [docs/licencias.md](docs/licencias.md).

Made by [Michael Cebral](https://mcebral.com) in Lugo, Galicia.
