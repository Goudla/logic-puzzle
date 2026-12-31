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
| `src/features` | home, the lesson, play, daily, players, prizes, contest, settings | all of the above |
| `src/app` | routes only | features |

## Changing the look
A theme is one folder in `src/theme` that fills in `types.ts`. Add it to `themes` in `src/theme/index.tsx` and build with `EXPO_PUBLIC_THEME=its-name`. A theme brings its own board ground (`squares.tsx` or `map/lands.tsx`), home scene, character pictures and button shape. It can also bring music and a voice for the character: `npm run music` and `npm run voice` make the map's own from scratch, so nothing you hear needs a licence (they need `ffmpeg`). `plain` exists to prove that nothing else has to change. A test fails if a colour or a character is named anywhere outside `src/theme`.

## On your phone
With Expo Go installed and the phone on the same Wi-Fi: `npm ci`, then `npx expo start`, and scan the code it prints with the camera.

## Working on it
`npm run check` runs types, lint, unit tests, and phone tests that play the real screens as an iPhone and an Android phone would (`test/native`). `npm run build && npm run e2e` plays the built app in a browser. `node e2e/webkit.mjs` plays a level in WebKitGTK on Linux. `npm start` runs it on a phone.
The daily list may only grow at the end: an entry never changes after release.
