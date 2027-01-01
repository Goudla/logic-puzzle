# Logic puzzle

One piece in every row, column and colour, none touching. No ads, no purchases, no accounts, nothing collected. MIT.

## How it is laid out
Code flows one way, and the linter enforces it.

| Folder | What | Knows about |
|---|---|---|
| `src/engine` | the puzzle: boards, reasons, hints, one board being played | nothing else |
| `src/content` | the shipped levels and daily boards, made by `npm run boards` | engine |
| `src/theme` | the look: character, colours, patterns, fonts, sounds, words | nothing else |
| `src/ui`, `src/lib` | buttons, icons, saving, vibration | theme |
| `src/words` | every sentence that is the same in any look, in ten languages | nothing else |
| `src/features` | home, the lesson, play, daily, players, prizes, contest, settings, saving to a file, sharing, about | all of the above |
| `src/app` | routes only | features |

## Changing the look
A theme is one folder in `src/theme` that fills in `types.ts`. Add it to `themes` in `src/theme/index.tsx` and build with `EXPO_PUBLIC_THEME=its-name`. A theme brings its own board ground (`squares.tsx` or `map/lands.tsx`), home scene, character pictures and button shape. It says what flies up when a piece lands, what each marker in the key looks like before and after its land is found, and, if it likes, what a piece comes out of (`hatch`: a list of drawn steps and the moments they change). It can also bring music, a voice for the character and a tune for the count: `npm run music`, `npm run voice` and `npm run tune` make the map's own from scratch, so nothing you hear needs a licence (they need `ffmpeg`). `plain` exists to prove that nothing else has to change. A test fails if a colour or a character is named anywhere outside `src/theme`.

**How a character moves.** Every change of its shape or its face is a drawn pose, swapped in at once with no cross-fade. A whole drawing may travel along a path, fade, and pop in evenly as it appears. It is never squashed, stretched, bent or mirrored. Where a drawing is still missing, a placeholder drawing stands in (its file name begins with `placeholder-`), or the pose before it stays. `test/theme.test.ts` fails on an uneven scale.

## Languages
The game follows the phone, or what a player picks in Settings. Sentences that name the character, the lands or the lives belong to the look, in `src/theme/<look>/words`. All others are in `src/words`. A missing sentence is a type error, and `test/words.test.ts` checks the rest: the numbers in it, the names of buttons, nothing left in English.

| Language | Checked by a native speaker |
|---|---|
| English | yes |
| Spanish, French, German, Italian, Portuguese (Brazil), Dutch, Japanese, Korean, simplified Chinese | **not yet** |

The nine others were written by an AI and read by a second one. If a sentence sounds odd, please open an issue or a pull request. When a native speaker has read all of a language, set `checked` in `src/words/languages.ts`.

## Licences
`npm run licences` collects the licence of every package and font in the built app into `src/content/licences.json`, which the game shows under About. Run it after changing dependencies.

## On your phone
With Expo Go installed and the phone on the same Wi-Fi: `npm ci`, then `npx expo start`, and scan the code it prints with the camera.

## Working on it
`npm run check` runs types, lint, unit tests, and phone tests that play the real screens as an iPhone and an Android phone would (`test/native`). `npm run build && npm run e2e` plays the built app in a browser. `node e2e/webkit.mjs` plays a level in WebKitGTK on Linux. `npm start` runs it on a phone.
The daily list may only grow at the end: an entry never changes after release.
