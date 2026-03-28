# Exercise Recommendations

## App Vision updates

- Clarify that the staff always renders exactly four measures with vertical dividers and `1 + 2 + 3 + 4 +` within each block so the assistant doesn’t default back to a beat-by-beat grid. The chat history made it clear that lines should only appear per measure, not per beat, and that the counts should stay attached to each four-beat block.
- Explicitly describe how chords appear: per-string dots without a connecting vertical line, each dot draggable along the timeline and snapped to the `1`/`an` subdivisions. That way future agents won’t spend time reintroducing a chord-level drag state before remembering the user wants dot-level control.
- Mention the dedicated controls that add chords beneath the staff (one button per measure) instead of relying on tapping the staff surface, and add copy text near the controls so users understand the new affordance. The actual chat kept circling back to this when accidental chord creation conflicted with dragging.

## Copilot instructions updates

- Add a reminder to keep pointer handling scoped to each string dot and to rerun the Vitest suite after replacing any staff-based interaction with a button so the tests reflect the new flow (e.g., `npx vitest run` after switching the "add chord" action to the buttons). The lesson docs captured multiple missteps caused by changing the interaction target without updating the test suite.
- Emphasize that layout changes (measure vs. beat timeline, new control text) must stay in sync between JSX and CSS; the chat required reworking the media queries and styles each time the timeline blocks shifted, so call that out explicitly.
