# Prompting Guidance

When asking for adjustments to the Riff Master prototype:

1. **Be explicit about the beat/measure grid.** State whether you need lines every measure, half-measure, or beat, and how the counts should display (e.g., “show `1 + 2 + 3 + 4 +` per measure”). This helps avoid having to rework the timeline layout later.
2. **Describe interaction affordances.** If chord creation is clashing with dragging, clarify where you expect the user to click or tap (staff vs. dedicated buttons). Mention if you want per-string dragging only or chord-level transforms.
3. **Mention UX copy needs.** If the controls require explanatory text, ask for it explicitly so the assistant can add hints near the relevant controls rather than leaving a gap.
4. **Reference tests when behavior changes.** If a new button replaces a previous action, remind the assistant to update the test suite (e.g., change a VAT test to click a button rather than a staff area).
5. **Tie styling to the neon/tailwind aesthetic.** Specify if the visual changes should stay subtle (using existing gradients, uppercase hints, etc.) so the assistant doesn’t overdo the theme.
6. **Ask for verification.** Request `npx vitest run` (or `npm run test`) after changes to ensure the prototype still passes its automated checks.
