/**
 * COAST RUN '86 — GTA V-Style 5-Station Radio Catalog & Multi-Section Soundtracks
 *
 * 5 genre-distinct stations (+ OFF), each with multiple rotating multi-section
 * songs (Verse -> Chorus -> Bridge with drum fills) that advance continuously
 * on a shared live broadcast clock.
 */

export const RADIO_STATIONS = [
  {
    id: 'coastal',
    freq: '88.6 FM',
    shortFreq: '88.6',
    name: 'COASTAL BREEZE',
    genre: 'CITY-POP • FUSION',
    icon: '🌴',
    color: '#2dd4bf',
    tracks: [
      {
        title: 'South Beach Horizon',
        artist: 'The Palms',
        bpm: 124,
        style: 'fusion',
        leadInstr: 'epiano',
        bassInstr: 'slap',
        padInstr: 'brass',
        sections: [
          {
            // Section A — Sunny Coastal Verse (Fmaj7 - G6 - Em7 - Am7)
            chords: [[53, 57, 60, 64], [55, 59, 62, 67], [52, 55, 59, 64], [57, 60, 64, 67]],
            bass: [
              41, 0, 41, 48, 0, 41, 53, 48,
              43, 0, 43, 50, 0, 43, 55, 50,
              40, 0, 40, 47, 0, 40, 52, 47,
              45, 0, 45, 52, 0, 48, 50, 52,
            ],
            lead: [
              76, 0, 74, 72, 0, 76, 79, 0,
              74, 0, 71, 74, 79, 0, 76, 74,
              72, 0, 71, 67, 0, 71, 74, 76,
              72, 0, 0, 69, 72, 74, 76, 0,
            ],
          },
          {
            // Section B — Soaring OutRun Chorus (Dm9 - G13 - Cmaj9 - A7)
            chords: [[50, 53, 57, 60, 64], [55, 59, 62, 65, 69], [48, 52, 55, 59, 62], [57, 61, 64, 67]],
            bass: [
              38, 0, 45, 38, 0, 50, 45, 38,
              43, 0, 50, 43, 0, 55, 50, 47,
              36, 0, 43, 36, 0, 48, 43, 40,
              45, 0, 49, 52, 45, 48, 50, 52,
            ],
            lead: [
              81, 0, 79, 76, 79, 81, 0, 84,
              79, 0, 76, 74, 76, 79, 0, 81,
              76, 0, 74, 72, 74, 76, 79, 81,
              79, 0, 76, 73, 76, 79, 81, 0,
            ],
          },
          {
            // Section C — Sparkling Bridge
            chords: [[53, 57, 60, 64], [52, 55, 59, 64], [50, 53, 57, 60], [55, 59, 62, 67]],
            bass: [
              41, 41, 0, 48, 53, 0, 48, 45,
              40, 40, 0, 47, 52, 0, 47, 43,
              38, 38, 0, 45, 50, 0, 45, 43,
              43, 0, 47, 50, 55, 50, 47, 43,
            ],
            lead: [
              84, 0, 81, 79, 0, 76, 79, 81,
              79, 0, 76, 74, 0, 71, 74, 76,
              74, 0, 72, 69, 0, 72, 74, 76,
              79, 0, 81, 83, 84, 0, 79, 0,
            ],
          },
        ],
      },
      {
        title: 'Golden Boulevard',
        artist: 'Sunset Express',
        bpm: 118,
        style: 'fusion',
        leadInstr: 'brass',
        bassInstr: 'slap',
        padInstr: 'epiano',
        sections: [
          {
            chords: [[50, 54, 57, 61], [52, 55, 59, 62], [47, 50, 54, 57], [45, 49, 52, 55]],
            bass: [
              38, 0, 38, 45, 0, 50, 45, 42,
              40, 0, 40, 47, 0, 52, 47, 43,
              35, 0, 35, 42, 0, 47, 42, 40,
              33, 0, 37, 40, 45, 0, 40, 37,
            ],
            lead: [
              74, 0, 76, 78, 0, 81, 78, 76,
              74, 0, 71, 74, 76, 0, 78, 0,
              74, 0, 71, 69, 0, 71, 74, 78,
              76, 0, 73, 69, 73, 76, 78, 0,
            ],
          },
          {
            chords: [[55, 59, 62, 66], [54, 57, 61, 64], [52, 55, 59, 62], [57, 61, 64, 67]],
            bass: [
              43, 0, 50, 43, 0, 55, 50, 47,
              42, 0, 49, 42, 0, 54, 49, 45,
              40, 0, 47, 40, 0, 52, 47, 43,
              45, 45, 0, 52, 57, 52, 49, 45,
            ],
            lead: [
              83, 0, 81, 78, 0, 81, 83, 0,
              81, 0, 78, 76, 0, 78, 81, 0,
              79, 0, 76, 74, 76, 79, 81, 0,
              81, 79, 76, 73, 76, 78, 81, 0,
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'nightdrive',
    freq: '94.2 FM',
    shortFreq: '94.2',
    name: 'NIGHTDRIVE FM',
    genre: 'SYNTHWAVE • OUTRUN',
    icon: '🌆',
    color: '#ff3b9a',
    tracks: [
      {
        title: 'Neon Testarossa',
        artist: 'Midnight Vector',
        bpm: 116,
        style: 'synthwave',
        leadInstr: 'juno',
        bassInstr: 'arpbass',
        padInstr: 'warmpad',
        sections: [
          {
            // Dm - Bb - C - Am
            chords: [[50, 53, 57, 62], [46, 50, 53, 58], [48, 52, 55, 60], [45, 48, 52, 57]],
            bass: [
              38, 38, 50, 38, 38, 38, 50, 38,
              34, 34, 46, 34, 34, 34, 46, 34,
              36, 36, 48, 36, 36, 36, 48, 36,
              33, 33, 45, 33, 36, 38, 40, 45,
            ],
            lead: [
              74, 0, 0, 77, 76, 0, 74, 72,
              70, 0, 0, 74, 72, 0, 70, 69,
              72, 0, 0, 76, 79, 0, 76, 74,
              72, 0, 69, 0, 72, 74, 0, 0,
            ],
          },
          {
            // Soaring Retrowave Chorus (Bb - C - Dm - F)
            chords: [[46, 50, 53, 58], [48, 52, 55, 60], [50, 53, 57, 62], [53, 57, 60, 65]],
            bass: [
              34, 46, 34, 46, 34, 46, 34, 46,
              36, 48, 36, 48, 36, 48, 36, 48,
              38, 50, 38, 50, 38, 50, 40, 50,
              41, 53, 41, 53, 43, 55, 45, 57,
            ],
            lead: [
              82, 0, 81, 77, 0, 74, 77, 81,
              79, 0, 76, 72, 0, 76, 79, 84,
              81, 0, 77, 74, 0, 77, 81, 86,
              84, 0, 81, 77, 79, 81, 0, 0,
            ],
          },
          {
            // Atmospheric Arp Bridge
            chords: [[45, 48, 52, 57], [46, 50, 53, 58], [43, 46, 50, 55], [45, 49, 52, 57]],
            bass: [
              33, 33, 45, 33, 33, 45, 33, 45,
              34, 34, 46, 34, 34, 46, 34, 46,
              31, 31, 43, 31, 31, 43, 31, 43,
              33, 33, 45, 37, 40, 45, 49, 45,
            ],
            lead: [
              76, 0, 72, 69, 0, 72, 76, 79,
              77, 0, 74, 70, 0, 74, 77, 81,
              79, 0, 74, 70, 0, 74, 79, 82,
              81, 0, 76, 73, 76, 81, 0, 0,
            ],
          },
        ],
      },
      {
        title: 'Chrome Mirage',
        artist: 'Laser Coast',
        bpm: 122,
        style: 'synthwave',
        leadInstr: 'brass',
        bassInstr: 'arpbass',
        padInstr: 'warmpad',
        sections: [
          {
            // Am - F - C - G
            chords: [[45, 48, 52, 57], [41, 45, 48, 53], [48, 52, 55, 60], [43, 47, 50, 55]],
            bass: [
              33, 33, 45, 33, 33, 45, 33, 45,
              29, 29, 41, 29, 29, 41, 29, 41,
              36, 36, 48, 36, 36, 48, 36, 48,
              31, 31, 43, 31, 35, 38, 43, 38,
            ],
            lead: [
              81, 0, 79, 76, 0, 72, 76, 79,
              77, 0, 76, 72, 0, 69, 72, 76,
              79, 0, 76, 72, 0, 76, 79, 84,
              83, 0, 79, 74, 76, 79, 0, 0,
            ],
          },
          {
            chords: [[41, 45, 48, 53], [43, 47, 50, 55], [45, 48, 52, 57], [40, 44, 47, 52]],
            bass: [
              29, 41, 29, 41, 29, 41, 31, 43,
              31, 43, 31, 43, 31, 43, 33, 45,
              33, 45, 33, 45, 33, 45, 36, 48,
              28, 40, 28, 40, 32, 44, 35, 47,
            ],
            lead: [
              84, 0, 81, 77, 81, 84, 0, 86,
              83, 0, 79, 74, 79, 83, 0, 84,
              81, 0, 76, 72, 76, 81, 84, 88,
              83, 0, 80, 76, 79, 83, 0, 0,
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'funk',
    freq: '98.5 FM',
    shortFreq: '98.5',
    name: 'BOULEVARD FUNK',
    genre: '80s BOOGIE • ELECTRO',
    icon: '🕺',
    color: '#ffd447',
    tracks: [
      {
        title: 'Miami Boogie',
        artist: 'Starlight Crew',
        bpm: 114,
        style: 'funk',
        leadInstr: 'clav',
        bassInstr: 'slap',
        padInstr: 'brass',
        sections: [
          {
            // Em7 - A9 - Em7 - Bm7/A9
            chords: [[52, 55, 59, 62], [45, 49, 55, 59], [52, 55, 59, 62], [47, 50, 54, 57]],
            bass: [
              40, 0, 40, 0, 43, 45, 47, 0,
              45, 0, 45, 52, 0, 43, 45, 0,
              40, 0, 40, 47, 0, 43, 45, 47,
              47, 0, 45, 0, 43, 0, 42, 40,
            ],
            lead: [
              76, 0, 79, 0, 83, 0, 79, 76,
              73, 0, 76, 79, 0, 76, 73, 0,
              76, 79, 0, 83, 86, 0, 83, 79,
              78, 0, 76, 74, 71, 0, 74, 0,
            ],
          },
          {
            // Funky Chorus (Cmaj7 - Bm7 - Am7 - B7)
            chords: [[48, 52, 55, 59], [47, 50, 54, 57], [45, 48, 52, 55], [47, 51, 54, 57]],
            bass: [
              36, 0, 36, 43, 0, 48, 43, 36,
              35, 0, 35, 42, 0, 47, 42, 35,
              33, 0, 33, 40, 0, 45, 40, 36,
              35, 0, 39, 42, 47, 0, 42, 39,
            ],
            lead: [
              79, 83, 0, 86, 0, 83, 79, 76,
              78, 81, 0, 83, 0, 81, 78, 74,
              76, 79, 0, 81, 0, 79, 76, 72,
              78, 0, 81, 83, 87, 0, 83, 0,
            ],
          },
        ],
      },
      {
        title: 'Turbo Groove',
        artist: 'Velvet Bass',
        bpm: 118,
        style: 'funk',
        leadInstr: 'brass',
        bassInstr: 'slap',
        padInstr: 'clav',
        sections: [
          {
            // Gm7 - C9 - Fmaj7 - D7
            chords: [[43, 46, 50, 53], [48, 52, 58, 62], [41, 45, 48, 52], [50, 54, 57, 60]],
            bass: [
              31, 0, 31, 38, 43, 0, 38, 34,
              36, 0, 36, 43, 48, 0, 43, 40,
              29, 0, 29, 36, 41, 0, 36, 33,
              38, 0, 42, 45, 50, 0, 45, 42,
            ],
            lead: [
              74, 0, 77, 79, 0, 82, 79, 77,
              76, 0, 79, 81, 0, 79, 76, 72,
              74, 0, 77, 81, 0, 77, 74, 69,
              74, 0, 78, 81, 84, 0, 81, 0,
            ],
          },
          {
            chords: [[46, 50, 53, 57], [48, 52, 55, 58], [43, 46, 50, 53], [50, 54, 57, 60]],
            bass: [
              34, 0, 41, 46, 0, 41, 34, 36,
              36, 0, 43, 48, 0, 43, 36, 34,
              31, 0, 38, 43, 0, 38, 34, 31,
              38, 38, 0, 45, 50, 45, 42, 38,
            ],
            lead: [
              81, 0, 82, 86, 0, 82, 81, 77,
              79, 0, 81, 84, 0, 81, 79, 76,
              79, 0, 77, 74, 77, 79, 82, 0,
              81, 0, 78, 74, 78, 81, 0, 0,
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'rock',
    freq: '101.8 FM',
    shortFreq: '101.8',
    name: 'REDLINE ROCK',
    genre: '80s HIGHWAY ROCK',
    icon: '⚡',
    color: '#ff5238',
    tracks: [
      {
        title: 'Highway Thunder',
        artist: 'Chrome Riders',
        bpm: 136,
        style: 'rock',
        leadInstr: 'guitar',
        bassInstr: 'rockbass',
        padInstr: 'brass',
        sections: [
          {
            // Am - G - F - G (Classic 80s driving rock anthem)
            chords: [[45, 52, 57], [43, 50, 55], [41, 48, 53], [43, 50, 55]],
            bass: [
              33, 33, 33, 45, 33, 33, 43, 45,
              31, 31, 31, 43, 31, 31, 40, 43,
              29, 29, 29, 41, 29, 29, 38, 41,
              31, 31, 35, 38, 43, 38, 35, 31,
            ],
            lead: [
              81, 0, 79, 76, 79, 81, 0, 84,
              79, 0, 76, 74, 76, 79, 0, 83,
              77, 0, 76, 72, 74, 76, 77, 81,
              79, 76, 74, 71, 74, 76, 79, 0,
            ],
          },
          {
            // Arena Chorus (C - G - Am - F)
            chords: [[48, 55, 60], [43, 50, 55], [45, 52, 57], [41, 48, 53]],
            bass: [
              36, 36, 48, 36, 36, 36, 48, 36,
              31, 31, 43, 31, 31, 31, 43, 31,
              33, 33, 45, 33, 33, 33, 45, 33,
              29, 29, 41, 29, 31, 33, 35, 38,
            ],
            lead: [
              84, 0, 84, 83, 79, 0, 76, 79,
              83, 0, 83, 81, 79, 0, 74, 79,
              81, 0, 81, 79, 76, 0, 72, 76,
              77, 0, 79, 81, 83, 0, 79, 0,
            ],
          },
        ],
      },
      {
        title: "Full Throttle '86",
        artist: 'Apex Drive',
        bpm: 142,
        style: 'rock',
        leadInstr: 'guitar',
        bassInstr: 'rockbass',
        padInstr: 'juno',
        sections: [
          {
            // Em - C - D - Bm
            chords: [[40, 47, 52], [48, 55, 60], [50, 57, 62], [47, 54, 59]],
            bass: [
              28, 28, 40, 28, 28, 40, 28, 40,
              36, 36, 48, 36, 36, 48, 36, 48,
              38, 38, 50, 38, 38, 50, 38, 50,
              35, 35, 47, 35, 38, 40, 42, 47,
            ],
            lead: [
              76, 0, 79, 83, 0, 79, 76, 74,
              72, 0, 76, 79, 0, 76, 74, 72,
              74, 0, 78, 81, 0, 78, 76, 74,
              71, 0, 74, 78, 79, 83, 0, 0,
            ],
          },
          {
            chords: [[48, 55, 60], [50, 57, 62], [40, 47, 52], [47, 54, 59]],
            bass: [
              36, 36, 48, 36, 48, 36, 48, 36,
              38, 38, 50, 38, 50, 38, 50, 38,
              28, 28, 40, 28, 40, 28, 40, 28,
              35, 35, 47, 35, 39, 42, 47, 42,
            ],
            lead: [
              84, 0, 83, 79, 83, 84, 0, 86,
              86, 0, 83, 81, 78, 81, 0, 83,
              88, 0, 83, 79, 83, 88, 0, 86,
              83, 0, 79, 78, 79, 83, 0, 0,
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'baycruise',
    freq: '106.4 FM',
    shortFreq: '106.4',
    name: 'BAY CRUISE',
    genre: 'MIDNIGHT LO-FI • CHILL',
    icon: '🌙',
    color: '#818cf8',
    tracks: [
      {
        title: 'Shuto Midnight',
        artist: 'Bayline',
        bpm: 96,
        style: 'lofi',
        leadInstr: 'epiano',
        bassInstr: 'sub',
        padInstr: 'warmpad',
        sections: [
          {
            // Fm9 - Bb13 - Ebmaj9 - Cm9
            chords: [[53, 56, 60, 63, 67], [46, 50, 56, 60, 62], [51, 55, 58, 62, 65], [48, 51, 55, 58, 62]],
            bass: [
              41, 0, 0, 41, 0, 0, 44, 0,
              34, 0, 0, 34, 0, 0, 41, 0,
              39, 0, 0, 39, 0, 0, 43, 0,
              36, 0, 0, 36, 0, 39, 41, 0,
            ],
            lead: [
              79, 0, 0, 77, 75, 0, 72, 0,
              74, 0, 0, 72, 70, 0, 67, 0,
              70, 0, 72, 75, 0, 77, 75, 0,
              72, 0, 0, 70, 67, 0, 0, 0,
            ],
          },
          {
            chords: [[44, 48, 51, 55], [46, 50, 53, 58], [48, 51, 55, 58], [43, 46, 50, 55]],
            bass: [
              32, 0, 0, 32, 0, 39, 0, 0,
              34, 0, 0, 34, 0, 41, 0, 0,
              36, 0, 0, 36, 0, 43, 0, 0,
              31, 0, 0, 31, 0, 38, 36, 0,
            ],
            lead: [
              80, 0, 79, 75, 0, 72, 75, 0,
              77, 0, 75, 74, 0, 70, 74, 0,
              79, 0, 75, 72, 0, 75, 79, 82,
              79, 0, 77, 74, 0, 72, 0, 0,
            ],
          },
        ],
      },
      {
        title: 'Rain on the Pier',
        artist: 'Harbor Tape',
        bpm: 92,
        style: 'lofi',
        leadInstr: 'bell',
        bassInstr: 'sub',
        padInstr: 'epiano',
        sections: [
          {
            // Dm9 - G13 - Cmaj9 - Am9
            chords: [[50, 53, 57, 60, 64], [55, 59, 62, 65, 69], [48, 52, 55, 59, 62], [45, 48, 52, 55, 59]],
            bass: [
              38, 0, 0, 38, 0, 45, 0, 0,
              43, 0, 0, 43, 0, 47, 0, 0,
              36, 0, 0, 36, 0, 43, 0, 0,
              33, 0, 0, 33, 0, 36, 38, 0,
            ],
            lead: [
              76, 0, 0, 74, 72, 0, 69, 0,
              71, 0, 0, 74, 76, 0, 74, 0,
              72, 0, 74, 76, 0, 79, 76, 0,
              72, 0, 0, 69, 72, 0, 0, 0,
            ],
          },
          {
            chords: [[53, 57, 60, 64], [52, 55, 59, 64], [50, 53, 57, 60], [55, 59, 62, 65]],
            bass: [
              41, 0, 0, 41, 0, 48, 0, 0,
              40, 0, 0, 40, 0, 47, 0, 0,
              38, 0, 0, 38, 0, 45, 0, 0,
              43, 0, 0, 43, 0, 47, 45, 0,
            ],
            lead: [
              81, 0, 79, 76, 0, 72, 76, 0,
              79, 0, 76, 74, 0, 71, 74, 0,
              77, 0, 74, 72, 0, 69, 72, 0,
              79, 0, 76, 74, 0, 71, 0, 0,
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'off',
    freq: 'OFF',
    shortFreq: 'OFF',
    name: 'RADIO OFF',
    genre: 'ENGINE & ROAD ONLY',
    icon: '🔇',
    color: '#94a3b8',
    tracks: [],
  },
];

/**
 * Returns the live on-air track and exact step position for a station
 * based on the shared broadcast clock (GTA V continuous broadcast feel).
 */
export function getLiveBroadcastState(station, broadcastSec) {
  if (!station || !station.tracks || station.tracks.length === 0) {
    return null;
  }
  // Each song runs ~42 seconds (multiple loops through its sections A->B->C->B)
  const songLengthSec = 44;
  const totalCycle = songLengthSec * station.tracks.length;
  const posInCycle = ((broadcastSec % totalCycle) + totalCycle) % totalCycle;
  const trackIdx = Math.floor(posInCycle / songLengthSec);
  const track = station.tracks[trackIdx];
  const secInTrack = posInCycle - trackIdx * songLengthSec;
  const stepDur = 60 / track.bpm / 4;
  const totalSteps = Math.floor(secInTrack / stepDur);
  const sectionIdx = Math.floor(totalSteps / 32) % track.sections.length;
  const stepInSection = totalSteps % 32;

  return {
    trackIdx,
    track,
    sectionIdx,
    stepInSection,
    totalSteps,
  };
}
