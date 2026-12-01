# Whose Voice?

Live: https://raven2950.github.io/Sharedminds_Raven_26fall/final/

A short browser game built on two public-domain stories by Ryūnosuke Akutagawa: *In a Grove* (藪の中, 1922), the story behind Kurosawa's *Rashomon*, and *Rashōmon* (羅生門, 1915), which gives the game its frame.

It is dusk, and you are waiting out the rain beneath the Rashōmon gate. Up in the tower, someone is reading a scroll: a samurai has been found dead in a bamboo grove, and seven people gave statements. Three of them each say a different person killed him. The story never says who is right.

## How it plays

1. **The gate.** A short prologue in the rain.
2. **Seven doors.** Glowing names in a picture of the grove open into each person's scene: four witnesses (the woodcutter, the priest, the constable, the mother) and three people who were there (Tajōmaru, Masago, Takehiro through a medium). One line at a time.
3. **Pick up words.** Gold words fly into your pocket as slips, marked with who said them.
4. **Eight questions.** Who killed him, with what, who untied the rope, who first said someone must die, what was in his last look, what happened to Masago, why, and where the dagger went. You can only choose what you have heard. "I don't know" is always an answer.
5. **A type, not a verdict.** Your answers give you one of 16 MBTI-style types named after people and objects in the story, how closely your truth matches each of the three confessions, and whose words your truth is made of.
6. **Your universe.** Your answers become your version of that night.
7. **Other universes.** Other versions stacked behind yours, with the places they differ from yours marked in red.
8. **Afterward.** Back at the gate.

Built with three.js. Drag to look around, click a lantern to hear a voice. Rain, wind, crickets and interface sounds are synthesized in the browser. Chinese and English, switchable at the top.

## Files

- `index.html` — game shell: HUD, dialogue box, pocket, question scroll, result screen
- `js/game3d.js` — the three.js world (the gate in the rain, the bamboo grove, lanterns, unrolling scrolls, the 3D multiverse), synthesized sound, and the game logic
- `js/data.js` — all text (both languages), the eight questions, scoring tags, the 16 types
- `v2.html` + `js/game-v2.js` — the earlier 2D version
- `img/` — pictures, generated with FLUX schnell through the ITP Replicate proxy
- `slice-v1.html` — the first slice (four doors, one sentence)

## Notes

- Lines are excerpted and translated from the public-domain Japanese originals.
- The other universes are sample answers written for this prototype, not real players. The next version stores real answers in Firebase and orders universes with sentence embeddings (transformers.js).
