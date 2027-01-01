Read AGENTS.md (Expo) and README.md (layout) first.
- Never push to main. One pull request per change, with phone screenshots, a preview, and green checks.
- Every bug gets a test that fails before the fix.
- No screen ships without separate reviewers scoring visual, interaction, mobile feel and accessibility at 8.5 or more.
- Nothing outside `src/theme` may name a character, a colour or a font.
- Every board comes from our own generator. Never copy one from another game.
- Collect nothing. No network calls after the first load.
- A character is animated with drawn poses only, never by squashing, stretching, bending or mirroring a picture (see README, How a character moves).
