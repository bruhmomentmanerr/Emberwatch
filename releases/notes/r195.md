**r195 — feet on the ground** · 1.95.0 · 2026-12-11 · phase 5, world depth

### Summary

Feet on the ground. Residents move fluidly: the step runs on distance walked with a stance and a swing, so the planted foot stays put (slide 0.72 to 0.04); turns are arcs (largest turn in a frame 3.06 to 0.25 rad); walking and standing blend, eased in and out; the body rises, rolls and leans with the step; heads follow you. Within sight residents walk at a brisk walk for their stride, 2.8 steps a second. Verified: probe-gait on both builds with a fair clock, the street households, cost a frame, audits, unit tests, diagnostics against r194, boot time, variants 6/6, smoke.

### Patch notes

**State: r195 / 1.95.0, "Feet on the ground".** Built on r194. The owner, on
r193: "more npc work after to make them far more realistic and less clunky,
realistic is the wrong word but fluid like a ps2 game".

### Measuring it

`tools/probes/probe-gait.js` follows one walker with the camera and captures
60 consecutive frames, and measures every resident within 45 m, every frame:

- the largest turn in one frame;
- limb pops: a jump in a limb's speed, its angle's second difference over
  three frames above 0.2 rad, counted walking, standing, and starting or
  stopping;
- foot slide: how far the planted foot (the lower one) moves against how far
  the body moves, frame to frame, while walking. 0 is a foot that stays put.

Two traps cost an hour before the numbers meant anything, and both are in
the probe now:

- **The game draws to the screen more than once a frame.** A sample at every
  draw counted each frame twice, and every walker looked as if it stopped
  every other frame.
- **The old animation ran on the page's clock, the new on the game's step.**
  Under software rendering a frame takes about a second of the clock but the
  step is capped at 50 ms, so the old legs jumped a second of their cycle
  every frame, which no player sees. The probe makes the page's clock run
  50 ms a frame, so both are timed as they are at 20 fps.

### What was clunky

Measured on r194, the clock fair:

- **The feet slid**: the planted foot moved 0.72 as far as the body did
  (median). The legs swung at a fixed rate per people whatever the pace, at
  about half the rate a resident's 2.7 m/s needed.
- **Turns were cuts**: the body took each new heading in one frame, up to
  3.06 rad (175 degrees) at once, at every corner of a path, and to face you.
- **Starting and stopping popped**: walking and standing ran on two clocks,
  so the limbs jumped as one gave way to the other. 22 of 46 frames where a
  resident set off or stopped had a leg pop.
- **The body was a post**: no rise and fall with the step, no lean, no
  weight; arms hung the same distance out walking as standing.

### What changed

In `updateVillagers`, and the functions before it (`npcStepLength`,
`npcPace`, `npcLegWave`, `npcAngle`):

- **The step runs on distance walked** (`gaitPh`): one stride, two steps,
  per twice the step length, which is what the foot on the ground travels
  under the hip. Its rate is smoothed over a few frames, since the body's own
  step is uneven.
- **A step has a stance and a swing** (`npcLegWave`). The leg on the ground
  goes back at one rate, the body's, for a little over half the stride
  (`NPC_STANCE`); the other swings through on a cubic that leaves and meets
  that rate, reaching a little past either end. No corner anywhere. The knee
  bends only in the swing. The stride is 30% longer than the old swing
  (`NPC_STRIDE_GAIN`); the arms keep their old swing, timed to the legs.
- **Walking and standing are one motion**, weighted by `walkEase`, which
  rises over about 0.4 s as a resident sets off and falls over about 0.3 s as
  they stop. The pace eases in with it, slows into a sharp turn, and slows
  over the last metre of a walk (`npcPace`).
- **Turns are arcs.** Whatever sets a resident's heading sets where they are
  to face; what is drawn turns toward it, quickly for a small change and at
  no more than 5 rad/s walking, 3.5 standing. A heading set from outside the
  loop (a shopkeeper turning to you, a resident come out of their house) is
  taken as a new target.
- **The body moves with the step**: it rises over the planted leg twice a
  stride, rolls a little onto it and leans 4 degrees into the walk.
  Standing, it shifts its weight from one foot to the other, that knee easing,
  and the head looks about; within 5.5 m and somewhere in front, the head
  follows you, walking or not.
- **A brisk walk, where you can see it** (`NPC_STEPS_MAX`, 2.8 steps a
  second). With the feet planted, 2.7 m/s was a jog: a gnome took nearly six
  steps a second to keep it. A resident within sight now walks at what their
  stride gives at a brisk walk: a median 1.3 m/s, the slowest 0.7. Beyond 46 m,
  where a resident is a few pixels tall, the old pace stands, so the rounds
  and the walk home at night take as long as they did: the farthest round
  is 382 m from its door (95% are within 200 m), which a gnome at the near
  pace would take three watches to walk. The pace eases between the two.
- Residents beyond 46 m skip all of this, as they already skipped their limbs,
  and stand upright.

### Result

Measured on r195, the clock fair, the same walker, against r194:

- foot slide (median): 0.72 → 0.04;
- largest turn in one frame: 3.06 → 0.25 rad;
- leg pops starting or stopping: 22 of 46 frames → 0 of 34;
- leg pops standing: 4 in 2,049 frames → 0 in 2,154;
- leg pops walking: 13 in 1,062 frames → 29 in 1,175. With the near pace
  at every distance it was 6 in 1,153, so the difference is most likely
  residents near the 41-46 m edge of sight, still slowing from the far pace;
  that was not measured on its own;
- arm pops walking: 14 → 12.

The clip the owner was sent (r194 beside r195, 60 frames at 20 fps, exposure
raised for the camera) is from this probe.

### Not done, and next

- **Sitting and rising are still cuts**: the bench sitters and anyone posed at
  home take their pose in one frame.
- **The households of r194 sit still**: posed, not breathing or turning to
  look at you.
- **Residents beyond 46 m** keep the old pace and an instant turn.
- **The resident update costs more**, about 0.4 ms a frame on this machine;
  see Validation.

### Validation

- **Run in the game**, `probe-gait`, as above, both builds.
- **The street households** (`p-house`): a three-person household sent home
  in the still hours all went in, and a knock seated all three.
- **What the residents cost a frame** (`p-npccost`, the working watch, 18
  residents near, the city rendered at a quarter size so the renderer takes
  less of the machine): the walk update 2.5 to 2.7 ms on r194 against 3.0 to
  3.1 on r195, the residents' whole update 4.3 to 5.0 against 5.0 to 5.1.
  Before the far residents were spared the new work it was 0.7 ms more.
- **Source audits.** Every script block parses. Sections B and C are 0, and
  markup and script agree. All 755 functions are reachable, none dead, and no
  comment holds a call. Section A is 243, as in r194.
- **Unit tests** pass: switch frames, b9, Bluetooth pairing, and Lorax.
- **Diagnostics against r194**, same profile: doors 1,515 (none blocked),
  anchors 98 (none blocked), colliders 14,431, as r194; render calls 508
  against 491, which vary from run to run.
- **Boot time**, three runs each, alternated, from the game's own load report:
  - r194: 5.3, 5.1 and 5.7 s
  - r195: 5.5, 5.3 and 5.6 s
- **Variants** 6/6 built, and 6/6 boot and report r195.
- **Smoke check** clean: the game boots at r195, the Bluetooth chooser
  selects and cancels, pairing is confirmed and the WebGL context holds.
- The live source and its archive are byte-identical.

### In the code

- 8.44 MB (+7,422 bytes on r194).
- 4 functions added: `npcAngle`, `npcLegWave`, `npcPace`, `npcStepLength`.

### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.
