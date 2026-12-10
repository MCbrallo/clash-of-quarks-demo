<picture><source media="(max-width: 700px) and (prefers-color-scheme: dark)" srcset=".github/header-narrow-dark.svg"><source media="(max-width: 700px)" srcset=".github/header-narrow-light.svg"><source media="(prefers-color-scheme: dark)" srcset=".github/header-wide-dark.svg"><img src=".github/header-wide-light.svg" width="100%" alt="Clash of Quarks. An arcade game where the physics of each particle decides which weapon works."></picture>

**[Play the demo](https://clash-of-quarks.vercel.app)**

![The Clash of Quarks main menu](docs/menu.jpg)

Clash of Quarks is an arcade game about particle physics. You fight creatures based on real particles, such as protons, pions, kaons and muons. Each creature is only affected by some of the fundamental forces, so you have to pick the right weapon for each one. The weapons are the photon, the gluon and the W.

The demo has three levels of ten waves, with a boss at the end of each level, a tutorial and a bestiary with a card for each particle. It runs in the browser on computers and phones. The physics in the game is checked against the Particle Data Group. The notes are in [docs/ciencia](docs/ciencia).

## Built with

JavaScript and WebGL2, in a single HTML file that also works offline. The characters were modelled in Blender and turned into pixel art sprites. A Python script builds the final file.

## Run it

```bash
pip install pillow numpy
python3 game/construye.py
```

This creates `game/jugable.html`, which you can open in any browser. The build works on Windows, macOS and Linux.

## How it was made

I designed the game, its particles, weapons and levels, and checked the physics it teaches. The code was written by AI coding agents working from my instructions. I reviewed what they produced, set the checks it has to pass and tested it before publishing. Code comments are in Spanish.

This repository is a public snapshot. Development happens in a private repository, so the history here starts at the published version.

## Licence

No licence yet, so all rights are reserved. Fonts are under the SIL Open Font License and the full list is in [docs/licencias.md](docs/licencias.md).

Made by [Michael Cebral](https://mcebral.com) in Lugo, Galicia.
