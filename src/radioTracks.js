/**
 * MIATA RUN — GTA V-Style 6-Station Radio Catalog (Original '86 FM + CC0-1.0 MP3s)
 *
 * 6 genre-distinct FM radio stations (+ OFF), led by our flagship 1986 Sega-inspired
 * original FM-fusion soundtrack (86.0 FM ARCADE '86), advancing continuously on a
 * shared live broadcast clock. See audio/CREDITS.md for full provenance.
 */

export const RADIO_STATIONS = [
  {
    id: 'arcade86',
    freq: '86.0 FM',
    shortFreq: '86.0',
    name: "ARCADE '86",
    genre: '1986 SEGA FM • FUSION',
    icon: '🏎️',
    color: '#ff3b9a',
    featured: true,
    tracks: [
      {
        title: 'Sunny Coast Shower',
        artist: 'Miata Run Sound Team',
        src: './audio/radio/arcade86-sunny-coast-shower.m4a',
        durationSec: 93.20,
        gain: 0.94,
      },
      {
        title: 'Ocean Spray Drive',
        artist: 'Miata Run Sound Team',
        src: './audio/radio/arcade86-ocean-spray-drive.m4a',
        durationSec: 80.85,
        gain: 0.92,
      },
    ],
  },
  {
    id: 'street88',
    freq: '88.6 FM',
    shortFreq: '88.6',
    name: 'NITRO STREET',
    genre: '80s ARCADE • STREET RACE',
    icon: '🔥',
    color: '#22d3ee',
    tracks: [
      {
        title: 'Quarter Mile Neon',
        artist: 'Miata Run Sound Team',
        src: './audio/radio/street88-quarter-mile-neon.m4a',
        durationSec: 84.71,
        gain: 0.92,
      },
      {
        title: 'Midnight Nitro Run',
        artist: 'Miata Run Sound Team',
        src: './audio/radio/street88-midnight-nitro-run.m4a',
        durationSec: 81.13,
        gain: 0.92,
      },
    ],
  },
  {
    id: 'nightdrive',
    freq: '94.2 FM',
    shortFreq: '94.2',
    name: 'NIGHTDRIVE FM',
    genre: '80s SYNTHWAVE',
    icon: '🌆',
    color: '#f472b6',
    tracks: [
      {
        title: 'Rain Off the Neon Signs',
        artist: 'Open Lo-Fi',
        src: './audio/radio/nightdrive-neon-signs.mp3',
        durationSec: 118.07,
        gain: 1.0,
      },
      {
        title: 'Streetlights in the Rearview',
        artist: 'Open Lo-Fi',
        src: './audio/radio/nightdrive-streetlights.mp3',
        durationSec: 134.92,
        gain: 1.0,
      },
    ],
  },
  {
    id: 'funk',
    freq: '98.5 FM',
    shortFreq: '98.5',
    name: 'BOULEVARD FUNK',
    genre: 'SYNTH ELECTRO • GROOVE',
    icon: '🕶️',
    color: '#fbbf24',
    tracks: [
      {
        title: 'Free as a Bird',
        artist: '3xBlast',
        src: './audio/radio/funk-free-as-a-bird.mp3',
        durationSec: 64.03,
        gain: 0.78,
      },
      {
        title: "Now That's Automation v54",
        artist: '3xBlast',
        src: './audio/radio/funk-automation-v54.mp3',
        durationSec: 72.49,
        gain: 0.78,
      },
    ],
  },
  {
    id: 'rock',
    freq: '101.8 FM',
    shortFreq: '101.8',
    name: 'REDLINE ROCK',
    genre: 'HIGHWAY ROCK',
    icon: '⚡',
    color: '#f87171',
    tracks: [
      {
        title: 'Rock City Ransom',
        artist: 'Ragnar Random',
        src: './audio/radio/rock-city-ransom.mp3',
        durationSec: 64.05,
        gain: 0.76,
      },
      {
        title: 'Downtown Destruction',
        artist: 'Ragnar Random',
        src: './audio/radio/rock-downtown-destruction.mp3',
        durationSec: 74.21,
        gain: 0.76,
      },
    ],
  },
  {
    id: 'cruise',
    freq: '106.4 FM',
    shortFreq: '106.4',
    name: 'BAY CRUISE',
    genre: 'SUNSET JAZZ • SAX',
    icon: '🎷',
    color: '#60a5fa',
    tracks: [
      {
        title: 'Linen and Limoncello',
        artist: 'Open Lo-Fi',
        src: './audio/radio/cruise-linen-limoncello.mp3',
        durationSec: 114.96,
        gain: 1.0,
      },
      {
        title: 'Saxophone in the Rain',
        artist: 'Open Lo-Fi',
        src: './audio/radio/cruise-saxophone-rain.mp3',
        durationSec: 98.85,
        gain: 1.0,
      },
    ],
  },
  {
    id: 'off',
    freq: 'OFF',
    shortFreq: 'OFF',
    name: 'RADIO OFF',
    genre: 'ENGINE & ROAD',
    icon: '🔇',
    color: '#94a3b8',
    tracks: [],
  },
];

/**
 * Shared live broadcast clock (GTA V style):
 * Every station continuously rotates through its tracklist in real time so
 * tuning in jumps straight into the song currently on air.
 */
export function getLiveBroadcastState(stationIndex, nowMs = Date.now()) {
  const station = RADIO_STATIONS[stationIndex] || RADIO_STATIONS[0];
  if (!station.tracks || station.tracks.length === 0) {
    return { station, track: null, trackIdx: 0, offsetSec: 0 };
  }

  // Offset each station's broadcast phase so stations aren't all starting at 0:00 together
  const stationPhaseOffset = stationIndex * 37.5;
  const totalDur = station.tracks.reduce((sum, tr) => sum + tr.durationSec, 0);
  const posInStation = ((nowMs / 1000) + stationPhaseOffset) % totalDur;

  let acc = 0;
  for (let i = 0; i < station.tracks.length; i++) {
    const tr = station.tracks[i];
    if (posInStation < acc + tr.durationSec) {
      return {
        station,
        track: tr,
        trackIdx: i,
        offsetSec: Math.max(0, posInStation - acc),
      };
    }
    acc += tr.durationSec;
  }

  return { station, track: station.tracks[0], trackIdx: 0, offsetSec: 0 };
}
