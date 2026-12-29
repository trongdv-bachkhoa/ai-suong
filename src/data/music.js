// Nhạc nền chiptune. Mỗi ô nhịp trong `lead` có 8 bước (nốt móc đơn): tên nốt = đánh, "." = ngân tiếp, "-" = nghỉ.
// `chords`: mỗi ô nhịp một hợp âm [nốt trầm, nốt 2, nốt 3]; bè trầm và bè rải được tạo từ đây.
// `drums`: 8 bước lặp mỗi ô nhịp: k = trống cái, s = trống con, h = hi-hat, - = nghỉ.
const Am = ['A2', 'C4', 'E4'], F = ['F2', 'C4', 'F4'], C = ['C3', 'E4', 'G4'], G = ['G2', 'B3', 'D4'], E = ['E2', 'B3', 'G#4'];
const Dm = ['D3', 'A3', 'F4'], Bb = ['A#2', 'A#3', 'F4'], A = ['A2', 'C#4', 'E4'];
const Cm = ['C3', 'D#4', 'G4'], Ab = ['G#2', 'C4', 'D#4'], Bbl = ['A#2', 'D4', 'F4'], Gd = ['G2', 'B3', 'F4'];

export const MUSIC = {
  title: {
    bpm: 84, volume: 1.6, bass: 'long', drums: '--------',
    chords: [Am, F, C, G, Am, F, G, E],
    lead: `E5 . . . C5 . B4 . | A4 . . . . . C5 . | G4 . . . E5 . D5 . | D5 . . . . . B4 .
           C5 . . . E5 . A5 . | G5 . F5 . C5 . . . | D5 . . . B4 . D5 . | E5 . . . . . - -`,
  },
  map: {
    bpm: 116, volume: 1.4, bass: 'march', drums: 'k-h-s-hh',
    chords: [Am, F, C, G, Am, F, G, E],
    lead: `A4 . E5 . D5 C5 B4 C5 | A4 . . . F4 . A4 . | G4 . C5 . E5 . D5 C5 | D5 . . . B4 . G4 .
           A4 . E5 . G5 F5 E5 D5 | C5 . . . A4 . C5 . | B4 . D5 . G5 . F5 D5 | E5 . . . G#4 . B4 .`,
  },
  swamp: {
    bpm: 92, volume: 1.6, bass: 'march', drums: 'k---h-h-',
    chords: [Dm, Bb, Dm, C, Dm, Bb, A, Dm],
    lead: `D5 . . . A4 . . . | A#4 . . A4 F4 . . . | D4 . F4 . A4 . D5 . | C5 . . . G4 . . .
           D5 . . E5 F5 . D5 . | A#4 . . . D5 . . . | C#5 . . . E5 . C#5 . | D5 . . . . . - -`,
  },
  crypt: {
    bpm: 100, volume: 1.6, bass: 'march', drums: 'k--h--h-',
    chords: [Cm, Cm, Ab, Gd, Cm, Bbl, Ab, Gd],
    lead: `C4 . D#4 . G4 . D#4 . | C5 . . . B4 . G4 . | G#4 . . G4 G#4 . C5 . | B4 . . . G4 . . .
           C5 . . D5 D#5 . D5 C5 | D5 . . . A#4 . F4 . | G#4 . C5 . D#5 . C5 . | B4 . . . D5 . B4 .`,
  },
  boss: {
    bpm: 184, volume: 1.3, bass: 'drive', drums: 'kskskkss',
    chords: [Cm, Cm, Ab, Gd, Cm, Bbl, Ab, Gd],
    lead: `C5 C5 - C5 D#5 . D5 C5 | G5 . . F5 D#5 . D5 . | C5 . G#4 . D#5 . C5 . | B4 . D5 . F5 . D5 B4
           C5 C5 - C5 D#5 . F5 G5 | A#5 . . G#5 F5 . D5 . | G#5 . G5 . D#5 . C5 . | B4 . . . G5 . F5 D5`,
  },
  fury: {
    bpm: 204, volume: 1.3, bass: 'drive', drums: 'kskskkss',
    chords: [Dm, Dm, Bb, A, Dm, C, Bb, A],
    lead: `D5 D5 F5 D5 A5 . G5 F5 | D5 D5 F5 D5 C6 . A5 . | A#5 A#5 A5 F5 D5 . F5 . | E5 . C#5 . A5 . G5 E5
           D5 D5 F5 A5 D6 . C6 A5 | G5 G5 E5 G5 C6 . A#5 G5 | F5 . D5 F5 A#5 . A5 F5 | E5 . A5 . C#6 . A5 E5`,
  },
  enemy: {
    bpm: 104, volume: 1.6, bass: 'march', drums: 'k--ks---',
    chords: [Cm, Ab, Bbl, Gd, Cm, Ab, Gd, Gd],
    lead: `C5 . . D#5 D5 . C5 . | G#4 . . . C5 . . . | A#4 . . D5 C5 . A#4 . | G4 . . . . . - -
           C5 . . D#5 G5 . F5 . | D#5 . . . C5 . . . | D5 . B4 . G4 . B4 . | D5 . . . F5 . D5 .`,
  },
  battle: {
    bpm: 172, volume: 1.3, bass: 'drive', drums: 'khshkksh',
    chords: [Dm, Dm, Bb, C, Dm, F, C, A],
    lead: `D5 . D5 E5 F5 . E5 D5 | A5 . . G5 F5 . E5 . | D5 . A#4 . D5 . F5 . | E5 . C5 . G5 . E5 .
           D5 . D5 E5 F5 . G5 A5 | C6 . . A5 F5 . A5 . | G5 . E5 . C5 . E5 G5 | A5 . . . C#5 . E5 .`,
  },
  gate: {
    bpm: 138, volume: 1.4, bass: 'drive', drums: 'k-hsk-hs',
    chords: [Am, C, G, F, Am, C, E, Am],
    lead: `A4 . A4 C5 E5 . D5 C5 | G4 . C5 . E5 . G5 . | D5 . B4 . G4 . B4 D5 | C5 . . A4 F4 . A4 .
           A4 . C5 E5 A5 . G5 E5 | G5 . E5 . C5 . E5 . | B4 . E5 . G#5 . E5 B4 | A4 . . . A4 . - -`,
  },
  // Truyện từ màn 4
  siege: {
    bpm: 128, volume: 1.4, bass: 'march', drums: 'k-kss-kh',
    chords: [Dm, C, Bb, A, Dm, F, A, Dm],
    lead: `D5 . D5 . F5 . E5 D5 | C5 . . G4 C5 . E5 . | D5 . . A#4 D5 . F5 . | E5 . C#5 . A4 . . .
           D5 . F5 . A5 . G5 F5 | F5 . . C5 A4 . C5 . | E5 . E5 F5 E5 . C#5 . | D5 . . . D5 . - -`,
  },
  desert: {
    bpm: 108, volume: 1.5, bass: 'march', drums: 'k-hsk-sh',
    chords: [E, E, Am, E, Dm, Am, E, E],
    lead: `E5 . F5 E5 D5 . C5 B4 | G#4 . . B4 E5 . . . | A4 . C5 . E5 . D5 C5 | B4 . . . G#4 . . .
           F5 . . E5 D5 . F5 . | E5 . C5 . A4 . C5 . | B4 . C5 B4 G#4 . F5 . | E5 . . . . . - -`,
  },
  city: {
    bpm: 132, volume: 1.4, bass: 'drive', drums: 'k-s-k-sh',
    chords: [Am, G, F, E, Am, C, F, G],
    lead: `A4 - A4 C5 - C5 D5 E5 | D5 . . B4 G4 . . . | F4 - A4 C5 - A4 C5 F5 | E5 . . . B4 . G#4 .
           A4 - C5 E5 - E5 G5 E5 | G5 . . E5 C5 . . . | A5 - G5 F5 - C5 A4 C5 | B4 . D5 . G5 . - -`,
  },
  neon: {
    bpm: 144, volume: 1.3, bass: 'drive', drums: 'khshkhsh',
    chords: [Cm, Ab, Bbl, Gd, Cm, Ab, Gd, Cm],
    lead: `C5 G4 D#5 G4 C5 G4 D5 D#5 | C5 G#4 D#5 G#4 C5 . . . | A#4 F4 D5 F4 A#4 F4 C5 D5 | B4 . G4 . D5 . . .
           G5 . D#5 . C5 . D#5 . | G#5 . G5 . D#5 . C5 . | B4 D5 F5 D5 B4 . G4 . | C5 . . . . . - -`,
  },
  moon: {
    bpm: 76, volume: 1.6, bass: 'long', drums: '--------',
    chords: [F, C, Am, G, F, C, E, Am],
    lead: `A5 . . . . . F5 . | G5 . . . E5 . . . | C5 . . E5 . . A5 . | B5 . . . . . G5 .
           A5 . . . C6 . . . | G5 . . E5 . . . . | G#5 . . . B4 . E5 . | A4 . . . . . - -`,
  },
  finale: {
    bpm: 126, volume: 1.4, bass: 'drive', drums: 'k-hsk-hs',
    chords: [Am, F, C, G, F, G, E, Am],
    lead: `E5 . . . C5 . B4 . | A4 . C5 . F5 . . . | G5 . E5 . C5 . E5 . | D5 . . . B4 . D5 .
           C6 . . . A5 . F5 . | B5 . . . G5 . D5 . | G#5 . B5 . E5 . G#5 . | A5 . . . . . - -`,
  },
};

const STEPS = { C: 0, 'C#': 1, D: 2, 'D#': 3, E: 4, F: 5, 'F#': 6, G: 7, 'G#': 8, A: 9, 'A#': 10, B: 11 };
export function noteHz(name) {
  const m = /^([A-G]#?)(\d)$/.exec(name);
  if (!m) throw new Error(`Nốt sai: ${name}`);
  return 440 * 2 ** ((STEPS[m[1]] - 9) / 12 + Number(m[2]) - 4);
}
/** Đổi chuỗi lead thành [{ step, length, hz }], length tính theo bước. */
export function parseLead(text) {
  const cells = text.split(/[|\s]+/).filter(Boolean), notes = [];
  cells.forEach((c, step) => {
    if (c === '-') return;
    if (c === '.') { if (notes.length) notes[notes.length - 1].length++; return; }
    notes.push({ step, length: 1, hz: noteHz(c) });
  });
  return { notes, steps: cells.length };
}
