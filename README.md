# MIATA RUN — Coastal Roadster Grand Prix

A mobile-friendly, retro arcade coastal racing game starring the **1990 Mazda MX-5 Miata (NA)** alongside seven iconic 1980s supercars, built with pure HTML5 Canvas, multi-cylinder Web Audio engine synthesis, and mastered FM radio soundtracks (zero build step).

## Garage Roster (Default Hero Car + 1980s Icons)
Choose from eight 1986–1990 icons, led by the **1990 Mazda MX-5 Miata (NA)** as the default first car, each with 3 selectable period paint colors, distinct rear-chase artwork, unique handling physics, and custom-synthesized engine audio:

- **1990 Mazda MX-5 Miata (NA)** *(Default Hero Car)* — *Classic Red, Mariner Blue, Crystal White*  
  1.6L DOHC Inline-4 (116 HP). Open-top roadster with tombstone bucket seats, iconic oval triple-zone taillights, single right-side exhaust, and #1 featherweight 50/50 cornering precision.
- **1986 Classic Outrun Ferrari** — *Rosso Corsa, Giallo Modena, Bianco Miami*  
  4.9L Flat-12 (390 HP). Classic 16-bit OutRun pixel-art styling with body-colored windshield & side mirrors, full-width black tail fascia, sculpted Cavallino emblem, tri-zone taillights, and balanced handling.
- **1987 Porsche 959 Sport** — *Polar Silver, Guards Red, Prussian Blue*  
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
  2.2L Turbo Inline-4 (215 HP). Sharp British wedge with flying buttresses, rear louver slats, and razor-sharp cornering agility.

## Branching Highway Route Pyramid
Race against the checkpoint timer and steer **Left (Easy)** or **Right (Hard)** at highway forks across **10 iconic city & coastal stages** (4-stage OutRun pyramid with highway tunnels, overpasses & smooth sky cross-fades):
- **Stage 1:** Miami Beach *(South Beach Art Deco Coast)*
- **Stage 2:** Santa Monica *(Hollywood Hills & Pier)* or Las Vegas Strip *(Mojave Sunset)*
- **Stage 3:** Amalfi Coast *(Cliffside Tunnels)*, Swiss Alps *(Alpine Mountain Tunnels)*, or Route 66 *(Monument Valley Overpasses)*
- **Stage 4 Goals:** San Francisco *(Goal A)*, Monaco Riviera *(Goal B — Monte Carlo Tunnel)*, Rio Beach *(Goal C — Copacabana Sunset)*, or Tokyo Bay *(Goal D — Shuto Expressway & Bay Tunnel)*

## Car Radio (6 GTA-Style Genre Stations + Interactive Radio Wheel)
Original 1986 Sega FM-fusion soundtracks plus curated **CC0-1.0 public-domain MP3 tracks** on a live continuous broadcast clock (see [audio/CREDITS.md](./audio/CREDITS.md) for full provenance):
- **86.0 FM** — *Arcade '86* *(Original 1986 YM2151/DX7 FM Latin Jazz-Fusion & Arcade Synth-Rock)*
- **88.6 FM** — *Coastal Breeze* *(Tropical & Coastal Groove)*
- **94.2 FM** — *Nightdrive FM* *(80s Synthwave)*
- **98.5 FM** — *Boulevard Funk* *(Synth Electro & Groove)*
- **101.8 FM** — *Redline Rock* *(High-Octane Highway Rock)*
- **106.4 FM** — *Bay Cruise* *(Sunset Jazz & Saxophone)*
- **OFF** — Pure engine & coastal road audio

## Engine Audio & Toggle
- **8 Per-Car Multi-Cylinder Engine Profiles** (dual-RPM crossfaded combustion impulse loops for Flat-12, 60° V12, Twin-Turbo V8, Twin/Single-Turbo Flat-6, S14 I4, Turbo I4, and 1.6L DOHC Miata I4) with turbo spool/BOV flutter and gear-shift exhaust pops.
- **Engine Audio ON/OFF Toggle** available directly on the racing HUD (`🔊 ENG`), inside the Radio Wheel hub, in the Garage preferences, in the Pause menu, or via keyboard (`E`) — saved automatically in `localStorage`.

## How to Play

### Play Live Online (Desktop & Mobile)
Play directly in your browser on **GitHub Pages**:  
**https://mrshim78.github.io/outrun/**

> **Mobile Tip:** On iOS Safari or Android Chrome, tap **Share → Add to Home Screen** (or **Install App**) to launch **MIATA RUN** full-screen like a native arcade app.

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
- **Mobile / Touch:** Choose between **Touch Pad** (slide or tap the left steering pad) or **Tilt Steering** (gyroscope tilt with sensitivity slider & tap-to-recenter, toggleable in Garage and Pause). Hold **GAS** or enable **AUTO-GAS** (on by default on mobile), tap **BRAKE / DRIFT** for sharp corners, and enjoy optional haptic feedback on shifts, close calls, checkpoints, and collisions.
- **Desktop:** `←`/`→` or `A`/`D` to steer, `↑`/`W` for gas, `↓`/`S`/`Space` to brake/drift, `Q` to open the **GTA-style Radio Wheel**, `M` to quick-cycle radio station, `E` to toggle **Engine Audio ON/OFF**, `P`/`Esc` to pause.

## AI Development Log
See [AI_USAGE.md](./AI_USAGE.md) for a breakdown of AI-assisted development token usage and API-equivalent cost estimates for this project.
