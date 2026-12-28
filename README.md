# COAST RUN '86 — Coastal Supercar Grand Prix

A mobile-friendly, retro 1986 coastal arcade racing game inspired by classic Sega highway racers, built with pure HTML5 Canvas and procedural Web Audio (zero external dependencies).

## Period-Correct Supercars
Choose from seven 1986–1988 icons, each with 3 selectable period paint colors, distinct rear-chase artwork, unique handling physics, and custom-synthesized engine audio:

- **1986 Ferrari Testarossa Spider** — *Rosso Corsa, Giallo Modena, Bianco Miami*  
  4.9L Flat-12 (390 HP). Iconic black rear louvers, side strakes, and open-top coastal style with balanced handling.
- **1987 Porsche 959 Komfort** — *Polar Silver, Guards Red, Prussian Blue*  
  2.85L Twin-Turbo Flat-6 AWD (450 HP). Integrated arched hoop wing, full-width taillight bar, turbo blow-off on upshifts, and unmatched cornering & off-road grip.
- **1988 Lamborghini Countach 5000 QV** — *Giallo Fly, Bianco Polo, Nero Tenebre*  
  5.2L V12 (455 HP). Sharp Gandini wedge, flat rear wing with triangular endplates, boxy shoulder intakes, massive 345mm rear Pirelli tires, highest top speed, and playful tail-out drifts.
- **1987 Ferrari F40** — *Rosso Corsa, Giallo Fly, Nero Daytona*  
  2.9L Twin-Turbo V8 (471 HP). Massive integrated rear wing, triple center exhausts, louvered Lexan engine deck, quad round taillights, and blistering launch acceleration.
- **1986 BMW M3 (E30)** — *Henna Red, Alpinweiss, Diamond Black*  
  2.3L S14 Inline-4 (200 HP). DTM homologation legend with boxed flared fenders, high rear wing with black Evo gurney flap, and razor-sharp Motorsport handling.
- **1986 Porsche 911 Turbo (930)** — *Guards Red, Black Metallic, Grand Prix White*  
  3.3L Turbo Flat-6 (300 HP). Wide flared hips, black-trimmed whale-tail spoiler, rear bumperettes, deep boxer growl, and lively tail-out drifts.
- **1988 Lotus Esprit Turbo** — *Pearl White, Calypso Red, British Racing Green*  
  2.2L Turbo Inline-4 (215 HP). Sharp British wedge with flying buttresses, rear louver slats, and the sharpest cornering agility in the garage.

## Branching Highway Route Pyramid
Race against the checkpoint timer and steer **Left (Easy)** or **Right (Hard)** at highway forks across 6 iconic city & coastal stages:
- **Stage 1:** Miami Beach *(South Beach Art Deco Coast)*
- **Stage 2:** Santa Monica *(Easy — Hollywood Hills & Pier)* or Las Vegas Strip *(Hard — Mojave Sunset)*
- **Stage 3 Goals:** San Francisco *(Goal A — Golden Gate Bay)*, Monaco Riviera *(Goal B — Monte Carlo)*, or Tokyo Bay *(Goal C — Tokyo Tower & Shuto Night)*

## Car Radio (5 GTA-Style Genre Stations + Interactive Radio Wheel)
- **88.6 FM** — *Coastal Breeze* *(City-Pop & Sunny Jazz-Fusion)*
- **94.2 FM** — *Nightdrive FM* *(80s Synthwave & Retrowave)*
- **98.5 FM** — *Boulevard Funk* *(80s Boogie & Electro-Funk)*
- **101.8 FM** — *Redline Rock* *(80s Driving Highway Rock)*
- **106.4 FM** — *Bay Cruise* *(Midnight Lo-Fi & Chill)*
- **OFF** — Pure engine & coastal road audio

## How to Play

### Play Live Online (Desktop & Mobile)
Play directly in your browser on **GitHub Pages**:  
**https://mrshim78.github.io/outrun/**

> **Mobile Tip:** On iOS Safari or Android Chrome, tap **Share → Add to Home Screen** (or **Install App**) to launch **COAST RUN '86** full-screen like a native arcade app.

### Run Locally
Start a local static server from this folder:

```bash
python3 -m http.server 8080
```

Then open **http://localhost:8080** in your browser.

### Playing on Your Phone (Same Wi-Fi)
1. Start the server on your Mac: `python3 -m http.server 8080 --bind 0.0.0.0`
2. Find your Mac's local IP (e.g., `ipconfig getifaddr en0`)
3. Open `http://<your-mac-ip>:8080` in Safari or Chrome on your phone (works in both portrait and landscape!).

## Controls
- **Mobile / Touch:** Slide or tap the left steering pad; hold **GAS** or enable **AUTO-GAS** (enabled by default on mobile), and tap **BRAKE / DRIFT** for sharp corners.
- **Desktop:** `←`/`→` or `A`/`D` to steer, `↑`/`W` for gas, `↓`/`S`/`Space` to brake/drift, `Q` to open the **GTA-style Radio Wheel**, `M` to quick-cycle radio station, `P`/`Esc` to pause.
