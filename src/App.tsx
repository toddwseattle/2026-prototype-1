import './App.css';

import { type PointerEvent, useEffect, useMemo, useRef, useState } from 'react';

export const STRING_NAMES = ['e', 'B', 'G', 'D', 'A', 'E'];
const STRING_LABELS = ['e', 'B', 'G', 'D', 'A', 'E'];
export type Chord = {
  id: string;
  measure: number;
  position: number;
  strings: { fret: number; offset: number }[]; // offset normalized between 0-1
};

export const MEASURE_COUNT = 4;
const SUBDIVISIONS = 8;
const MAX_OFFSET = (SUBDIVISIONS - 1) / SUBDIVISIONS;
const SVG_WIDTH = 960;
const SVG_HEIGHT = 260;
const BEAT_LABELS = ['1', '+', '2', '+', '3', '+', '4', '+'];

const createId = () =>
  typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

const cycleFretValue = (current: number) => {
  const sequence = [-1, 0, 1, 2, 3, 4, 5];
  const nextIndex = (sequence.indexOf(current) + 1) % sequence.length;
  return sequence[nextIndex];
};

const encodeChordData = (payload: { title: string; chords: Chord[] }) => {
  return encodeURIComponent(btoa(JSON.stringify(payload)));
};

const decodeChordData = (payload: string) => {
  try {
    const decoded = atob(decodeURIComponent(payload));
    return JSON.parse(decoded) as { title?: string; chords?: Chord[] };
  } catch (error) {
    console.warn('Unable to parse riff share data', error);
    return null;
  }
};

export const formatCourierText = (title: string, chords: Chord[]) => {
  const header = `Riff: ${title || 'Untitled Groove'}\nCounts: 1 + 2 + 3 + 4 +\n`;
  const measures = Array.from({ length: MEASURE_COUNT }, (_, index) => index);

  const stringLines = STRING_NAMES.map((stringName, stringIndex) => {
    const before = `${stringName}|`;
    const body = measures
      .map((measureIndex) => {
        const chapter = Array.from({ length: SUBDIVISIONS }, () => '--');
        chords
          .filter((chord) => chord.measure === measureIndex)
          .forEach((chord) => {
            const note = chord.strings[stringIndex];
            if (!note) {
              return;
            }
            const slot = Math.min(
              SUBDIVISIONS - 1,
              Math.round(note.offset * SUBDIVISIONS),
            );
            const value = note.fret;
            chapter[slot] = value >= 0 ? ` ${value}` : ' x';
          });
        return chapter.map((slot) => `${slot}-`).join('');
      })
      .join('');
    return `${before}${body}|`;
  });

  return `${header}\n${stringLines.join('\n')}`;
};

export const initialChords: Chord[] = [
  {
    id: 'c-demo',
    measure: 0,
    position: 0.28,
    strings: [
      { fret: 0, offset: 0.28 },
      { fret: 1, offset: 0.28 },
      { fret: 0, offset: 0.28 },
      { fret: 0, offset: 0.28 },
      { fret: 0, offset: 0.28 },
      { fret: -1, offset: 0.28 },
    ],
  },
  {
    id: 'g-demo',
    measure: 1,
    position: 0.65,
    strings: [
      { fret: 3, offset: 0.65 },
      { fret: 0, offset: 0.65 },
      { fret: 0, offset: 0.65 },
      { fret: 0, offset: 0.65 },
      { fret: 2, offset: 0.65 },
      { fret: 3, offset: 0.65 },
    ],
  },
];

const createChord = (measure: number, position: number): Chord => ({
  id: createId(),
  measure,
  position,
  strings: STRING_NAMES.map(() => ({
    fret: -1,
    offset: position,
  })),
});

function App() {
  const [title, setTitle] = useState('Untitled Groove');
  const [chords, setChords] = useState<Chord[]>(() => [...initialChords]);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [stringDrag, setStringDrag] = useState<{
    chordId: string;
    stringIndex: number;
    startX: number;
    initialOffset: number;
  } | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') {
      return;
    }
    const params = new URLSearchParams(window.location.search);
    const payload = params.get('data');
    if (!payload) {
      return;
    }
    const decoded = decodeChordData(payload);
    if (decoded?.title) {
      setTitle(decoded.title);
    }
    if (decoded?.chords && decoded.chords.length) {
      setChords(decoded.chords);
    }
  }, []);

  useEffect(() => {
    if (!feedback) {
      return;
    }
    const timeout = setTimeout(() => setFeedback(null), 3000);
    return () => clearTimeout(timeout);
  }, [feedback]);

  const sortedChords = useMemo(() => {
    return [...chords].sort((a, b) => {
      if (a.measure !== b.measure) {
        return a.measure - b.measure;
      }
      return a.position - b.position;
    });
  }, [chords]);

  const measureWidth = SVG_WIDTH / MEASURE_COUNT;

  const clientXToSvg = (clientX: number) => {
    if (!svgRef.current) {
      return 0;
    }
    const rect = svgRef.current.getBoundingClientRect();
    const ratio = rect.width > 0 ? SVG_WIDTH / rect.width : 1;
    return (clientX - rect.left) * ratio;
  };

  const clampAndSnapOffset = (value: number) =>
    Math.round(Math.min(MAX_OFFSET, Math.max(0, value)) * SUBDIVISIONS) / SUBDIVISIONS;

  const formatBeatLabel = (offset: number) => {
    const index = Math.min(BEAT_LABELS.length - 1, Math.round(offset * SUBDIVISIONS));
    return BEAT_LABELS[index];
  };

  const handleAddChord = (measureIndex: number) => {
    setChords((prev) => [...prev, createChord(measureIndex, 0.5)]);
  };

  const handleStringPointerDown = (
    event: PointerEvent<SVGGraphicsElement>,
    chord: Chord,
    stringIndex: number,
  ) => {
    event.stopPropagation();
    const x = clientXToSvg(event.clientX);
    setStringDrag({
      chordId: chord.id,
      stringIndex,
      startX: x,
      initialOffset: chord.strings[stringIndex].offset,
    });
  };

  const handlePointerMove = (event: PointerEvent<SVGSVGElement>) => {
    const x = clientXToSvg(event.clientX);
    if (!stringDrag) {
      return;
    }
    const delta = x - stringDrag.startX;
    const deltaRatio = delta / measureWidth;
    setChords((prev) =>
      prev.map((chord) => {
        if (chord.id !== stringDrag.chordId) {
          return chord;
        }
        const updatedStrings = chord.strings.map((note, index) => {
          if (index !== stringDrag.stringIndex) {
            return note;
          }
          return {
            ...note,
            offset: clampAndSnapOffset(stringDrag.initialOffset + deltaRatio),
          };
        });
        const baseOffset = Math.min(...updatedStrings.map((note) => note.offset));
        return { ...chord, strings: updatedStrings, position: baseOffset };
      }),
    );
  };

  const handlePointerRelease = () => {
    setStringDrag(null);
  };

  const cycleFret = (chordId: string, stringIndex: number) => {
    setChords((prev) =>
      prev.map((chord) => {
        if (chord.id !== chordId) {
          return chord;
        }
        const nextValue = cycleFretValue(chord.strings[stringIndex].fret);
        const nextStrings = chord.strings.map((note, index) =>
          index === stringIndex ? { ...note, fret: nextValue } : note,
        );
        const baseOffset = Math.min(...nextStrings.map((note) => note.offset));
        return { ...chord, strings: nextStrings, position: baseOffset };
      }),
    );
  };

  const handleCopyText = async () => {
    try {
      await navigator.clipboard.writeText(formatCourierText(title, chords));
      setFeedback('Notebook-style tablature copied');
    } catch (error) {
      setFeedback('Unable to copy text');
      console.error(error);
    }
  };

  const handleCopyImage = async () => {
    if (
      typeof window === 'undefined' ||
      !svgRef.current ||
      typeof ClipboardItem === 'undefined'
    ) {
      setFeedback('Clipboard image API unavailable');
      return;
    }
    try {
      const svgElement = svgRef.current;
      const rect = svgElement.getBoundingClientRect();
      const serializer = new XMLSerializer();
      const serialized = serializer.serializeToString(svgElement);
      const blob = new Blob([serialized], { type: 'image/svg+xml' });
      const url = URL.createObjectURL(blob);
      const image = new Image();
      await new Promise<void>((resolve, reject) => {
        image.onload = async () => {
          const canvas = document.createElement('canvas');
          canvas.width = rect.width;
          canvas.height = rect.height;
          const context = canvas.getContext('2d');
          if (!context) {
            reject(new Error('Canvas context unavailable'));
            return;
          }
          context.drawImage(image, 0, 0, canvas.width, canvas.height);
          canvas.toBlob(async (pngBlob) => {
            if (!pngBlob) {
              reject(new Error('Unable to build PNG'));
              return;
            }
            await navigator.clipboard.write([
              new ClipboardItem({ 'image/png': pngBlob }),
            ]);
            resolve();
            URL.revokeObjectURL(url);
          }, 'image/png');
        };
        image.onerror = () => reject(new Error('SVG rendered image failed'));
        image.src = url;
      });
      setFeedback('Staff image copied');
    } catch (error) {
      console.error(error);
      setFeedback('Unable to copy image');
    }
  };

  const handleShareLink = async () => {
    if (typeof window === 'undefined') {
      return;
    }
    try {
      const payload = encodeChordData({ title, chords });
      const link = `${window.location.origin}${window.location.pathname}?data=${payload}`;
      await navigator.clipboard.writeText(link);
      setFeedback('Share link copied');
    } catch (error) {
      console.error(error);
      setFeedback('Unable to copy link');
    }
  };

  const beatPattern = '1 + 2 + 3 + 4 +';

  return (
    <main className="riff-main">
      <div className="riff-container">
        <section className="riff-header">
          <p className="riff-label">Live riff sketchpad</p>
          <h1 className="riff-title">Riff Master</h1>
          <p className="riff-subtitle">
            Sketch simple tablatures, drag the chords where you want, and share the riff
            without a backend.
          </p>
        </section>

        <section className="riff-panel">
          <label className="riff-field">
            Riff title
            <input
              aria-label="Riff title"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              className="riff-input"
              placeholder="Describe your riff"
            />
          </label>
          <p className="riff-hint">
            Tap a measure to add a chord. Drag the staff to reposition, click a string to
            change its fret.
          </p>

          <div className="riff-staff-card">
            <div className="riff-meta">4/4 / 1 + 2 + 3 + 4 +</div>
            <svg
              aria-label="Tab staff"
              className="riff-staff"
              viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`}
              ref={svgRef}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerRelease}
              onPointerLeave={handlePointerRelease}
            >
              {[0, 1, 2, 3, 4, 5].map((stringIndex) => {
                const y = 40 + stringIndex * 35;
                return (
                  <line
                    key={`string-${stringIndex}`}
                    x1={0}
                    y1={y}
                    x2={SVG_WIDTH}
                    y2={y}
                    stroke="#334155"
                    strokeWidth={2}
                  />
                );
              })}

              {[...Array(MEASURE_COUNT)].map((_, measureIndex) => (
                <line
                  key={`measure-line-${measureIndex}`}
                  x1={measureIndex * measureWidth}
                  y1={32}
                  x2={measureIndex * measureWidth}
                  y2={SVG_HEIGHT - 20}
                  stroke="#475569"
                  strokeWidth={3}
                />
              ))}
              <line
                x1={SVG_WIDTH}
                y1={32}
                x2={SVG_WIDTH}
                y2={SVG_HEIGHT - 20}
                stroke="#475569"
                strokeWidth={3}
              />

              {sortedChords.map((chord) => {
                return (
                  <g
                    key={`chord-${chord.id}`}
                    className="riff-chord"
                    onClick={(event) => event.stopPropagation()}
                  >
                    {chord.strings.map((note, stringIndex) => {
                      if (note.fret < 0) {
                        return null;
                      }
                      const y = 40 + stringIndex * 35;
                      const noteX =
                        chord.measure * measureWidth + note.offset * measureWidth;
                      return (
                        <g key={`${chord.id}-string-${stringIndex}`}>
                          <circle
                            cx={noteX}
                            cy={y}
                            r={14}
                            fill="#a78bfa"
                            opacity={0.3}
                            onPointerDown={(event) =>
                              handleStringPointerDown(event, chord, stringIndex)
                            }
                          />
                          <text
                            data-testid={`string-${chord.id}-${stringIndex}`}
                            x={noteX}
                            y={y + 6}
                            textAnchor="middle"
                            fontSize={16}
                            fill="#f1f5f9"
                            style={{ userSelect: 'none', pointerEvents: 'auto' }}
                            onClick={(event) => {
                              event.stopPropagation();
                              cycleFret(chord.id, stringIndex);
                            }}
                            onPointerDown={(event) =>
                              handleStringPointerDown(event, chord, stringIndex)
                            }
                          >
                            {note.fret}
                          </text>
                        </g>
                      );
                    })}
                  </g>
                );
              })}
              {STRING_LABELS.map((label, stringIndex) => {
                const y = 40 + stringIndex * 35;
                return (
                  <text
                    key={`label-${label}`}
                    x={-30}
                    y={y + 6}
                    textAnchor="end"
                    className="riff-string-label"
                  >
                    {label}
                  </text>
                );
              })}
            </svg>
            <div className="riff-counts">
              {Array.from({ length: MEASURE_COUNT }).map((_, measureIndex) => (
                <div key={`beat-${measureIndex}`} className="riff-counts-block">
                  <span className="riff-counts-label">Measure {measureIndex + 1}</span>
                  <span className="riff-counts-beats">{beatPattern}</span>
                </div>
              ))}
            </div>
            <div className="riff-add-controls">
              <p className="riff-hint riff-hint-small">
                Click the buttons below to add a new chord; the staff will stay responsive
                to dragging dots so you can place the notes where you like.
              </p>
              <div className="riff-measure-buttons">
                {Array.from({ length: MEASURE_COUNT }).map((_, measureIndex) => (
                  <button
                    key={`add-measure-${measureIndex}`}
                    type="button"
                    data-testid={`add-measure-${measureIndex}`}
                    className="riff-measure-btn"
                    onClick={() => handleAddChord(measureIndex)}
                  >
                    Add chord to measure {measureIndex + 1}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="riff-chords-panel">
          <h2>Chords & controls</h2>
          <p className="riff-hint riff-hint-small">
            Each card represents one measure and shows where the chord sits; use the
            buttons to cycle frets while the staff dots show the placement you can drag.
          </p>
          <div className="riff-chord-grid">
            {sortedChords.map((chord) => (
              <article
                key={`summary-${chord.id}`}
                data-testid="chord-card"
                className="riff-summary"
              >
                <div className="riff-summary-header">
                  <span>Measure {String(chord.measure + 1).padStart(2, '0')}</span>
                  <span>
                    {formatBeatLabel(
                      Math.min(...chord.strings.map((note) => note.offset)),
                    )}
                  </span>
                </div>
                <div className="riff-chord-controls">
                  {chord.strings.map((fret, index) => (
                    <button
                      key={`${chord.id}-control-${index}`}
                      data-testid={`fret-btn-${chord.id}-${index}`}
                      type="button"
                      onClick={() => cycleFret(chord.id, index)}
                      className="riff-fret-btn"
                    >
                      {STRING_NAMES[index]}: {fret >= 0 ? fret : 'x'}
                    </button>
                  ))}
                </div>
                <p className="riff-summary-caption">
                  Tap a string label on the staff to cycle frets and drag each dot to
                  reposition within the measure.
                </p>
              </article>
            ))}
          </div>
        </section>

        <section className="riff-actions">
          <button type="button" onClick={handleCopyText} className="riff-button">
            Copy tablature
          </button>
          <button type="button" onClick={handleCopyImage} className="riff-button">
            Copy as image
          </button>
          <button type="button" onClick={handleShareLink} className="riff-share">
            Share link
          </button>
          {feedback && <p className="riff-feedback">{feedback}</p>}
        </section>
      </div>
    </main>
  );
}

export default App;
