const chordInput = document.getElementById("chordInput");
const autocompleteHint = document.getElementById("autocompleteHint");
const capoSlider = document.getElementById("capoSlider");
const capoValue = document.getElementById("capoValue");
const capo = document.getElementById("capo");
const frets = document.querySelectorAll(".fret");
const output = document.getElementById("output");

// Get autocomplete match for the last word being typed
function getAutocompleteSuggestion(value) {
  if (!value) return "";
  const words = value.split(/\s+/);
  const last = words[words.length - 1];
  if (!last) return "";
  return knownChords.find(c => c.startsWith(last) && c !== last) || "";
}

// Detect key from chords already entered and suggest remaining progression chords
function getProgressionSuggestions(value) {
  const typed = value.trim().split(/\s+/).filter(Boolean);
  if (typed.length === 0) return [];

  // Find which key contains the most of the typed chords
  let bestKey = null;
  let bestScore = 0;
  for (const [key, chords] of Object.entries(keyProgressions)) {
    const score = typed.filter(c => chords.includes(c)).length;
    if (score > bestScore) {
      bestScore = score;
      bestKey = key;
    }
  }

  if (!bestKey || bestScore === 0) return [];

  // Return chords in the key not yet typed
  return keyProgressions[bestKey].filter(c => !typed.includes(c));
}

// Update hint and progression chips below input
function updateGhost() {
  const value = chordInput.value;
  const match = getAutocompleteSuggestion(value);
  const progressionChords = getProgressionSuggestions(value);

  let html = "";

  if (match) {
    html += `<span class="hint-tab">Tab → ${match}</span>`;
  }

  if (progressionChords.length > 0) {
    html += progressionChords.map(c =>
      `<button class="progression-chip" data-chord="${c}">${c}</button>`
    ).join("");
  }

  autocompleteHint.innerHTML = html;

  // Wire chip clicks
  autocompleteHint.querySelectorAll(".progression-chip").forEach(btn => {
    btn.addEventListener("click", () => {
      const chord = btn.dataset.chord;
      chordInput.value = chordInput.value.trimEnd() + " " + chord + " ";
      updateGhost();
      update();
    });
  });
}

// Accept autocomplete on Tab
chordInput.addEventListener("keydown", (e) => {
  if (e.key === "Tab") {
    const match = getAutocompleteSuggestion(chordInput.value);
    if (match) {
      e.preventDefault();
      const words = chordInput.value.split(/\s+/);
      words[words.length - 1] = match;
      chordInput.value = words.join(" ") + " ";
      updateGhost();
      update();
    }
  }
});

// Chromatic scale
const notes = [
  "C", "C#", "D", "D#", "E", "F",
  "F#", "G", "G#", "A", "A#", "B"
];

// Chord fingering library
const chordLibrary = {
  // Major
  "C":    { fingers: [[5,3],[4,2],[3,0],[2,1],[1,0]], open: [3], muted: [6] },
  "D":    { fingers: [[4,0],[3,2],[2,3],[1,2]], open: [4], muted: [6,5] },
  "E":    { fingers: [[5,2],[4,2],[3,1]], open: [6,2,1], muted: [] },
  "F":    { fingers: [[5,3],[4,3],[3,2]], open: [], muted: [], barre: { fret:1, fromString:6, endString:1 } },
  "G":    { fingers: [[6,3],[5,2],[4,0],[3,0],[2,0],[1,3]], open: [], muted: [] },
  "A":    { fingers: [[5,0],[4,2],[3,2],[2,2],[1,0]], open: [5,1], muted: [6] },
  "B":    { fingers: [[4,4],[3,4],[2,4]], open: [], muted: [6], barre: { fret:2, fromString:5, endString:1 } },

  // Minor
  "Dm":   { fingers: [[4,0],[3,2],[2,3],[1,1]], open: [4], muted: [6,5] },
  "Em":   { fingers: [[5,2],[4,2]], open: [6,3,2,1], muted: [] },
  "Am":   { fingers: [[5,0],[4,2],[3,2],[2,1],[1,0]], open: [5,1], muted: [6] },
  "Bm":   { fingers: [[4,4],[3,4],[2,3]], open: [], muted: [6], barre: { fret:2, fromString:5, endString:1 } },

  // Dominant 7
  "C7":   { fingers: [[5,3],[4,2],[3,3],[2,1],[1,0]], open: [1], muted: [6] },
  "D7":   { fingers: [[4,0],[3,2],[2,1],[1,2]], open: [4], muted: [6,5] },
  "E7":   { fingers: [[5,2],[3,1]], open: [6,4,2,1], muted: [] },
  "G7":   { fingers: [[6,3],[5,2],[4,0],[3,0],[2,0],[1,1]], open: [4,3,2], muted: [] },
  "A7":   { fingers: [[5,0],[4,2],[3,0],[2,2],[1,0]], open: [5,3,1], muted: [6] },
  "B7":   { fingers: [[6,0],[5,2],[4,1],[3,2],[2,0],[1,2]], open: [6,2], muted: [] },

  // Minor 7
  "Am7":  { fingers: [[5,0],[4,2],[3,0],[2,1],[1,0]], open: [5,3,1], muted: [6] },
  "Em7":  { fingers: [[5,2],[4,2]], open: [6,3,2,1], muted: [] },
  "Dm7":  { fingers: [[4,0],[3,2],[2,1],[1,1]], open: [4], muted: [6,5] },

  // Major 7
  "Cmaj7":{ fingers: [[5,3],[4,2],[3,0],[2,0],[1,0]], open: [3,2,1], muted: [6] },
  "Dmaj7":{ fingers: [[4,0],[3,2],[2,2],[1,2]], open: [4], muted: [6,5] },
  "Emaj7":{ fingers: [[5,2],[4,1],[3,1]], open: [6,2,1], muted: [] },
  "Fmaj7":{ fingers: [[4,2],[3,2],[2,1]], open: [], muted: [6], barre: { fret:1, fromString:5, endString:1 } },
  "Gmaj7":{ fingers: [[6,3],[5,2],[4,0],[3,0],[2,0],[1,2]], open: [4,3,2], muted: [] },
  "Amaj7":{ fingers: [[5,0],[4,2],[3,2],[2,1],[1,0]], open: [5,1], muted: [6] },

  // Sus2
  "Asus2":{ fingers: [[5,0],[4,2],[3,2],[2,0],[1,0]], open: [5,2,1], muted: [6] },
  "Dsus2":{ fingers: [[4,0],[3,2],[2,3],[1,0]], open: [4,1], muted: [6,5] },
  "Esus2":{ fingers: [[5,2],[4,2],[3,1]], open: [6,2,1], muted: [] },
  "Gsus2":{ fingers: [[6,3],[5,0],[4,0],[3,0],[2,1],[1,3]], open: [5,4,3], muted: [] },

  // Sus4
  "Asus4":{ fingers: [[5,0],[4,2],[3,2],[2,3],[1,0]], open: [5,1], muted: [6] },
  "Dsus4":{ fingers: [[4,0],[3,2],[2,3],[1,3]], open: [4], muted: [6,5] },
  "Esus4":{ fingers: [[5,2],[4,2],[3,2]], open: [6,2,1], muted: [] },
  "Gsus4":{ fingers: [[6,3],[5,2],[4,0],[3,0],[2,1],[1,1]], open: [4,3], muted: [] },

  // Add9
  "Cadd9":{ fingers: [[5,3],[4,2],[3,0],[2,3],[1,0]], open: [3,1], muted: [6] },
  "Dadd9":{ fingers: [[4,0],[3,2],[2,3],[1,0]], open: [4,1], muted: [6,5] },
  "Gadd9":{ fingers: [[6,3],[5,2],[4,0],[3,2],[2,0],[1,0]], open: [4,2,1], muted: [] },
};

// All known chord names for autocomplete — fingers are fret offsets relative to the barre fret (1 = one fret above barre)
const barreTemplates = {
  "E-major": { fingers: [[5,3],[4,3],[3,2]], barre: { fromString:6, endString:1 }, muted: [], open: [] },
  "A-major": { fingers: [[4,3],[3,3],[2,3]], barre: { fromString:5, endString:1 }, muted: [6], open: [] },
  "E-minor": { fingers: [[5,3],[4,3]], barre: { fromString:6, endString:1 }, muted: [], open: [] },
  "A-minor": { fingers: [[4,3],[3,3],[2,2]], barre: { fromString:5, endString:1 }, muted: [6], open: [] },
  "E-dom7":  { fingers: [[5,3],[4,3]], barre: { fromString:6, endString:1 }, muted: [], open: [] },
  "A-dom7":  { fingers: [[4,3],[3,3]], barre: { fromString:5, endString:1 }, muted: [6], open: [] },
};

// Map chromatic roots to barre fret for E-shape and A-shape
// E-shape: open E is fret 0, F is fret 1, F# is fret 2, etc.
// A-shape: open A is fret 0, Bb is fret 1, B is fret 2, etc.
const eShapeRoots = ["E","F","F#","G","G#","A","A#","B","C","C#","D","D#"];
const aShapeRoots = ["A","A#","B","C","C#","D","D#","E","F","F#","G","G#"];

// Given a chord name, return a generated barre chord data object or null
function getBarreChordData(chordName) {
  const rootMatch = chordName.match(/^[A-G](#|b)?/);
  if (!rootMatch) return null;
  const root = normalize(rootMatch[0]);
  const quality = chordName.slice(rootMatch[0].length);

  let template = null;
  let fret = null;

  // Pick template based on quality and which shape is lower on the neck
  if (quality === "" || quality === "maj") {
    const eFret = eShapeRoots.indexOf(root);
    const aFret = aShapeRoots.indexOf(root);
    // Prefer whichever puts the barre lower (smaller fret), min fret 1
    if (eFret >= 1 && (aFret < 1 || eFret <= aFret)) { template = barreTemplates["E-major"]; fret = eFret; }
    else if (aFret >= 1) { template = barreTemplates["A-major"]; fret = aFret; }
  } else if (quality === "m") {
    const eFret = eShapeRoots.indexOf(root);
    const aFret = aShapeRoots.indexOf(root);
    if (eFret >= 1 && (aFret < 1 || eFret <= aFret)) { template = barreTemplates["E-minor"]; fret = eFret; }
    else if (aFret >= 1) { template = barreTemplates["A-minor"]; fret = aFret; }
  } else if (quality === "7") {
    const eFret = eShapeRoots.indexOf(root);
    const aFret = aShapeRoots.indexOf(root);
    if (eFret >= 1 && (aFret < 1 || eFret <= aFret)) { template = barreTemplates["E-dom7"]; fret = eFret; }
    else if (aFret >= 1) { template = barreTemplates["A-dom7"]; fret = aFret; }
  }

  if (!template || fret === null || fret < 1) return null;

  return {
    fingers: template.fingers, // relative offsets from barre fret
    barre: { fret: 1, fromString: template.barre.fromString, endString: template.barre.endString },
    muted: template.muted,
    open: [],
    fretOffset: fret,
  };
}

// All known chord names for autocomplete
const knownChords = Object.keys(chordLibrary);

// Common chords in each key (major and minor)
const keyProgressions = {
  "C":  ["C", "Dm", "Em", "F", "G", "Am"],
  "G":  ["G", "Am", "Bm", "C", "D", "Em"],
  "D":  ["D", "Em", "F#m", "G", "A", "Bm"],
  "A":  ["A", "Bm", "C#m", "D", "E", "F#m"],
  "E":  ["E", "F#m", "G#m", "A", "B", "C#m"],
  "F":  ["F", "Gm", "Am", "Bb", "C", "Dm"],
  "Bb": ["Bb", "Cm", "Dm", "Eb", "F", "Gm"],
  "Am": ["Am", "Bdim", "C", "Dm", "Em", "F", "G"],
  "Em": ["Em", "F#dim", "G", "Am", "Bm", "C", "D"],
  "Dm": ["Dm", "Edim", "F", "Gm", "Am", "Bb", "C"],
};

// Difficulty score per shape (lower = easier). Unknown = 3.
const shapeDifficulty = {
  "G": 1, "C": 1, "D": 1, "Em": 1, "Am": 1,
  "E": 1, "A": 1, "Dm": 2, "Bm": 2, "F": 2,
  "B": 3
};

function getShapeDifficulty(shape) {
  return shapeDifficulty[shape] ?? 3;
}

// Convert flats to sharps
function normalize(chord) {
  return chord
    .replace(/Bb/g, "A#")
    .replace(/Eb/g, "D#")
    .replace(/Ab/g, "G#")
    .replace(/Db/g, "C#")
    .replace(/Gb/g, "F#");
}

// Extract root note match
function getRoot(chord) {
  return chord.match(/^[A-G](#|b)?/);
}

// Transpose a single chord by semitones
function transposeChord(chord, semitones) {
  const rootMatch = getRoot(chord);
  if (!rootMatch) return chord;
  const root = normalize(rootMatch[0]);
  const index = notes.indexOf(root);
  if (index === -1) return chord;
  const newIndex = (index + semitones + 120) % 12;
  return chord.replace(rootMatch[0], notes[newIndex]);
}

// Get capo shape from actual chord
function getCapoShape(actualChord, capoFret) {
  if (capoFret === 0) return actualChord;
  const rootMatch = getRoot(actualChord);
  if (!rootMatch) return actualChord;
  const root = normalize(rootMatch[0]);
  const index = notes.indexOf(root);
  if (index === -1) return actualChord;
  const shapeIndex = (index - capoFret + 12) % 12;
  return actualChord.replace(rootMatch[0], notes[shapeIndex]);
}

// Draw a chord diagram SVG — accepts a chord name (looks up library) or a chord data object directly
function drawChordDiagram(shapeNameOrData) {
  const chord = typeof shapeNameOrData === "string" ? chordLibrary[shapeNameOrData] : shapeNameOrData;

  const strings = 6;
  const fretRows = (chord && chord.fretOffset) ? 4 : 4;
  const stringSpacing = 20;
  const fretSpacing = 22;
  const dotR = 7;
  const leftPad = 24;
  const topPad = 28;
  const width = leftPad + (strings - 1) * stringSpacing + 16;
  const height = topPad + fretRows * fretSpacing + 14;

  let svg = `<svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg">`;

  // Nut or fret number label
  if (chord && chord.fretOffset && chord.fretOffset > 1) {
    // Show fret number instead of nut
    svg += `<text x="${leftPad - 4}" y="${topPad + fretSpacing * 0.6}" text-anchor="end" fill="rgba(255,255,255,0.5)" font-size="11" font-family="Arial">${chord.fretOffset}fr</text>`;
  } else {
    svg += `<rect x="${leftPad}" y="${topPad}" width="${(strings-1)*stringSpacing}" height="5" rx="2" fill="rgba(255,255,255,0.7)"/>`;
  }

  // Fret lines
  for (let f = 1; f <= fretRows; f++) {
    const y = topPad + f * fretSpacing;
    svg += `<line x1="${leftPad}" y1="${y}" x2="${leftPad + (strings-1)*stringSpacing}" y2="${y}" stroke="rgba(255,255,255,0.2)" stroke-width="1.5"/>`;
  }

  // String lines (string 6 on left, string 1 on right)
  for (let s = 1; s <= strings; s++) {
    const x = leftPad + (strings - s) * stringSpacing;
    svg += `<line x1="${x}" y1="${topPad}" x2="${x}" y2="${topPad + fretRows * fretSpacing}" stroke="rgba(255,255,255,0.35)" stroke-width="1.5"/>`;
  }

  if (!chord) {
    svg += `</svg>`;
    return svg;
  }

  const sx = n => leftPad + (strings - n) * stringSpacing;

  // Muted strings
  (chord.muted || []).forEach(strNum => {
    const y = topPad - 14;
    svg += `<text x="${sx(strNum)}" y="${y}" text-anchor="middle" fill="rgba(255,255,255,0.45)" font-size="13" font-family="Arial">✕</text>`;
  });

  // Open strings
  (chord.open || []).forEach(strNum => {
    const y = topPad - 13;
    svg += `<circle cx="${sx(strNum)}" cy="${y}" r="5" fill="none" stroke="rgba(255,255,255,0.55)" stroke-width="1.5"/>`;
  });

  // Barre
  if (chord.barre) {
    const { fret, fromString, endString } = chord.barre;
    const barFret = chord.fretOffset ? 1 : fret; // if offset, barre always draws at row 1
    const y = topPad + (barFret - 0.5) * fretSpacing;
    svg += `<line x1="${sx(fromString)}" y1="${y}" x2="${sx(endString)}" y2="${y}" stroke="#c9a86a" stroke-width="${dotR * 2}" stroke-linecap="round" opacity="0.7"/>`;
  }

  // Finger dots
  chord.fingers.forEach(([strNum, fret]) => {
    if (fret === 0) return;
    const y = topPad + (fret - 0.5) * fretSpacing;
    svg += `<circle cx="${sx(strNum)}" cy="${y}" r="${dotR}" fill="#c9a86a"/>`;
  });

  svg += `</svg>`;
  return svg;
}

// Update capo position on neck
function updateCapoPosition(fretNum) {
  const neckWidth = document.querySelector(".neck").offsetWidth;
  const fretWidth = neckWidth / frets.length;
  const capoWidth = capo.offsetWidth;
  const x = fretNum === 0 ? 0 : fretNum * fretWidth - capoWidth * 1.15;
  capo.style.left = `${x}px`;
}

// Update chord boxes
function updateChords(capoFret) {
  const chords = chordInput.value.trim().split(/\s+/).filter(Boolean);
  output.innerHTML = "";
  chords.forEach(chord => {
    const shape = getCapoShape(chord, capoFret);
    const libraryChord = chordLibrary[shape];
    const barreData = !libraryChord ? getBarreChordData(shape) : null;
    const hasDiagram = !!libraryChord || !!barreData;
    const diagramData = libraryChord || barreData;

    const difficulty = shapeDifficulty[shape] ?? 3;
    const diffClass = difficulty === 1 ? "difficulty-easy"
                    : difficulty === 2 ? "difficulty-medium"
                    : "difficulty-hard";

    const box = document.createElement("div");
    box.className = `chordBox ${diffClass}`;
    box.innerHTML = `
      <div class="chord-actual-label">Actual</div>
      <div class="chord-actual">${chord}</div>
      <div class="chord-shape-label">Capo Shape</div>
      <div class="chord-shape">${shape}</div>
      ${hasDiagram ? `<div class="chord-diagram">${drawChordDiagram(diagramData)}</div>` : ""}
    `;
    output.appendChild(box);
  });
}

// Main update
function update() {
  const fretNum = Number(capoSlider.value);
  capoValue.textContent = fretNum;
  updateCapoPosition(fretNum);
  updateChords(fretNum);
}

capoSlider.addEventListener("input", update);
chordInput.addEventListener("input", () => { updateGhost(); update(); });
window.addEventListener("resize", update);

update();