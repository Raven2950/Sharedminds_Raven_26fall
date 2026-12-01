# Whose Voice?

Live: https://raven2950.github.io/Sharedminds_Raven_26fall/final/

A short browser game built on two public-domain stories by Ryūnosuke Akutagawa: *In a Grove* (藪の中, 1922), the story behind Kurosawa's *Rashomon*, and *Rashōmon* (羅生門, 1915), which gives the game its frame. Drawn as ink on rice paper.

## How it plays

1. **Rashōmon.** Dusk, rain, the city gate. You have nowhere to go.
2. **The Case.** Up in the tower, someone reads a scroll. Six ink panels tell what everyone agrees on: who Takehiro and Masago were, how the body was found, what was left beside it, who was caught, and that three people each say they did it.
3. **The case board.** All seven people, their portraits, who they are and how they are connected. Every word you pick up is pinned beside the person who said it. When two statements contradict each other, a red thread joins them, and the contradiction is listed in the corner.
4. **Seven voices.** A bamboo grove built from ink layers in depth, with seven red lanterns. Click one and that person's painting unrolls while they speak, one line at a time. Red words can be picked up and pinned to the board.
5. **The truth.** Eight questions, answered on the case board itself: only the slips that can answer the current question light up, each showing what it would mean. "I don't know" is always an answer.
6. **A type, not a verdict.** One of 16 MBTI-style types named after people and objects in the story, how closely your truth matches each confession, and whose words it is made of.
7. **The multiverse.** Your version of the night, and the others stacked behind it in depth. Red marks where they differ from yours.
8. **Afterward.** Back at the gate.

Drag to look around. Sound (rain, wind, crickets, whispers from the lanterns) is synthesized in the browser. Chinese and English.

## Files

- `index.html` — page, HUD, briefing, case board, result screen
- `js/game.js` — the three.js world (ink layers, rain, lanterns, unrolling scrolls, the multiverse), the case board, sound, and the game logic
- `js/data.js` — all text in both languages: the prologue, the briefing, the seven statements, the cast, contradictions, the eight questions, scoring tags, the 16 types
- `img/ink/` — the ink pictures, generated with FLUX schnell through the ITP Replicate proxy
- Earlier versions: `v3.html` (first three.js version), `v2.html` (2D), `slice-v1.html` (first slice)

## Notes

- Lines are excerpted and translated from the public-domain Japanese originals.
- The other universes are sample answers written for this prototype, not real players. The next version stores real answers in Firebase and orders universes with sentence embeddings (transformers.js).
