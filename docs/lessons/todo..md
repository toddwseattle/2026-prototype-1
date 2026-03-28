# Task Breakdown

1. **Understand the vision.** Align with the app-vision doc: one riff title, 4-measure staff, drag handles per note, copy/share actions, no backend.
2. **Staff rendering.** Draw 4 vertical measure lines only (not per beat), show the `1 + 2 + 3 + 4 +` counts, and keep the string lines evenly spaced.
3. **Chord interactions.** Make each string circle/text draggable; remove the vertical chord bar and chord-level drag state. Provide pointer-down handlers per string to update offsets, snap to subdivisions, and recalculate the chord position.
4. **Chord creation flow.** Replace ambiguous staff clicks with dedicated “Add chord to measure” buttons located below the staff; update the tests to click those buttons instead of the staff.
5. **UI copy.** Add hints near the staff and the chords panel so users know how to drag dots and cycle frets.
6. **Styling.** Keep the neon card aesthetic via `App.css`, add styles for the new controls, and adjust responsive spacing for the timeline blocks.
7. **Validation.** Run `npx vitest run` after each major change to ensure the chord-add, drag, and text-format tests continue to pass.

All items above are implemented; the current UI has the timed blocks, draggable note dots, dedicated measure buttons, explanatory hints, and passing tests.
