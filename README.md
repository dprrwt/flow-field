# Flow Field

An interactive generative art visualization using flow fields and Perlin noise. Thousands of particles follow invisible force fields, creating organic, river-like patterns.

![Flow Field Preview](preview.png)

## Live Demo

[View Live](https://dprrwt.github.io/flow-field)

## Features

- **Perlin noise-based flow field** — Smooth, organic vector field
- **3000+ particles** — Creating dense, flowing patterns
- **Mouse interaction** — Move your cursor to create vortexes
- **Color cycling** — Evolving hues over time
- **Multiple palettes** — Click to switch color schemes
- **Export** — Save your favorite moments as PNG
- **Full-screen** — Immersive experience

## Controls

| Key | Action |
|-----|--------|
| `R` | Reset visualization |
| `S` | Save as image |
| `Space` | Pause/Play |
| `H` | Hide/Show UI |
| `C` | Cycle colors |
| `Click` | Change color palette |
| `Mouse move` | Influence the flow |

## Technical Details

Built with vanilla JavaScript and HTML5 Canvas. No dependencies.

### How it works

1. **Flow Field**: A grid of vectors generated from 3D simplex noise (x, y, time)
2. **Particles**: Each particle samples the nearest vector and applies it as force
3. **Trails**: Semi-transparent background creates motion blur effect
4. **Interaction**: Mouse position creates a vortex that blends with the noise field

### Performance

- Uses `requestAnimationFrame` for smooth 60fps
- Efficient batch rendering
- Minimal memory allocation in animation loop

## Run Locally

```bash
# Clone
git clone https://github.com/dprrwt/flow-field.git
cd flow-field

# Serve (any static server works)
npx serve .
# or
python -m http.server 8000
```

Open `http://localhost:8000` in your browser.

## License

MIT © [dprrwt](https://dprrwt.me)

---

Part of the [dprrwt.me](https://dprrwt.me) portfolio.
