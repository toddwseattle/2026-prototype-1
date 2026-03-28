# Missteps

1. _Measure counts vs. beats_: I originally rendered the timeline as a flat grid of individual beats, which meant measure lines appeared on every beat. The user later clarified they wanted four distinct measures with their own `1 + 2 + 3 + 4 +` labels, so I had to replace the beat grid with a per-measure block layout.
2. _Chord creation affordance_: Initial UX let the user tap the staff to add chords, but that interfered with dragging individual notes and introduced accidental creation. Switching to dedicated "Add chord to measure" buttons resolved the conflict.
3. _Chord dragging semantics_: I initially preserved the vertical chord line and chord-level drag state, which hid the fact that users needed to move each string-dot independently. Refactoring to only allow pointer events on each circle/text made the dragging behavior match the user request.
4. _CSS tweak scope_: When changing the timeline layout I reused the previous beat-oriented class names before updating the styles, which briefly left the UI misaligned on smaller screens until the media query was adjusted.

These missteps were corrected by iterating on the UI text, pointer handlers, and CSS based on the user's clarifications.
