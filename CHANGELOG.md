# Changelog

Every archived revision of Emberwatch, newest first. Each is a GitHub release with the playable file attached; the text here is the same as the release notes (`releases/notes/`). Built by `node releases/build-notes.js` from the archive, CATALOG.md and PROJECT.md.

## r195 — feet on the ground

**r195 — feet on the ground** · 1.95.0 · 2026-12-11 · phase 5, world depth

#### Summary

Feet on the ground. Residents move fluidly: the step runs on distance walked with a stance and a swing, so the planted foot stays put (slide 0.72 to 0.04); turns are arcs (largest turn in a frame 3.06 to 0.25 rad); walking and standing blend, eased in and out; the body rises, rolls and leans with the step; heads follow you. Within sight residents walk at a brisk walk for their stride, 2.8 steps a second. Verified: probe-gait on both builds with a fair clock, the street households, cost a frame, audits, unit tests, diagnostics against r194, boot time, variants 6/6, smoke.

#### Patch notes

**State: r195 / 1.95.0, "Feet on the ground".** Built on r194. The owner, on
r193: "more npc work after to make them far more realistic and less clunky,
realistic is the wrong word but fluid like a ps2 game".

#### Measuring it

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

#### What was clunky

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

#### What changed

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

#### Result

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

#### Not done, and next

- **Sitting and rising are still cuts**: the bench sitters and anyone posed at
  home take their pose in one frame.
- **The households of r194 sit still**: posed, not breathing or turning to
  look at you.
- **Residents beyond 46 m** keep the old pace and an instant turn.
- **The resident update costs more**, about 0.4 ms a frame on this machine;
  see Validation.

#### Validation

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

#### In the code

- 8.44 MB (+7,422 bytes on r194).
- 4 functions added: `npcAngle`, `npcLegWave`, `npcPace`, `npcStepLength`.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r194 — a family behind every door

**r194 — a family behind every door** · 1.94.0 · 2026-12-11 · phase 5, world depth

#### Summary

A family behind every door. The 1,180 house cells nobody from the street sleeps in each have their own household in the still hours (2,502 people, one to three a house, children and elders asleep in the beds), made when you knock and spoken to where they sit. The knock's greeting is no longer replaced by the room's line, and a cell's banner names the ward outside its door, not the Eastern Wilds. Verified: a knock in the game, the street households, audits, unit tests, diagnostics against r193, boot time, variants 6/6, smoke.

#### Patch notes

**State: r194 / 1.94.0, "A family behind every door".** Built on r193. The
owner asked for the to-do list to be worked from a random pick; the pick was
the empty houses at night. Next on the owner's list, after this, is the
residents' movement: fluid, as a PS2-era game's people move (see the end of
this section).

#### What was wrong

After r192, 193 of the city's 380 residents slept in 133 of the 1,313 house
cells. The other 1,180 were empty at night: a knock in the still hours got
"Nobody answers" from almost every door in the city. More residents on the
street would fill them, but each is a figure in the resident batch and a path
every frame.

Two more things turned up while testing:

- **The knock's greeting was never seen.** The one who unbarred the door said
  their piece, and the room's own line ("You enter the cramped cottage — …")
  replaced it in the next frame. True since r188.
- **Every cell was in the Eastern Wilds.** The cells are built out past the
  east wall (`CELL_POCKET`), and the banner and the first-visit description
  went by the player's position, so stepping into a North Ward cottage said
  "The Eastern Wilds" and "Standing stones and a long silence east of the
  wall". True since r186.

#### What changed

- **The houses' own households** (`folkPlan`, `folkFigure`, `seatFolk`,
  `hideFolk`). A cell nobody from the street sleeps in has a household of its
  own, who never walk the street. Who they are comes from the cell's slot, so
  the same family answers the same door every night: one to three people
  sharing a surname (`FOLK_SURNAMES`: the outer residents' surnames and twelve
  more), given names from `FOLK_WOMEN` and `FOLK_MEN`, never the name of a
  resident on the street. In a home the first tends the fire, the second sits
  at the table, and the third, where there is one, is a child or an elder
  asleep in the bed. A working cell's one or two people are at its work. They
  are built from the residents' kit (`npcKitLook`, `npcKitRig`, which now take
  a look from the caller: man or woman, child, elder) when you knock in the
  still hours, posed with `poseAtHome`, and hidden when you leave; a second
  knock shows the same figures again. A household from the street, where the
  cell has one, comes first, as before.
- **Talking to them.** Within 2 m of one, the offer is "talk with" them (or
  "look in on" a sleeper), and they answer with a line for their place: the
  fire, the table, the forge, the granary, the cooper's yard, the shop.
  Sleepers are let be. This uses the world-detail offer (a `button` on it now
  names the action), not the dialogue, which needs a resident's whole life.
- **The greeting is kept**: after a knock the room's entry line is skipped
  once (`quietEntry`).
- **The ward inside a cell** is the ward outside its door
  (`updateWayfinder`), for the banner and the first-visit description.

#### Result

All 1,180 empty cells have a household: 290 of one, 458 of two, 432 of three;
2,502 people, 244 of them children and 188 elders. No household has two people
of one name, and none shares a name with a resident on the street. A knock
builds a household in 35 to 38 ms. With the 193 street residents in their 133
cells, every one of the 1,313 house cells has somebody at home in the still
hours.

#### Not done, and next

- **Residents' movement, fluid as a PS2-era game's people** (the owner,
  2026-12-01): walk cycles that blend instead of snapping, easing in and out
  of a walk, turning in arcs rather than on the spot, weight shifts and head
  turns when standing, sitting and rising as motions, feet that do not slide.
- **The households sit still**: posed, not breathing or turning to look at
  you; the same is true of the street residents at home.
- **Cramped rooms**: 284 cells.

#### Validation

- **Run in the game** (`tools/probes/probe-cell-folk.js`), in the still
  hours, standing on the doorstep of cell-6 (the cramped cottage, North Ward)
  and knocking: the toast read "Piet Kettle unbars the door and blinks at
  you: …"; Piet Kettle was at the hearth, Agna Kettle at the table, Vanna
  Kettle (a child) asleep in the bed; by the table the offer read "talk with
  Agna Kettle", and acting on it gave her line; the banner read North Ward.
  On leaving all three were hidden; a second knock showed the same three. In
  a smithy (cell-35), Ilse Tanner tended the forge and Garr Tanner stood at
  the anvil. No page errors. Shot from the door, at the bed and in the smithy.
- **The street households** (`p-house`), unchanged: 193 residents in 133
  cells; a three-person household sent home all went in, and a knock seated
  all three.
- **Source audits.** Every script block parses. Sections B and C are 0, and
  markup and script agree. All 751 functions are reachable, none dead, and no
  comment holds a call. Section A is 243, as in r193.
- **Unit tests** pass: switch frames, b9, Bluetooth pairing, and Lorax.
- **Diagnostics against r193**, same profile: doors 1,515 (none blocked),
  anchors 98 (none blocked), colliders 14,431, as r193. Render calls at the
  spawn point vary from run to run: 508 in three runs of r194, 481, 520 and
  520 in three of r193; the households are drawn only inside a cell.
- **Boot time**, three runs each, alternated, from the game's own load report:
  - r193: 6.0, 6.8 and 5.4 s
  - r194: 5.8, 6.1 and 5.5 s
- **Variants** 6/6 built, and 6/6 boot and report r194.
- **Smoke check** clean: the game boots at r194, the Bluetooth chooser
  selects and cancels, pairing is confirmed and the WebGL context holds.
- The live source and its archive are byte-identical.

#### In the code

- 8.43 MB (+6,806 bytes on r193).
- 4 functions added: `folkFigure`, `folkPlan`, `hideFolk`, `seatFolk`.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r193 — every door walked

**r193 — every door walked** · 1.93.0 · 2026-12-01 · phase 5, world depth

#### Summary

Every door walked. All 1,515 doors swept in the game by the rooms' own self-test; 611 house cells failed on r192 (280 set you down inside the table, the rest had furniture in the lane from the door). Tables placed off the lane, the anvil and the yard stool moved: 1,515 of 1,515 pass. Verified: the sweep, rooms walked and shot before and after, audits, unit tests, diagnostics against r192, boot time, variants 6/6, smoke.

#### Patch notes

**State: r193 / 1.93.0, "Every door walked".** Built on r192. The owner asked
for every one of the thousand-odd doors to be gone through. Walking each room
by hand would take most of a day at the harness's frame rate, so the game
checks its own rooms and the walk is done on a sample.

#### The sweep

`EMBER.cells.selfTest(rec)` (`doorSelfTest`), run on every door by
`tools/probes/probe-door-sweep.js`, with the game's own collision and surface
functions. For a house cell it builds the room and checks:

- it has geometry and lamps;
- there is floor under the entry and the game knows the entry as that room;
- the entry is clear for the player's body (0.5 m radius), and so is the lane
  in from the door for its first metre;
- a point just outside each wall is blocked, so no wall lets you through;
- at least 85% of the floor a body can stand on is reached from the door;
- the household fits the room's spots, and every spot is inside the room;
- entering sets you on the room's floor, and leaving sets you back on the
  doorstep at street height.

Then it releases the room (`cellRelease`: its meshes, lamps and floor deck),
so the sweep leaves nothing built. For the 202 other doors (65 walk-in homes,
122 shops, 5 taverns, 4 guild halls, 3 archives, the chapel, the shrine and
the royal hall) it checks the record: the inside point is in its own room and
clear, and the doorstep is outside it and clear.

#### What it found

On r192, every one of the 202 other doors passed, and 611 of the 1,313
cells failed:

- **280 cells set you down inside the table.** The table stood a third of the
  way to the bed wall with a collider of 0.75 m. In the narrow cells (4.6 m
  across, 4.4 m deep in the smallest), that reached the point inside the door
  where entering puts you. Walking in from the door of cell-926 went 0 m.
- **About 300 more had the table, the smithy's anvil or the yard's stool in
  the lane from the door**, so the walk in stopped 0.25 to 1 m in. Walking in
  from the door of cell-1, cell-32 and cell-705 went 0.8 m.
- With the entry blocked, the flood fill reached none of the floor, so the
  same 280 also read as cut off.

#### What changed

- **`homeTable`**: a cell's table goes to the nearest place, turned lengthwise
  if it must be, that keeps the lane from the door clear for a 0.5 m body,
  clears the bed, its chest, the hearth and the shelf, and stays inside the
  walls. The smallest cells have no such place for a table with a stool at
  each end; there the table stands lengthwise against the front wall, beside
  the door, with one stool at its inner end (`HOME_TABLE_WAYS`). The sitting
  spot and the lantern go with it. Walk-in homes keep their tables where they
  were; their doors are not in the middle of the front wall.
- **Smithy cells**: the anvil stands 1 m off the middle (was 0.6), and the
  smith's spot with it.
- **Yard cells** narrower than 5 m: the stool goes to the table's front end,
  and the sitting spot with it.

#### Result

On r193: all 1,515 doors pass. The cells measure 492 to 720 triangles
(median 516), 2 to 3 lamps, 8 to 16 colliders; the floor reached from the door
is at least 94% of the floor a body can stand on in every cell (median 100%).
284 cells are cramped: under 30% of their floor is free for a 0.5 m body once
furnished. That is a measure, not a fault; all of it is reachable. Walking in
from the door now goes 2 m in cell-926, 3.6 m in cell-1, 2 m in cell-32 and
2.4 m in cell-705, each to the furniture or the wall at the back.

#### Not done, and next

- **Cramped rooms**: 284 cells; making them roomier means bigger cells or
  less in them.
- **Empty houses at night**: 1,180 cells, limited by the city's 380
  residents.

#### Validation

- **The sweep**, run in the game on r193: 1,515 of 1,515 pass, and the sweep
  leaves no cell built (0 before, 0 after). On r192: 904 pass, 611 fail.
- **Walked in the game** (`p-walk193`), r192 beside r193 at the same
  standpoints: the distances above, and the rooms shot from the door.
- **Source audits.** Every script block parses. Sections B and C are 0, and
  markup and script agree. All 747 functions are reachable, none dead, and no
  comment holds a call. Section A is 243, as in r192.
- **Unit tests** pass: switch frames, b9, Bluetooth pairing, and Lorax.
- **Diagnostics against r192**, same profile: doors 1,515 (none blocked),
  anchors 98 (none blocked), colliders 14,431, render calls 508, all as r192
  on the same run.
- **Boot time**, three runs each, alternated, from the game's own load report:
  - r192: 7.3, 7.4 and 8.1 s
  - r193: 7.2, 7.8 and 7.9 s
- **Variants** 6/6 built, and 6/6 boot and report r193.
- **Smoke check** clean: the game boots at r193, the Bluetooth chooser
  selects and cancels, pairing is confirmed and the WebGL context holds.
- The live source and its archive are byte-identical.

#### In the code

- 8.42 MB (+7,046 bytes on r192).
- 3 functions added: `cellRelease`, `doorSelfTest`, `homeTable`.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r192 — somebody home

**r192 — somebody home** · 1.92.0 · 2026-12-01 · phase 5, world depth

#### Summary

Somebody home. Residents paired with the nearest cell door within 25 m, up to the room's spots, as the walk-in homes' are: 193 residents in 133 cells, against 33 in 30, so a still-hours knock finds them. Verified: audits, unit tests, a household sent home and knocked for in the game, diagnostics against r191, boot time, variants 6/6, smoke.

#### Patch notes

**State: r192 / 1.92.0, "Somebody home".** Built on r191. The owner asked to
continue the overhaul with households first, then a sweep of every door
(the sweep, and the fixes it called for, are r193).

#### What was wrong

r188 found a cell's household by its doorway: a resident whose still-hours
door (`doorwayNear`, a point on the nearest house's wall facing their
address) happened to fall within 3 m of a cell's door. That found 33
residents in 30 of 1,313 houses, so almost every knock in the still hours was
answered by nobody.

#### What changed

- **`assignCellHouseholds`**, run once the walk-in homes have their people
  (after `activateHomes`), on r114's rule for those homes: each cell takes
  the residents whose address is nearest its door, within 25 m, nearest
  first, up to one per spot in its room (`CELL_SPOTS`: three in a home or a
  smithy, two in the other trades). A resident's still-hours doorway
  becomes the cell's own doorstep, so they walk to that door at night and go
  in. Night workers, named hosts, shopkeepers, residents out past the wall
  and anyone with a walk-in home keep what they had. Addresses do not move;
  only where they sleep.
- `cellHousehold` takes a cell's own residents first (`npc.cellHome`), the
  r188 rule after.

Housed: 193 residents in 133 cells (88 with one, 30 with two, 15 with
three), against 33 in 30. The city has 380 residents: 45 sleep in walk-in
homes and 142 keep their own places (night workers, hosts, keepers,
wanderers). So 1,180 cells are still empty at night; filling them would take
more residents. 25 benches now stand by a resident's door, so more people
sit out the ember watch.

#### Not done, and next

- **Empty houses at night**: 1,180 cells, limited by the city's 380
  residents.

#### Validation

- **Source audits.** Every script block parses. Sections B and C are 0, and
  markup and script agree. All 744 functions are reachable, none dead, and no
  comment holds a call. Section A is 243, as in r191.
- **Unit tests** pass: switch frames, b9, Bluetooth pairing, and Lorax.
- **Behaviour, run in the game** (`p-house`): a three-person household (Ivo
  Dunmire, Joss Pryor and Jarek Penhale, of the low rooms) sent to their
  door in the still hours all went in; a knock let the player in and all
  three were there, at the hearth, at the table and in bed.
- **Diagnostics against r191**, same profile: doors 1,515 (none blocked),
  anchors 98 (none blocked), colliders 14,431, render calls at the spawn
  point 491, all as r191.
- **Boot time**, three runs each, alternated, from the game's own load
  report (the machine ran slower today; both builds alike):
  - r191: 7.4, 8.0 and 8.7 s
  - r192: 7.4, 7.9 and 8.6 s
- **Variants** 6/6 built, and 6/6 boot and report r192.
- **Smoke check** clean: the game boots at r192, the Bluetooth chooser
  selects and cancels, pairing is confirmed and the WebGL context holds.
- The live source and its archive are byte-identical.

#### In the code

- 8.42 MB (+1,914 bytes on r191).
- 1 function added: `assignCellHouseholds`.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r191 — heavy furniture

**r191 — heavy furniture** · 1.91.0 · 2026-11-24 · phase 5, world depth

#### Summary

Heavy furniture. The tavern and hall furniture remade heavy in its scripts (thick tops, stout legs and pedestals, stretchers), footprints and heights unchanged; eight models rebuilt, 24 KB; round pieces shaded round (crease 46 degrees). A bevel pass was tried and dropped: 0.8 MB for little to see. Verified: audits, unit tests, halls shot before and after, diagnostics against r190, boot time, variants 6/6, smoke.

#### Patch notes

**State: r191 / 1.91.0, "Heavy furniture".** Built on r190, the second half
of the interiors follow-up the owner asked for: the furniture's own forms.

#### What was tried first, and dropped

A bevel on every furniture-sized box: the kit (`tools/assets/_kit.py`) now
has a `chamfer` option (r190) that marks boxes at least 0.5 m long and 6 cm
thick and bevels their edges in two segments on export. Built at 3.5 cm and
at 5 cm on the Cinder and Keg, it took the model from 13,580 to 22,700
triangles and from 180 to 284 KB, about 0.8 MB over all the halls, and in
the game, shot beside r190 at the same standpoints, the difference could
hardly be seen. The option stays in the kit, off; no model uses it.

#### What changed

The reference's furniture reads as heavy because of its proportions, not its
edges. The shared helpers in `tools/assets/taverns.py` (which `halls.py`
imports) are remade heavy, with every footprint and every top's height as
before, so the colliders written from them and the things on the tables are
unchanged:

- **round tables**: a 10 cm top (was 6) on 16 sides (was 12), an apron
  under it, a pedestal 11 to 15 cm across (was 7), feet 10 cm by 16 cm;
- **stools**: a 10 cm seat on 12 sides, legs 7 cm square (were 4);
- **benches**: a 12 cm seat (was 8), slab legs 13 cm thick (were 8) and a
  stretcher between them;
- **armchairs**: posts 11 cm (were 7), arms 13 cm;
- **long tables** (`halls.py`'s `long_table` and the three written in
  place in the Cinder and Keg, the Southgate Rest and the Wayhouse): a 13
  cm top (was 10) and legs 16 cm square (were 10 to 12).

The game creases the landmarks' normals at 46 degrees (`LANDMARK_CREASE`;
was 36), so an eight-sided barrel or cask, 45 degrees a face, shades round
like the sixteen-sided tops, and a box's corner stays sharp.

Rebuilt from their scripts: the Cinder and Keg, the Southgate Rest, the
Gilded Finch, the Wayhouse, the Drovers' Rest, the Lamplighters' Hall,
Ferrier's Yard and the Pilgrim Shrine. The shrine's violet lamps and the New
Chapel use none of the helpers and came out byte-identical, and the Cinder
and Keg rebuilt before the change was byte-identical to the shipped model:
the scripts reproduce exactly. The eight models grew 24 KB between them
(1,379 KB to 1,403 KB packed).

#### Not done, and next

- **Few households**: 33 residents live behind the 1,313 cell doors.
- The furniture is still the kit's: boxes and cylinders, now heavier. A
  model made piece by piece in Blender, as Orren was, is the step after.

#### Validation

- **Source audits.** Every script block parses. Sections B and C are 0, and
  markup and script agree. All 743 functions are reachable, none dead, and no
  comment holds a call. Section A is 243, as in r190.
- **Unit tests** pass: switch frames, b9, Bluetooth pairing, and Lorax.
- **Looked at.** The Cinder and Keg, the Wayhouse and the Gilded Finch from
  the doorway and across to a side wall, r190 beside r191.
- **Diagnostics against r190**, same profile: doors 1,515 (none blocked),
  anchors 98 (none blocked), colliders 14,431 and render calls at the spawn
  point 491, all as r190.
- **Boot time**, three runs each, alternated, from the game's own load
  report:
  - r190: 6.2, 5.9 and 6.0 s
  - r191: 5.9, 5.9 and 5.6 s
- **Variants** 6/6 built, and 6/6 boot and report r191.
- **Smoke check** clean: the game boots at r191, the Bluetooth chooser
  selects and cancels, pairing is confirmed and the WebGL context holds.
- The live source and its archive are byte-identical.

#### In the code

- 8.42 MB (+28,729 bytes on r190).
- No functions added or removed.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r190 — a lamp on the table

**r190 — a lamp on the table** · 1.90.0 · 2026-11-24 · phase 5, world depth

#### Summary

A lamp on the table. A lantern and a warm lamp on every home's table, walk-in and cell, lit only while you are inside: mean brightness 11 to 23, near-black 81% to 65% over sixteen home shots. Verified: audits, unit tests, diagnostics against r189, homes shot and measured before and after, boot time, variants 6/6, smoke.

#### Patch notes

**State: r190 / 1.90.0, "A lamp on the table".** Built on r189. The owner
asked for the interiors follow-up: the homes dark away from the hearth, and
the furniture's own forms (r191).

#### What was wrong

A home, walk-in or cell, was lit by its hearth's lamp and the cool fill.
Away from the hearth it was nearly black: shot from the door and facing the
front wall, four walk-in homes and two home cells averaged a mean
brightness of 11 (of 255), and 81% of each frame was near black (under 15).

#### What changed

- **A lantern on the table** (`furnishHome`): a small iron-framed lantern with
  glowing panes on the table, which stands on the bed side of the room, and
  a warm lamp inside its glass (`HOME_LANTERN`, power 0.42, range 5). It
  lights the half of the room the hearth does not. Like the hearth's, it is
  in the light budget only while you are inside (`home.lanternEntry`, set to
  the record by `openHomes`; a cell's lamps all carry its record). Every
  home has it, since the cells are furnished by the same function.
- The kit (`tools/assets/_kit.py`) gains a chamfer option for r191's
  furniture work; it is off unless a script sets it, and no model in this
  revision was rebuilt with it.

Measured on the same twelve walk-in shots and four cell shots, r189 to r190:
mean brightness 11.1 to 22.8; near-black share 80.8% to 64.5%. Every frame
of a home seen from its far side brightened (one, shot facing the front
wall, from 0.5 to 18.1). Inside a home cell all three lamps were confirmed
lit: the hearth, the fill and the lantern.

#### Not done, and next

- **The furniture's forms**, r191.
- **Few households**: 33 residents in 30 cells.

#### Validation

- **Source audits.** Every script block parses. Sections B and C are 0, and
  markup and script agree. All 743 functions are reachable, none dead, and no
  comment holds a call. Section A is 243, as in r189.
- **Unit tests** pass: switch frames, b9, Bluetooth pairing, and Lorax.
- **Diagnostics against r189**, same profile: doors 1,515 (none blocked),
  anchors 98 (none blocked), colliders 14,431, render calls at the spawn
  point 491, all as r189.
- **Boot time**, three runs each, alternated, from the game's own load
  report:
  - r189: 6.9, 6.5 and 6.6 s
  - r190: 6.4, 6.8 and 6.5 s
- **Variants** 6/6 built, and 6/6 boot and report r190.
- **Smoke check** clean: the game boots at r190, the Bluetooth chooser
  selects and cancels, pairing is confirmed and the WebGL context holds.
- The live source and its archive are byte-identical.

#### In the code

- 8.39 MB (+1,036 bytes on r189).
- No functions added or removed.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r189 — the trades heard

**r189 — the trades heard** · 1.89.0 · 2026-11-23 · phase 5, world depth

#### Summary

The trades heard. An anvil from the nearest forge through the working and market watches; the murmur and clink of the nearest tavern, through its walls or in the room, loudest at the ember watch; the Cinder Market's stallholders calling in the market watch. All synthesised. Verified: audits, unit tests, the sound report at each place and watch, diagnostics against r188, boot time, variants 6/6, smoke.

#### Patch notes

**State: r189 / 1.89.0, "The trades heard".** Built on r188, the last of the
four the owner asked for (doors, clutter, people, sound). Interiors are to be
followed up next, at the owner's word.

#### What was wrong

The world's sound (r151) was the bells, the wind, the rain, footsteps, the
two nearest fires, crickets and the doves. Nothing said what the city did:
no work, no company, no trade.

#### What changed

Three sources on r151's pattern (a few voices moved to the nearest source,
and one-shot strikes built on the spot), all synthesised:

- **The forges.** From the nearest forge within 40 m (32 forge chimneys),
  through the working and market watches only: an anvil in bursts of three
  to seven strikes and a rest. Each strike is a struck bar's inharmonic
  partials (1 : 2.76 : 5.40 : 8.93 over about 880 Hz, the high ones dying
  first) over a dull knock.
- **The taverns.** The nearest of the five taverns within 32 m murmurs: a
  four-second loop of overlapping syllables, each a short burst at a
  speaker's own pitch through two vowel-like bands. Through the walls from
  the street it is low and dull (lowpass at 700 Hz); in the room it is full.
  It is loudest at the ember watch, then the market watch, the working
  watch and the still hours. Now and then a tankard is set down or touched:
  a short ring of three partials somewhere in the room. The loop is built
  the first time a tavern is in earshot: built when the sound started, it
  cost the first frame 0.7 s under the harness. It is made at half the rate
  from a sine table.
- **The market.** Through the market watch, from a stall within 45 m of the
  Cinder Market's 34: a stallholder's call every few seconds, a buzz at a
  speaking pitch through three formant filters, held, then falling a third.
- The sound report gains `anvils`, `clinks`, `cries` and the murmur's level
  and tavern; `EMBER.sound.trades()` lists the sources.

#### Not done, and next

- **Interiors**, at the owner's word: their follow-up comes next. The list
  from r185 still holds for them: homes dark away from the hearth, the
  furniture's own forms.
- **Few households.** r188's householders reach 33 residents in 30 cells.
- **Shops with stock and coin** need a purse and an inventory, which the game
  does not have.
- The sound is checked by its counters and levels; the harness cannot
  listen.

#### Validation

- **Source audits.** Every script block parses. Sections B and C are 0, and
  markup and script agree. All 743 functions are reachable, none dead, and no
  comment holds a call. Section A is 243.
- **Unit tests** pass: switch frames, b9, Bluetooth pairing, and Lorax.
- **Heard, by the report** (`p-sound`), with the context running throughout:
  - by a forge in the working watch, 7 strikes in 14 s; in the still hours,
    none;
  - outside the Cinder and Keg at the ember watch, the murmur at 0.12 on
    that tavern; inside, 0.5 with 2 clinks in 10 s; across the city, 0;
  - in the Cinder Market in the market watch, 3 calls in 16 s; in the working
    watch, none.
- **Diagnostics against r188**, same profile: doors 1,515 (none blocked),
  anchors 98 (none blocked), colliders 14,431, render calls at the spawn
  point 491, all as r188.
- **Boot time**, three runs each, alternated, from the game's own load
  report, after the murmur was made late:
  - r188: 6.6, 6.8 and 7.0 s
  - r189: 6.5, 6.9 and 7.2 s

  With the murmur built at the start it was 7.2, 7.0 and 7.2 s against
  6.5, 6.4 and 6.7, all of it in the first frame.
- **Variants** 6/6 built, and 6/6 boot and report r189.
- **Smoke check** clean: the game boots at r189, the Bluetooth chooser
  selects and cancels, pairing is confirmed and the WebGL context holds.
- The live source and its archive are byte-identical.

#### In the code

- 8.39 MB (+8,366 bytes on r188).
- 8 functions added: `soundAnvilStrike`, `soundAt`, `soundClink`, `soundCry`, `soundMurmurBuffer`, `soundTradeSpots`, `soundTradesStart`, `updateTradeSound`.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r188 — at home after dark

**r188 — at home after dark** · 1.88.0 · 2026-11-23 · phase 5, world depth

#### Summary

At home after dark. Households are in their cells through the still hours, posed at the room's spots and ready to talk; a house's door is knocked at then and opens only if someone is home; residents sit on the benches by their doors at the ember watch. Verified: audits, unit tests, behaviour run in the game, diagnostics against r187, boot time, variants 6/6, smoke.

#### Patch notes

**State: r188 / 1.88.0, "At home after dark".** Built on r187, the third of
the four the owner asked for (doors, clutter, people, sound).

#### What was wrong

r186 opened the houses and r187 put things at their doors, but nobody used
either. Through the still hours a resident whose door had no walk-in room
went in at it and was simply not drawn, so the new cells were always empty.
The benches were never sat on. A house's door opened the same at every
hour.

#### What changed

- **At home after dark.** Whoever went in at a cell's door is in that cell
  (`cellHousehold`): the residents who are indoors with no walk-in home and
  whose doorway is within 3 m of the cell's door. When you enter, they are
  placed at the room's spots and posed (`seatHousehold`, `poseAtHome`): in
  bed, at the table, tending the hearth or the forge. Every cell now keeps
  its spots, lifted with it: a home's from `furnishHome`, and a trade's of
  its own (the smithy's at the forge and the anvil, the grain store's by the
  bin and the sacks, the yard's on the mending stool and at the casks, the
  workroom's at the bench). They can be talked to as a walk-in home's people
  can, and when the watch turns they are back on their doorstep as before.
- **Doors that answer the hour.** In the working, market and ember watches a
  house's door opens to a hand on the latch, and its people are out at
  their day. In the still hours it is barred (`cellBarred`): the offer reads
  "knock at" and its button KNOCK (`offerLabel`, `offerButton`). If someone
  is home they let you in, with a word about the hour (`tryCell`); if
  nobody is, nobody answers.
- **The benches.** When the still hours end, the ember watch begins: the
  one the city spends visiting. A resident who comes out of a door with one
  of r187's benches within 4.5 m sits on it (`tryBench`), posed, for 40 to
  100 seconds by their name, then stands and walks on (`standFromBench`).
  They can be talked to while they sit. Each bench records its seat
  (`BENCH_SEATS`, 214).
- `EMBER.cells` gains `knock`, `household` and `benches` for probes.

#### Not done, and next

- **Few households yet.** 33 residents have a door that opens on a cell,
  across 30 houses; most residents' doors are walk-in homes or none. Giving
  more of the city's houses a household is the way to fill the cells.
- **Shops with stock and coin** need a purse and an inventory for the
  player, which the game does not have; not started.
- Sound is the fourth item (r189).

#### Validation

- **Source audits.** Every script block parses. Sections B and C are 0, and
  markup and script agree. All 735 functions are reachable, none dead, and no
  comment holds a call. Section A is 244, as in r187.
- **Unit tests** pass: switch frames, b9, Bluetooth pairing, and Lorax.
- **Behaviour, run in the game** (`p-people`): in the still hours a
  resident sent to her own door (Nessa Greenlatch) went in; knocking at her
  cottage let the player in and she was there, posed. A door with nobody
  home stayed barred. By day the same door opened. A resident with a bench
  by her door (Merrit Underhill), sent in at night, came out at the ember
  watch and sat on it; shot from the street.
- **Diagnostics against r187**, same profile: doors 1,515 (none blocked),
  anchors 98 (none blocked), colliders 14,431, render calls at the spawn
  point 491, all as r187.
- **Boot time**, three runs each, alternated, from the game's own load
  report:
  - r187: 6.8, 6.8 and 7.1 s
  - r188: 6.5, 6.9 and 6.8 s
- **Variants** 6/6 built, and 6/6 boot and report r188.
- **Smoke check** clean: the game boots at r188, the Bluetooth chooser
  selects and cancels, pairing is confirmed and the WebGL context holds.
- The live source and its archive are byte-identical.

#### In the code

- 8.38 MB (+4,599 bytes on r187).
- 7 functions added: `cellBarred`, `cellHousehold`, `seatHousehold`, `standFromBench`, `tryBench`, `tryCell`, `updateBenchSitters`.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r187 — the business of the street

**r187 — the business of the street** · 1.87.0 · 2026-11-23 · phase 5, world depth

#### Summary

The business of the street. 1,241 pieces of working clutter against 928 house fronts, beside the doors, by trade (woodpiles and coal at the smithies, sacks at the grain stores, barrels, hay and troughs in the yards) or household (benches, water butts, herb tubs, washing lines). Merged into the city's batches: no draw call added. Verified: audits, unit tests, diagnostics against r186, streets and pieces shot, boot time, variants 6/6, smoke.

#### Patch notes

**State: r187 / 1.87.0, "The business of the street".** Built on r186, the
second of the four the owner asked for (doors, clutter, people, sound).

#### What was wrong

Shot from house doorsteps in all four quarters, the streets were bare: the
house fronts met the paving with nothing on them. The world's own counts
said why: the lot-yard dressing found no lots to dress, the road-end
dressing no free road end (16 of 18 had no room, 2 were at a door), and the
whole city had eight carts.

#### What changed

- **`workingClutter`**, run after the street lamps and pools and before the
  anchors are settled and the cells take their doorsteps. For every house
  (the infill's and the avenues' `wardHouse` lots, and the walk-in homes),
  each side of the door gets a piece about three times in five, chosen by
  what the house does:

  | House | Pieces |
  |---|---|
  | Westreach smithy | a woodpile under a roof board, a coal heap with a shovel, a trough, a barrel |
  | New North grain store | sacks, crates, a barrel |
  | Long Southing yard | barrels, hay bales, a trough, crates |
  | Eastreach workroom | crates, a bench, a herb tub, a barrel |
  | A home | a bench, a water butt, a herb tub, a washing line, crates |

- **Placement.** Each piece stands against the front wall, on one side of
  the door, never in front of it. Its footprint (middle and both ends) must
  be off the road, clear of colliders, more than 2.1 m from every doorstep
  and more than 2.2 m from every resident's anchor. Each has a small
  collider. Every choice is a hash of the house's position: nothing draws
  from the world's random stream.
- **Cost.** The pieces are boxes, cylinders and cones under the city's own
  material keys, so they merge into its batches: no draw call is added.
- `EMBER.diagnostics().world.clutter` reports the counts, the skips and a
  sample of spots for probes.

Placed: 1,241 pieces at 928 houses. Water butts 434, crates 270, herb tubs
229, benches 214, barrels 31, washing lines 23, sacks 14, troughs 10, hay 7,
coal heaps 5, woodpiles 4. Skipped: 1,762 by the roll, 120 blocked, 7 on the
road, 5 at an anchor. The trade pieces are few because only 83 houses carry
a trade.

#### Not done, and next

- **People using it** is the third item (r188): benches to sit on, washing
  to hang, sacks to haul.
- The night keeps most of it dark away from the lamps and windows, as the
  game's night does everything; it reads where the light falls.
- The district buildings that are not `wardHouse`'s carry none yet.

#### Validation

- **Source audits.** Every script block parses. Sections B and C are 0, and
  markup and script agree. All 728 functions are reachable, none dead, and no
  comment holds a call. Section A is 244, as in r186.
- **Unit tests** pass: switch frames, b9, Bluetooth pairing, and Lorax.
- **Diagnostics against r186**, same profile:

  | | r187 | r186 |
  |---|---|---|
  | Doors (blocked) | 1,515 (0) | 1,515 (0) |
  | Anchors (blocked) | 98 (0) | 98 (0) |
  | Gate approaches | 4, none broken | 4, none broken |
  | Colliders | 14,431 | 13,167 |
  | Render calls at spawn | 491 | 491 |
  | Triangles at spawn | 2,591,371 | 2,502,805 |

  The 1,264 colliders are the pieces' own (a washing line has two). Every
  cell kept its doorstep.
- **Looked at.** The eight doorstep views of the four quarters before and
  after, and one piece of each kind from four metres out.
- **Boot time**, three runs each, alternated, from the game's own load
  report:
  - r186: 6.5, 6.6 and 6.4 s
  - r187: 6.0, 6.7 and 6.8 s
- **Variants** 6/6 built, and 6/6 boot and report r187.
- **Smoke check** clean: the game boots at r187, the Bluetooth chooser
  selects and cancels, pairing is confirmed and the WebGL context holds.
- The live source and its archive are byte-identical.

#### In the code

- 8.37 MB (+6,482 bytes on r186).
- 2 functions added: `placeClutter`, `workingClutter`.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r186 — every door opens

**r186 — every door opens** · 1.86.0 · 2026-11-23 · phase 5, world depth

#### Summary

Every door opens. 1,313 shut house fronts become doors onto cells: rooms built on first entry in a pocket beyond the map's edge, with their own colliders and lamps, furnished as homes or for the quarter's trade (smithy, grain store, carter's yard, workroom). Doors 202 to 1,515. Verified: audits, unit tests, diagnostics against r185, cells walked and shot, frame time, boot time, variants 6/6, smoke.

#### Patch notes

**State: r186 / 1.86.0, "Every door opens".** Built on r185. The owner asked
for the first four items of the remaining list: every door opens, clutter
where work happens, people using the place, and more sound, one revision
each, interiors to follow up after. This is the first.

#### What was wrong

202 doors opened: the fifteen halls and the walk-in homes and shops (r113).
Every other house was a solid block with a painted door. Building a room
into each, as the walk-in homes are built, would cost what they cost a
hundredfold in geometry, lights and colliders.

#### What changed

- **Cells.** Every house `wardHouse` builds (the infill's and the avenues')
  names its lot (`CELL_LOTS`). Once the city is final, `openCells` gives each
  one whose doorstep is clear a door record (`kind:'cell'`) in
  `interiorDoors`, so the offer, enter and leave paths are the ones every
  door uses. Of 1,544 houses, 1,313 opened; 231 had their doorstep taken or
  stood within 2.2 m of another door's.
- **Built on first entry, then kept** (`ensureCell`). Each house has its own
  slot in a grid beyond the map's edge (from x 900; the player is held
  within ±705 m) and 400 m up. Up there the movement code treats you as
  aloft and consults no street colliders at all, so a cell's colliders are
  gathered into its record (`COLLIDER_CAPTURE` in `addCollider` and
  `addBoxCollider`) and checked by `cellBlocked`; they never join the
  city's grid. Its floor is a stacked deck the room's size. It is laid at
  ground height and lifted as one group; its lamps carry the record as
  their `home`, so they light only while you are inside. It is drawn only
  then too. The map's clamp does not apply inside a cell.
- **What a room holds.** A home: r113's `furnishHome` (bed, hearth and its
  lamp, table and stools, shelf, rug) in r183's stone (`dressRoom`), boards
  underfoot. A traded house takes its quarter's trade, on flagstone:
  - Westreach, a smithy: the forge with its coals, hood and low orange lamp,
    an anvil, the quench barrel, a tool rack and a bench;
  - the New North, a grain store: sacks along the back wall, a grain bin,
    chests and a ladder;
  - the Long Southing, a carter's yard room: casks, harness on a rack, a
    mending bench;
  - Eastreach, a workroom: a workbench and stools, shelves, a chest.

  Counts: 1,230 homes, 29 yards, 27 smithies, 20 grain stores, 7 workrooms.
- Entering puts you just inside the cell's door at its floor; leaving puts
  you on the house's doorstep at the ground's height. A save made in a cell
  is saved on its doorstep. `EMBER.cells` exposes the doors, the built
  cells and `enter`/`leave` for probes.

#### Not done, and next

- **Nobody is home.** The cells are empty of people; residents using rooms
  and furniture is the third item of this run (r188).
- A cell is bigger inside than a narrow house outside (at least 4.6 by 4.4
  m), as the old games' were.
- The 231 shut fronts, and the district buildings that are not `wardHouse`'s,
  stay shut.

#### Validation

- **Source audits.** Every script block parses. Sections B and C are 0, and
  markup and script agree. All 726 functions are reachable, none dead, and no
  comment holds a call. Section A is 244, as in r185.
- **Unit tests** pass: switch frames, b9, Bluetooth pairing, and Lorax.
- **Diagnostics against r185**, same profile: doors 1,515 against 202 (the
  1,313 cells), none blocked; anchors 98, none blocked; gate approaches 4,
  none broken; colliders 13,167 and render calls at the spawn point 491,
  both as r185 (a cell adds neither until it is entered, and then only to
  itself).
- **Walked.** In a smithy and in a home: into each of the four walls for
  14 s; the player stayed inside the room every time and at its floor. Its
  lamps lit, and leaving put the player on the doorstep at ground height
  with the room hidden.
- **Looked at.** Six cells entered, one of each kind and a second home,
  from the door and from the back wall.
- **Frame time**, at a fixed standpoint in the Cinder Market, alternated,
  median of 30 frames under software rendering: r185 2,444 and 2,488 ms,
  r186 2,410 and 2,403 ms. Seven times the door records cost nothing that
  shows.
- **Boot time**, three runs each, alternated, from the game's own load
  report:
  - r185: 6.6, 6.5 and 6.9 s
  - r186: 6.8, 6.3 and 6.5 s
- **Variants** 6/6 built, and 6/6 boot and report r186.
- **Smoke check** clean: the game boots at r186, the Bluetooth chooser
  selects and cancels, pairing is confirmed and the WebGL context holds.
- The live source and its archive are byte-identical.

#### In the code

- 8.37 MB (+10,172 bytes on r185).
- 6 functions added: `cellBlocked`, `ensureCell`, `enterCell`, `furnishCell`, `leaveCell`, `openCells`.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r185 — violet round the moon

**r185 — violet round the moon** · 1.85.0 · 2026-11-22 · phase 5, world depth

#### Summary

Violet round the moon. The Veilscar vista's moon sky (its difference 18.6 to 8.3) and left mountain (10.0 to 3.0): a new mood control, dramaMoon, a violet aureole round the moon, and the peaks tinted lighter and violet. Match score 58.6 to 61.7. Verified: audits, unit tests, diagnostics against r184, two variant sweeps, boot time, variants 6/6, smoke.

#### Patch notes

**State: r185 / 1.85.0, "Violet round the moon".** Built on r184, the last
of the backlog run (r182 to r185). r180's list named the moon's sky and the
left mountain as the vista's worst regions.

#### What was wrong

The vista shot on r184 (clouds held, a warm-up thrown away, r180's masks)
scored 58.6. By region, worst first: the moon's sky 18.6, the left mountain
10.0, the sky 9.0, the wizard 8.8. The moon's sky was a pale lilac where the
reference's is a deep, full violet (its a\* 22 against 35, its b\* −42
against −55): the dramatic sky's lit cloud runs to a pale colour fixed in
the shader. The left mountain was darker and greyer than the reference's lit
peak (lightness 29 against 34, a\* 9.6 against 16).

#### What changed

- **`dramaMoon`**, a fourth mood control after r180's three, 0 by default so
  no other place changes: a saturated violet added round the moon, deepest
  in the lit cloud, fainter in the gaps (`uDramaMoon` in the sky shader).
  Swept in one boot per run with harness `before` scripts writing the live
  mood (`EMBER.moods`). A first, wider aureole cut the moon's sky to 7.9 at
  0.4 but bled onto the castle (1.6 to 5.7) and the sky (9.0 to 12.1). It
  was narrowed, and 0.5 chosen: of the five strengths tried it left the
  least difference over the moon's sky, the sky and the castle together
  (21.4, against 29.3 without it). 0.9 scored higher overall (62.2) but cost
  the sky 2 more.
- **The peaks lighter and violet**: their material's tint from a flat 1.6 to
  (2.0, 1.65, 2.3). Of three tints tried this one left the mountain least
  different (9.0 to 2.9 in the sweep).

#### The match score

| | r184 | r185 |
|---|---|---|
| Overall | 58.6 | 61.7 |
| Moon's sky | 18.6 | 8.3 |
| Left mountain | 10.0 | 3.0 |
| Sky | 9.0 | 10.3 |
| Wizard | 8.8 | 8.7 |
| Valley | 5.2 | 5.1 |
| Rock | 2.3 | 2.4 |
| Castle | 2.0 | 2.3 |
| Cliff and falls | 1.7 | 1.7 |

#### Not done, and next

- **The sky** (10.3) is now the vista's worst region, raised by the
  aureole's spread. **The wizard** (8.7) is less violet than the
  reference's (a\* 10 against 14, b\* −15 against −23).
- The owner asked for a list of what remains after this run; it is in the
  session's report, and the open items are in each section's "Not done".

#### Validation

- **Source audits.** Every script block parses. Sections B and C are 0, and
  markup and script agree. All 720 functions are reachable, none dead, and no
  comment holds a call. Section A is 244, as in r184.
- **Unit tests** pass: switch frames, b9, Bluetooth pairing, and Lorax.
- **Diagnostics against r184**, same profile: doors 202 (none blocked),
  anchors 98 (none blocked), colliders 13,167, render calls at the spawn
  point 491, all as r184.
- **Boot time**, three runs each, alternated, from the game's own load
  report:
  - r184: 7.0, 6.9 and 7.3 s
  - r185: 6.8, 7.4 and 7.0 s
- **Variants** 6/6 built, and 6/6 boot and report r185.
- **Smoke check** clean: the game boots at r185, the Bluetooth chooser
  selects and cancels, pairing is confirmed and the WebGL context holds.
- The live source and its archive are byte-identical.

#### In the code

- 8.36 MB (+816 bytes on r184).
- No functions added or removed.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r184 — grain in the wood

**r184 — grain in the wood** · 1.84.0 · 2026-11-22 · phase 5, world depth

#### Summary

Grain in the wood. The fitted halls' sixteen models take a painted grain map (detail-grain.jpg) over their vertex colours, box-projected at 1.3 m, and creased normals, so barrels, round tables and chandeliers shade smooth while boxes keep their edges. Verified: audits, unit tests, diagnostics against r183, halls shot before and after, boot time, variants 6/6, smoke.

#### Patch notes

**State: r184 / 1.84.0, "Grain in the wood".** Built on r183, the third of
the backlog run. r181's list said the furniture was r157's flat-shaded
pieces, where the reference's is heavy, smooth and grained.

#### What changed

- **A grain map.** The fitted halls' models (the five taverns, the three
  archives, the four guild halls, the shrine and the chapel: sixteen
  pieces in all) were drawn in vertex colour alone. They take a new texture
  now, `detail-grain.jpg` from `tools/assets/tavern-textures.py`: grey
  grain near white (mean about 0.88), fine noise smeared along one axis into
  fibres, a few flecks, tileable, 10 KB. It is multiplied over the vertex
  colours and box-projected at 1.3 m (`placeLandmark`'s `tile`), so a plank
  has fibres and a cushion a worn skin. A first strength (±0.045) barely
  showed; it is twice that.
- **Creased normals.** The same pieces were flat-shaded. With `grain` set,
  their normals are creased at 36° (three.js `toCreasedNormals`) and the
  material is smooth-shaded: a barrel, a round table's rim, a chandelier's
  ring and a stool's legs shade round, and a box keeps its edges.
- Opt-in per call (`grain:true` on the sixteen `placeLandmark` calls). The
  other landmarks keep the kit's flat look.

#### Not done, and next

- **The Veilscar's moon sky and left mountain** (r185).
- The pieces' own forms are r157's. A Blender bake of each, like Orren and
  the rocks, would go further than a shared grain, at a few hundred KB.

#### Validation

- **Source audits.** Every script block parses. Sections B and C are 0, and
  markup and script agree. All 720 functions are reachable, none dead, and no
  comment holds a call. Section A is 244 against r183's 243: the new
  `DETAIL_GRAIN` marker.
- **Unit tests** pass: switch frames, b9, Bluetooth pairing, and Lorax.
- **Diagnostics against r183**, same profile: doors 202 (none blocked),
  anchors 98 (none blocked), colliders 13,167, render calls at the spawn
  point 491, all as r183.
- **Looked at.** Four halls from the doorway and across to a side wall in
  r183 and r184, and the Gilded Finch and the Wayhouse again at the
  stronger grain.
- **Boot time**, six runs each, alternated, from the game's own load report.
  The first three r184 runs were slower, so three more were taken. The world
  build was 2.1-2.2 s in both, so the creasing costs nothing that shows:
  - r183: 7.3, 7.4, 7.5, 7.6, 7.0 and 7.1 s
  - r184: 8.1, 8.0, 7.1, 7.0, 6.8 and 7.5 s
- **Variants** 6/6 built, and 6/6 boot and report r184.
- **Smoke check** clean: the game boots at r184, the Bluetooth chooser
  selects and cancels, pairing is confirmed and the WebGL context holds.
- The live source and its archive are byte-identical.

#### In the code

- 8.36 MB (+16,600 bytes on r183).
- 1 function added: `grainTexture`.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r183 — stone in every room

**r183 — stone in every room** · 1.83.0 · 2026-11-22 · phase 5, world depth

#### Summary

Stone in every room. The halls' grey stone, corner posts and wall plate in every walk-in home and shop (dressRoom); shops floored in flagstone; a home's front windows seen from inside as cold night glass; the rooms' fill lamp lowered from 2.35 to 1.75 m, off the ceiling it was burning. Verified: audits, unit tests, diagnostics against r182, homes and shops shot before and after, boot time, variants 6/6, smoke.

#### Patch notes

**State: r183 / 1.83.0, "Stone in every room".** Built on r182, the second
of the backlog run. r182's list said the homes and shops still had plank
walls and the dark floor.

#### What was wrong

Shot from their doorways, the walk-in homes and shops were boxes in the
street's own wall material (plaster, brick or boards) on a board floor, very
dark. In every shop the brightest thing in the frame was a hot patch on the
ceiling: the room's cool fill lamp (r113) hung at 2.35 m, 21 cm under a
2.56 m ceiling, and under physical falloff it burned a spot into it. The
homes' front windows, lit warm from the street, were plain wall from
inside.

#### What changed

- **`dressRoom`**, run by `openHomes` for every room it opens: the halls'
  grey stone liner on the inner faces (turned to the room, `hallLiner`
  takes a `ry` now), a timber post in each corner and a plate along the
  top. A shop's goes into its own bins with its furniture, so it is drawn
  only while you are near the shop, as the rest of its room is.
- **A shop's floor is flagstone** (`wardHome`, under the `flag` key). A
  home keeps its boards.
- **A home's front windows from inside** are the same leaded glass the
  street sees lit warm, here as the night outside, cold and dim (a new
  `nightpane` material on the leaded texture), with a sill. They stand
  where `wardHome` put the ground floor's windows outside.
- **The fill hangs at 1.75 m**, above the counters and tables and well
  clear of the ceiling. Every home and shop has one.

#### Not done, and next

- **The furniture** in the fitted halls is still flat-shaded (r184).
- **The Veilscar's moon sky and left mountain** (r185).
- Homes stay dark away from their hearths, as they were. A second warm
  lamp would cost a light slot in every home.

#### Validation

- **Source audits.** Every script block parses. Sections B and C are 0, and
  markup and script agree. All 719 functions are reachable, none dead, and no
  comment holds a call. Section A is 243, as in r182.
- **Unit tests** pass: switch frames, b9, Bluetooth pairing, and Lorax.
- **Diagnostics against r182**, same profile: doors 202 (none blocked),
  anchors 98 (none blocked), gate approaches 4 with none broken, colliders
  13,167, all as r182. Render calls at the spawn point 491 against 490: the
  night panes' material.
- **Looked at.** Four homes and four shops from their doorways in r182 and
  r183, and again in r183 after a wait for each shop's room to be built,
  with each home also shot facing its front wall.
- **Boot time**, three runs each, alternated, from the game's own load
  report:
  - r182: 6.9, 7.2 and 7.6 s
  - r183: 6.9, 7.1 and 7.4 s
- **Variants** 6/6 built, and 6/6 boot and report r183.
- **Smoke check** clean: the game boots at r183, the Bluetooth chooser
  selects and cancels, pairing is confirmed and the WebGL context holds.
- The live source and its archive are byte-identical.

#### In the code

- 8.34 MB (+2,403 bytes on r182).
- 1 function added: `dressRoom`.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r182 — glass in every hall

**r182 — glass in every hall** · 1.82.0 · 2026-11-22 · phase 5, world depth

#### Summary

Glass in every hall. r181's dress on all fifteen landmark halls, each with its own glass colour (blue, amber, cyan, steel, red, violet, rose; the taverns green), the windows in the bays between the buttresses, and the street shown the same round glass with pools in its colour. One shared tinted glass material keeps the draw calls level. A house that stood inside Ferrier's Yard is gone: lots now skip any hall's footprint. Verified: audits, unit tests, diagnostics against r181, 60 hall shots and street views, boot time, variants 6/6, smoke.

#### Patch notes

**State: r182 / 1.82.0, "Glass in every hall".** Built on r181. The owner
asked for the backlog to be worked through and then a list of what remains.
This is the first of that run: r181's list said the taverns showed the
street warm rectangles, and the other ten halls were still plank boxes.

#### What changed

- **Every landmark hall is dressed** (`HALL_DRESS`, `dressHall`; r181's
  `dressTavern` generalised). Each takes the flagstone floor, the stone liner
  between timber posts, round windows with halos and one cold lamp per side,
  and the lower, dimmer hall lamps. The Great Hall keeps its own stone walls
  and its own lamps, and takes the floor and violet windows. The glass, one
  colour a hall, after its trade:

  | Halls | Glass |
  |---|---|
  | The five taverns | green (r181's texture) |
  | The Moon Archive | blue |
  | The Eastwall Scriptorium | amber |
  | The Cold Assay | cyan |
  | The Northwatch Guild, the Westwall Refuge | steel blue |
  | The Lamplighters' Hall | amber |
  | Ferrier's Yard | ember red |
  | The Pilgrim Shrine, the Great Hall | violet |
  | The New Chapel | rose |

- **Windows stand in the bays.** Outside, each side wall has buttresses at
  its thirds; r181 had placed the tavern windows by eye inside, where some
  would have met a buttress. They now go in the bays between (bay −1, 0 or
  1), so the glass the street sees is the glass the room has. A bay is left
  out inside where the room stands something tall against the wall (the
  Moon Archive's bookcases fill its back two bays; the Southgate Rest's
  stairs take its right side's front two). Every hall also has the two
  windows beside its door, inside and out.
- **The street sees it.** A dressed hall's exterior windows (all three bays
  of each side, the two beside the door, the three at the back) are the
  round glass in its colour, not the shared warm leaded rectangles, and the
  light pool under each is thrown in that colour (`LIGHT_POOLS` entries take
  an optional `tint`). The gable's high window keeps the warm glass.
- **Two new painted textures**, from the same script
  (`tools/assets/tavern-textures.py`): `hall-stone.jpg`, the rubble in plain
  grey with no moss, and `hall-glass.jpg`, the round window in near-white
  quarries. 19 and 17 KB.
- **Five materials, not seventeen.** A material key a colour cost a draw
  call each wherever the halls were in view: render calls at the spawn point
  went from 488 to 505. The plain glass is now one material whose colour
  comes per vertex. A shader patch multiplies its glow by that colour as
  well, since three.js's vertex colour tints only the diffuse. The other
  halls share one grey stone. Back to 490.
- **A house inside Ferrier's Yard.** One baked lot, a 3 m two-storey house
  at (−135.3, −307.8), stood in the yard's west half: walls, a roof and lit
  windows inside the smithy (it is in r181's shots too). The lot table's
  exclusions predate the six halls of r158, and a hall's colliders run along
  its walls, so its floor read as open ground. `innerInfill` now skips a lot
  whose middle falls inside a hall. A check of all 1,801 baked lots against
  every hall's footprint found that one and no other. Houses take no random
  draws, so nothing else moved.

#### Not done, and next

- **Homes and shops** still have the plank walls and the dark floor (r183).
- **The furniture** in the fitted halls is still flat-shaded (r184).
- **The Veilscar's moon sky and left mountain**, the region audit's worst
  (r185).

#### Validation

- **Source audits.** Every script block parses. Sections B and C are 0, and
  markup and script agree. All 718 functions are reachable, none dead, and no
  comment holds a call. Section A is 243 against r181's 241: the
  `HALL_STONE` marker, and the `TAVERN_GLASS` marker, which r181 counted as a
  constant's name.
- **Unit tests** pass: switch frames, b9, Bluetooth pairing, and Lorax.
- **Diagnostics against r181**, same session and profile:

  | | r182 | r181 |
  |---|---|---|
  | Doors (blocked) | 202 (0) | 202 (0) |
  | Anchors (blocked) | 98 (0) | 98 (0) |
  | Gate approaches | 4, none broken | 4, none broken |
  | Colliders | 13,167 | 13,168 |
  | Render calls at spawn | 490 | 488 |

  The one collider fewer is the house that stood in Ferrier's Yard.
- **Looked at.** All fifteen halls from the doorway, across to each side
  wall, and from the street (60 shots), then six halls' side walls from
  their streets at two distances. The Great Hall, the Moon Archive and
  Ferrier's Yard were shot in r181 for comparison.
- **Boot time**, three runs each, alternated, from the game's own load
  report:
  - r181: 7.5, 7.5 and 6.9 s
  - r182: 7.5, 6.7 and 7.2 s
- **Variants** 6/6 built, and 6/6 boot and report r182.
- **Smoke check** clean: the game boots at r182, the Bluetooth chooser
  selects and cancels, pairing is confirmed and the WebGL context holds.
- The live source and its archive are byte-identical.

#### In the code

- 8.34 MB (+58,404 bytes on r181).
- 7 functions added: `dressHall`, `hallHalo`, `hallLiner`, `hallMats`, `hallRound`, `hallRoundsOutside`, `hallTex`.
- 4 functions removed: `dressTavern`, `tavernLiner`, `tavernMats`, `tavernTex`.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r181 — the green glass

**r181 — the green glass** · 1.81.0 · 2026-11-22 · phase 5, world depth

#### Summary

The green glass. The five taverns after the owner's tavern frame, the first step of the city programme's interiors: baked flagstone floors (tools/assets/tavern-textures.py, inlined by the new inline-tex.js), mossy stone walls between timber posts, round green stained-glass windows with a cold lamp that lights only while you are inside, and lower, dimmer warm lamps. Outside unchanged. Verified: audits, unit tests, diagnostics against r180 (no collider added), exteriors, boot time, variants 6/6, smoke.

#### Patch notes

**State: r181 / 1.81.0, "The green glass".** Built on r180. The owner asked
for the style study to be written up for other agents (done before this
revision: `docs/STYLE-PLAYBOOK.md` and the `style-match` skill), and then
for a return to the main game. This is the first revision of that return:
the city programme (§6) starts with its interiors, and the interiors start
with the five taverns, styled after the owner's tavern frame
(`tools/video-frames/reference/hall-02-f00137.png`).

#### What was wrong

Shot from each doorway beside the reference, the five taverns (the Cinder
and Keg, the Southgate Rest, the Gilded Finch, the Wayhouse, the Drovers'
Rest) were the same plank box. Every wall was one even orange, lit from two
lamps at head height; the floor was a dark square grid; nothing in the room
was cold. The reference has pale worn flagstones with a dark joint, walls of
rounded green-lit stone, a round window of green glass in heavy timber, and
warm lanterns that light only what is near them.

#### What changed

- **Baked surfaces.** A new script, `tools/assets/tavern-textures.py`
  (numpy and PIL), paints three textures with their light baked in. Each is
  Voronoi cells, a height field from each cell's distance to its own edge,
  and that height lit from the upper left, so every slab has its own bevel
  and shadow. The floor and the wall tile seamlessly.
  - `tavern-flag.jpg`: pale flagstones (sand, bone, grey, a little rust),
    cracks in some, a dark joint. 512 px for 3 m.
  - `tavern-stone.jpg`: rounded rubble in rough courses, mossy green-grey,
    deep mortar. 512 px for 3 m.
  - `tavern-glass.jpg`: a round window, green quarries round a pale blue
    middle, between dark timber bars.

  They are 38, 23 and 20 KB, inlined as base64 by a new tool,
  `tools/assets/inline-tex.js` (the JPEG twin of `inline-glb.js`), between
  `// >>> ASSET TAVERN_*` markers.
- **The floor** is each tavern's own floor slab under a new material key
  (`flag`), its UVs tiled in world space.
- **The walls** carry a stone liner one centimetre proud of the plank walls'
  inner faces, so the outside of each hall is unchanged. Timber stands in
  front of it: a post in every corner, either side of the door, two on the
  back wall, posts down the side walls wherever a window is not, and a wall
  plate along the top. The stone has a faint green self-glow (0.035) so its
  shadows keep their colour. At 0.2 every course read the same.
- **The windows.** Two round windows on most side walls (one on the Southgate
  Rest's right, where the stairs run), placed per tavern clear of the stairs,
  the stage and the tall pieces (`TAVERN_WINDOWS`). Each has a glass disc
  (emissive at 0.95), a timber ring, a sill and a keystone, and a soft green
  halo. One cold green lamp per walled side (power 0.6, range 9.5) hangs 1.5
  m in front of the windows. It only lights while you are in that room, as a
  home's hearth does. The halos are shown only then too: twenty sprites
  drawn from the street had added 19 render calls.
- **The lamps.** The two hall lamps in a tavern are lower (2.3 m, was 3) and
  dimmer (power 0.62, was 1.2): pools under them, the walls falling dark
  away from them. The other halls keep theirs.

#### Not done, and next

- **The outside still shows warm rectangles.** Each hall's exterior windows
  are the shared warm leaded glass; from the street the taverns do not show
  the green rounds they have inside. Next: matching glass in the side walls.
- **The furniture** is r157's flat-shaded Blender pieces. The reference's is
  heavy, smooth and grained. A bake pass over `tools/assets/taverns.py`
  would bring it in line.
- **The rest of the interiors**: the other ten halls, the homes and the
  shops still have the plank walls and the dark floor. The same kit
  (`dressTavern`'s pieces) is the way to bring them over, each room with its
  own glass colour or none.

#### Validation

- **Source audits.** Every script block parses. Sections B and C are 0, and
  markup and script agree. All 715 functions are reachable, none dead, and no
  comment holds a call. Section A is 241 against r180's 239: the two new
  asset markers.
- **Unit tests** pass: switch frames, b9, Bluetooth pairing, and Lorax.
- **Diagnostics against r180**, both run this session on the same profile.
  The r180 archive ran this session gives 202 doors and 13,168 colliders,
  not the 201 and 13,085 r180's notes recorded (the profile's state has moved
  since); r181 matches it exactly:

  | | r181 | r180 |
  |---|---|---|
  | Doors (blocked) | 202 (0) | 202 (0) |
  | Anchors (blocked) | 98 (0) | 98 (0) |
  | Colliders | 13,168 | 13,168 |
  | Render calls at spawn | 488 | 485 |

  No collider was added or moved. The three extra calls are the new merged
  surfaces (flagstone, stone, glass).
- **Outside, unchanged.** All five halls shot from the street in r180 and
  r181: identical.
- **Boot time**, three runs each, alternated, from the game's own load
  report:
  - r180: 8.1, 7.7 and 7.6 s
  - r181: 8.6, 7.8 and 7.8 s
- **Variants** 6/6 built, and 6/6 boot and report r181 (`check-variants`
  needs `ELECTRON_DISABLE_SANDBOX=1` under xvfb as well as
  `HARNESS_SWIFTSHADER=1`; without it every variant reports "no result").
- **Smoke check** clean: the game boots at r181, the Bluetooth chooser
  selects and cancels, pairing is confirmed and the WebGL context holds.
- The live source and its archive are byte-identical.

#### In the code

- 8.28 MB (+124,186 bytes on r180).
- 4 functions added: `dressTavern`, `tavernLiner`, `tavernMats`, `tavernTex`.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r180 — the valley in mist

**r180 — the valley in mist** · 1.80.0 · 2026-11-21 · phase 5, world depth

#### Summary

The valley in mist. The vista audited region by region (tools/region-audit.py); the sky darkened and hard-edged by three new mood controls (its ΔE 21 to 9); the valley greyed, planted with dark broadleaves and misted (13.7 to 5.2); the peaks moved off the walk to the Veilscar stair. Verified: audits, unit tests, diagnostics against r179, the walk's route against every collider, boot time, variants 6/6, smoke.

#### Patch notes

**State: r180 / 1.80.0, "The valley in mist".** Built on r179. The owner
asked for an audit and for the photo match, "especially the landscape", to
be brought up to par, then a full writeup, and then a return to the main
game. This is the last revision of the Veilscar matching run for now; the
writeup is published as an artifact (see the session's report).

#### The audit

A new tool, `tools/region-audit.py`, splits the frame into the parts a
viewer names (sky, the moon's sky, the left mountain, the castle, the cliff
and falls, the valley, the rock, the wizard). For each part it gives the
reference's and the render's mean colour (CIELAB), the spread of lightness,
the detail, and the colour difference ΔE. It says which part to fix next,
where `match-score.py` gives one number. Run on r179, worst first: the sky
(21.1), the moon's sky (17.6), the valley (13.7), the castle (10.0).

#### What changed

- **The sky is darker and harder.** It was half again as bright as the
  reference's (lightness 39 against 21) and smooth where the reference's
  cloud cuts sharp against black. A darker sky colour barely moved it: the
  bright part was the mood's lit cloud, whose colour is fixed in the shader.
  The place mood gained three controls, each 1 or 0 by default so no other
  place changes:
  - `dramaLit` scales the lit cloud alone (0.6 here);
  - `dramaSharp` narrows the cloud's and the gaps' edges (0.8);
  - `skyGain` darkens the whole sky, the moon's disc kept (0.8).

  Six gains and sharpnesses were tried and scored. The sky's ΔE went from 21
  to 9, and the castle's, now against the right sky, from 10 to 2.
- **The valley is greyer, planted and misted.** The terrain tint over the
  valley was acid green (green ×3) and the mood's ground yellow-green; the
  reference's valley is grey-blue in mist. The tint is softened
  (`[.85,1.55,1.05]`) and the ground greyed. Fourteen dark, round-crowned
  trees stand where the vista sees the valley (by bearing and distance from
  `veilVistaCamera`, 78 to 126 m out), and two banks of mist lie over the
  floor. A first planting of 22 in the forest's own tints came out as vivid
  green blobs. A tree a place sets may now carry its own `tint`. The valley's
  ΔE went from 13.7 to 5.2.
- **The peaks are off the walk.** A check of the r176 walk's route against
  every collider found that r179's move had laid the peaks' colliders across
  the walk from the crag's foot to the Veilscar stair, one 5.4 m over that
  line beside the stair's foot. They now stand at 100 m, 0.45 across and 0.75
  high: clear of the route by 2.2 m and still tall at the frame's edge.
  `placeBakedLandmark` takes a height scale (`sy`) apart from `s`.
- **The walk probe waits for the game.** `tools/probes/probe-walk.js` gave
  the game 8 s to appear, and it now takes about 8 s to load; it waits up to
  90 s, as the other probes do.

#### The match score

Clouds held, a warm-up shot thrown away, the same mask: r179's 59.6; the
sky's controls, 60.5 at best; the valley, 59.8; the peaks moved off the walk,
59.1. The coarse score moves little, while the audit's regions moved a great
deal:

| Region | r179 ΔE | r180 ΔE |
|---|---|---|
| Sky | 21.1 | 9.0 |
| Moon's sky | 17.6 | 18.6 |
| Valley | 13.7 | 5.2 |
| Castle | 10.0 | 1.6 |
| Wizard | 8.5 | 9.6 |
| Left mountain | 6.7 | 9.1 |
| Rock | 2.3 | 2.4 |
| Cliff and falls | 2.0 | 1.5 |

#### Not done, and next

- **The moon's sky** is now the worst region: the reference's cloud round
  the moon is a deeper, more saturated violet.
- **The left mountain** reads less violet than the reference's under the
  darker sky.
- **The castle's place** (on the cliff's edge in the reference) and **the
  cliff's shape** (a tall mass under it) are as r178 left them.
- The owner's next direction is the main game. The city programme (§6, "The
  city programme") is the standing plan for it.

#### Validation

- **Source audits.** Every script block parses. Sections B and C are 0, and
  markup and script agree. All 711 functions are reachable, none dead, and no
  comment holds a call. Section A is 239, as in r179.
- **Unit tests** pass: switch frames, b9, Bluetooth pairing, and Lorax 6/6.
- **Diagnostics against r179**, same profile:

  | | r180 | r179 |
  |---|---|---|
  | Doors (blocked) | 201 (0) | 201 (0) |
  | Anchors (blocked) | 98 (0) | 98 (0) |
  | Gate approaches | 4, none broken | 4, none broken |
  | Colliders | 13,085 | 13,071 |
  | Render calls | 484 | 484 |

  The 14 extra colliders are the valley's new trees.
- **The walk.** It could not be run to the end. In this container the game
  renders about half a frame a second under software rendering, r176's
  archive as much as r180, and the walk counts frames, so it would take hours.
  In its place the walk's route was checked against every collider, r178 to
  r180: 17 colliders lie within reach of the route in r178 and 16 in r180.
  The two trees the moved clearing took out are gone, and no peak or new tree
  lies on it.
- **Boot time**, three runs each, from the game's own load report:
  - r179: 7.2, 7.1 and 7.5 s
  - r180: 6.9, 7.1 and 7.5 s
- **Variants** 6/6 built, and 6/6 boot and report r180.
- **Smoke check** clean: the game boots at r180, the Bluetooth chooser
  selects and cancels, pairing is confirmed and the WebGL context holds.
- The live source and its archive are byte-identical.

#### In the code

- 8.17 MB (+2,936 bytes on r179).
- No functions added or removed.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r179 — the mountain at his shoulder

**r179 — the mountain at his shoulder** · 1.79.0 · 2026-11-20 · phase 5, world depth

#### Summary

The mountain at his shoulder. The Veilscar peaks baked, pale and mottled, and moved in to rise at the vista's left edge behind the wizard, as the reference's lit mountain does; their colliders and clearing moved with them. Match score 55.9 to 59.6. Verified: audits, unit tests, diagnostics against r178, boot time, variants 6/6, smoke.

#### Patch notes

**State: r179 / 1.79.0, "The mountain at his shoulder".** Built on r178.
The owner came back to say the work was not finished, so this picks up the
list r178 left. The first item done is the left of the frame: the
reference (`tools/video-frames/reference/wizard-vista.jpg`) has a lit grey
mountain rising behind the wizard's hat, where ours had small dark spires.

#### What changed

- **The peaks are baked**, as the crag, the cliff and the castle are
  (`tools/assets/veilscar-peaks.py` through `_bake.finish_baked`). Their
  stacked rocks are fused into one range, worn and roughened, and painted
  pale grey with dark mottling and moss at their feet. Flat-shaded under the
  tiled rock texture, they had stood as dark faceted cones.
- **They moved.** At the Veilscar's s 100, t -108 they stood far behind
  the wizard's hat, small and dark. They now stand on a bearing 0.28 rad
  left of the vista's middle, 110 m out, at seven tenths of their size, and
  rise at the frame's left edge. The place was chosen from four tried at
  runtime, by score and by what was near:

  | Placing (bearing, distance, scale) | Score | Colliders within 40 m |
  |---|---|---|
  | 0.24, 130 m, 0.8 | 59.0 | 17 |
  | 0.28, 110 m, 0.7 (chosen) | 59.4 | 8 |
  | 0.22, 160 m, 1.0 | 59.4 | 67 |
  | 0.30, 140 m, 0.85 | 59.3 | 17 |

  Their colliders moved and scaled with them, and so did the tree clearing
  that was under them. No resident's route runs within 30 m of their foot;
  the nearest is 67.5 m off. From the valley floor they read as a rock
  outcrop beside the cliff.
- **One camera, two users.** The vista camera is a function now,
  `veilVistaCamera()`. The capture uses it, and so does `veilPeaksAt()`,
  because the peaks stand where that frame wants its mountain.
  `placeBakedLandmark` takes a scale (`s`).

#### The match score

Clouds held, a warm-up shot thrown away, the same mask: r178's 55.9; peaks
baked where they were, 56.4; moved, 59.6. It is the biggest single step since
the camera was reframed in r177: the mountain fills a large, bright part of
the reference's frame.

#### Not done, and next

- **The castle's place.** The reference's castle stands on the cliff's
  edge, with masonry down the face; ours stands back on the plateau.
- **The cliff's shape** is one straight band; the reference's is a tall mass
  under the castle.
- **The valley.** The reference has a misty lake and round trees; ours has
  grass and dark conifers.
- **The peaks' shape.** They are spires; the reference's mountain is a
  broad lit slope. A broader, lower range would match it better.
- **The cliff close up** is soft (one 1024 texture over 70 m).
- **The generator question** stands (see the r176 section).

#### Validation

- **Source audits.** Every script block parses. Sections B and C are 0, and
  markup and script agree. All 711 functions are reachable (two new:
  `veilVistaCamera` and `veilPeaksAt`), none dead, and no comment holds a
  call. Section A is 239, as in r178.
- **Unit tests** pass: switch frames, b9, Bluetooth pairing, and Lorax 6/6.
- **Diagnostics against r178**, same profile:

  | | r179 | r178 |
  |---|---|---|
  | Doors (blocked) | 201 (0) | 201 (0) |
  | Anchors (blocked) | 98 (0) | 98 (0) |
  | Gate approaches | 4, none broken | 4, none broken |
  | Colliders | 13,071 | 13,071 |
  | Render calls | 484 | 484 |
  | Triangles drawn | 2,362,978 | 2,357,507 |

- **Boot time**, three runs each, from the game's own load report:
  - r178: 8.0, 7.1 and 7.6 s
  - r179: 8.4, 7.4 and 7.7 s, a few tenths slower in each pair: the
    file is 0.57 MB larger, the peaks' texture and smooth geometry inlined.
- **Variants** 6/6 built, and 6/6 boot and report r179.
- **Smoke check** clean: the game boots at r179, the Bluetooth chooser
  selects and cancels, pairing is confirmed and the WebGL context holds.
- The live source and its archive are byte-identical.

#### In the code

- 8.16 MB (+574,807 bytes on r178).
- 2 functions added: `veilPeaksAt`, `veilVistaCamera`.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r178 — the ruin on the cliff

**r178 — the ruin on the cliff** · 1.78.0 · 2026-11-17 · phase 5, world depth

#### Summary

The ruin on the cliff. The Veilscar castle remodelled in Blender as a ruin: a gutted keep with ragged walls, arches and tall broken piers, the round tower broken off on a slant, the curtain wall fallen to stumps; its joints painted and baked; its colliders unchanged. The cliff fused, worn and baked; the falls wider over a bank of mist. Verified: audits, unit tests, diagnostics against r177, boot time, variants 6/6, smoke.

#### Patch notes

**State: r178 / 1.78.0, "The ruin on the cliff".** Built on r177, the same
day, in the same session. The wizard came first, as the owner asked (r176,
r177). This revision turns to what stands across the valley from him in
their reference (`tools/video-frames/reference/wizard-vista.jpg`): the castle
and its cliff. Every step was photographed beside the reference, through the
vista and through a long lens from the same place.

#### What changed

- **The castle is a ruin.** It is modelled in Blender now
  (`tools/assets/veilscar-ruin.py`). The game had built it from whole boxes
  and cylinders: a solid keep with slits painted on, a round tower whole to
  its crenels, and a curtain wall along the whole lip. From the wizard's crag
  that read as a fortress; the reference's castle is a ruin. Now:
  - the keep is gutted, its walls standing to ragged heights, with arches
    through them and tall broken piers at its corners, a third taller than
    before on the same footprint;
  - one high window still has something lit behind it;
  - the round tower is broken off on a slant, and the other is a stump;
  - the curtain wall has fallen to stumps, except its middle range, which
    stands high with an arch through it.

  Every wall is a row of slab segments, each with its own top, so its crown
  is ragged. An opening is a span of height the segments leave out, its top
  rounding into an arch. The joints are paint: the new `masonry` style in
  `_bake.py` lays courses of blocks along each face, whichever way the wall
  runs, with mortar, mottling, streaks and moss. All the castle's colliders
  are as they were, so where anyone can walk has not changed.
- **The cliff is baked**, as the crag is. Its ribs are fused into one face,
  worn, roughened and painted dark grey with moss, and the paint is baked
  into its own texture. Flat-shaded under the tiled rock texture, its strata
  had read as courses of blue brick, a wall across the valley.
- **The falls** are wider, the middle one most (half-width 2.7 m, from 1.5).
  A second, higher bank of mist hides their foot, as the reference's does.

#### Tuned by eye, from the long lens

- The first ruin was a dark silhouette. Its stone is paler now, since the
  reference's stands lit grey against its sky.
- Its crowns were rows of spikes, like organ pipes. Broad swells replaced
  the fine noise, and the keep's segments went from 1 m to 1.5 m wide, with
  broader piers; the reference's walls break in broad fragments.
- It stood small in the frame, so the keep and the round tower were raised
  by a third, not widened, to keep to their colliders.
- The game file had reached 8.27 MB. The cliff went down to 11,000
  triangles and both new textures to JPEG quality 72; it is 7.98 MB now.

The match score barely moves across these changes (55.5 to 56.1, against
r177's 55.9): the castle is a small part of the frame, and the score weighs
it as such. The work was judged on the photographs.

#### Not done, and next

- **The castle's place.** The reference's castle stands on the cliff's edge,
  with masonry running down the face below it. Ours stands back from the
  lip on the plateau. Moving it is a layout change: colliders, and the walk.
- **The cliff's shape** is still one straight band across the valley. The
  reference's is a tall mass under the castle that falls away to the sides.
- **The mountains.** The reference has a lit grey mountain at the left; ours
  are dark spires.
- **The valley.** The reference has a misty lake and round trees; ours has
  flat grass and dark conifers.
- **The cliff close up** is soft: one 1024 texture over 70 m. A detail
  texture laid over it would help a walker at its foot.
- **The generator question** stands (see the r176 section).

#### Validation

- **Source audits.** Every script block parses. Sections B and C are 0, and
  markup and script agree. All 709 functions are reachable, none dead, and
  no comment holds a call. Section A is 239: r177's 238 and the new asset
  marker.
- **Unit tests** pass: switch frames, b9, Bluetooth pairing, and Lorax 6/6.
- **Diagnostics against r177**, same profile:

  | | r178 | r177 |
  |---|---|---|
  | Doors (blocked) | 201 (0) | 201 (0) |
  | Anchors (blocked) | 98 (0) | 98 (0) |
  | Gate approaches | 4, none broken | 4, none broken |
  | Colliders | 13,071 | 13,071 |
  | Render calls | 484 | 483 |
  | Triangles drawn | 2,357,507 | 2,350,000 |

  The castle's and cliff's colliders are untouched, and the counts agree, so
  the walk was not run again.
- **Boot time**, three runs each, from the game's own load report:
  - r177: 7.3, 7.0 and 7.3 s
  - r178: 7.6, 6.8 and 7.4 s
- **Variants** 6/6 built, and 6/6 boot and report r178.
- **Smoke check** clean: the game boots at r178, the Bluetooth chooser
  selects and cancels, pairing is confirmed and the WebGL context holds.
- The live source and its archive are byte-identical.

#### In the code

- 7.62 MB (+1,017,728 bytes on r177).
- No functions added or removed.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r177 — the wizards glow

**r177 — the wizards glow** · 1.77.0 · 2026-11-17 · phase 5, world depth

In its own panel header: *r177 The wizard's glow*.

#### Summary

The wizard's glow. Orren closer to the reference: his hair fading into wisps, a violet glow on his back, the staff's fork a knotted branch round a violet crystal; the rock under him fused, worn and baked in Blender; the vista camera reframed. Match score 48.5 to 55.9. Verified: audits, unit tests, diagnostics against r176, boot time, variants 6/6, smoke.

#### Patch notes

**State: r177 / 1.77.0, "The wizard's glow".** Built on r176, released
earlier the same day. It is the same session, still after the owner's
reference image (`tools/video-frames/reference/wizard-vista.jpg`), Orren
first, as they asked. Every change below was looked at in the game beside
the reference, close up, before it stayed.

#### What changed

- **Orren's hair fades out.** Its locks ended in a row of points that,
  lit, read as icicles. The hair is now a part of its own (`orren-strands`)
  on the same atlas, blended by vertex alpha: each lock fades out over its
  lower half. It is whiter too, as the reference's is.
- **A violet glow on his back.** It is the brightest patch on the
  reference's figure: on his upper back, left of his spine, a little under
  his shoulders. It is made of three things:
  - a light close behind him, for the strands and the cloth it falls on;
  - a soft additive haze over it, which the bloom spreads;
  - a smaller halo round the crystal.

  Seen from in front, the haze is behind him and the depth test hides it.
  The old violet rim light is gone.
- **The staff's head.** It was two thin horns, tapering to points, round a
  crystal that burned white. The crystal's lamp sat between them and lit
  their inner faces into a pink crescent. Now:
  - the fork is a thick, knotted branch hooking over the crystal, with a
    short prong under it;
  - the crystal is deeper violet, glows a third as hard, and has its upper
    point longer than its lower;
  - its lamp hangs a hand in front of it, not inside the fork.
- **The rock under him is baked.** The wizard's crag was the kit's blocks,
  flat-shaded under the tiled rock texture, and read as stacked lavender
  paving. Now the build fuses them into one rock, wears it round and bakes
  its paint, as Orren's is. `tools/assets/_bake.py` gained
  `sculpt_rock` (voxel remesh, smooth, displace, decimate) and paint
  controls (`mottle`, `patches`, `moss_cover`, `spread`). The game draws it
  through the new `placeBakedLandmark`, with its own texture, UVs and smooth
  normals. Its front lip has no stones now, so the deck ends at its edge with
  the valley below, as the reference's rock does.
- **The vista camera** stands back an eighth (2.94 m behind him, 0.79 m to
  his right), through a 64 degree lens, turned a little further right and up
  a little. He had been a third larger in the frame than the reference's
  wizard, and stood over the keep. The camera stays on the deck.
- **The waterfalls** have wandering sides and break into threads lower down;
  they had been straight-edged and even.

#### Fixes in the asset tools

- `_bake.py` saved its baked colours linear into an sRGB file, so a baked
  texture came out darker than it was painted. It also ignored
  `jpeg_quality`. PIL now writes the JPEG, converted, at the quality asked.
  Only the crag used it.
- Blender's glTF exporter writes a colour attribute that a material uses only
  for alpha as `COLOR_1`, behind an all-white `COLOR_0`, and three.js reads
  only `COLOR_0`. The hair's colours therefore also multiply its atlas (they
  are white), so they go out once, as `COLOR_0`. A test scene confirmed it.
- `ORREN_REUSE_BAKE=1` keeps the last atlas when only the export changes. It
  saves the Cycles bakes: about a minute against five.

#### The match score

Read off runs with the clouds held, a warm-up shot thrown away, and the same
mask:

| Step | Score |
|---|---|
| r176 as shipped | 48.5 |
| Glow, hair and staff, at r176's camera | 48.2 |
| Camera reframed (best of five framings) | 53.9 |
| Crag baked; colour fixed; at its own brightness | 54.1 to 54.6 |
| Crag mottled three times as strongly | 56.2 |
| r177 candidate, canonical capture | 55.9 |

Under the crag's brightness and contrast there are measurements. Its
bottom-right corner in the vista was read off both images:

| | Reference | First bake | Final bake |
|---|---|---|---|
| Lightness mean, of 255 | 87 | 87 | 73 |
| Lightness spread (sd) | 36 | 11 | 20 |
| Colour (RGB) | 81, 82, 127 | 73, 87, 121 | 64, 71, 108 |

#### Not done, and next

- **The castle.** The reference's is a compact ruin on a cliff spur to the
  right, with the falls pouring down a lit cliff face below it. Ours is a
  long wall across the frame, the falls in front of a dark face.
- **The mountains.** The reference has a big lit grey mountain at the left.
  Ours are dark spires.
- **The drop.** The reference's rock ends over a deep green valley of
  trees and mist; ours looks out over a flat green plain.
- **The crystal** could glow harder; the reference's lights the sky round it.
- **The rock** is still softer and flatter than the reference's.
- **The generator question** stands: which text-to-3D and text-to-image
  service to wire in (§0a has the recommendation).

#### Validation

- **Source audits.** Every script block parses. Sections B and C are 0, and
  markup and script agree. All 709 functions are reachable (one new,
  `placeBakedLandmark`), none dead, and no comment holds a call. Section A is
  238, as in r176.
- **Unit tests** pass: switch frames, b9, Bluetooth pairing, and Lorax 6/6.
- **Diagnostics against r176**, same profile:

  | | r177 | r176 |
  |---|---|---|
  | Doors (blocked) | 201 (0) | 201 (0) |
  | Anchors (blocked) | 98 (0) | 98 (0) |
  | Gate approaches | 4, none broken | 4, none broken |
  | Colliders | 13,071 | 13,071 |
  | Render calls | 483 | 479 |
  | Triangles drawn | 2,350,000 | 2,336,814 |
  | Orren's sculpt attached | yes | yes |

  The extra calls are the hair's own part, the haze and the halo. No
  walkable surface changed: the crag's deck, walls and steps are the game's
  own, untouched, so the walk was not run again.
- **Boot time**, three runs each, from the game's own load report:
  - r176: 8.0, 6.9 and 6.9 s
  - r177: 7.6, 7.0 and 6.9 s
- **Variants** 6/6 built, and 6/6 boot and report r177.
- **Smoke check** clean: the game boots at r177, the Bluetooth chooser
  selects and cancels, pairing is confirmed and the WebGL context holds.
  On Linux it needs Electron run with `--enable-features=WebBluetooth` and
  software WebGL (`HARNESS_SWIFTSHADER=1`), or its last checks fail.
- The live source and its archive are byte-identical.

#### In the code

- 6.64 MB (+730,437 bytes on r176).
- 1 function added: `placeBakedLandmark`.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r176 — the wizard remade

**r176 — the wizard remade** · 1.76.0 · 2026-11-17 · phase 5, world depth

#### Summary

The wizard remade. The Veilscar vista rebuilt after the owner's reference image: Orren remade as one smooth, textured Blender figure (13,308 triangles, a baked 1024 px atlas); the ruin moved back and raised, with a crag for him to stand on and far peaks; a place mood and a colour transfer fitted by a new match score, 29 to 48.5. Verified: audits, unit tests, walk, diagnostics against r175, boot time, variants 6/6, smoke.

#### Patch notes

**State: r176 / 1.76.0, "The wizard remade".** Built on r175 as published on
GitHub `main`. The owner's goal for this session was to make the Veilscar ruin
vista match their reference image "shot-for-shot". The reference is
`tools/video-frames/reference/wizard-vista.jpg`: a robed wizard on a rock, seen
from behind, with a castle above waterfalls under a violet sky. They set the
priority themselves. The old wizard was "far too low quality and high poly",
and "I could let everything else slide if the wizard looked cohesive."

#### What changed

- **Orren rebuilt** (`tools/assets/orren.py`, rewritten). He is now one smooth
  figure, no longer a kit body with parts fused on. He has:
  - a lofted robe with folds that deepen to the hem, and a bell sleeve;
  - a floppy hat whose crown bends over and crumples;
  - hair as layered locks that fade at the tips, plus a beard and brows;
  - hands, shoes, and a forked staff around a faceted crystal.

  Cycles bakes each surface's procedural paint into one 1024 px atlas, darkened
  by two ambient-occlusion passes, so the shading lives in the texture. He is
  13,308 triangles. The export is 635 KB, and 445 KB once quantised with
  glTF-Transform (`quantize --quantize-normal 8`). That file is
  `assets/orren.glb`, inlined as `ORREN_GLB` with the inline limit raised to
  520 KB for this one asset. `attachSculpt` now takes textured models: it hides
  the kit, keeps the baked map in sRGB and gives the crystal one `lampLight`.
  A violet rim light sits behind his shoulders, low (0.07) so it does not tint
  his hair.
- **The Veilscar moved back and raised** to the reference's framing:
  - `VEIL_AT` sets the whole place 109 m further back along the Fallen Hall
    line, and the cliff top is now 28 m.
  - A Blender crag (`wizards-crag`) gives Orren a deck 20.5 m up, in front of
    the castle.
  - A ring of far peaks (`veilscar-peaks`) stands behind it.
  - The valley floor has its own terrain tint.
- **Place moods** (`PLACE_MOODS`). A place can now carry its own look, faded
  in with distance: sky zenith and horizon, a drama cloud layer, moon size,
  fog colour, haze, exposure, and ground and moon colours. The Veilscar's mood
  was fitted against the reference.
- **Colour transfer.** The grade shader can apply a per-place set of CIELAB
  curves (`tCurves`, `uTransfer`), fitted by `tools/fit-transfer.py`.
  Lightness is histogram-matched; the a and b axes get one shift and scale
  ("tone" mode). Full histogram matching scored higher but looked garish
  magenta and cyan, so tone mode is what shipped.
- **The capture** `vista-ruin-waterfall` now stands behind Orren's shoulder,
  where the reference stands.

#### Tools

- `tools/match-score.py` scores a capture against a reference for colour,
  regions, light and shapes, plus an overall score, each 0 to 100. `--mask`
  rectangles are left out. The reference carries a watermark, so score it with
  `--mask 0.62,0.17,0.99,0.36 --mask 0.25,0.66,0.62,0.74`.
- `tools/probes/probe-orren-vista.js` takes the scored shot (`o-vista`) and
  Orren from three sides, at 540×960. Tall shots need `XSCREEN=1400x1100x24`.
- `tools/fit-transfer.py` fits the transfer curves (`--mode tone|hist`,
  `--preview`).
- `tools/assets/_bake.py` holds shared Blender bake helpers for rock and stone.
  Nothing uses it yet.
- Harness shots take `size:[w,h]` and a `before` script.
- New hooks for probes:
  - `EMBER.moods` exposes the place moods.
  - `EMBER.cinematic` exposes the grade's look. `EMBER.look` is still the
    camera.
  - `EMBER.sky.hold(t)` freezes the clouds so two captures compare.
- `tools/assets/inline-glb.js` takes an optional fourth argument, the limit in
  KB.

#### The match score

These scores were read off runs with the clouds held, a warm-up shot thrown
away, and the same mask:

| Step | Score |
|---|---|
| Start of the session | 29 |
| Scored mood values | about 39 |
| Colour transfer | 44.6 |
| New Orren | 48.1 |
| Darker robe, lower rim light | 48.5 |

Without the hold, the same settings scored 36.3 in one run and 41.7 in
another. Do not compare unheld runs.

#### Not done, and next

- **The rest of the vista is still procedural.** Still missing:
  - the castle as an overgrown ruin on a spur;
  - real far peaks in place of the generic ring;
  - mist at the falls;
  - baked textures on the crag and cliff (`_bake.py` is the start of that).
- **A generated hero model.** The owner asked which text-to-3D and
  text-to-image services could be wired in. The recommendation:
  - fal.ai, one key for Hunyuan3D, Tripo and TRELLIS;
  - Meshy or Tripo for auto-rigging;
  - Rodin for hero quality;
  - or generate by hand on any of their websites and push the `.glb`.

  This environment's network blocks those hosts. Once the owner picks one, a
  credential is requested for its host and the host is allowed. Nothing was
  generated this session.
- **Orren is a rest pose.** He has no rig and no animation, and his hand does
  not yet close round the staff.

#### The container reset

The container was replaced mid-session, and the uncommitted work and the
scratchpad went with it. Everything was rebuilt by replaying the session's own
scripts from its transcript. The reference image was recovered from the
transcript and is now kept in the repository. Work in progress is now pushed to
the branch as it goes. A personal "Emberwatch" cloud environment with a setup
script was made for later sessions.

#### Validation

- **Source audits.** Every script block parses. Sections B and C are 0, and
  markup and script agree. All 708 functions are reachable, none dead, and no
  comment holds a call. Section A is 238: r175's 230, plus the three asset
  markers and the five GLSL helper names in the grade shader.
- **Unit tests** pass: switch frames, b9, Bluetooth pairing, and Lorax 6/6.
- **Walk** from the Veilscar: 14 of 16 legs pass.
  - Leg 1 fails because the walker's straight line runs into the crag.
  - Leg 6 fails because the crag front refuses a step off it, as it should.

  The crag deck is reached at 20.5 m and the stair top at 28.1 m.
- **Diagnostics against r175**, same profile:

  | | r176 | r175 |
  |---|---|---|
  | Doors | 201 | 201 |
  | Anchors (blocked) | 98 (0) | 98 (0) |
  | Gate approaches | 4, none broken | 4, none broken |
  | Colliders | 13,071 | 12,999 |
  | Render calls | 479 | 476 |
  | Orren's height | 20.51 m | 12.88 m |
  | Sculpt attached | yes | no |

- **Boot time**, three runs each:
  - r175: 9.7, 10.0 and 9.8 s
  - r176: 9.3, 9.3 and 9.4 s
- **Variants** 6/6 built and 6/6 booted.
- **Smoke check** clean, with r176 in the title and the Bluetooth chooser
  closing on cancel.
- The live source and its archive are byte-identical. The Windows release
  workflow builds the installer and portable executable after the push.

#### In the code

- 5.95 MB (+800,263 bytes on r175).
- 3 functions added: `attachSculpt`, `moodCurves`, `placeMood`.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r175 — fez and the connection deadline

**r175 — fez and the connection deadline** · 1.75.0 · 2026-11-10 · phase 5, world depth

#### Summary

Fez: Rainbow Belts × Moroccan Peaches, delivered once. Lorax write deadline and capability selection fixed; GitHub updates audited, wizard mesh study continues.

#### Patch notes

**State: r175 / 1.75.0, "Fez and the connection deadline".** Reconciled with
GitHub main at 05ab7cb, including the post-r174 Dunna sculpt. The old local
r171 studio prototype was rejected and is not brought forward.

#### What changed

- Fez arrives once in the journal, with Patrick's supplied lineage:
  Rainbow Belts × Moroccan Peaches. Form and effects are unspecified.
- A Lorax request deadline is observed even while a native write is pending;
  a stalled write no longer strands the timeout. GATT write mode selection
  respects device capabilities. r172's newer connection sequence is preserved.
- The new test covers six simulated connection outcomes, including the
  failure reproduced against current GitHub main. Physical Peak testing is pending.

#### Wizard continuation

The rejected smooth studio wizard is not shipped. A new Blender rest-mesh
study follows the hooded dark-fantasy reference in hall-01-f00079.png.
It is a draft asset, not an animated NPC or a completed reference match.
The remaining work is surface detail, hands, rigging, staff grip and seated
cloth. See docs/2026-11-10-AUDIT.md for the full findings and boundaries.

#### Validation

The baseline source audits passed. The updated simulated Lorax test passes
all six cases. Fez passed real-renderer checks for visible lineage, no duplicate
on reload and persistent removal. The same runtime check confirms the upstream
Dunna sculpt loads; her joints remain static by that implementation's design.
The final audit passes, all six variants boot and report r175, and the desktop
Bluetooth smoke check opens the chooser and settles cancellation. Live source
and its new archive are byte-identical. Installer/portable publication is
performed by the Windows release workflow after the push.

#### In the code

- 5.18 MB (+109,625 bytes on r174).
- 1 function added: `swapDunnaSculpt`.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r174 — the chandler and the monk

**r174 — the chandler and the monk** · 1.74.0 · 2026-10-20 · phase 5, world depth

#### Summary

The chandler and the monk. Muse's new residents and poses released with their fixes: Brother Fenwick a hooded monk in a brown habit; Bram, Sarella and Tallow given looks of their own; Dunna Wex's stall modelled in Blender, a trestle counter of lit candles and tapers, a drying frame and a dipping pot. Verified: every new resident from four sides, diagnostics, audits, variants 6/6, smoke.

#### Patch notes

**State: r174 / 1.74.0, sealed 2026-10-20 ("The chandler and the monk").**
Between r173 and this session ten commits by Muse landed on `main`,
unreleased: new resident roles and poses, slimmer limbs, props that no
longer clip the hands, a weathering pass over the environment tiles, and a
read-only Bluetooth diagnostic page for the 2025 Proxy. The owner asked what
was wrong with them, then: "fix them and ship it as r174, use blender
workflow where applicable. make it look nice and polished." r174 is Muse's
work and the fixes to it, released together.

**Next:** the owner's look, and the **Peak test** of r172's connect sequence
(still owed). Then the ruin vista's land (r173's §0a). Seen in this
session's shots and not fixed: a hood's inner edge shows as a pale
sawtooth on the kit's hooded figures; Dunna wears glasses she was not
given (her look leaves them to chance).

#### What was wrong with the new residents

- **Brother Fenwick, Bram Starling, Sarella of the Ninth Vow and Tallow of
  Foxglove Bank had no look of their own.** The kit dressed them at random
  from their variant: Fenwick, the Oathfield's lantern-carrying ritualist,
  came out a spiky-haired lad in a short tunic and striped stockings;
  Tallow had a sky-marked resident's wings and a wide hat.
- **Dunna Wex leaned over a counter that was not there.** Her pose, "tend
  wares", is the chandler at her stall; she stood in the middle of a lane.
- **The figure "sunk to the hips" beside Pip** was Tallow, whole and on the
  bridge deck, cut off by the parapet in a low camera. Not a bug in the
  game; the earlier camera stood below the deck.
- **"Bram renders standing"** was the same: a low camera in front of him.
  Shot from the side he sits, one knee up, one leg out.
- **Muse's comments were dated r175 to r178**, revisions that do not exist.
  They are r174 now.

#### What r174 does

- **Looks for the four.** Fenwick a monk: a brown habit to the ankle, its
  hood up, a pale cord at the waist, clean-shaven. Bram a stargazer in a
  long midnight coat, bareheaded, a short beard. Sarella a long-eared woman
  in a plum rain cloak, hood up, over a violet dress. Tallow a gnome in a
  river-blue coat and a wide rain hat, a ginger beard. A look can now say
  `wings:false`, which keeps the canon's sky-marked wings off too.
- **Dunna's stall, modelled in Blender** (`tools/assets/chandler-stall.py`,
  bpy 4.5 as a Python module): a trestle counter with an amber cloth, a
  candle tree with five lit tapers, two lit pillar candles, bundles of
  tapers, beeswax and a basket of rushlights; a drying frame of tapers hung
  in pairs at her left; the dipping pot on its tripod over embers behind.
  2,710 triangles, 36 KB packed. It stands where she does, facing her way,
  with a warm candle light over the counter and colliders for the counter,
  the frame and the pot. The lane round it was mapped first (house wall on
  her right, clear on her left).
- **Sarella's oath.** Her hands came straight out in front of her; they
  come in now, resting on the raised knee.

#### Measured

- The arm's turn about z, read off a run in the figure's own frame: a
  positive turn takes the left hand in and the right hand out. Dunna's
  hands at rest, Pip's pipe hand and Sarella's kneel all agree with it
  (Muse's signs were right; one attempt of mine to flip them was wrong and
  is undone).
- Boot, three runs each on this machine: r173 10.6, 10.8, 10.7 s against
  r174 10.6, 11.1, 11.0 s.
- Colliders 13,048: r173's 13,045 and the stall's three.

#### Verified

- `check-parse`, `audit-source` (A 229, as in r173's run: the stall's
  asset marker adds a name, a comment Muse reworded drops one; B and C 0), `audit-dom`, `audit-dead` (704, 0 dead), `audit-comments`,
  `test-switch-frames`, `test-switch-b9`, `test-bluetooth-pairing`: clean.
- Every new resident shot from the front, both sides and behind: Pip,
  Tallow, Dunna at her stall, Fenwick, Sarella, Bram, Lysa, Morwen, Orren.
- Diagnostics: doors clear, no blocked anchors, the four gate approaches
  whole, the stall in the canon record.
- Variants 6/6 built, 6/6 booted. Bluetooth smoke passed, r174 in its
  diagnostics.
- The Proxy diagnostic page (`tools/proxy-v2-ble-diagnostic.html`) sends
  only Lorax's seed request, unlock and read commands (0x00, 0x01, 0x10):
  nothing that writes device state. It is not part of the game.

#### In the code

- 5.08 MB (+71,035 bytes on r173).
- 2 functions added: `chandlerStall`, `grimeTex`.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r173 — the wizard and the lens

**r173 — the wizard and the lens** · 1.73.0 · 2026-10-06 · phase 5, world depth

#### Summary

The wizard and the lens. Hold Z to look through a 45 degree lens, which the vista captures use too: the ruin vista through it, Orren large on the left, the castle and falls across the middle, the moon over the keep. Orren after the reference wizard: long white hair down his back, a dark drooping hat, a taller staff, nothing else in his hands. Verified: the zoom read off a run, the vista and Orren from three sides, a walk over the knoll, diagnostics, audits, variants 6/6, smoke.

#### Patch notes

**State: r173 / 1.73.0, sealed 2026-10-06 ("The wizard and the lens").**
The owner asked what was holding the ruin vista back from matching the
reference to a tee, then said "continue". The walkthrough's order: the lens,
then Orren, then the land's scale. r173 does the first two.

**Next:** the owner's look, and the **Peak test** of r172's connect sequence
(still owed). For the ruin vista what remains is the land: in the reference
the cliff towers over the viewer's rock and the valley below is green, with
a river; ours is a 15 m cliff and a dark valley. A taller cliff means the
stair, the shelf and the keep go up with it. The castle over the river
bridge is the last of the three vistas furthest from their frames. Still
open on the residents: rigid joints, sleeve and trouser wrinkles, a skirt
that does not drape when its wearer sits.

#### What was wrong

- **The lens.** The game sees 75 degrees up and down, 107 across, a very
  wide lens that shrinks everything in the middle distance. The reference
  is a phone frame through a narrow one, so its castle is large. Ours was a
  small castle in a wide night.
- **Orren.** His hat brim was a wide, pale lavender disc where the
  reference's is narrow, dark and drooping; his hair was short and grey
  where the reference's is long and white down his back; he held an open
  book in his other hand, the book his kind of resident carries; his staff
  ended at his hat.
- **Why the brim was pale.** Not its colour: the hat was already near black.
  The staff's crystal light hung forty centimetres over it. Read off the
  brim's pixel with each light switched off in turn, the crystal gave it two
  thirds of its light, the fill most of the rest.

#### What r173 does

- **Hold Z to look closer.** A 45 degree lens where the eye sees 75, eased in
  and out, shown in the controls line. A capture can ask for a lens
  (`canonSetCapture`'s last argument; `EMBER.lens(fov)` holds one, and the
  harness applies a shot's `fov`), so a photograph of a place shows what
  holding Z there shows.
- **The ruin vista through it.** From three metres behind Orren and a step to
  his left, both on the knoll's crown (its level top widened from 3 to 5 m
  so he and the camera stand at one height): Orren large on the left, the
  castle and the three falls across the middle, the moon over the keep.
- **Orren.** Long white hair down his back to the shoulder blades, over his
  shoulders at the sides (a new hair style in the kit, `mane`); the
  wizard's brim narrower and drooping; his hat near black; nothing in his
  left hand; his staff taller, its crystal over his hat, and its light a
  third as strong (the crystal glows by itself). He stands on the crown now,
  watching the keep.

#### Measured

- Hold Z, read off a run: 75 degrees at rest, 52.5 two frames into holding
  it, 45.0 at twenty; 67.5 two frames after letting go, 75.0 at twenty.
  `EMBER.lens(45)` gives 45 at once and clearing it gives 75.
- Walk, as a player: from the valley up the knoll to the crown (13.0 m),
  round behind Orren, down its front and on to the basin, 6 of 6. The rest
  of the Veilscar is as r172 walked it.
- Boot, three runs each, totals r172 7.66, 7.86, 8.26 s against r173 7.72,
  7.57, 7.51 s. Within the runs' spread (both slower than r172's own runs on
  an earlier machine).
- Colliders 13,045, as r172.

#### Verified

- `check-parse`, `audit-source` (A 228, B and C 0), `audit-dom`,
  `audit-dead` (702, 0 dead), `audit-comments`, `test-switch-frames`,
  `test-switch-b9`, `test-bluetooth-pairing`: clean.
- The vista through the new lens in four framings; Orren from behind, the
  side and the front.
- Diagnostics: no unreachable interactions, nothing in a road, the four
  gate approaches whole, Orren on the knoll's crown.
- Variants 6/6 built, 6/6 booted. Bluetooth smoke passed, r173 in its
  diagnostics.

#### The pale square, seen again

A pale blue square about a hundred pixels across showed once more in a
harness screenshot, in empty sky in front of Orren. Standing at the same
place and reading the game's own finished frames six times over, the
square was not there. Both times it showed, the screenshot came straight
after the camera jumped; it has never shown in a frame read from the game
itself, and its colour is that of the moonlit cloud. Likely a stale patch
of an earlier frame in the software renderer's screenshot, not something
the game draws. Not confirmed.

#### In the code

- 5.01 MB (+2,564 bytes on r172).
- No functions added or removed.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r172 — the ruin and the falls

**r172 — the ruin and the falls** · 1.72.0 · 2026-10-06 · phase 5, world depth

#### Summary

The ruin and the falls. The Veilscar's vista looked up the hall's nave at one fall through an arch. Now a broken castle stands on the cliff (keep, round tower, gutted tower, curtain wall), three falls come down into misted pools, conifers stand round the basin, a fill light shows the face the moon leaves dark, and Orren watches from a knoll across the valley, the capture behind his shoulder. The Peak's connect sequence follows the clients written against current firmware: both notification channels before any command, no sticky prune. Verified: the vista before and after, a player's walk over the knoll, up the stair and through the ruin (every leg once the second breach was widened; both refusals held), a mock Peak, diagnostics, audits, variants 6/6, smoke. Not verified: a real Peak.

#### Patch notes

**State: r172 / 1.72.0, sealed 2026-10-06 ("The ruin and the falls").**
Two things. The owner, of the lower town: "thats fire, keep building", and
the ruin with its waterfalls was the next vista furthest from its frame: a
wizard on a rock, the crystal on his staff lit, watching a ruined castle on
a cliff with water coming down its face into a misted valley, conifers
about it and the moon above. Then: "whats holding you back from matching
the screenshot to a tee, walk me through it", and "reexamine the original
sources for puffco connectivity, maybe app updates need to be factored".

**Next:** the owner's look at the ruin, and the **Peak test**, now of r172's
connect sequence (below). For the vista, in the order the walkthrough gave
the owner: the lens (a vista photographed at about 50° where the game sees
107° across; the castle and falls come up to the reference's size), then
Orren (his hat brim is a wide bright lavender disc where the reference's is
narrow and dark, his hair is short where the reference's is long and white
down the back, his staff ends in an outlined diamond, and something pink
hangs at his hip), then a taller cliff. The castle over the river bridge is
the last of the three vistas furthest from their frames. Still open on the
residents: rigid joints, sleeve and trouser wrinkles, a skirt that does not
drape when its wearer sits.

#### What was wrong

- **The vista.** The capture stood outside the Fallen Hall's west door and
  looked up the nave. The great window's arch filled the frame; through it,
  one fall came over a cliff with nothing on top. Orren stood on his shelf
  above the falls, a speck inside the arch.
- **Why it stayed dark, the walkthrough's finding.** The moon is fixed in
  the sky and this view looks toward it, so every face the camera sees is
  in shadow, and the physical lighting draws shadow nearly black. The same
  standpoint was photographed four ways at runtime: as built, through a
  50° lens, under a brighter purple grade, and with a fill light. The grade
  changed almost nothing (there was no light to brighten); the fill light
  changed everything.
- **The Peak.** The connect sequence came from puff.social, whose firmware
  list ends at AJ (January 2024). Puffco's app has shipped firmware since:
  the Peak Pro Link needs AW or later, thirteen versions on. The clients
  written against current firmware in 2026 (home-assistant-puffco,
  QuickPuff) both found that a Peak sends no reply to a command that
  arrives before both its reply and event notifications are live. Ours
  subscribed the event channel after the limits request: the limits went
  unanswered and so did everything after them, which is what the owner's
  Plasma did (r161, r164, r167 all chased it as a bonding problem).

#### What r172 does

- **The Veilscar keep.** The castle the hall was the chapel of, broken on
  the cliff above the falls. A square keep 9 m across and 15 m high, its top
  fallen in to four ragged corners and the stumps of its parapet, with dark
  slits and one high window lit violet. A round tower whole to its crenels;
  another gutted to half its height, one shard of its wall standing. A
  curtain wall along the lip, breached twice, its merlons gone in places,
  and lower side walls back from the lip. You can walk among them, up the
  stair at the cliff's far end and through the curtain's breach to the
  shelf.
- **Three falls.** The old one in the middle and two narrower either side,
  each into a plunge pool of its own. Heavier spray at their feet and a low
  mist over the basin: `mistAt` takes a puff size and an opacity now.
- **The wizard's knoll.** A round hill across the valley, its crown 13 m up,
  far enough round that the hall is not between it and the falls. Orren
  stands at its brow watching the keep. Two boulders on the crown, a lamp
  at its foot on the hall's side.
- **Conifers set where the frame wants them.** Sixteen pines and firs round
  the basin, the knoll and the keep. A place can now list its own trees
  (`CANON_TREES`), and `plantForest` instances them with the forest's. The
  forest's scatter is kept out of the line of sight.
- **A fill light.** One cool lamp high over the valley on the knoll's side
  lights the face of the Veilscar, the keep and the hall the moon leaves in
  shadow. Its value was chosen from three photographed at the capture.
- **The capture.** From the knoll behind Orren's right shoulder, as in the
  reference: the wizard large on the left, the three falls in the middle
  coming down into the mist, the keep above them, the moon over it. The
  ledge capture's target follows Orren off his shelf.
- **The Peak's connect sequence**, after the 2026 clients:
  - both notification channels (reply and event) subscribed before the
    version read and before any command, then 350 ms before the first;
  - no sticky prune (opcode 0x27, the Puffco app's `PRUNE_FILE_HANDLES`)
    before the unlock: Emberwatch opens no file handles, current firmware
    leaves it unanswered there, and neither reference client sends it. One
    less write to the Peak;
  - if the unlock is refused with a Lorax code, the Puffco app bundle's
    second unlock form (the seed after sixteen zero bytes), once;
  - after the unlock, the firmware's letters read (`/p/sys/fw/ver`) and put
    in the status report, so the next report says which firmware it was.

#### Measured

- Walk, as a player (`probe-walk.js`, three runs): from the track over the
  knoll's crown (12.9 m), round Orren and down its front, across the basin
  and up the stair to the cliff top (15.05 m), 12 of 12; along the strip
  outside the curtain, through its first breach and beside the keep, 4 of
  4; through the second breach to the shelf (15.25 m), 3 of 3 once that
  breach was widened from 3.0 to 3.8 m (at 3.0 m the player stuck in it).
  Refused as meant: off the lip by the shelf, and into the keep's wall.
- Colliders 12,963 to 13,045.
- Boot, three runs each, totals r171 6.79, 7.04, 6.92 s against r172 6.99,
  7.00, 6.79 s. Within the runs' spread.
- Triangles drawn from the spawn: 2,309,679 to 2,310,963.
- The Peak sequence against a mock Peak built to the 2026 clients'
  description (no reply until bonded and both channels live, prune
  unanswered, SHA-256 unlock): bonded, both channels, version 1, limits
  answered, unlocked, firmware AW logged, no writes to the device. With the
  mock refusing the first unlock form: refused with code 22, unlocked with
  the second. The r171 sequence against the same mock: the limits request
  went out with only the reply channel live, had no answer, and the
  connection stopped with "Peak Pro did not answer the limits request",
  the failure the r161 to r167 connection logs recorded.
- A trap found on the way, and written down here so it is not paid for
  twice: the harness's third argument is a wait *before* the probe runs,
  not a limit (`tools/harness/main.js`, `waitSeconds`), and the harness
  quits at that wait plus `HARNESS_TIMEOUT` (300 s). A long walk wants a
  short wait and a large `HARNESS_TIMEOUT`; a large wait starts the probe
  just before the harness quits, and looks like a hung page.

#### Verified

- `check-parse`, `audit-source` (A 228, B and C 0), `audit-dom`,
  `audit-dead` (702, 0 dead), `audit-comments`, `test-switch-frames`,
  `test-switch-b9`, `test-bluetooth-pairing`: clean.
- The vista captures before and after, the knoll tried in three places,
  three fill lights; the falls from the valley floor, the keep from the
  stair's head.
- Diagnostics: no unreachable interactions, nothing in a road, the four
  gate approaches whole, Orren on the knoll's brow.
- Variants 6/6 built, 6/6 booted. Bluetooth smoke passed, r172 in its
  diagnostics.
- **Not verified: a real Peak.** The mock is built from other people's
  findings, not from this Peak. The owner's test says whether the order was
  the cause.

#### Seen once, not explained

One capture from an early framing showed a pale square in the sky left of
Orren. Rendered again from the same standpoint it was not there, and it did
not come back in seven more captures. Nothing in the scene projects there.
If it turns up again, note the watch and what was on screen.

#### In the code

- 5.01 MB (+9,781 bytes on r171).
- 3 functions added: `firmwareName`, `placeVeilscarKeep`, `placeWizardsKnoll`.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r171 — the lower town

**r171 — the lower town** · 1.71.0 · 2026-10-05 · phase 5, world depth

#### Summary

The lower town. Lowmere, ten cottages round a green that read from the Watcher's Bluff as a dark field, rebuilt as a town of 80 houses: rows on the valley floor and six walled terraces up to the tower's hill, stair-streets, chimneys that smoke, warm light on the lanes, half the houses gable-end to the bluff to catch the moon. Verified: the vista captures before and after, a player's walk up every terrace and the bluff (18/20, the two refusals meant), diagnostics, audits, variants 6/6, smoke.

#### Patch notes

**State: r171 / 1.71.0, sealed 2026-10-05 ("The lower town").** The
owner: "start the vista". Nothing in the project went by that name; the
nine named vista captures were shot and set against the reference frames,
and the owner chose the lower-town overlook: the frame of a hooded archer on
a crag above a packed lower town of tiled roofs and lit windows, a tower on
a hill beyond.

**Next:** the owner's look at the overlook. The ruin with its waterfalls and
the castle over the river bridge were the other two vistas furthest from
their frames. Still open on the residents: rigid joints, sleeve and trouser
wrinkles, a skirt that does not drape when its wearer sits. The Peak test of
r167 is still owed.

#### What was wrong

Lowmere was ten cottages round a green on a flat valley floor. From the
Watcher's Bluff it read as a dark field with a few lights in it and a tower
at the back.

#### What r171 does

- **A town under the bluff.** Five rows of houses on the valley floor: one
  backing on to the bluff with its fronts on a main street, another behind
  it either side of the prow, and two facing it across the street and a
  back lane. Then the town climbs the far slope on **six walled terraces**,
  each 9.5 m deep and 2.4 m above the last, narrowing toward the tower's
  hill. **80 houses** in all, every row turned to the bluff, so the watcher
  looks down on roofs and across at lit fronts.
- **Stair-streets.** One climbs the middle from the main street to the top
  terrace, another the left side of the lower four. The terraces are paved
  and walkable, with a parapet along their fronts and sides that opens where
  a stair comes up.
- **Built in geometry, not terrain.** The terrain grid is 6 m, too coarse
  for 2.4 m terraces, so each terrace is a stone platform with a walkable
  deck on a ramp landform laid a little under it.
- **The square and the main street.** The well stands on a paved square by
  the foot of the middle stair-street. The main street runs in from the
  track, and the bluff's stair comes down into it.
- **Houses that read at night.** Each house has a chimney with a crown and
  smoke, the city's own (`houseChimney`). The moon is behind the town as the
  watcher sees it, so half the houses are narrow and turned gable-end to the
  bluff: only a roof slope turned sideways to the moon catches its light.
  Lit ground-floor windows and the lamps throw warm pools on the lanes; the
  city's light pools now carry their own ground height (`gy`).
- **The skyline.** The tower's hill is higher, at 19 m, and a bare tree
  stands on it. The capture is reframed at the prow's lip: the nearest roofs
  straight below, the terraces climbing to the tower, the moon over it.
- **Who lives there.** Lowmere's three residents walk the main street and
  the square. Directions to Lowmere now lead to the main street.

#### Measured

- Walk, as a player (`probe-walk.js`): 18 of 20 legs reached. The two that
  did not are the two meant to be refused: walking into a terrace wall from
  below, and off a terrace's edge. The climb reads street 1.0 m, terraces
  3.4, 5.8, 8.2, 10.6, 13.0, 15.4 m, then the bluff's stair to the prow at
  22 m.
- Colliders 11,619 to 12,963.
- Boot, three runs each, totals r170 5.98, 6.14, 5.85 s against r171 6.25,
  5.95, 5.77 s. Within the runs' spread.
- Triangles drawn from the spawn: 2,286,863 to 2,309,679.

#### Verified

- `check-parse`, `audit-source` (A 228, B and C 0), `audit-dom`,
  `audit-dead` (699, 0 dead), `audit-comments`, `test-switch-frames`,
  `test-switch-b9`, `test-bluetooth-pairing`: clean.
- The vista captures before and after; four candidate framings for the
  overlook; street-level views in the town.
- Diagnostics: no unreachable interactions, nothing in a road, the four
  gate approaches whole, Lowmere's residents on the valley floor.
- Variants 6/6 built, 6/6 booted. Bluetooth smoke passed, r171 in the title.
- Not run: the runtime audit.

#### In the code

- 5.00 MB (+6,181 bytes on r170).
- No functions added or removed.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r170 — cloth in folds

**r170 — cloth in folds** · 1.70.0 · 2026-10-04 · phase 5, world depth

#### Summary

Cloth in folds. Skirts, robes, coats, cloaks, aprons and sleeves hang in folds with darker valleys; aprons, tabards and cloaks are built over the skirt beneath, not through it (the "torn" aprons); skirts are fitted round the legs and long ones take shorter steps, so a stride no longer comes through the cloth. Verified: studio shots front, back and at full stride r169 against r170, in-game shots, audits, variants 6/6, smoke.

#### Patch notes

**State: r170 / 1.70.0, sealed 2026-10-04 ("Cloth in folds").** The
owner, on r169: "continue working on it". Next on the residents after the
faces were the clothes: smooth tubes and cones, where the reference frames'
are loose and folded.

**Next:** the owner's look at the clothes and the faces. Still open: rigid
joints (an arm is one piece, a knee is two tubes meeting), long sleeves and
trousers without wrinkles, and a skirt that does not drape when its wearer
sits. The Peak test of r167 is still owed.

#### What r170 does

- **Cloth hangs in folds.** `NpcMesh.loft` takes `opt.folds` (`npcFold`):
  two waves round the garment, n and about one and a half n of them, at
  phases from the resident's seed, leaning a little as they deepen, with
  broad round ridges and narrow deep valleys; the valleys are darker in
  the vertex colour. A weight by height says how freely the cloth hangs:
  0 where it is held (a waist, a seam, a gathered band), 1 where it hangs.
  - skirts, dresses and robes: nine to eleven folds from the hips to the
    hem, deepest at the hem; coats' skirts seven. A pleated skirt keeps its
    pleats. The frill and the hem band take the skirt's folds.
  - a dress, a robe, or a belted shirt or tunic gathers in small soft folds
    above the waist; armour does not.
  - cloaks fall in folds from the shoulders; aprons in a few soft ones.
  - puffed sleeves are gathered into their seam and band, in folds along
    the puff; bell sleeves fall open in folds.
- **What hangs over a skirt is built over it.** An apron, a tabard or a
  cloak took the hips' measure, and a skirt that flared wider came through
  its lower edge, which read as torn. An apron now follows the skirt's shape
  and its folds; a tabard and a cloak stand clear of the skirt's ridges.
- **Skirts clear the legs.** Skirts and coats' skirts hang from the torso
  and do not move; the legs inside swing about 0.4 rad as residents walk.
  A step's knee came out through the front of a knee-length dress, a stride
  through a robe, and since r168's fuller thighs, a thigh through the side
  of a coat at the hip even standing. Now:
  - someone in a long skirt takes shorter steps: `spec.stride` from the
    skirt's length (thigh 0.9, knee 0.65, calf 0.5, ankle 0.4), which the
    walk scales the legs' swing and the knees' bend by (`npc.kitStride`).
    Of the 374 residents, 156 keep a full stride, 114 take 0.9, 42 take
    0.65, 46 take 0.5 and 16 take 0.4 (read off the game).
  - every skirt is fitted round the legs (`npcSkirtClear`): a ring every
    tenth of a metre from the hips to the hem, each grown as a whole until
    both legs' sections, at both ends of the stride, lie inside it with room
    under the folds or pleats. The legs' rings are shared with the leg
    builders (`npcThighRings`, `npcShinRings`, `npcLegReach`).
- A shading option read for every vertex from option objects of many
  shapes cost a fifth of the residents' build in Node (2.16 against 2.66 ms
  a resident, the same output); it is read once per surface.

#### What it costs, measured

| | r169 | r170 |
|---|---|---|
| vertices a resident, near and far (Node, 120 residents) | 5,563 | 5,848 |
| the resident batch, vertices | 2,219,901 | 2,332,931 |
| boot, residents stage (three runs each) | 2.15, 2.16, 2.43 s | 2.39, 2.24, 2.32 s |
| boot, total | 6.39, 6.20, 6.86 s | 6.70, 6.52, 6.56 s |

Within the runs' own spread.

#### Verified

- `check-parse`, `audit-source` (A 228, B and C 0), `audit-dom`,
  `audit-dead` (699, 0 dead), `audit-comments`, `test-switch-frames`,
  `test-switch-b9`, `test-bluetooth-pairing`: clean.
- The studio, brighter lit: the ten residents front, three-quarter and back,
  r169 against r170; each posed at the far end of its own stride and shot
  from the side, r169 (full stride) against r170. In r169 legs came through
  the knee-length dress, the robe, the long skirt and the coat; in r170 none
  do.
- In the game: residents pinned by the market hearth, r169 against r170;
  the strides read off the residents.
- Variants 6/6 built, 6/6 booted. Bluetooth smoke passed, r170 in the title.
- Not run: the runtime audit. Not seen: a resident sitting in a long skirt
  (the legs go forward through it, as before).

#### In the code

- 4.99 MB (+9,029 bytes on r169).
- 5 functions added: `npcFold`, `npcLegReach`, `npcShinRings`, `npcSkirtClear`, `npcThighRings`.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r169 — faces in the form

**r169 — faces in the form** · 1.69.0 · 2026-10-04 · phase 5, world depth

#### Summary

Faces in the form. The faces had been outlines painted on a tile over a smooth head, with a tube for a nose: decals, the owner said, "like stickers". Now sculpted into the head's surface (sockets, brow, nose, lips, cheeks, chin), with eyeballs under lids and a lash line, and the paint only colour. People take about 0.16 s longer to build. Verified: studio and in-game face shots r168 against r169, audits, variants 6/6, smoke.

#### Patch notes

**State: r169 / 1.69.0, sealed 2026-10-04 ("Faces in the form").** The
owner, on r168: "I think the issue is with the faces being like … a JPEG
on top of the … shape. You could do as much work as you want on … making a
nose bridge defined, but it doesn't really matter if … the eyes that
you're going to put on it are like stickers compared."

**Next:** the owner's look at the faces. Still open on the residents: rigid
joints, and clothes that are smooth tubes where the references' are loose
and folded. The Peak test of r167 is still owed.

#### What was wrong

Every face was a 128-pixel tile with the features drawn on in dark outline
(eyes with lashes and a lid crease, brows, a mouth) laid over a smooth egg
of a head, and the nose was a separate tube stuck on. Nothing in the shape
agreed with the paint, so the features read as decals, however the head
was shaped.

#### What r169 does

- **The face is in the head's surface.** The head is now one surface,
  `npcHeadSurface`, sampled closely through the face (rows close together
  through the mouth and the nose, columns bunched toward the front) and
  carrying a relief: sockets, a brow ridge, a nose bridge rising to a small
  tip with its wings, round cheeks and the cheekbones, an upper and a lower
  lip with the line between them and the corners of the mouth, a chin; for
  an elder, hollows under the cheekbones and bags under the eyes.
  `npcFaceRow(y, F)` works the relief out one row of the head at a time.
- **Real eyes.** `npcBuildEyes`: an eyeball in each socket, turned a little
  outward, with a tile of its own (`NPC_TILE.iris`, tile 30: the iris in the
  resident's eye colour, a pupil, two catchlights, the shadow of the lid);
  an upper and a lower lid that meet at the corners in an almond, tilted
  per face; a lash line in geometry along the upper lid, heavier and
  flicked out at the corner for a woman.
- **The paint is colour only.** The face tile draws no outlines now: the
  brows in the hair's colour, soft shade that agrees with the sculpt, the
  lips a little darker than the skin, freckles, a mole, stubble, a scar,
  the lines of age.
- **After the reference frames:** large eyes set wide, a small straight
  nose, a small mouth with full lips, round cheeks, a small chin. Each
  resident's eye size, spacing, openness and tilt, and the mouth's width,
  come from the face index their look already rolls (`npcFaceForm`).
- **What sits on the face follows it:** glasses on the eyes and clear of
  the brow and the bridge; the moustache under the nose and over the lip; a
  smoker's pipe at the corner of the mouth (it was at the nose). Side locks
  of hair end a little further out, so the new cheeks do not show through
  them, and a bob's front locks hang beside the cheek rather than over it.
- The far version (shown beyond 46 m) keeps a smooth head and no eyes.

#### What it costs, measured

| | r168 | r169 |
|---|---|---|
| a near head, vertices | 531 | 1,375 |
| a near head, build (Node) | 0.19 ms | 0.68 ms |
| the resident batch, vertices | 1,892,237 | 2,219,901 |
| the studio row of ten, triangles | 63,244 | 77,676 |
| boot, residents stage (three runs each) | 2.20, 2.14, 2.30 s | 2.36, 2.43, 2.32 s |
| boot, total | 6.62, 6.53, 6.82 s | 6.83, 7.09, 6.74 s |

About a sixth of a second more to build the people in the harness. The
first draft cost about three times that; the relief worked out per row,
the angles per column, a lighter eye, and fewer columns and rows round the
back of the head where the hair covers it brought it down, with the faces
unchanged in the studio. A leaner `NpcMesh.surf` was also tried: its output
was bit-identical over 120 residents and it was no faster, so it was not
kept.

#### Verified

- `check-parse`, `audit-source` (A 228, one fewer than r168; B and C 0),
  `audit-dom`, `audit-dead` (694, 0 dead), `audit-comments`,
  `test-switch-frames`, `test-switch-b9`, `test-bluetooth-pairing`: clean.
- The studio: ten residents' faces from the front and three-quarter, r168
  against r169, at every tuning pass; the face surface's and the eyes'
  normals checked in Node.
- In the game: residents pinned by the market hearth, their faces from
  under half a metre and their figures from 2 m, r168 against r169.
- The measurements above.
- Variants 6/6 built, 6/6 booted. Bluetooth smoke passed, r169 in the title.
- Not run: the runtime audit.

#### In the code

- 4.99 MB (+7,452 bytes on r168).
- 6 functions added: `npcBuildEyes`, `npcFaceForm`, `npcFaceRow`, `npcHeadRing`, `npcHeadSurface`, `npcIrisTile`.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r168 — proportions

**r168 — proportions** · 1.68.0 · 2026-10-03 · phase 5, world depth

#### Summary

Proportions. The residents measured over 120 of them in head heights: 5.4 heads tall with hips at 2.5, big heads on short legs. Heads a fifth smaller, legs longer, widths a tenth less, women's shoulders narrower, thighs fuller at the top: humans now 7 heads, hips at 3.6. Verified: the measurements, studio and in-game shots, audits, variants 6/6, smoke.

#### Patch notes

**State: r168 / 1.68.0, sealed 2026-10-03 ("Proportions").** The owner,
on r167: "continue, still stocky and skinny".

**Next:** the owner's look at the residents. Still open: rigid joints, and
clothes that are smooth tubes where the references' are loose and folded
(§0b). The Peak test of r167 is still owed (§0a).

#### Measured, not guessed

r166 had answered "skinny" by making everything fuller and the heads
bigger, which made the figures stockier. This time the residents were
measured: a studio page builds 120 of them at rest and reports their
proportions in head heights (chin to crown), the unit figure artists judge
proportions in: height, hip height, shoulder span, the thickness of upper
arm, forearm, thigh and calf, chest, waist and hips.

| | r167 | r168 | a stylised-realistic adult |
|---|---|---|---|
| height (humans) | 5.6 heads | 7.0 | about 7 |
| height (all adults) | 5.4 | 6.55 | |
| gnomes | 4.6 | 5.45 | small people, big heads |
| hip height (humans) | 2.6 heads | 3.6 | about half the height |
| shoulders, men / women | 2.07 (both) | 2.26 / 2.09 | about 2.2 / 2.0 |
| thigh at the top, against hips | 0.57 / 1.35 | 0.73 / 1.45 (men) | two thighs about the hips |

Big heads on short legs read as stocky; thin thighs against wide hips, and
everyone's shoulders a man's, read as skinny and boxy. r168:

- **Heads** about a fifth smaller (humans `H` 1.18 to 0.94; every people's
  set from the table in `npcKitLook`), **legs** longer (humans `L` 0.92 to
  1.0, long-ears 1.04). Overall height is about the same, so doors, seats
  and interiors are unaffected.
- **Widths** about a tenth less for every people: with the smaller head the
  shoulders measured 2.4 heads, and 0.65 m in metres.
- **Women's shoulders** a tenth narrower than men's (`shape.shoulder`, used
  by `npcDims` and the torso's shoulder rings).
- **Thighs** fuller at the top, so the two together are about as wide as
  the hips, tapering to the same knee.

The measuring page is `measure.js` in the session's studio scratch; the
numbers above are read off it.

#### Verified

- `check-parse`, `audit-source` (A 229, B and C 0), `audit-dom`,
  `audit-dead` (688, 0 dead), `audit-comments`, `test-switch-frames`,
  `test-switch-b9`, `test-bluetooth-pairing`: clean.
- The measurements above; the studio row r167 against r168; the market
  lineup and close views in the game.
- Variants 6/6 built, 6/6 booted. Bluetooth smoke passed, r168 in the title.
- Not run: the runtime audit.

#### In the code

- 4.98 MB (+941 bytes on r167).
- No functions added or removed.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r167 — knight and wizard

**r167 — knight and wizard** · 1.67.0 · 2026-10-03 · phase 5, world depth

#### Summary

Knight and wizard. The Rain Oath knight rebuilt from the kit after the reference: kneeling, plate, a barred helm, a torn pale cape, both hands on a greatsword burning blue; the r141 statue's model removed. The wizard's staff gnarled with a claw round a violet crystal; wizard hats taller. Peak: filters on control services only (Chrome's chooser opens again), and a pairing already in progress on Windows is waited for. Verified: simulated Peaks, studio and in-game shots, audits, variants 6/6, smoke.

#### Patch notes

**State: r167 / 1.67.0, sealed 2026-10-03 ("Knight and wizard").** The
owner, on r166: "also the knight and wizard characters. Keep pushing
updates with the NPCs." Then, mid-work, their Peak Pro Plasma's status
report from the desktop app (the bond read failed with "Connection already
in progress.", no pairing prompt in the log) and "it wont even open the
chrome bluetooth menu anymore".

**Next:** the owner's Peak test of r167, in Chrome and in the desktop app,
and the status report's "last connection" log if it fails. If Windows
still reports a pairing in progress: pair the Peak once in Windows
Settings (Bluetooth & devices, Add device) while it flashes blue. Then the
residents (§0a lists what is still open).

#### The Peak: Chrome's chooser, and a pairing already under way

- **Chrome stopped opening its chooser** in r161, when the device list
  started filtering on all four Puffco services. One of them, SiLabs OTA,
  is a firmware-update service: the kind Chrome's server-delivered Web
  Bluetooth blocklist bars, and a blocklisted UUID in a *filter* rejects
  the whole request before anything is shown (`BluetoothBlocklist::
  IsExcluded(filters)` in Chromium), where in `optionalServices` it is only
  dropped. Chrome's built-in list does not hold it; the additions arrive
  from Google's servers and the desktop app gets none, which is why the
  app's chooser still opened. Now only Lorax and legacy are filters, as
  on puff.social; PUP and SiLabs are optional services. And if a browser
  refuses the filtered request for any reason but the player closing it,
  the unfiltered request is made at once, in the same click, and logged.
- **"Connection already in progress."** In Chromium's Windows backend
  (`BluetoothDeviceWinrt::Pair`, `BluetoothPairingWinrt::OnPair`) that is
  `ERROR_INPROGRESS`: a pairing with that Peak is already running, either
  one Windows began on its own (Swift Pair) or one left from an earlier
  attempt. It came back in 0.1 s and r166 gave up; the pairing prompt
  never reached our handler, so the log had no pairing line. Now the bond
  read is retried while that pairing runs its course (waits of 2, 3, 4
  and 6 s), only for that error; a pairing refused or failed is not
  retried. If it never finishes, the message says to close other apps
  using the Peak and pair it once in Windows Settings.
- Simulated in the harness, three Peaks: one whose bond read is "in
  progress" twice and then bonds (the handshake continues), one that never
  finishes (the new message after four retries), and a browser refusing
  the filtered request with a SecurityError (every device offered, unlock
  reached). The filtered request is now 103 filters, with no SiLabs.

#### The knight

The Rain Oath knight was the r141 Blender statue: a low-poly figure in one
flat blue with a stick for a sword. He is now built from the kit
(`npcBuildKnight`, in "what they carry"), after the owner's reference
frame: kneeling on one knee, both gauntlets on a greatsword driven into
the stone, its guard at his helm and its blade burning blue (a canvas of
branching veins as its emissive map, and a blue lamp before him); a great
helm barred across the face and bowed; layered pauldrons, couters and
poleyns; mail at the throat and under the faulds; a pale cape torn at the
hem. Dark steel in a metal-and-roughness material sharing the kit's
shader. 4,140 triangles, built in 14 ms in the studio. `placeRainOath`
runs long before the kit exists, so it records where he kneels
(`RAIN_KNIGHT_AT`) and he is built just after `// <<< NPC KIT`; he faces
the moon. The statue's embedded model (`OATH_KNIGHT_GLB`, 26 KB) is gone
from the file; its source stays in `tools/assets/oath-knight.py`.

#### The wizard

Orren of the Broken Hall's staff was a straight black pole with a ring
and a diamond; it is now gnarled dark wood that wanders as it rises, with
knots, ending in a claw of three prongs round a long violet crystal, its
light violet (`npcPropWizardStaff`). His hat, and every wizard's, is
taller with a wider brim, as the reference's.

#### Verified

- `check-parse`, `audit-source` (A 229, B and C 0), `audit-dom`,
  `audit-dead` (688, 0 dead), `audit-comments`, `test-switch-frames`,
  `test-switch-b9`, `test-bluetooth-pairing`: clean.
- The three simulated Peaks above.
- The knight in a studio page and at the Rain Oath in the game; the old
  statue gone, no errors; Orren front, back and his staff in the game.
- Variants 6/6 built, 6/6 booted. Bluetooth smoke passed, r167 in the title.
- Not run: the runtime audit; a real Peak.

#### In the code

- 4.98 MB (−12,687 bytes on r166).
- 3 functions added: `npcBladeFire`, `npcBuildKnight`, `npcPropWizardStaff`.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r166 — faces and figures

**r166 — faces and figures** · 1.66.0 · 2026-10-03 · phase 5, world depth

#### Summary

Faces and figures. Heads redrawn after the owner's reference frames: a round wide skull, a small chin forward, all thirty-two faces repainted with large eyes (iris, pupil, catchlights, lashes, crease), slim brows, a small nose and mouth. One presentation per resident that hair, beard, face and body shape follow. Figures a tenth fuller, broader shoulders, shorter legs, larger heads and hands. Verified: studio and in-game shots against the references; audits; variants 6/6; smoke.

#### Patch notes

**State: r166 / 1.66.0, sealed 2026-10-03 ("Faces and figures").** The
owner, on r165: "do you see what i mean? they're all very skinny and weird
and disproportionate, and the faces gotta be reworked".

**Next:** the owner's look. Still open on the residents: rigid joints (§0d),
and clothes that are painted tubes where the references' are loose and
folded. The Plasma test of r164's pairing fix is still owed.

#### Against the references

The reference videos are still in the session uploads; frames were pulled
with the imageio ffmpeg binary in the scratch Blender venv. The girl in the
blue tartan dress and the pair under the meteors were the measure:

- **Faces.** Theirs: a round, wide skull, cheekbones as wide as the
  temples, a small chin standing forward, large eyes at mid-head with a big
  iris, a dark pupil and catchlights under a heavy lash line, slim brows,
  a small nose, a small mouth close to the chin. Ours: a narrow egg,
  longest chin to crown, narrow slit eyes, a tube of a nose standing off
  the face with its top above the eyes, and a long jaw below the mouth.
  r166: `NPC_HEAD_RINGS` redrawn (wider, rounder, the chin raised and
  forward, a flatter face front); all thirty-two painted faces redrawn
  (`npcFaceTile`): eyes about a sixth wider and far taller, the iris
  filling the eye lid to lid, a pupil, two catchlights, a heavy upper lash
  line with a flick, a lid crease, slim brows well above, a shadow under a
  small nose, a small mouth with a lower lip, shading under the
  cheekbones; the face projection a little lower; the nose small and
  round-tipped, between the eyes.
- **Who they are.** The kit chose hair, beard, face, body shape and dress
  each on its own, so one figure could carry a moustache with long red
  hair and lashes, or a bust with a beard. Every resident now has one
  presentation (`fem` in the look): a hand-made look may say; a beard
  says man, a dress woman, the town-dress trade women; otherwise the seed,
  a little under half women. Hair styles, beards (men only), faces (every
  third, the heavier-lashed, are women's: `NPC_FACES_MEN`), the jaw and the
  body's shape follow it. Wren Halloway, the reference's boy, is
  beardless. This re-rolls every unscripted resident's look.
- **Skinny.** About a tenth fuller for every people and build; the legs of
  humans and long-ears shorter; shoulders broader (the arms' pivots at
  0.19 W, the torso's shoulder line out to meet them); larger hands;
  heads about 5 % larger; the head lower on a fuller neck.
- Also: hair locks are chunkier clumps over a fuller cap, and use only the
  top of the hair tile, so long hair no longer has a pale band across it at
  the shoulders (the sheen stays a ring on the crown); a puffed sleeve has
  no shoulder cap on top of its puff.

Building the residents costs the same: `villager()` 1,237 and 1,156 ms on
r166 against 1,208 ms on r165, same session.

#### Verified

- `check-parse`, `audit-source` (A 229, B and C 0), `audit-dom`,
  `audit-dead` (685, 0 dead), `audit-comments`, `test-switch-frames`,
  `test-switch-b9`, `test-bluetooth-pairing`: clean.
- Studio head close-ups after each pass, against the reference frames; the
  full row r165 against r166; the market lineup and close views in the game.
- Variants 6/6 built, 6/6 booted. Bluetooth smoke passed, r166 in the title.
- Not run: the runtime audit.

#### In the code

- 4.99 MB (+3,924 bytes on r165).
- No functions added or removed.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r165 — facing out

**r165 — facing out** · 1.65.0 · 2026-10-03 · phase 5, world depth

#### Summary

Facing out. Every sleeve, thigh, shin and boot had been built inside out since r159 (lofts written top to bottom face inward); loft now orders its rings. Hands, thumbs, toes, beards, human ears and staff feet end in round domes, not points. Boots follow the shin front, side and back; thighs start inside the hips; shoulder caps lower; necks shorter. Verified: a loft normals test, studio close-ups before and after, in-game lineup, audits, variants 6/6, smoke.

#### Patch notes

**State: r165 / 1.65.0, sealed 2026-10-03 ("Facing out").** The owner, on
r164: "loads better now, push some more npc fixes".

**Next:** the owner's look at the residents; the Plasma test of r164's
pairing fix is still owed. The residents' joints are still rigid pieces
(§0d says what a continuous body would take).

#### What the residents still got wrong

Shot close in a brightly lit studio page built from the kit, front and
three-quarter, the figures had faults that night hid:

- **Half the body was inside out.** `NpcMesh.loft` builds an outward
  surface only from rings written bottom to top. Every sleeve, thigh, shin
  and boot was written from the joint down, so since r159 each was built
  facing inward: normals and winding both reversed. A small test with the
  kit's own code showed it plainly (rings ascending: 39 normals out, 0 in;
  descending: 0 out, 39 in). From outside you saw the far inner wall, lit
  backwards, and whatever was inside showed through it: the leg through
  the boot (the boot looked like a dark band with the stocking showing
  below it), the arm's skin through its sleeve. Much of the flat,
  geometric look was this. `loft` now orders its rings, so a loft faces
  out whichever way it is written.
- **Points.** Every hand, thumb, toe, beard lock, human or gnome ear and
  staff foot narrowed to a point and read as a spike. `tube` takes
  `cap:'round'` (`npcRoundEnds`): an end that closes to nothing becomes a
  dome over its last span. Hair locks, elves' ears, hat tips and feathers
  keep their points. The hand is a fuller mitten with the thumb laid along
  it.
- **Boots cut by the calf.** A boot ring took the shin's side radius only,
  so a calf deeper than it is wide came through the leather in a sawtooth.
  Each boot ring is now the shin's own front, side and back at that height,
  plus the leather.
- **What facing out uncovered:** thighs wider than the hips at the top
  stood off the seat in flaps; they now start inside it. The shin's top
  sits inside the thigh at the knee.
- **Shoulder caps** stood above the sloped shoulder like pads; lower, and
  leaning out with the slope. Their pattern is laid on from above (a check
  wrapped round the cap gathered to a bullseye on top).
- **Necks** looked long on the sloped shoulders: the head stands at
  0.585 T above the hip (was 0.6), on a fuller neck.

Building the residents costs a little more for the domes and the fitted
boots: `villager()` over a boot, in this session's harness, 1,088 and 1,073
ms on r164 against 1,281 and 1,140 ms on r165. One boot read "loaded in 6.0
s · page 0.3 · world 1.9 · people 1.9 · lamps 0.3 · first frame 1.7"
(this session's container runs faster than the last one's; compare within
a session only).

#### Verified

- `check-parse`, `audit-source` (A 229, B and C 0), `audit-dom`,
  `audit-dead` (685, 0 dead), `audit-comments`, `test-switch-frames`,
  `test-switch-b9`, `test-bluetooth-pairing`: clean.
- The loft normals test above, before and after.
- Studio close-ups, ten residents front and three-quarter, before and
  after each fix; head close-ups front and back. The market lineup in the
  game.
- Variants 6/6 built, 6/6 booted. Bluetooth smoke passed, r165 in the title.
- Not run: the runtime audit.

#### In the code

- 4.99 MB (+3,511 bytes on r164).
- 1 function added: `npcRoundEnds`.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r164 — windows pairing

**r164 — windows pairing** · 1.64.0 · 2026-10-02 · phase 5, world depth

#### Summary

Windows pairing. The desktop app's pairing handler had refused every real request since r160: it required the device id to equal the chooser's, but Chromium sends the device's display name. Now it asks "Pair with Peak Pro?". The Puffco panel logs each step of a connection into the status report, and a failed bond is named as the cause. Verified: the pairing test, rebuilt on what Chromium sends, fails on r163 and passes; simulated Peak; audits; variants 6/6; smoke. Not tested on Windows.

#### Patch notes

**State: r164 / 1.64.0, sealed 2026-10-02 ("Windows pairing").** The owner
tested r163 in the portable exe on their RTX 4060 machine: the load "has
definitely improved", the Bluetooth filter works (the Peak was listed), and
the Peak Pro Plasma still would not connect: first "The Peak dropped the
connection while bonding", then, with the Peak flashing blue, "it appears to
not be registering the bond" and "Peak Pro did not answer the limits
request". They also said "under no circumstance should my forty sixty take
that long to load a browser game".

**Next:** the owner's test of r164 on the Plasma, in the desktop app (setup
or portable exe). Windows should now ask "Pair with Peak Pro?"; answer Pair.
If it still fails, the status report ("copy status" in the Puffco panel)
now ends with the connection's own log, step by step; that log is what to
read. Then the residents (§0d) and the load line from the owner's machine.

#### Why the Peak never bonded in the desktop app

Not the Peak and not the protocol: the desktop shell refused every pairing
request. r160's pairing handler answered only a request whose
`details.deviceId` equalled the id the chooser returned. It never does.
Chromium's `WebBluetoothPairingManagerImpl` hands the prompt
`ContainStringForDisplay(device->GetNameForDisplay())`, the device's
display name in Unicode isolation marks, and Electron's
`ElectronBluetoothDelegate::ShowDevicePairPrompt` passes that on as
`deviceId`; the chooser's ids are addresses. Both were read in the sources
(Chromium main, Electron main). So every real pairing request got
`{confirmed: false}` without a dialog, Windows never bonded, and a Peak new
to this computer accepted the connection and then ignored every Lorax
request. The owner's older Peak only ever worked because Windows had bonded
it long before. The pairing test had the same wrong assumption built in (it
passed the chooser's id as `deviceId`), so it passed.

r164:

- `app/main.js`: the handler still answers only this window's own page,
  only after a device was picked in its chooser, and still asks before
  pairing; it no longer compares ids. The dialog names the device ("Pair
  with Peak Pro?", the isolation marks stripped), and the window is brought
  forward first, because the Peak gives up on a bond nobody answers. The
  frame check also accepts the same frame through another wrapper object
  (same process and routing id). Each request's fate (asked, confirmed,
  cancelled, refused and why) is sent to the page.
- `app/preload.js`: `emberBluetooth.onPairing`.
- The Puffco panel: a note while Windows is asking; a log of every step of
  the last connection attempt (chosen, connected, services, bond read and
  its result, Lorax version, listening, limits, unlocked, or where it
  stopped), at the end of the status report. When the bond read failed and
  the Peak then stays silent, the error says Windows did not finish pairing
  and gives the bond read's own error, instead of only that the Peak did
  not answer.
- `tools/test-bluetooth-pairing.js`: details shaped as Chromium and Electron
  send them; asserts a request naming the device is confirmed, the dialog
  names it without isolation marks, the page hears the question and the
  answer, and a foreign frame is still refused without a dialog. Run
  against r163's handler it fails with "Pair accepts a request that names
  the device, as Chromium sends it".

#### On the load

The owner's word, "under no circumstance should my forty sixty take that
long to load a browser game", stands as the target. What is left and known
is in §0d: the residents' build, the mask atlas, and the unlit programs
compiled once per light tier. The load line in the menu (r163) on the
owner's machine is the next number to read.

#### Verified

- `check-parse`, `audit-source` (A 229, B and C 0), `audit-dom`,
  `audit-dead` (684, 0 dead), `audit-comments`, `test-switch-frames`,
  `test-switch-b9`, `test-bluetooth-pairing`: clean.
- A simulated Peak in the harness whose bond read fails with an
  authentication error and which then never answers: the panel reads
  "Windows did not finish pairing with the Peak, so it will not take
  commands: GATT operation failed due to authentication…", and the report's
  log shows each step to the limits timeout. One that bonds: bond read,
  limits, setup, seed, unlock, then the first read, in that order.
- Variants 6/6 built, 6/6 booted. Bluetooth smoke passed, r164 in the title.
- Not run: a real Peak; Windows. The pairing itself happens in Windows and
  can only be seen there.

#### In the code

- 4.98 MB (+3,366 bytes on r163).
- 2 functions added: `logStep`, `notePairing`.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r163 — modelled masses

**r163 — modelled masses** · 1.63.0 · 2026-10-02 · phase 5, world depth

#### Summary

Modelled masses. The residents fuller (thicker, bent arms with shoulder caps, a deeper torso with a posture, calves, bigger hands and feet) with shading painted into their colours; the trades' staffs, spears, shields, mallets, baskets, hammers and the reference roles' staff and bow modelled in the kit instead of primitives. villager() 2.2 s to 1.6-1.7 s over a boot. The game times its own load in the menu. Verified: audits clean; in-game lineup r162 against r163; variants 6/6; smoke.

#### Patch notes

**State: r163 / 1.63.0, sealed 2026-10-02 ("Modelled masses").** The owner,
on r162: "the html file takes forever to load as well" and "start pushing
that npc work" — the residents, which "still sort of look like geometric. I
would like to just have them as like modeled masses or something".

**Next:** the owner's look at the residents, and the load line from their
own machine (menu → Display, under fullscreen; also in the console). Then,
for the residents, one of the two things below that this revision did not
do, whichever the owner's eye says matters more.

#### The residents, as masses

Shot side by side in the game (six market people pinned in a row by the
hearth, r162 against r163) and in a studio page built from the kit alone,
the r159 figures read as mannequins: arms of thin tube hanging dead
straight into the hips, a flat shelf for shoulders, a torso about twice
as wide as it is deep, legs of uniform pipe, and every surface lit evenly.
And the most geometric things in any frame were not bodies at all: the
trades' props were still r158 primitives, five-sided black sticks for
staffs and spears, boxes for a mallet and a basket, an eight-sided disc for
a shield. r163:

- **Fuller forms.** Sleeves about a quarter thicker, swelling at the
  shoulder and biceps, the elbow a little back and the forearm forward, and
  hanging slightly out from the body; a rounded shoulder cap that closes
  the top of every sleeve, so an arm grows out of the shoulder; larger
  hands that follow the forearm. The torso deeper and rounder, with a
  posture (chest forward, shoulder blades and seat back) and a sloped
  trapezius in place of the shelf; a thicker neck. Thighs fuller, a calf in
  every shin, chunkier boots and feet; tall boots' cuffs turned, not
  flared.
- **Shading painted in**, as the PS2-era figures in the references carried
  it in their textures: a surface turned down is darker than one turned up,
  the lower a point stands on the figure the darker, and an arm darkens on
  its inner side toward the armpit. It rides in the colour bytes every
  vertex already has (`NpcMesh(ox, oy, inner)`, `vert`); no attribute and no
  shader change.
- **The props modelled in the kit's own way** (`npcProp*`, "what they
  carry"): a turned staff with a crook and a leather grip, an ash spear with
  a leaf-shaped head and a socket, a round shield with a dome, an iron rim
  and boss painted in the resident's colour, a mallet, a woven basket held
  by its handle, a smith's hammer; and for the reference roles a plain
  pole under the staff's crown and a bow with a tapered limb, a grip and a
  string. Each is centred and sized as the primitive it replaces. The book,
  the pipe and the glowing lantern are unchanged.

What it is not yet: the figures are still rigid segments on the rig, so a
joint is hidden by overlap, not shared by one surface. Two ways on from
here, not started: one continuous body per resident bent by its pivots in
the shader (each resident's pivot matrices in a texture the resident batch
reads, two-bone blending at shoulders, hips and knees), which is what
"modelled masses" most literally means; or heavier stylisation of the
pieces themselves. The owner's look decides.

#### The load

The browser load was measured in stages in the harness (software
rendering, one boot each): page and engine 0.15 s; world 3.1 s, the largest
pieces the city's merge (275 ms), the street graph (207 ms) and the
residents' mask atlas (490 ms); the residents 2.7 s; the lamps' shaders
0.45 s; the first frame 2.1 s. The residents were the largest piece of
script, and two things in the kit made them cost more than they should:
`loft` worked out each Catmull-Rom ring once per vertex instead of once per
row, and the far version is a second full build. The first is fixed. Over
two boots each, `villager()` came to 2,183 and 2,201 ms on r162 and 1,749 and
1,597 ms on r163 (the rigs alone 1,577 and 1,580 against 1,163 and 1,059),
with the fuller figures and modelled props included.

**The game now times its own load** and says where it went: a line in the
menu under Display ("loaded in … s · page · world · people · lamps · first
frame"), the same in the console, and `EMBER.diagnostics().world.loadTimes`.
One harness boot read "loaded in 9.0 s · page 0.5 · world 3.1 · people 2.7 ·
lamps 0.5 · first frame 2.2". The owner's minute was never seen here; this
line is how it will be.

Found and not fixed, for the next session that touches load: this three.js
puts the light counts into every shader program's key, lit or not, so with
three light tiers the unlit materials are compiled three times over for
nothing. Of the 129 programs on one boot, 69 were lit standard materials,
27 basic, 12 points, 18 custom shaders and 3 depth. On Windows each program
is a Direct3D compile. The clean fix is a patch applied by
`tools/build-three.js` (never by hand in the engine block).

#### Verified

- `check-parse`, `audit-source` (A 229 as on r162, B and C 0), `audit-dom`,
  `audit-dead` (682, 0 dead), `audit-comments`, `test-switch-frames`,
  `test-switch-b9`, `test-bluetooth-pairing`: clean.
- In-game screenshots: the market lineup r162 against r163, wide, close and
  side; the reference roles with the new staff and bow.
- Variants 6/6 built, 6/6 booted. Bluetooth smoke passed, r163 in the title.
- Not run: the runtime audit; a Windows launch.

#### In the code

- 4.98 MB (+8,737 bytes on r162).
- 13 functions added: `loadTimes`, `npcPropBasket`, `npcPropBow`, `npcPropHammerHead`, `npcPropHammerShaft`, `npcPropMallet`, `npcPropMesh`, `npcPropPole`, `npcPropShield`, `npcPropSpear`, `npcPropStaff`, `npcShaft`, `reportLoadTime`.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r162 — load time

**r162 — load time** · 1.62.0 · 2026-10-02 · phase 5, world depth

#### Summary

Load time. Every landmark, kit piece and the forest used to warm the shaders of the whole scene, three light tiers each: 68 passes on one boot, 67 after the loader, 16.9 s. Now only the piece that arrived is warmed, and pieces arriving together share a pass: 2 passes, 0.56 s. Verified: audits clean; screenshots after load; variants 6/6. Not measured on Windows.

#### Patch notes

**State: r162 / 1.62.0, sealed 2026-10-02 ("Load time").** The owner, on
r161: "why does it take a full minute to load? this isn't fallout 4". Also,
on the residents: "I do like the direction we're going with the NPCs, but
they still sort of look like geometric. I would like to just have them as
like modeled masses or something" — noted for after this, not started.

**Next:** the owner's launch on Windows, and the Plasma test from r161. Then
the residents as modelled masses rather than assembled shapes.

#### Where the minute went

The shader warm-up. Every landmark, kit piece and the forest is parsed after
the loader has gone, and each one called `warmShaders()`, which compiled the
**whole scene** under each of the three light tiers. On one boot in the
harness (r161): 68 warm-up passes, 67 of them after the loader had gone,
16,872 ms of warm-up in all, 16,355 ms of it after the loader — the game
looking loaded and freezing in 200-300 ms steps behind it. On Windows each
new program is a Direct3D compile on top of that.

r162: a caller passes the piece it just added, and only that piece is
compiled (against the scene's lights, under each tier); pieces that arrive
in the same moment are warmed together on the next tick. With no piece (the
boot, a variant's `EMBER.warmShaders()`) the whole scene is. Same harness:
**2 passes, 556 ms in all, 132 ms of it after the loader.** Programs at the
end: 129 (r161: 131); the two left over compile the first time they are
drawn.

The harness cannot show what that is worth on a real GPU: under software
rendering each frame takes about 5 s, so long tasks after the loader came to
about 121-122 s on both builds. `loop()` itself was 4.2 s of that, over 22
frames. Not measured on Windows. The portable `.exe` still unpacks itself on
every launch (r161 §0f); the setup `.exe` does not.

#### Verified

- `check-parse`, `audit-source` (B and C 0), `audit-dom`, `audit-dead`
  (669, 0 dead), `audit-comments`, `test-switch-frames`, `test-switch-b9`:
  clean.
- Screenshots after load, at the gate and in the citadel: the kit, lamps,
  landmarks (56) and sky all drawn; 0 errors.
- Variants 6/6 built, 6/6 booted.
- Bluetooth smoke: r162 passed 2 of 4 runs, r161 1 of 3 in the same
  container; every failure was the software GPU process exiting (a lost
  context or a timeout), on both builds.
- Not run: the runtime audit; a Windows launch.

#### In the code

- 4.97 MB (+1,291 bytes on r161).
- 1 function added: `warmTiers`.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r161 — peak pro plasma

**r161 — peak pro plasma** · 1.61.0 · 2026-10-02 · phase 5, world depth

#### Summary

Peak Pro Plasma. A Peak never bonded with this computer is bonded before Lorax (one PUP or SiLabs version read, as puff.social does), the limits are asked for before the access seed, and a request with no answer names itself. The device list shows Puffco devices only (services, manufacturer id 3075, Peak/Puffco names, address prefixes), with a box to show everything. Verified: audits clean; a simulated unbonded Peak times out on r160 and completes the handshake on r161; smoke clean (r161 in the title). Not tested on a real Plasma.

#### Patch notes

**State: r161 / 1.61.0, sealed 2026-10-02 ("Peak Pro Plasma").** The owner,
on r160: "it still will not connect … lorax connection times out every
single time", on a Peak Pro Plasma bought recently, and asked whether the
code only connects to the original Peak Pro; also for Bluetooth filtering
("I don't need to see TVs and stuff"), and about long load times.

**Next:** the owner's test on the Plasma, desktop app and Chrome both. If it
still times out, the error now names the request the Peak did not answer;
that is where to look.

#### Why a new Peak timed out

A Peak that has never bonded with the computer accepts the connection, the
version read and the reply subscription, then never answers a Lorax request.
The connect flow (written against the owner's older Peak, bonded with this
computer long before) deliberately did not read anything that would start a
bond — "Do not read PUP … either action can make the device buzz and
re-enter pairing mode repeatedly" — so on the new Plasma the setup request
and then the access-seed request went unanswered, and the seed's 5 s timeout
was the error the owner saw every time. puff.social, whose Lorax client this
one follows, reads the PUP app version (or, without PUP, the SiLabs version)
before anything else, commented "This triggers pairing on lorax", then asks
for the limits (`GET_LIMITS`, 0x02) before the access seed. r161 does the
same: the PUP and SiLabs services are requested, one version read starts the
bond, the limits come first, and a request that gets no answer now says
which request it was. Nothing written to the device changed.

Shown with a simulated Peak in the harness that ignores every request until
its PUP version has been read: on r160 the setup request and the seed went
unanswered (the owner's failure); on r161 the bond read came first and the
limits, setup, seed and unlock requests all followed. That proves the order,
not the device: the simulation is built on what puff.social does, and no
Plasma was available here.

#### Only Puffco devices in the list

The device request filters for Puffco now: any device advertising the
Lorax, legacy, PUP or SiLabs service, Puffco's Bluetooth manufacturer id
(3075), a name starting Peak or Puffco, or one still named by its address
with one of the prefixes puff.social lists for Puffco devices (what an
unrenamed Peak advertises). A box under Connect, "show every nearby
Bluetooth device", lists everything, for a Peak renamed past all of those.

#### Load time

Timed in the harness with marks at every world stream: the boot script
finishes at 6.3 s on r158 and 7.2 s on r161 (software rendering; the
residents' kit is most of the second). That is not the "crazy" load the
owner saw. The portable `.exe` unpacks its whole app (about 100 MB) into a
temporary folder on every launch, which the installed version does not; the
setup `.exe` is the one to use day to day. Not measured on Windows.

#### Verified

- `check-parse`, `audit-source` (B and C 0), `audit-dom`, `audit-dead`
  (668, 0 dead), `audit-comments`, `test-switch-frames`, `test-switch-b9`:
  clean.
- The simulated Peak, r160 against r161, as above; the request options
  carry 105 filters and the four services.
- Smoke: game booted, bridge, chooser installed, `requestDevice` settles,
  "Emberwatch — r161".
- Variants 6/6 built, 6/6 booted.
- Not run: the runtime audit; a real Peak.

#### In the code

- 4.97 MB (+3,522 bytes on r160).
- No functions added or removed.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r160 — bluetooth pairing

**r160 — bluetooth pairing** · 1.60.0 · 2026-10-02 · phase 5, world depth

#### Summary

Bluetooth pairing. Windows/Linux native pairing confirmation and PIN comparison for the selected device; cancel, dialog failure and window closure settle callbacks. PIN-entry devices are directed to system settings first. Corrected the false file:// Bluetooth claim in docs and all release notes. Physical-device Windows test still required.

#### Patch notes

**State: r160 / 1.60.0, sealed 2026-10-02 ("Bluetooth pairing").** The owner
reported that the desktop Bluetooth connection hangs while the local HTML
connects in Chrome. This revision implements the missing pairing handler
and corrects the inaccurate documentation about `file://`.

#### Bluetooth pairing

The existing in-game chooser already releases pointer lock and answers the
device-selection callback. The desktop main process lacked the separate
Windows/Linux pairing handler. Electron's session API documentation says
pairing requiring additional validation is automatically cancelled without
it; this is a plausible missing step, not a diagnosis proven on the device.

The handler is registered only when the platform exposes the API. It checks
the initiating frame and selected device, then uses a native dialog to ask
for confirmation or display a PIN to compare. Cancel is the default choice.
Requests settle once even if a dialog fails, another pairing request arrives
or the window closes. Devices requiring PIN entry are told to pair in system
Bluetooth settings and reconnect; no PIN is guessed. macOS handles pairing
itself. The renderer's BLE commands and device-write paths are unchanged.

#### Documentation and release

Chrome can use Web Bluetooth from a local HTML file on supported systems;
the owner already does. The README, catalog, architecture/handoff docs,
main-process comments and harness comments now say this accurately. The
release-note generator corrects the same false claim in every release's
"Play it" text. The desktop app's stable origin, fetch/CORS support and
custom discovery/pairing prompts remain useful.

The package and lockfile are stamped 1.60.0, the desktop title and renderer
diagnostics r160. The archive is `emberwatch_3_r160-bluetooth-pairing.html`;
it must remain byte-identical to the live renderer. Six variants use r160.
The Windows release workflow builds the setup and portable executables.

#### Verified

- Parse, source (sections B/C zero), DOM, dead-code and comment audits passed;
  the captured Switch-frame and b9 tests passed. The renderer differs from
  the r159 archive only in its two revision stamps; the r160 archive is
  byte-identical to the live renderer, and shipped archives were not edited.
- `node tools/test-bluetooth-pairing.js` passed confirmation, PIN display,
  cancellation, dialog failure, frame/device scope, overlapping requests,
  window closure and API-unavailable platform checks without device writes.
- Electron 43.4.1 desktop smoke: r160 in the title and diagnostics, secure
  context, Bluetooth API, preload bridge, WebGL, game boot and chooser present.
  A real request rejected with `NotFoundError` on this adapter-less Linux host
  rather than hanging; this does not test physical pairing.
- `tools/smoke-bluetooth.js` loaded the real app/main/preload/renderer and
  passed synthetic chooser selection/cancellation and pairing confirmation.
  The actual session handler was registered, and the WebGL context stayed
  healthy. The chooser screenshot was inspected. Discovery and dialog
  answers were simulated; no radio, GATT connection or device writes occurred.
- Variants built 6/6 and `node tools/check-variants.js` booted/reported 6/6,
  all at r160. Package and lockfile both read 1.60.0. Release generation found
  148 unique revisions with notes; publishing dry-run built the history.
- Windows setup and portable builds are produced by the release workflow
  after the source push. That job now uses Node 24 and runs the audits,
  including the pairing tests, before packaging.

**Next:** install r160 on Windows, put the device in pairing mode, close any
other app connected to it, and retry Connect. Check the pairing prompt and
that GATT/services and telemetry become available. Repeat with an existing
bond and with Cancel. No physical device or Windows Bluetooth adapter is
available in this cloud environment, so the reported hang is not yet proven
resolved. The next city/NPC work remains the r159 handoff below.

#### In the code

- 4.97 MB (+7 bytes on r159).
- No functions added or removed.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r159 — the people

**r159 — the people** · 1.59.0 · 2026-10-02 · phase 5, world depth

#### Summary

the people. Every resident rebuilt from a kit (NPC KIT in index.html): a mask atlas drawn at load (29 patterns and 32 painted faces), lofted and tubed surfaces with pattern coordinates, colours in the vertices, one material; a look per resident from their name, people and trade, and hand-made looks for the characters in the owner's reference videos; knees, used by the walk and the poses; a far version built at low detail. The hooded watcher and the two Skywatch companions are kit people too; the shrine's stoup moved off the paving. Verified: parse/audit/dead/comments clean; lineup, walk, pose, at-home and posed-figure shots; frame cost against r158 at six standpoints; 6/6 variants built and booted; smoke clean (r159 in the title, road obstructions 0). The runtime audit and the captures were stopped unfinished, at the owner's word to push.

#### Patch notes

**State: r159 / 1.59.0, sealed 2026-10-02 ("the people").** The owner
sent two reference videos (AI video, "think of ps2/xbox era rpg … if you
want to copy, copy") and asked for the residents to look "less like
planned/generated geometry and more unique per npc". r159 rebuilds every
resident from a kit of modelled, patterned parts, gives each one a look of
their own, and puts knees in their legs.

**Next:** people in the halls of an evening (nobody sits at the hall
tables yet). The kit can do more than it is asked to: the reference
frames also have scarves worn over the mouth, shawls, wide sleeves on the
long-ears, and carried things (baskets, a lantern on a pole) that are
still the old primitives. A middle level of detail between the near rig
and the far version, if the frame cost below ever matters on real
hardware. Then the towers of the Moon Archive and the Northwatch Guild,
and stairs up to the outer wall's walk. The Windows installers for
r143–r158 have not been built; r159's is on its release, built by the
release workflow on GitHub's Windows runner.

#### What the references asked for

Frames were pulled from both videos with ffmpeg (imageio-ffmpeg in the
Blender venv) and looked at side by side with the r158 lineup. The r158
residents were five- to eight-sided primitives in flat colours — a
cylinder torso, a sphere head with box eyes, cylinder limbs — and four
hundred of them read as one doll in eight costumes. The reference people
are PS2/Xbox-era RPG characters: tartan shirts and dresses, knit,
striped stockings, frilled white dresses with puffed sleeves, witch hats
with bent tips, round glasses, elf ears, chunky locks of hair with a
lighter band, faces painted on — eyes, brows, a mouth — and every one of
them different.

#### The kit

`// >>> NPC KIT` in `index.html`, between the villagers' materials and
`mergeTinted`. Nothing is loaded from a file:

- **One mask atlas**, drawn on a canvas at load: 1024², eight by eight
  tiles of 128. Twenty-nine patterns and a plain tile (tartan, dark tartan, gingham, windowpane,
  stripe, thin stripe, pinstripe, knit, cable, linen, leather, fleece,
  quilt, lace, dots, floral, twill, patch, a hem band, two hairs, wood,
  metal, chain, scale, fur, candy, an emblem, feather) and thirty-two
  faces. Each tile is a mask in three channels: R takes the resident's
  second colour, G darkens, B lightens to a pale ivory. A tartan is red
  where the mask says "second colour" and shadowed where the threads
  cross; a face is skin with the eyes, brows, mouth, freckles or a scar
  drawn into it.
- **Surfaces lofted from rings and tubes** (`NpcMesh`: `surf`, `loft`,
  `tube`), smooth-shaded, with pattern coordinates in metres so a check
  is the same size on a sleeve as on a back. Torso and skirt are lofts
  through Catmull-Rom rings; collars, frills, hems, aprons, vests, belts
  with buckles, cuirasses, tabards, cloaks with hoods, scarves, satchels
  and wings hang on it. The head is a loft too, with the face projected
  onto its front, a nose, and human, gnome or elf ears; hair is a cap
  plus locks (tubes that taper), in twelve styles, with buns and braids;
  beards in four; hats in ten (the witch's has its bent tip); glasses.
- **Colours ride in the vertices** as sRGB bytes, two per vertex, with a
  tile and the pattern coordinates; the shader (`NPC_KIT_MAT`,
  `onBeforeCompile` on the colour chunk) decodes them and samples the
  atlas. One material and one atlas serve every resident, so the resident
  batch is still one draw call — indexed now, where it was not.
- **A look per resident** (`npcKitLook`), seeded from their name: their
  people set the proportions (gnomes short-legged and big-headed,
  long-ears tall and narrow, stonekin broad), their trade the outfit, and
  the seed everything else — face, skin and eye colour, hair style and
  colour, beard, pattern and colours of every garment, hat, glasses,
  boots, elder or not. The visual canon's style tags keep their meaning:
  glasses, long locks, banded socks, moon-pale cuffs, and the rare
  sky-marked resident, whose fins became small wings. A trade still
  decides what is carried.
- **Hand-made looks** (`NPC_KIT_LOOKS`) for the characters the reference
  frames show: Wren Halloway in a tartan shirt and a witch's hat; Lysa
  Star-Eyed, the winged long-ear in a frilled white dress with round
  glasses and striped stockings; Orren of the Broken Hall, the wizard;
  Corvin Cliffwatch, hooded; Nell Red-Sock; and Barkeep Varn, Archivist
  Lysa, Pilgrim Sorell and Chamberlain Ash as their rooms describe them.

#### Knees, and poses that use them

The rig is the same one every system drives (a head pivot, two arms with
a grip at the palm, two legs) with a knee in each leg: thigh 0.43 and shin
0.49 of the leg length L, under a hip at 0.92 L. In the walk a knee bends
while its leg swings forward and straightens to take the weight. The
reference roles' poses were worked again for two-part legs: sitting on
the ground with a knee drawn up, kneeling with one shin flat behind,
crouching at a blade, running. Indoors, a sitter is lowered by the
difference between the kit's hip and the old figures' 0.54, the height
every seat in the city was placed for. The pipe smoke rises from the kit's
pipe, at the kit's head height.

#### Far away

Each resident's far version (shown past 46 m, hidden again inside 41 m)
is the same look built again at low detail, not the near parts baked
together. A third detail tier (`npcSeg`) was added for it after the first
measurements: about two thirds of the old low-detail segment counts,
fewer hair locks, and no nose, glasses, thumbs or buckles at that range.
Measured over all 374 residents in the game, an average figure is 5,171
triangles near (head 1,996 — the hair is most of it — torso 1,323, shins and
boots 785, arms 747, thighs 320). The far version was 1,698 at the old low
detail and is 1,059 with the new tier. The resident batch holds 4,288 parts,
1,595,510 vertices and 6,987,834 indices; r158's held 4,029 parts and
2,204,136 vertices, not indexed. Triangles drawn, `probe-resident-batch`, r158
→ r159: the north gate 2,133,239 → 2,169,375, the market 1,282,709 →
1,363,693, the market looking back 651,383 → 712,289. Frame cost in software
WebGL at the six standpoints of the city frame-cost probe, one run each, median
of 30 frames, r158 → r159: the Cinder Market 3,775.8 → 4,017.5 ms, the north
avenue 4,063.4 → 4,365.3, a west-ward street 3,191.7 → 3,238.5, over the roofs
2,810.8 → 2,918.4, the belfry 3,337.4 → 3,397.8, outside the north gate 974.7 →
1,021.0. Software rendering is only good for comparison; nothing was
measured on a GPU.

#### The posed figures

The hooded watcher on the Lowmere prow and the two companions on the
Skywatch knoll were modelled figures in one flat colour. They are
kit people now (`placePosedFigures`): the hooded watcher standing in a
cloak to the boots, and on the knoll a winged long-ear in a pale dress
hugging her knees and a woman in a witch's hat leaning back on her hands,
both looking up at the moon. The knoll pair sat 0.8 m nearer the edge
before; out there the crown has begun to fall away and a seated figure's
legs floated over the slope, so they sit further in. The two models are
no longer in the page (`tools/assets/hooded-watcher.py` and its `.glb`
files stay, as history).

#### Also

- The Pilgrim Shrine's stoup is 1.8 m further in (r158's audit found its
  collider on the street's paving): the model and its collider.
- The resident batch is named (`resident-batch`). `probe-resident-batch`
  took "the" BatchedMesh in the scene, which since r153 is a street
  cell, and threw; it asks by name now.
- The first run in the game showed pale skins going grey under the
  cobalt night; the palette was warmed.

#### Every revision released

After the seal the owner asked for every revision to be published as a
downloadable GitHub version with its commits and patch notes, and for a
project overview.

- `releases/build-notes.js` writes `releases/manifest.json`, a notes file per
  revision (`releases/notes/`) and `CHANGELOG.md`, from the archive, the
  CATALOG timeline, the sessions' sections of this file and its revision
  table. A revision with no written notes gets what can be read off it: its
  name, the caption in its own panel header, its phase, its size, and the
  functions it added and removed against the one before. 147 revisions,
  r04 to r159 — the 145 archived files, and r137 and r139, which were
  never archived but survive in the repository's first commit (the copy at
  its root, and its live game). Versions are given from r132 on, where the
  record has them; dates come from the timeline and the sessions, and the two
  that neither gives are placed between their neighbours.
- `releases/publish.js`, run by `.github/workflows/publish-revisions.yml` on
  GitHub, gives every revision a commit of its own — the game file and its
  notes, the one before as its parent, the owner as author, dated on the
  revision's day — a tag on it, and a release with the game file attached.
  The repository's history begins at r139, so for the revisions before it
  these are the only commits there are; comparing two tags shows what changed.
  It keeps what is already published, so a rerun finishes an interrupted one.
  A second job builds the Windows installer and the portable build for the
  newest revision on GitHub's Windows runner (unsigned) and attaches them to
  its release; the save survives installing over an older version, since every
  version is the same app (`com.emberwatch.app`).
- `README.md` is the overview: what the game is, how to play any revision,
  what is in it, how it is built, the repository, the history.

#### Verified

Read off runs on the sealed file, in the harness (software WebGL, the
standard profile's seed) unless it says otherwise.

- `check-parse`, `audit-comments` (none), `audit-source` (B and C 0),
  `audit-dom`, `audit-dead` (668 functions, 0 dead), `test-switch-frames`,
  `test-switch-b9`: clean.
- The kit in a studio page first (its own figures, faces close up), then in
  the game: a lineup outside the north gate of a resident of every trade and
  people and the place-bound roles, the faces, the far versions at 30 and
  55 m. Pale skins went grey under the cobalt night on the first run; the
  palette was warmed and the lineup taken again.
- Walking: eight residents held walking on the spot, from the side — the
  knee bends through the swing.
- Poses: the fourteen place-bound residents side by side, side-on: sitting
  with a knee drawn up (Corvin lowered 0.721 m), kneeling, crouching,
  running.
- At home: the 65 residents with a home stood at their own doors in the
  still watch, and the game's own shelter code took in all 65 — 20 to sit,
  32 to the hearth, 13 to bed. Shots of each pose from the room and from the
  side: on their stools at the table, crouched at the fire. (The r114
  at-home probe, which waits for residents to walk home, found 2 of 65 home
  after four minutes on r158 as on r159: they walk slowly, not a
  regression.)
- The posed figures from their canon captures and from four sides; the knoll
  pair moved further in twice after looking.
- Not run: the runtime audit and the canon captures. Both were started on
  the sealed file and stopped when the owner asked for the work to be
  pushed. The smoke run's own diagnostics (below) are what there is: no
  error, 374 villagers, road obstructions in the carriageway 0.
- Variants 6/6 built, 6/6 booted. Smoke: game booted, WebGL, bridge,
  chooser installed, `requestDevice` settles, "Emberwatch — r159"; road
  obstructions in the carriageway 0.
- Published: 147 tags and releases, r04 to r159, each with its game file
  and notes (the first workflow run, 9 min 10 s); r159's release also has
  `Emberwatch-1.59.0-setup.exe` (105,554,226 bytes) and
  `Emberwatch-1.59.0-portable.exe` (105,210,732 bytes), built by the
  workflow's Windows job. Not installed and run here (no Windows machine).

#### In the code

- 4.97 MB (+26,192 bytes on r158).
- 37 functions added: `NpcMesh`, `npcBrim`, `npcBuildArm`, `npcBuildBeard`, `npcBuildGlasses`, `npcBuildHair`, `npcBuildHat`, `npcBuildHead`, `npcBuildLeg`, `npcBuildShin`, `npcBuildTorso`, `npcBuildWings`, `npcCap`, `npcDarken`, `npcDims`, `npcFaceTile`, `npcHairLine`, `npcHairLocks`, `npcHash`, `npcHeadShape`, `npcKitGeometry`, `npcKitLod`, `npcKitLook`, `npcKitParts`, `npcKitRig`, `npcLighten`, `npcLock`, `npcMaskAtlas`, `npcMaskTiles`, `npcNoise`, `npcPaint`, `npcRand`, `npcRgb`, `npcSeg`, `npcSleeveRings`, `npcTorsoRings`, `placePosedFigures`.
- 1 function removed: `buildVillagerLod`.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r158 — the last halls

**r158 — the last halls** · 1.58.0 · 2026-10-02 · phase 5, world depth

#### Summary

the last halls. The Drovers' Rest (straw, a joint on the spit, the dog by the fire, the tack wall, the tally board), the Lamplighters' Hall (oil casks and measures, the cans, the board of the rounds), Ferrier's Yard (forge and bellows, a wall of named shoes, the shoeing stall), the Pilgrim Shrine (the offering table, votive racks, kneelers, ribbons, violet lamps as a second asset) and the New Chapel (pale pews, the sign of the hours, the scaffolding before a half-painted mural) fitted out (tools/assets/halls.py); every hall furnished by hand, every hall with its own line on entering. Verified: parse/audit/dead/comments clean; nineteen shots and nineteen standpoints in the five halls; runtime audit against r157, no errors, 102 dialogue branches none broken, road obstructions 1; all captures looked at; 6/6 variants built and booted; smoke clean (r158 in the title).

#### Patch notes

**State: r158 / 1.58.0, sealed 2026-10-02 ("the last halls").** Same
instruction — "update my interiors and whatnot". r158 fits out the five
halls that still had the generic furniture for their kind. Every one of
the fifteen halls built with `interiorHouse` is now furnished by hand
(`FITTED_HALLS`; the Great Hall always was).

**Next:** move the shrine's stoup off the street's paving (below,
"Verified"). Then people in the halls of an evening. Nobody sits at any of these
tables yet; the only residents inside a hall are Barkeep Varn behind his
bar, Pilgrim Sorell in the shrine's aisle and the keepers in their shops.
Then the towers of the Moon Archive and the Northwatch Guild, and stairs
up to the outer wall's walk. The Windows installers for r143–r158 have not
been built.

#### The last five halls

`tools/assets/halls.py`, which borrows the helpers in `taverns.py` (that
script now builds only when it is run, not when it is imported):

- **The Drovers' Rest** (`drovers-rest`, 7,346 triangles) — "straw on the
  floor and the south road at the door" (the city map's line for it).
  Straw strewn over the floor, thickest by the door; a joint on a spit over
  the hearth with a dripping pan under it; a drover's dog asleep on a
  fleece by the fire; the tack wall — three saddles on their brackets,
  bridles and halters on pegs, coils of rope, crooks; a bar of planks on two
  barrels with casks on a rack behind; the tally board, head counted in and
  out in chalk; hams hung from the beam; two long tables with the drovers'
  dinner on them; muddy boots and a bench of fleeces by the door.
- **The Lamplighters' Hall** (`lamplighters-hall`, 6,482) — "where the oil
  is measured out and the rounds are set". Three oil casks on a cradle,
  taps over a drip tray, a shelf of copper and brass measures and funnels;
  the guild's banner with its lamp; a row of oil cans for every lamplighter,
  each with a name under it; the board of the rounds — the city as rings, a
  pin for every lamp, a coloured thread for every round, and one thread
  that runs off the board; the poles with their hooks and wick-lighters; a
  ladder; the wick bench with spools, scissors, glass chimneys and a lantern
  in pieces; a table of lanterns, two of them lit; the clerk's desk by the
  door.
- **Ferrier's Yard** (`ferriers-yard`, 7,144) — "iron, hooves and an
  argument, most watches". The forge, its brick hearth, hood and chimney;
  the bellows on their lever; the quench tub and the coal bin; the anvil on
  its stump with a shoe cooling on it; a rack of tongs and hammers; a wall
  of shoes, rows of them, the horse's name chalked over each; the shoeing
  stall with a blanket over its rail and a hoof stand; a barrel of shoes,
  nail sacks and a cart wheel; and by the door the argument's table — two
  stools set square to each other, two tankards, a price on a slate struck
  out and written again.
- **The Pilgrim Shrine** (`pilgrim-shrine`, 3,470, and
  `pilgrim-shrine-violet`, 288) — "an offering table and a little violet
  quiet". The offering table on two stone steps under a violet cloth, and
  what people have left on it: candles, folded notes, coins, bowls, sprigs,
  little carved things, a child's shoe; over it a pale moon on a violet
  roundel; votive racks either side; kneelers either side of an aisle kept
  clear for Pilgrim Sorell; prayer ribbons of every colour on a rail; staffs
  and gourds; a shelf of tokens; the stoup by the door. The violet lamps are
  a second asset: a model takes one glow colour, and the candles want warm.
- **The New Chapel** (`new-chapel`, 2,934) — "newer than the city it stands
  in, and it shows". Pews of pale new wood in two blocks of five; the altar
  on its step under the sign of the hours (the Cathedral of Hours' twelve
  marks and two hands); tall candle stands; the pulpit; the font by the
  door; an iron crown of candles. And what is not finished: scaffolding up
  the left wall before a mural sketched in charcoal and painted as far as
  the shoulders — paint pots and a jar of brushes on the boards — pews not
  yet set, stacked by the wall, sawhorses with a plank and a saw,
  something under a sheet, buckets.

Each has colliders from the script's numbers, a fire or candle light, and
one thing to look at: the dog, the rounds, the shoes, the offerings, the
mural. Six halls had no line in `INTERIOR_PURPOSES` and were entered as "a
room with its own small routine"; they have their own now (the Cold Assay
and the Wayhouse among them).

The New Chapel's first light hung a metre from the altar cloth and burned
it white in the first shots; it hangs over the step now.

#### Verified

Read off runs on the sealed file, in the harness (software WebGL, the
standard profile's seed) unless it says otherwise.

- `check-parse`, `audit-comments` (none), `audit-source` (B and C 0; section
  A gains the six asset markers and comment words), `audit-dom`,
  `audit-dead` (632 functions, 0 dead), `test-switch-frames`,
  `test-switch-b9`: clean.
- The models from three sides each (Blender previews); after them the
  Drovers' bridles were made smaller and the chapel lost three plaster
  patches that read as blank notices, and the shots in the game are of the
  changed models. In the game, nineteen shots across the five halls, and
  the chapel's two again after its light moved; the entry toast names each
  hall's own line.
- Nineteen standpoints across the five halls, each held without the player
  being moved. At the dog, the rounds, the shoes, the offerings and the
  mural, E offers each; in the shrine's aisle, E offers talk with Pilgrim
  Sorell, who stood at his post through the probe.
- Runtime audit, r157 → r158: errors 0 → 0; villagers 374 → 374;
  draw calls 467 → 472; triangles 2,112,097 → 2,133,239; colliders 11,689
  → 11,619; doors 202 → 202; dialogue 17 wards / 102 branches, none
  failed; tries that failed before one opened: none; unreachable
  interactions: none; road obstructions in the carriageway 0 → 1,
  intruding 231 → 231. The one in the carriageway is the shrine's new
  stoup, at (98.6, 58.2), 1.3 m inside its front wall: the paving of the
  street before the shrine runs into the building, and the stoup's collider
  stands on it. Nobody walks or drives there, but the count is meant to be
  0. On a copy of the file with the stoup 1.8 m further in, the boot found
  no obstruction; r158 was archived by then, so the move is r159's.
- All 15 captures looked at.
- Variants 6/6 built, 6/6 booted. Smoke: game booted, WebGL, bridge,
  chooser installed, `requestDevice` settles, "Emberwatch — r158".
- Not run: `npm run dist` (no Windows toolchain here).

#### In the code

- 4.94 MB (+549,515 bytes on r157).
- 5 functions added: `placeDroversRest`, `placeFerriersYard`, `placeLamplightersHall`, `placeNewChapel`, `placePilgrimShrine`.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r157 — the taverns

**r157 — the taverns** · 1.57.0 · 2026-10-01 · phase 5, world depth

#### Summary

the taverns. The Cinder and Keg (bar, keg rack, hearth nook, a curtained stage, round tables, the regulars' long table), the Southgate Rest (boots drying at the hearth, the pack rail, the keeper's desk, stairs to the rooms), the Gilded Finch (booths, the musician's nook, the late-night room, the finch in its cage) and the Wayhouse (stew pot, the baker's bread, long tables, pallets, the alms box) fitted out (tools/assets/taverns.py), one thing to look at in each. Residents of the wild places with no house keep their posts through the still watch; Merrin Vale no longer spawns inside the Cinder and Keg. Verified: parse/audit/dead/ comments clean; nineteen shots twice and twenty standpoints in the taverns; the wild places in the still watch; runtime audit against r156, no errors, 102 dialogue branches none broken, road obstructions 0; all captures looked at; 6/6 variants built and booted; smoke clean (r157 in the title).

#### Patch notes

**State: r157 / 1.57.0, sealed 2026-10-01 ("the taverns").** Same
instruction — "update my interiors and whatnot". r157 fits out the four
taverns, keeps the wild places' residents at their posts through the still
hours, and gets Merrin Vale out of the Cinder and Keg.

**Next:** the five halls that still have the generic furniture for their
kind — the Drovers' Rest (a fifth tavern, in the new quarter south of the
city), the Lamplighters' Hall and Ferrier's Yard (guilds), the Pilgrim
Shrine and the New Chapel; then people in the taverns of an evening —
nobody sits at any of these tables yet, and Barkeep Varn is the only one
behind a bar. The
towers of the Moon Archive and the Northwatch Guild, and stairs up to the
outer wall's walk, are still to do. The Windows installers for r143–r157
have not been built.

#### The taverns

Each of the four was the same room: a bar slab across the middle, two
blocks for tables, a stone drum, a hearth, a rug, and the storeroom
filler's chests and barrels round the walls; the Gilded Finch's centrepiece
was a glowing violet block on a counter by the door. `tools/assets/taverns.py`
models each after what `INTERIOR_PURPOSES` says it is for:

- **The Cinder and Keg** (`cinder-keg`, 13,580 triangles) — "a warm hearth,
  a small stage, and tables meant for lingering". The bar runs across the
  room with Barkeep Varn behind it, where he has always stood; behind him
  the keg rack, two tiers of casks with taps, the back-bar shelves of
  bottles, two chalkboards and the keg's end carved with a flame. A hearth
  nook in the back left with two armchairs, a low table and a rug; a stage
  in the back right with a curtain, a lute on a stool, a drum, a music
  stand and candle footlights; round tables with stools; the regulars'
  long table on the left wall with a settle, a game left half-played and a
  shelf of plates over it; barrel tables and a dartboard on the right;
  cloaks on pegs by the door; two cartwheel chandeliers.
- **The Southgate Rest** (`southgate-rest`, 5,036) — "a travel-worn hearth
  and a quiet place to set down a pack". A big hearth with a pot on its
  crane, three odd pairs of boots drying before it and socks on a line
  under the mantel, two settles facing in; the pack rail with packs,
  bedrolls and hats, walking staffs, a bench with a pack set down, a
  painted map of the south road; pallets in the back corner; the keeper's
  desk with the ledger open, a bell and the board of room keys; stairs up
  the right wall to a landing and the door to the rooms; a long table laid
  with bowls and bread; lanterns for the road on hooks by the door.
- **The Gilded Finch** (`gilded-finch`, 10,762) — "soft booths, a
  musician's nook, and a late-night room". Panelled to dado height with a
  gilt rail. The musician's nook on a half-round dais under a gilt arch,
  a plum curtain behind, a harp, a viol on its stand, a stool, a music
  stand and two tall candle stands; six booths down the walls with candles
  under glass and pictures over them; the late-night room in the back left
  behind a partition and a drawn curtain — floor cushions, a low table, a
  lamp, a bottle and two glasses; a small polished bar with a mirror and
  shelves of good bottles; small tables with armchairs facing; the finch
  in its gilt cage over the middle of the room; a gilt chandelier.
- **The Wayhouse** (`wayhouse`, 6,132) — "first roof inside the new wall,
  and it knows it". The hearth with the stew pot on its crane and bowls
  stacked by it, a datestone over the mantel with the new wall cut in it,
  logs stacked beside; the serving table along the back wall with the
  baker's bread in baskets (a baker's own line: "whatever is left by the
  last goes to the Wayhouse"), soup, bowls and a cask; two long tables laid with
  bowls, spoons and bread; pallets down the right wall with a shelf of
  folded blankets; a rack of cloaks on the left under a carved board, sacks
  of meal; the alms box on its post by the door.

The generic tavern pieces and the filler skip all four (`FITTED_HALLS`).
Each has colliders from the script's numbers, a fire light (the Finch: its
chandelier and the late-night room's lamp), and one thing to look at:
the empty stage, the drying boots, the finch (who answers with three
notes), the alms box.

#### The wild places keep their residents at night

r156 found that a resident with no house to go to went "indoors" in the
still watch where they stood: made invisible and flagged indoors, and
offered for talk only from inside a home they do not have. Out past the
wall that was a lantern keeper vanishing from her grove and a skywatcher
from the knoll in the hours they are there for. `updateShelter` now leaves
a wild or canon-place resident with no dwelling and no door to keep the
dark at their post. Residents of the wild places who do have a house — in
Lowmere — still go in.

#### Merrin Vale

Merrin Vale, who walks the Cinder Market's round, spawned at (47, 111):
inside the Cinder and Keg's walls. She never got out — in r156 she stood
at the same spot for the whole of a 24-second probe — and in r157's first shots she
was standing in front of the stage like part of the furniture. She starts
on the corner of her round now.

#### Verified

Read off runs on the sealed file, in the harness (software WebGL, the
standard profile's seed) unless it says otherwise.

- `check-parse`, `audit-comments` (none), `audit-source` (B and C 0; section
  A gains the four asset markers and comment words), `audit-dom`,
  `audit-dead` (627 functions, 0 dead), `test-switch-frames`,
  `test-switch-b9`: clean.
- The models from three or four sides each (Blender previews). In the game,
  nineteen shots across the four taverns — from each door, the hearths, the
  stage, the bar from both sides, the stairs, the nook, the late-night room
  from outside and in, the booths, the serving table, the pallets, the alms
  box — looked at, then again after the fixes below.
- Twenty standpoints across the four taverns, each held without the player
  being moved, after two fixes: the Finch's first left-hand booth stood
  across the approach to the late-night room's doorway (the booths moved
  toward the front and the doorway 0.9 m east), and a point first chosen
  before the Keg's stage stood in its step. At the bar E offers "talk with
  Barkeep Varn"; at each of the four new things to look at, E offers it.
- The still watch: Iselde of the Lanterns, Wren Halloway, Orren of the
  Broken Hall, Sister Amery, Tobias Mere and Corvin Cliffwatch visible,
  not indoors, and E offering talk with each; of 71 residents indoors in
  that watch, three are of the wild places (Ada Wellwright, Old Brannoc,
  Maud Millward, of Lowmere, who have houses).
- Merrin Vale: at (27.4, 132.0) and then (22.7, 131.2), walking her round.
- Runtime audit, r156 → r157: errors 0 → 0; villagers 374 → 374;
  draw calls 467 → 467; triangles 2,083,155 → 2,112,097; colliders 11,776
  → 11,689; doors 202 → 202; dialogue 17 wards / 102 branches, none
  failed; tries that failed before one opened: none; unreachable
  interactions: none; road obstructions in the carriageway 0 → 0,
  intruding 231 → 231.
- All 15 captures looked at.
- Variants 6/6 built, 6/6 booted. Smoke: game booted, WebGL, bridge,
  chooser installed, `requestDevice` settles, "Emberwatch — r157".
- Not run: `npm run dist` (no Windows toolchain here).

#### In the code

- 4.42 MB (+701,414 bytes on r156).
- 4 functions added: `placeCinderKeg`, `placeGildedFinch`, `placeSouthgateRest`, `placeWayhouse`.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r156 — the watch houses

**r156 — the watch houses** · 1.56.0 · 2026-10-01 · phase 5, world depth

In its own panel header: *r156 the watch-houses*.

#### Summary

the watch-houses. The Northwatch Guild (planning table under a map of the city, spear racks and shields, armour stands, bunks and a stove, a ladder to the tower) and the Westwall Refuge (workbench and tool board, ward maps, a repair corner, cots, a brazier with benches round it) fitted out (tools/assets/watch.py). Every hall's floor is at the ground: the plinth under the walls had been one solid block 0.55 m high since r145. tools/audit-comments.js lists comments that have swallowed code; the runtime audit walks each ward in the labour watch (the wilds it lost since r152 had gone "indoors" for the still watch) and tries each resident from four sides. Verified: parse/audit/dead/comments clean; both rooms shot and stood in, eight halls shot after the floor fix; runtime audit against r155, no errors, 102 dialogue branches none broken, road obstructions 0; all captures looked at; 6/6 variants built and booted; smoke clean (r156 in the title).

#### Patch notes

**State: r156 / 1.56.0, sealed 2026-10-01 ("the watch-houses").** The
owner's word on r154–r155: the shots "look crazy good" — carry on, update
the interiors. r156 fits out the two guild halls, and finds and fixes why
every hall's furniture had looked low.

**Next:** keep the wild places' residents at their posts through the still
hours (below, "Why the audit kept losing the wilds"); the four taverns (the
Cinder and Keg, the Southgate Rest, the Gilded Finch — whose centrepiece is a
glowing 1.1 m block on a counter by the door — and the Wayhouse), then the
Pilgrim Shrine and the New Chapel. The
Windows installers for r143–r156 have not been built.

#### Every hall's floor stood half a metre up

r145's `hallExterior` laid the halls' plinth course as one solid stone block
the size of the whole hall, 0.55 m high. It had no collider and no surface,
so nobody stood on it: inside every hall the floor you saw was its top, and
everything in the room — the tables, benches, beds, the residents and you —
stood from the ground half a metre below it. Benches vanished into the
floor, tables read as low boards, a brazier showed only its coals, and
residents were cut off at the shin. The first shots of the Westwall Refuge
showed cots as slivers of blanket on the floor, which is how it was found.
The plinth is a course under the walls now, open at the 3 m door; the room's
cobble floor, which itself stood at 0.24 m, is at the ground. Every hall
with an outside — all but the Great Hall — changes, for the better: the
archives' reading tables and desks stand at their height for the first time.

#### Two comments had swallowed code

The Westwall Refuge's old furnishing ended a line with "// the shelf stands
on these" and the next call, `interiorSolid(...)`, ran on after it on the
same line — so it was part of the comment, and the stone table it built had
never existed since r145. `audit-source` had listed `theseinteriorSolid` in
section A all along, among the comment words. And the first form of the
floor fix made the same mistake: a comment added mid-line commented out
every hall's ceiling, which the next shots showed as the roof's underside.
`tools/audit-comments.js` is new: it lists every comment in the gameplay
script holding a call statement with arguments — `name(args);` — which prose
comments never do, and exits 1 if there is one. Run on r155 it finds the Refuge's
line; on r156 it finds nothing. It runs with the others now (§3).

#### The Northwatch Guild

"A planning table, spare gear, and a room for the watch."
`tools/assets/watch.py` builds `northwatch` (4,178 triangles, warm glow):
the planning table under a map of the city — the walls as rings, the four
avenues, wards blocked in, markers in the watch's blue and red — with
candles, dividers and benches either side, a lamp over it; spear racks on the
back wall under the watch's shields, the watch's banner between them over a
chest of spare gear; three armour stands and a rail of cloaks, a bow rack and
an arrow barrel on the left wall; two-tier bunks with footlockers and an
iron stove between them on the right, a ward map, a notice board by the door;
a ladder up to a hatch under the tower that stands on the roof's front
corner; sconces down both walls.

#### The Westwall Refuge

"A workbench, ward maps, and a watchful repair corner." `westwall-refuge`
(3,164 triangles, warm glow): a long workbench with a vise and work on it
under a board of tools; the ward maps on their boards over a map chest; the
repair corner — an anvil on its block, a grindstone, broken spears and
dented shields waiting, a water butt; cots down the left wall with a shelf
of blankets over them; herbs hung to dry from a pole; provisions stacked by
the door; a brazier in the middle of the room with three benches round it
and firewood by it; a table with a lamp; sconces.

Both: colliders from the script's numbers, a small fire light, and the
generic guild slab and the storeroom filler skip them (`FITTED_HALLS`, which
replaces r155's `FITTED_ARCHIVES`). The Scriptorium's long boxes are a box a
bay now, as r155 said they should be.

#### Why the audit kept losing the wilds

`tools/audit-runtime.js` walks every ward's dialogue by teleporting beside a
resident and pressing E. Since r152 it has now and then reported one remote
ward as not opening — the Lantern Grove, in r152's first run and r153's —
and r153 put it down
to the key landing before the game had drawn the player's arrival. r156's
first run lost the Fallen Hall Ruin (Orren of the Broken Hall, on his ledge
over the falls, left the player more than 3 m from him), and a second run of
the dialogue walk alone lost the Lantern Grove instead. Two probes that
teleported beside Orren on r155 and r156 landed the player 1.8 m from him;
on a fresh boot the game offered talk with every one of the residents
concerned at once.

A run that logged each failed try found the cause: Wren Halloway on the
Skywatch Knoll and Iselde of the Lanterns were flagged indoors, standing at
their posts. The walk takes ten minutes and more of game time and a watch is
170 s, so by the time it reached the wilds, which come last, the still watch
had come round, and a resident with no house to go to goes "indoors" where
they stand: hidden, and offered for talk only from inside a home they do not
have. Nothing r156 changed is involved. The audit now walks each ward in the
labour watch, tries each resident from four sides before moving on to the
next (the ledge pushed the player away from two sides of Orren's four), and
reports every failed try with what E was offering.

That a lantern keeper, a skywatcher and the residents of the other wild
places vanish into thin air in the small hours is the game's own fault, not
the audit's; it is left for the next revision.

#### Verified

Read off runs on the sealed file, in the harness (software WebGL, the
standard profile's seed) unless it says otherwise.

- `check-parse`, `audit-comments` (none), `audit-source` (B and C 0; section
  A gains the two asset markers and a comment word, and loses
  `theseinteriorSolid`), `audit-dom`, `audit-dead` (623 functions, 0 dead),
  `test-switch-frames`, `test-switch-b9`: clean.
- Shots looked at: both guild halls from the door, from a back corner, from
  the front corner and close, three times — as first built, after more was
  added, and after the floor fix; eight halls from their doors after it (the
  two guild halls, the Moon Archive, the Scriptorium, the Cinder and Keg —
  that standpoint is outside it — the Southgate Rest, the Pilgrim Shrine, the
  Gilded Finch); the models from two sides each.
- Points stood on in each guild hall: two moved the player, each into a
  piece of furniture (the planning table, the anvil); later, the arrow
  barrel and the provisions.
- Runtime audit, r155 → r156, with the audit as it now stands (its first
  run, before the fix, opened 16 of the 17 wards): errors 0 → 0;
  villagers 374 → 374;
  draw calls 465 → 467; triangles 2,077,629 → 2,083,155; colliders 11,803
  → 11,776; doors 202 → 202; dialogue 17 wards / 102 branches, none
  failed; tries that failed before one opened: none; unreachable
  interactions: none; road obstructions in the
  carriageway 0 → 0, intruding 233 → 231.
- All 15 captures looked at.
- Variants 6/6 built, 6/6 booted. Smoke: game booted, WebGL, bridge,
  chooser installed, `requestDevice` settles, "Emberwatch — r156".
- Not run: `npm run dist` (no Windows toolchain here).

#### In the code

- 3.75 MB (+148,607 bytes on r155).
- 3 functions added: `hallLight`, `placeNorthwatch`, `placeWestwallRefuge`.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r155 — the archives

**r155 — the archives** · 1.55.0 · 2026-10-01 · phase 5, world depth

#### Summary

the archives. The Eastwall Scriptorium (ledger walls, pigeonholes of records, scribes' desks, the great ledger) and the Cold Assay (a beam balance, drawers and jars, something under a sheet, a furnace and crucibles, cold lamps) fitted out (tools/assets/archives.py); the filler skips them. Verified: parse/audit/dead clean; both rooms shot and stood in; runtime audit against r154, no errors, 102 dialogue branches none broken, road obstructions 0; all captures looked at; 6/6 variants built and booted; smoke clean (r155 in the title).

#### Patch notes

**State: r155 / 1.55.0, sealed 2026-10-01 ("the archives").** Same
instruction. r154 fitted out the Moon Archive; the city's two other archive
halls were the same 20 by 16 m room with a rug, a table and the storeroom
filler's chests round the walls. r155 fits them out after what they are for.

**Next:** the taverns, the guild halls and the shrines are still furnished
by the old pieces and the filler; the Northwatch Guild ("a planning table,
spare gear, and a room for the watch") is the obvious next. The towers of
the Moon Archive and the Northwatch Guild; stairs up to the outer wall's
walk. The Windows installers for r143–r155 have not been built.

#### The Eastwall Scriptorium

"Ink-stained desks, tall ledgers, and the eastern wall's records."
`tools/assets/archives.py` builds `scriptorium` (12,404 triangles, warm
glow): ledger cases on the back wall, three bays either side; between them
a cabinet of pigeonholes, each with a rolled record or two showing their
ends, and three more down each side wall; two rows of three scribes' desks —
a slanted top, a ledge with the inkwell, a quill, a page, a candle, a stool
— with a lamp of candles over each row; one desk's page unfinished, the
quill lying across it and a blot; the great ledger open on its stand by the
door. `placeScriptorium()` lays it and its colliders.

The room's one interaction, "read the unfinished page", stood at local
(−2, 1). With the desks in, a body put there touched two of them (a probe
standing there was moved), so it stands in the aisle beside the page now,
at (−1.3, −0.8).

#### The Cold Assay

"They weigh things here that nobody will name." `cold-assay` (5,490
triangles, cool glow): a great beam balance on a stone counter against the
back wall, a little out of true, a dark lump in one pan and a stack of
weights in the other, spare weights by it; two bays of small brass-pulled
drawers and two of shelves of stoppered jars down the right wall; a long
table with something under a sheet, the assay book and an inkwell; an
iron-bound strongbox; two cold lamps hung down the room. `cold-assay-fire`
(236 triangles, fire glow): the assay furnace against the left wall, its
mouth glowing, its flue to the ceiling, and a bench of crucibles, two of
them hot, with tongs. A fire light at the furnace and a cool one under the
lamps. The flue was first brick-red and, a metre from the fire light, read
as a pipe of lava; it is black with soot now.

`FITTED_ARCHIVES` names the three fitted halls; the generic archive pieces
and the storeroom filler skip all three.

#### Verified

Read off runs on the sealed file, in the harness (software WebGL, the
standard profile's seed) unless it says otherwise.

- `check-parse`, `audit-source` (B and C 0; section A's new names are the
  three asset markers and two comment words), `audit-dom`, `audit-dead`
  (620 functions, 0 dead), `test-switch-frames`, `test-switch-b9`: clean.
- Eight points in each room stood on: in the Scriptorium only the old
  interaction point moved the player (it was moved, above); in the Assay only
  a point at the end of the long table, which is the table.
- Shots looked at: each room from the door, from a back corner, from the
  front corner, and close (the page desk with "read the unfinished page"
  offered; the furnace and the balance); the models from two sides each.
- Runtime audit, r154 → r155: errors 0 → 0; villagers 374 → 374;
  draw calls 462 → 465; triangles 2,061,303 → 2,077,629; colliders 11,889
  → 11,803; doors 202 → 202; dialogue 17 wards / 102 branches, none
  failed; unreachable interactions: none; road obstructions in the
  carriageway 0 → 0, intruding 231 → 233 — the two new ones are the
  Scriptorium's back-left ledger cases and its left pigeonholes, each laid as
  one long box inside the room; the audit measures a box by its bounding
  circle, and theirs reach a street past the hall's wall. Next time that
  room is touched they should be a box a bay.
- All 15 captures looked at.
- Variants 6/6 built, 6/6 booted. Smoke: game booted, WebGL, bridge,
  chooser installed, `requestDevice` settles, "Emberwatch — r155".
- Not run: `npm run dist` (no Windows toolchain here).

#### In the code

- 3.61 MB (+358,128 bytes on r154).
- 2 functions added: `placeColdAssay`, `placeScriptorium`.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r154 — the moon archive

**r154 — the moon archive** · 1.54.0 · 2026-10-01 · phase 5, world depth

#### Summary

the Moon Archive. The city's library fitted out (tools/assets/moon-archive.py): bookcases full to the cornice, a rolling ladder, a map chest under a round moon window, reading tables with candles and open books, hanging lamps, a lectern, a globe, and the archive's instrument, a moon in brass rings. The storeroom filler skips the room. Verified: parse/audit/dead clean; the room shot from six places; the corners stood on; runtime audit against r153, no errors, 102 dialogue branches none broken, road obstructions 0; all captures looked at; 6/6 variants built and booted; smoke clean (r154 in the title).

#### Patch notes

**State: r154 / 1.54.0, sealed 2026-10-01 ("the Moon Archive").** Same
instruction. With the city culled (r153) there is room to model rooms
properly, and the Moon Archive — the city's library, whose archivist tells
you it "remembers names the city has lost" — was a 20 by 16 m hall holding a
rug, two plain shelves, a table and a stone block with a glowing top.

**Next:** the Eastwall Scriptorium and the Cold Assay are archives too, and
still the old furnishing; the library model's bookcases would suit both.
The towers of the Moon Archive and the Northwatch Guild; stairs up to the
outer wall's walk. The Windows installers for r143–r154 have not been built.

#### A library

`tools/assets/moon-archive.py` builds two models laid at the room's middle
by `placeMoonArchive()`:

- `moon-archive` (10,680 triangles, warm glow): bookcases full to the
  cornice — three bays either side of the back wall's window, four down each
  side wall, the door end left clear — every shelf laid book by book in runs
  of one binding, a gap now and then, the odd one leaning; a rolling ladder
  on its brass rail; a map chest with scrolls under the window; two long
  reading tables down the room with their benches, candles, open books and
  a stack; a lamp of candles hung over each; a lectern with the register on
  it and a celestial globe either side of the instrument.
- `moon-archive-moon` (1,100 triangles, cool glow): the round window of
  moon-glass in a stone ring with lead tracery, and the archive's
  instrument where the old block stood — a pale moon in three brass rings on
  a stone plinth, a soft blue lamp over it.

The colliders are the script's numbers. The archivist's place (local 0, 1)
and the shelves she reads at (0, −2.5) are clear; the instrument's
interaction ("touch the archive instrument") is where it was, 0.6 m from the
new moon.

Two things found on the way. The first book pass was 14,760 triangles and
packed to 202 KB, over `inline-glb`'s 200 KB limit; runs of two to four
volumes of a binding brought it to 146 KB. And the moon-glass, written
glowing at 0.88, burnt the instrument and the window to white under the
bloom; it glows at 0.45 now.

#### The room filler leaves it alone

`dressInterior` fills every hall's free floor and walls with what a
storeroom holds — chests, barrels, sacks, crates, racks, stools — by a
seeded hand of its own. In the library it set four chests a metre and a half
in front of the back bookcases, barrels against the side ones and a stool by
the lectern; and probes teleported into the archive's corners were thrown
out of the building, because they landed inside a chest's collider (the
same happened on r153, before the fit-out). The Moon Archive is furnished
by hand now and the filler skips it; it draws from its own generator, so
nothing else in the city moves. `EMBER.collidersAt(x, z, reach)` is new: what
a probe standing there would touch, and whether it blocks.

Also: the comment over `dressPoints` described r107's single merged mesh;
it says what r153 made it.

#### Verified

Read off runs on the sealed file, in the harness (software WebGL, the
standard profile's seed) unless it says otherwise.

- `check-parse`, `audit-source` (B and C 0; section A's new names are the two
  asset markers and a comment word), `audit-dom`, `audit-dead` (618
  functions, 0 dead), `test-switch-frames`, `test-switch-b9`: clean.
- Eight points in the room stood on, door to corners: none moves the player
  now (on r153, two put them outside the building).
- Shots looked at: the room from the door, from the back corner, the
  instrument close, the window, a side bookcase close, the tables — before
  and after the glass was toned down; the archivist at her place with "talk
  with Archivist Lysa" and "touch the archive instrument" both offered.
- Runtime audit, r153 → r154: errors 0 → 0; villagers 374 → 374;
  draw calls 460 → 462; triangles 2,050,711 → 2,061,303; colliders 11,939
  → 11,889 (the filler's and the old shelves' gone, the library's ten
  in); doors 202 → 202; dialogue 17 wards / 102 branches, none failed;
  road obstructions in the carriageway 0 → 0, intruding 231 → 231.
- All 15 captures looked at.
- Variants 6/6 built, 6/6 booted. Smoke: game booted, WebGL, bridge,
  chooser installed, `requestDevice` settles, "Emberwatch — r154".
- Not run: `npm run dist` (no Windows toolchain here).

#### In the code

- 3.27 MB (+236,391 bytes on r153).
- 1 function added: `placeMoonArchive`.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r153 — the city culled

**r153 — the city culled** · 1.53.0 · 2026-10-01 · phase 5, world depth

#### Summary

the city culled. The city's static geometry — mergeAll's materials, the street kit, the lamps, torches, signs and chimney crowns — laid in 72 m squares, each set one BatchedMesh culled square by square: one draw call still, a quarter to nearly half fewer triangles drawn in the city, seven in ten fewer outside it. Verified: parse/audit/dead clean; six standpoints shot against r152, nothing missing; frame time against r152, quicker at all six; runtime audit against r152 (the audit now waiting for frames), no errors, 102 dialogue branches none broken, road obstructions 0; all captures looked at; 6/6 variants built and booted; smoke clean (r153 in the title).

#### Patch notes

**State: r153 / 1.53.0, sealed 2026-10-01 ("the city culled").** Same
instruction. Since r146 every account of the cost has ended the same way:
the city's static geometry was laid as meshes that each covered the whole
city, nothing in them could be culled, and every wall, roof and window frame
in Vaneth was drawn whatever the camera faced. r153 pulls that lever.

**Next:** with a quarter to nearly half of the city's triangles no longer
drawn there is
room to model more of it: the Moon Archive's interior (a 20 by 16 m room
holding a rug, two shelves, a table and a plinth), the towers of the Moon
Archive and the Northwatch Guild, stairs up to the outer wall's walk. The
comment over `dressPoints` still describes the single merged mesh; correct
it with the next change there. The Windows installers for r143–r153 have
not been built.

#### Where the triangles were

A probe hid one kind of thing at a time at the Cinder Market and counted
what was left (r153's first form, with only `mergeAll` changed): of 1.68
million triangles drawn, 884,000 were 476 meshes outside both `mergeAll`
and the landmarks, the same number wherever the camera stood. The largest
was the street kit's ground-floor window frames — 435,624 triangles in one
mesh the size of the city — then its timber façades, stone trim and cloth.
`dressPoints` laid each kind as one merged mesh; a comment there recorded
that a per-instance batch had been tried in r107 and rejected, because 6,700
bounds tests a frame made the north gate nearly three times slower.

#### Culling by squares

`cellMesh(parts, material, prepare)` takes a set of pieces already in world
space, groups them into 72 m squares (`MERGE_CELL`) by the middle of each
piece's bounding box, merges each square, and lays the squares as the
instances of one `THREE.BatchedMesh`: still one draw call, but each square
is tested against the view — and against the moon's shadow camera when the
shadow map is stamped — and drawn only if it is in it. A square is a few
hundred pieces, so the tests are a few thousand a frame across the city, not
one per piece. A set with one square stays a plain mesh; a big piece (a run
of wall) belongs to the square its middle stands in and is culled by its own
bounds, so nothing is cut. `prepare` finishes each square's geometry:
`placeLandmark`'s normals and box-projected UVs are both in world space, so a
square gets exactly what the whole set did.

Three things use it: `mergeAll` (every material built with `collect()`),
`dressPoints` (the street kit) and `placeLandmark` at more than one point
(the wall torches, street lamps, shop signs, chimney crowns, festoons).
`EMBER.batches()` reports it.

#### The runtime audit waits for frames

`tools/audit-runtime.js` walks every ward's dialogue by teleporting beside a
resident, waiting 500 ms, pressing E and looking 280 ms later. Twice since
r152 it reported the Lantern Grove's one resident, Iselde of the Lanterns,
as not opening (r152's first run, r153's first run). A probe that stood
beside her eight times as she walked, waiting for frames, found E offering
"talk with Iselde of the Lanterns" and the dialogue opening every time. The
nearest resident is worked out in the frame, and out at the grove a harness
frame takes three or four seconds: the key could land before the game had
seen the player arrive. The audit now waits for four frames after the
teleport and three after the key, instead of a fixed time.

#### Verified

Read off runs on the sealed file, in the harness (software WebGL, the
standard profile's seed) unless it says otherwise.

- `check-parse`, `audit-source` (B and C 0; section A unchanged),
  `audit-dom`, `audit-dead` (617 functions, 0 dead), `test-switch-frames`,
  `test-switch-b9`: clean.
- `EMBER.batches()`: 65 sets, 47 of them batched into 2,453 squares, 18
  plain (one square each).
- Shots at six standpoints, r152 and r153 (the market, the north avenue, a
  west-ward street, over the roofs, the belfry over the city, the market
  looking back), compared pixel by pixel: the differences are the clouds,
  the smoke, and residents who had moved between the runs — no wall, roof,
  frame or lamp missing anywhere.
- Frame time, median of 30 frames, r152 and r153 alternated twice, and the
  triangles drawn:

  | standpoint | r152 | r153 | triangles |
  |---|---|---|---|
  | the Cinder Market | 3,220 / 3,290 ms | 3,046 / 3,043 ms | 1,885,661 → 1,240,447 |
  | north avenue, looking in | 3,408 / 3,478 ms | 3,388 / 3,402 ms | 1,916,537 → 1,471,797 |
  | west ward street | 2,698 / 2,781 ms | 2,550 / 2,556 ms | 1,786,081 → 1,253,738 |
  | over the roofs | 2,397 / 2,414 ms | 2,293 / 2,279 ms | 1,838,959 → 1,216,094–1,382,595 |
  | the belfry, over the city | 2,835 / 2,819 ms | 2,641 / 2,594 ms | 1,835,543 → 1,029,697 |
  | outside the north gate | 960 / 937 ms | 823 / 791 ms | 675,836 → 200,084 |

  A quarter to nearly half fewer triangles in the city and seven in ten fewer
  outside it, for
  a frame 1–8% quicker in the city and 14–16% outside: the harness renders in
  software, where the triangles were not the whole of the cost. These compare
  two builds; they are not a figure for any real machine.
- Runtime audit, r152 → r153, with the audit waiting for frames (its first
  run, with the old fixed waits, again could not open the grove): errors 0 →
  0; villagers 374 → 374;
  draw calls 460 → 460; triangles 2,060,677 → 2,050,711; colliders 11,939
  → 11,939; doors 202 → 202; dialogue 17 wards / 102 branches, none
  failed; road obstructions in the carriageway 0 → 0, intruding 231 →
  231.
- All 15 captures looked at.
- Variants 6/6 built, 6/6 booted. Smoke: game booted, WebGL, bridge,
  chooser installed, `requestDevice` settles, "Emberwatch — r153".
- Not run: `npm run dist` (no Windows toolchain here).

#### In the code

- 3.04 MB (+2,123 bytes on r152).
- 1 function added: `cellMesh`.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r152 — the forest at night

**r152 — the forest at night** · 1.52.0 · 2026-10-01 · phase 5, world depth

#### Summary

the forest at night. The 4,200 cone trees outside the walls are modelled (tools/assets/trees.py): pines, firs, broadleaves, dead pines, and shrubs along the edge; one BatchedMesh, culled per tree, trees past the fog's reach hidden; same world stream and colliders. Fireflies at the forest's edge and along the brook. Verified: parse/audit/dead clean; five standpoints before and after; frame time against r151, faster at all four standpoints; runtime audit against r151, no errors, 102 dialogue branches none broken, road obstructions 0; all captures looked at; 6/6 variants built and booted; smoke clean (r152 in the title).

#### Patch notes

**State: r152 / 1.52.0, sealed 2026-10-01 ("the forest at night").** Same
instruction. Everything outside the walls is forest, and every tree in it
was a five-sided cylinder under two six-sided cones: from the walls, the
belfry and every wild site, rows of Christmas trees. r152 models them, and
lights the forest's edge with fireflies.

**Next:** the towers of the Moon Archive and the Northwatch Guild, which are
still only outsides; stairs up to the outer wall's walk. `BatchedMesh` (below)
is the lever the city's merged batches never had — per-object culling in one
draw call — and the obvious next use of it is the city's own repeated
pieces. The Windows installers for r143–r152 have not been built.

#### The trees

`tools/assets/trees.py` models five, each a few dozen triangles because
they are drawn in thousands, and each drawn for its silhouette at night:

- `tree-pine` (74 triangles): four tiers of drooping skirts on a bare trunk,
  each tier's rim a star — the points are the branch tips, the notches
  between them higher and further in — over a dished, darker underside, so
  it reads as a canopy from below.
- `tree-fir` (90): taller and narrower, five tiers to a spire.
- `tree-broadleaf` (152): a trunk forking into three limbs under a crown of
  three lumpy masses.
- `tree-snag` (42): a dead pine, a bare grey trunk and four broken limbs.
- `shrub` (72): two low masses.

`plantForest()` lays them. The forest still places its 4,200 trees exactly
as before — the same draws from the world stream, one turn per tree in the
same order, and the same collider on every fifth — so nothing downstream of
it moves. Which tree stands where is `planHash` of its position: more
broadleaves at the edge, where the light gets in (a third of the trees at
the edge, a twelfth deep in), firs three in ten, about one pine in seventeen
dead. Shrubs, scattered by `planHash` from 8 m in front of the edge to 52 m
into it, off the roads, clearings and brook, are visual only: you walk
through undergrowth. Per-instance tints vary them.

**The colours arrive twice as bright.** The models' vertex colours are
linear in the game, and the first shots showed a forest of bright green
trees and neon shrubs against the night. The tints take them back to about
half (shrubs to 0.6 of that), which is close to the old cones' darkness with
the new shapes still legible.

#### One draw call, culled per tree

All 4,906 are one `THREE.BatchedMesh`: one draw call, with three.js culling
each tree against the view on its own, and twice a second `updateForest()`
hides every tree farther than the fog leaves anything to see
(`2.35 / density + 12`, 447 m at the night fog). The old forest was three
`InstancedMesh`es drawn whole wherever you looked. So the modelled forest
costs less than the cones did — see the frame times below. `EMBER.forest()`
reports the counts, how many are shown and the cut distance.

#### Fireflies

Two hundred (`updateFireflies`), seated round the player — within 60 m, at
random, nothing in the world moving for them — wherever the ground is from
15 m before the forest's edge to 60 m into it, or within 10 m of the brook.
Each drifts a metre or two and glows for a quarter of its own cycle of 2.5
to 6 seconds. None inside the walls, indoors or in the rain. One draw call:
the chimney smoke's point shader, additive — and with its own fog, because
the stock fog include mixes toward the fog colour, which for added light
would have been a glowing haze at distance; theirs fades them to nothing.
The crickets (r151) are already out there with them.

#### Verified

Read off runs on the sealed file, in the harness (software WebGL, the
standard profile's seed) unless it says otherwise.

- `check-parse`, `audit-source` (B and C 0; section A's new names are the
  five asset markers and comment words), `audit-dom`, `audit-dead` (616
  functions, 0 dead), `test-switch-frames`, `test-switch-b9`: clean.
- `EMBER.forest()`: 4,906 instances — 2,356 pines, 1,285 firs, 418
  broadleaves, 141 snags (4,200 trees), 706 shrubs; cut at 447 m; 753 shown
  from the Cinder Market.
- Frame time, median of 30 frames, r151 and r152 alternated twice:

  | standpoint | r151 | r152 |
  |---|---|---|
  | outside the north gate | 1,038 / 1,050 ms | 927 / 939 ms |
  | on the outer wall, looking out | 1,006 / 1,050 ms | 937 / 911 ms |
  | in the western forest | 1,401 / 1,458 ms | 1,314 / 1,262 ms |
  | the Cinder Market | 3,513 / 3,562 ms | 3,305 / 3,365 ms |

  Triangles drawn outside the gate 829,410 → 675,836, in the forest
  1,689,264 → 1,550,866, at the market 2,067,451 → 1,882,731; draw calls
  two fewer outside. The harness renders in software, so these compare the
  two builds; they are not a figure for any real machine.
- Fireflies at the forest's edge out past the north gate: 198 seated, 41
  glowing at one moment; in the city, none.
- Runtime audit, r151 → r152: errors 0 → 0; villagers 374 → 374;
  draw calls 462 → 460; triangles 2,245,477 → 2,060,677; colliders 11,939
  → 11,939; doors 202 → 202; dialogue 17 wards / 102 branches, none
  failed; road obstructions in the carriageway 0 → 0, intruding 231 →
  231. **This is the second run.** The first reported 96 branches: it
  could not open the Lantern Grove's one resident, Iselde of the Lanterns.
  The audit teleports beside a resident, waits 500 ms, presses E and looks
  280 ms later; a frame at the grove takes 4.0 s on r151 and 2.8 s on r152,
  so the press can land before the game has seen the player arrive. A probe
  that waited for frames instead opened her at once on both builds, and the
  audit run again — alone — walked all 102. (The capture run after the first
  audit was spoiled the same way r150's first audit was: those probes were
  run beside it on the same profile. It was run again too, alone.)
- Shots looked at: five standpoints before and after (outside the gate, the
  fields at the forest's edge, inside the western forest, over the forest
  from 60 m, the outer wall looking out), the after shots at both tints;
  the models from two sides each; the fireflies at the edge, enlarged; all
  15 captures.
- Variants 6/6 built, 6/6 booted (colliders 11,993 in five, as before).
  Smoke: game booted, WebGL, bridge, chooser installed, `requestDevice`
  settles, "Emberwatch — r152".
- Not run: `npm run dist` (no Windows toolchain here).

#### In the code

- 3.04 MB (+28,916 bytes on r151).
- 7 functions added: `buildFireflies`, `fireflyGround`, `forestShrubs`, `glbGeometry`, `plantForest`, `updateFireflies`, `updateForest`.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r151 — the city heard

**r151 — the city heard** · 1.51.0 · 2026-10-01 · phase 5, world depth

#### Summary

the city heard. World sound, all of it synthesized in the page: the bells struck from a church bell's partials, wind rising with height, rain, the two nearest fires crackling (hearths, forges, wall torches), crickets beyond the walls, footsteps, the doves' wings. Positional, one shared reverb; a Sound section in the settings, kept in the browser. Verified: parse/audit/dead clean; a bell strike rendered offline and its spectrum read; levels read off the running context; runtime audit against r150, no errors, 102 dialogue branches none broken, road obstructions 0; all captures looked at; 6/6 variants built and booted; smoke clean (r151 in the title).

#### Patch notes

**State: r151 / 1.51.0, sealed 2026-10-01 ("the city heard").** Same
instruction. Vaneth had never made a sound: the only audio in the game was
music you loaded yourself. r151 is a world-sound system, and the cathedral's
bells are the first thing in it.

**Next:** the forest — modelled pines, firs and broadleaves in place of the
cone trees, already modelled (`tools/assets/trees.py`) and waiting. Then
the towers of the Moon Archive and the Northwatch Guild, and stairs up to
the outer wall's walk. The Windows installers for r143–r151 have not been
built.

#### World sound

`SOUND` is one AudioContext, a master gain, a compressor and one shared
reverb — a synthetic impulse, a stone space about three and a half seconds
long. Nothing is sampled: every sound is built here from oscillators and
noise. Things in the world are positional (a PannerNode each, the listener
riding with the camera). The settings panel has a **Sound** section: world
sound on or off, and a volume (a square law, as a slider should be), kept in
this browser (`emberwatch.sound.v1`); it goes quiet while the window is
hidden. If the browser will not make a context, or making it throws, the game
is silent, as it was. A browser will not start a context before a key or a
click; Electron will, and either way the first key or click resumes it.

- **The bells.** Each strike is synthesized from the partials of a church
  bell, relative to its strike note: the hum an octave below, the prime, the
  minor-third tierce, the quint, the nominal an octave above, and four
  higher; each with its own level and its own decay (the hum lasts ten
  seconds, the highest half a second), the two lowest doubled a fraction of
  a hertz apart so they beat, and a knock of filtered noise for the clapper.
  The big bell's strike note is 174 Hz, the small one's 232 Hz — the sizes
  are 4:3, so the interval is a fourth. A swinging bell strikes at each end
  of its swing; below a third of full swing it does not strike at all.
- **Wind**: a low roar and a higher band of noise, gusting; at street level
  a murmur, on the belfry or a wall a good deal more; a quarter of that
  indoors.
- **Rain**: as heavy as the rain falling; muffled indoors.
- **Fires**: every hearth, forge and wall torch is a place a crackle can
  come from (`TORCH_SPOTS` is new: the torches on the walls record where
  they are); the two nearest within 22 m crackle, a voice that changes fire
  fading out, moving and fading back in.
- **Crickets**: seven of them, synthesized, out beyond the outer wall; a
  few inside it; none indoors or in the rain.
- **Footsteps**: a soft knock each stride, hollower on boards and stairs, a
  splash in water.
- **The doves**: their wings clapping as they go up.

#### Verifying sound without ears

The harness cannot listen, so `EMBER.sound.renderBell(prime)` renders one
strike offline and a probe takes its spectrum in the page. `EMBER.sound.report()`
gives the context's state, the counters (strikes, steps, wing claps), which
fires the crackle voices are on, and the ambience's levels.

#### Verified

Read off runs on the sealed file, in the harness (software WebGL, the
standard profile's seed) unless it says otherwise. The context ran (state
"running") in the harness throughout.

- `check-parse`, `audit-source` (B and C 0; section A's new names are
  `OfflineAudioContext`, a browser global it does not know, and comment
  words), `audit-dom`, `audit-dead` (609 functions, 0 dead),
  `test-switch-frames`, `test-switch-b9`: clean.
- One strike of each bell rendered offline and its spectrum taken in the
  page, a quarter second in: the big bell's peaks at 86, 172, 205, 258, 345,
  431, 517 and 689 Hz, the small one's at 118, 226, 280, 345, 463, 581, 689
  and 926 Hz — the hum, prime, tierce, quint, nominal and the partials above,
  within the 11 Hz the analysis can resolve. The big bell's loudness (RMS)
  0.29 at the strike, 0.19 at 1 s, 0.07 at 2 s, 0.04 at 3 s, 0.024 at 4 s,
  0.008 at 5 s. Nobody has listened to it: this is the shape of a bell, not
  a judgement of how it sounds.
- A peal, the player at the parvis: 14 strikes and 34 wing claps. On the
  harness a frame near the cathedral takes about five seconds, and a bell
  strikes at most once a frame; at a real frame rate every end of every
  swing strikes.
- Levels read off the running context: outside the north gate the wind
  0.038 / 0.005 (its two bands) and the crickets 0.063; in the belfry, 19 m
  up, the wind 0.099 / 0.039 and the crickets 0.012; at the city's centre,
  which the game counts as indoors, the wind 0.010 and no crickets. 186
  places a fire can crackle from: 147 wall torches, 32 forges, 7 hearths;
  from the centre the two nearest hearths, each voice at 0.34.
  Walking 30 frames, 4 footsteps.
- The settings: the button turns world sound off and on and says so, the
  report agrees, the slider sets the volume, and both are kept
  (`{"on":false,"volume":0.7}` read back from storage).
- Runtime audit, r150 → r151: errors 0 → 0; villagers 374 → 374;
  draw calls 462 → 462; triangles 2,245,477 → 2,245,477; colliders 11,939
  → 11,939; doors 202 → 202; dialogue 17 wards / 102 branches, none
  failed; road obstructions in the carriageway 0 → 0, intruding 231 →
  231.
- Shots looked at: the settings panel with its Sound section; all 15
  captures.
- Variants 6/6 built, 6/6 booted. Smoke: game booted, WebGL, bridge,
  chooser installed, `requestDevice` settles, "Emberwatch — r151".
- Not run: `npm run dist` (no Windows toolchain here).

#### In the code

- 3.01 MB (+16,761 bytes on r150).
- 19 functions added: `saveSoundSettings`, `showSoundSetting`, `soundAmbience`, `soundBellVoice`, `soundBells`, `soundChain`, `soundCrackleBuffer`, `soundCricketBuffer`, `soundFireSpots`, `soundImpulse`, `soundLevel`, `soundNoise`, `soundNoiseBuffer`, `soundPanner`, `soundRelease`, `soundRenderBell`, `soundReport`, `soundStart`, `updateSound`.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r150 — bells ring the watch in

**r150 — bells ring the watch in** · 1.50.0 · 2026-10-01 · phase 5, world depth

#### Summary

the bells ring the watch in. The cathedral's two bells are their own model (cathedral-bell) and swing when the watch turns: rung up, full, dying away, over 27 s. A landmark mover can swing as well as spin. Sixteen doves on the nave ridge and the spire drums go up when the bells ring, wheel over the church, and land back where they sat: one mesh for the flock, rewritten only while it flies. Verified: parse/audit/dead clean; a full ring read off at runtime, every dove back on its perch; runtime audit against r149, no errors, 102 dialogue branches none broken, road obstructions 0; all captures looked at; 6/6 variants built and booted; smoke clean (r150 in the title).

#### Patch notes

**State: r150 / 1.50.0, sealed 2026-10-01 ("the bells ring the watch in").**
Same instruction: keep modelling, build systems where they give the most
polish. The Cathedral of Hours has always been said to turn the watches with
its bells; until r150 the bells were part of a static model and nothing
happened when the watch turned but a line of text. Now the bells swing, and
the cathedral's doves go up.

**Next:** the towers of the Moon Archive and the Northwatch Guild, which are
still only outsides; stairs up to the outer wall's walk. The game has no
sound at all — the bells are the obvious first thing to hear, but sound is a
system of its own (a mixer, a mute, distance), not a one-off. The Windows
installers for r143–r150 have not been built.

#### The bells swing

- The bells were modelled into `cathedral-furnishing`, merged with the pews
  and the frame, so they could not move. They are their own model now,
  `cathedral-bell` (`tools/assets/cathedral.py`): the headstock with its
  gudgeons and straps, the bell with two bands of moulding, the clapper; its
  origin is the pivot, under the frame's beam. 256 triangles.
- `cathedralBellTower()` hangs two as landmark movers — the second at three
  quarters the size — in bronze (metalness 0.82: at 0.55 the belfry lantern
  a metre away burnt them to a flat orange). `placeLandmark`'s mover path
  takes the point's scale now.
- A mover used to mean a wheel: `spin` radians a second. A mover with
  `swing` swings that far either side of hanging, at its own `period`
  (2.5 s the big bell, 2.1 s the small), scaled by `bellsRinging(t)`: 0 at
  rest, rung up over 4 s, full for 16, dying away over 7, eased at both ends.
  The angle is set from the clock, not accumulated, so a bell the player was
  too far away to update is right again the moment they are near.
- `applyWatch` calls `ringBells(t)` where it already showed "The bell turns
  to …". `EMBER.sky.bells(hold)` rings them from the harness; `hold` keeps
  them swinging for shots.

#### The doves

Sixteen doves (`cathedralDoves`, `updateDoves`): ten along the nave's ridge,
three round each spire's drum on the side away from the flèche. When the
bells ring they go up — each after its own short delay, wings beating —
wheel over the church on circles round the flèche (a third of the ridge
birds inside the spires, the rest outside them), gliding and beating in
turns, banked into the turn, and three seconds after the bells stop they
come back down, each to where it sat. Nothing in the city is moved for them:
their variety is `planHash`, not the world stream.

- One mesh for the whole flock, rewritten only while it flies (at rest it is
  drawn once and left alone): 23 triangles a bird — a plump body, a round
  head, a tail, two wings of two panels that fold along the back.
- 1.8 × life, pale, with a faint cool emissive. At life size and unlit they
  were invisible against the night sky from the street: dark specks on a
  dark sky.
- A bird that strays into a spire or the flèche once clear of its perch is
  put back out on its surface.
- **The first version never flew on the harness.** `updateDoves` skipped
  its work once the flock was drawn at rest, except in the two seconds after
  a ring — and the harness draws a frame every three seconds, so it never
  saw those two. It wakes on the ring itself now.

#### Verified

Read off runs on the sealed file, in the harness (software WebGL, the
standard profile's seed) unless it says otherwise.

- `check-parse`, `audit-source` (B and C 0; section A's new names are the
  `CATHEDRAL_BELL` asset marker and comment words), `audit-dom`,
  `audit-dead` (590 functions, 0 dead), `test-switch-frames`,
  `test-switch-b9`: clean.
- A full ring, unheld, the player at the parvis, sampled every few
  seconds: the bells read 0.34/−0.44, 0.59/0.04, 0.50/−0.70, −0.10/0.36 rad through the
  peal and 0 from 24.7 s on; all 16 doves airborne from the first sample,
  as high as 37.3 m and as far as 44.3 m from their perches, and all 16 back on them —
  0.00 m off — by 35.8 s. Rung with the player far from the cathedral, the
  doves went up and came back the same (every one on its perch by 42.4 s),
  and the bells, correctly, did not move.
- Runtime audit, r149 → r150: errors 0 → 0; villagers 374 → 374;
  draw calls 459 → 462 (the two bells and the flock); triangles
  2,244,877 → 2,245,477; colliders 11,939 → 11,939; doors 202 → 202;
  dialogue 17 wards / 102 branches, none failed; road obstructions in the
  carriageway 0 → 0, intruding 231 → 231.
- Shots looked at: the bells from the belfry mid-swing, before and after
  the bronze was darkened; both bells in their frame from the corner; the
  flock over the west front from the parvis, enlarged; the perched doves on the ridge and on
  a spire's drum, before and after they had heads; all 15 captures.
- Variants 6/6 built, 6/6 booted. Smoke: game booted, WebGL, bridge,
  chooser installed, `requestDevice` settles, "Emberwatch — r150".
- Not run: `npm run dist` (no Windows toolchain here).

#### In the code

- 2.99 MB (+10,021 bytes on r149).
- 5 functions added: `bellsRinging`, `cathedralDoves`, `doveShape`, `ringBells`, `updateDoves`.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r149 — the bell tower

**r149 — the bell tower** · 1.49.0 · 2026-09-30 · phase 5, world depth

#### Summary

the bell tower. The Cathedral of Hours' east tower, a solid block, is hollow and climbable: a door from the east aisle, a stone newel stair of ten flights to a belfry at 19 m, open arches, two bells, a lantern; a new capture from the belfry over the roofs. Walkable surfaces can be stacked: one marked so counts only within 1.5 m of the walker, so a stair can pass over itself. Verified: parse/audit/dead clean; walked door to belfry 14/14; runtime audit against r148, no errors, 102 dialogue branches none broken, road obstructions 0; all captures looked at; 6/6 variants built and booted; smoke clean (r149 in the title).

#### Patch notes

**State: r149 / 1.49.0, sealed 2026-09-30 ("the bell tower").** Same
instruction again. With the city lit at night, the payoff for all of it is a
place high enough to look down on it, so r149 made one: the Cathedral of
Hours' east tower, climbed from inside.

**Next:** the towers of the Moon Archive and the Northwatch Guild, which are
still only outsides — stacked surfaces (below) make their stairs
straightforward now; stairs up to the outer wall's walk. The Windows
installers for r143–r149 have not been built.

#### The bell tower

The east tower of the west front was a solid block of stone under its spire.
It is hollow now (`tools/assets/cathedral.py`, the `BELL_*` numbers): a door
from the east aisle into its foot; a square newel stair of stone steps
winding up the inside walls — ten flights of eight, 1.9 m each, a landing at
every corner — to a timber belfry floor at 19 m; open pointed arches on all
four faces (the west tower keeps its louvres, and its lit glow is what you
see across from the west arches); two bronze bells in a timber frame, a
lantern, and a lamp half way up the shaft. `cathedralBellTower()` lays the
walls as colliders with the door gap, and the steps, landings and floor as
surfaces from the same numbers. A new capture, `vista-cathedral-belfry`,
looks out of a south arch over the roofs, the chimney smoke and the citadel.

Two things found by walking it: the flights are a metre wide, and with a
body's half-metre radius the middle of a flight touched a wall collider set
on the masonry's face — the climb stalled on the third step. The colliders
sit 15 cm inside the masonry now. And the door was widened from 1.2 to 1.5 m
for the same reason.

#### Stacked surfaces

`surfaceAt` took the highest walkable surface under you, which is right for
a deck or a rampart stair and impossible for a stair that passes over
itself: on the first flight you would have been lifted to the fifth. A
`SURFACES` record can now be marked `stacked`; given the walker's height
(`surfaceAt`'s new third argument, which only the player passes), a stacked
surface more than 1.5 m (`STACK_REACH`) above them does not count. Every
unmarked surface and every caller without a height — residents, captures —
behaves exactly as before. This is what any multi-storey interior needs.

#### Verified

Read off runs on the sealed file, in the harness (software WebGL, the
standard profile's seed) unless it says otherwise.

- `check-parse`, `audit-source` (B and C 0; section A's new names are
  comment words), `audit-dom`, `audit-dead` (585 functions, 0 dead),
  `test-switch-frames`, `test-switch-b9`: clean.
- Walked: from the east aisle through the tower door, up all ten flights
  and onto the belfry floor, 14/14 legs; each flight's top read 1.9, 3.8,
  … 19.0 m, the floor 19.0.
- Runtime audit, r148 → r149: errors 0 → 0; villagers 374 → 374; draw
  calls 459 → 459; triangles 2,243,105 → 2,244,877; colliders 11,931 →
  11,939; doors 202 → 202; dialogue 17 wards / 102 branches, none
  failed; road obstructions in the carriageway 0 → 0, intruding 230 →
  231 — the new one is the tower's front-wall collider, which replaced
  its single block: the audit measures a box by its bounding circle, and that
  circle reaches the lane before the cathedral, but the box itself stops at
  the façade, as the block did.
- Shots looked at: the tower door from the aisle, the foot of the stair, a
  flight half way up, the bells, the view from three arches; all 15
  captures, the new belfry one among them.
- Variants 6/6 built, 6/6 booted. Smoke: game booted, WebGL, bridge,
  chooser installed, `requestDevice` settles, "Emberwatch — r149".
- Not run: `npm run dist` (no Windows toolchain here).

#### In the code

- 2.99 MB (+35,632 bytes on r148).
- 1 function added: `cathedralBellTower`.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r148 — torchlit walls

**r148 — torchlit walls** · 1.48.0 · 2026-09-30 · phase 5, world depth

#### Summary

torchlit walls. Both town walls were unlit stone between the gates and their towers dark drums: a torch in an iron sconce three times between each pair of towers on the outer faces and once on the inner wall's inner face (tools/assets/wall- sconce.py), a pool at the foot and a wash up the stone, the middle one of each span a real light; arrow slits lit up every tower. Light washes up the wall are a second kind of light pool, used by the houses' door lanterns too. Verified: parse/audit/dead clean; runtime audit against r147, no errors, 102 dialogue branches none broken, road obstructions 0; 14 captures looked at; 6/6 variants built and booted; smoke clean (r148 in the title).

#### Patch notes

**State: r148 / 1.48.0, sealed 2026-09-30 ("torchlit walls").** Still the
same instruction. r148 went to the outer ring between the walls, which r145
left as reading least finished: its houses and streets had caught up with
the city's, but the ring road along the inner wall ran beside twelve metres
of unlit stone, and both walls' towers were dark drums.

**Next:** the towers of the Moon Archive and the Northwatch Guild, which are
only outsides; stairs up to the outer wall's walk. The Windows installers
for r143–r148 have not been built.

#### Torches on the walls

`wallLights()` walks the segments `citadelWall` laid — one `WALL_WALKS`
record per wall, so a build without walls (r0) places nothing — and hangs a
torch in an iron sconce (`tools/assets/wall-sconce.py`, 102 triangles, at
1.6 × so it reads on a twelve-metre face) three times between each pair of
towers on the outer face of both walls, and once on the inner wall's inner
face, where the city's last streets run. A sconce is left out wherever
something already stands against the wall there. Each has a pool at the
wall's foot and a wash up the stone; the middle torch of each span is a
real, flickering light in the same tiered budget as every lamp. Arrow slits
are lit up every tower, on the taper of its drum (at a fixed radius the
lower ones sank into the stone).

#### Light washes

A lamp on a wall lights the wall. The pool system (`LIGHT_POOLS`) learnt a
second kind of record: `wash`, a soft round glow standing up the wall the
light hangs on, centred at `y`. The wall torches use it, and so do the
hooded door lanterns on the houses, which now warm the fronts they hang on
as well as the step below.

#### Verified

Read off runs on the sealed file, in the harness (software WebGL, the
standard profile's seed) unless it says otherwise.

- `check-parse`, `audit-source` (B and C 0; section A's new names are an
  asset marker and comment words), `audit-dom`, `audit-dead` (584
  functions, 0 dead), `test-switch-frames`, `test-switch-b9`: clean.
- Runtime audit, r147 → r148: errors 0 → 0; villagers 374 → 374; draw
  calls 458 → 459; triangles 2,222,751 → 2,243,105; colliders 11,931 →
  11,931; doors 202 → 202; dialogue 17 wards / 102 branches, none
  failed; road obstructions in the carriageway 0 → 0, intruding 230 →
  230.
- Built, from `EMBER.wallLights`: 147 sconces (64 of them real lights), 180
  lit slits, 9 sconce places left out where something stands against the
  wall; light pools and washes 6,675 in all.
- Shots looked at: a sconce close up and from the ring road, a tower with
  its slits, a house front with its door lantern, the ring roads and the
  four inner gates from outside; all 14 captures.
- Variants 6/6 built, 6/6 booted. Smoke: game booted, WebGL, bridge,
  chooser installed, `requestDevice` settles, "Emberwatch — r148".
- Not run: `npm run dist` (no Windows toolchain here).

#### In the code

- 2.95 MB (+7,104 bytes on r147).
- 1 function added: `wallLights`.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r147 — signs and lamps

**r147 — signs and lamps** · 1.47.0 · 2026-09-30 · phase 5, world depth

#### Summary

signs and lamps. Every shop's sign, a coloured board on a wooden arm, is its trade hung from a wrought-iron bracket: pretzel, cask, candles, shears, key, horseshoe, book, bottle (tools/assets/shop-signs.py), 143 of them, clear of the awnings. The street lamps, a pole with a glowing cube, are cast-iron lamp posts with four-paned lanterns (tools/assets/street-lamp.py), each lit one with a pool of light under it. The Cinder Market's strings sag as one tube and carry the festoon lanterns. Verified: parse/audit/dead clean; runtime audit against r146, no errors, 102 dialogue branches none broken, road obstructions 0; 14 captures looked at; 6/6 variants built and booted; smoke clean (r147 in the title).

#### Patch notes

**State: r147 / 1.47.0, sealed 2026-09-30 ("signs and lamps").** The same
instruction as r146 — keep modelling, whatever gives the most polish —
carried on to the two things every street has that were still boxes: the
shop signs and the street lamps.

**Next:** the outer ring between the walls; the towers of the Moon Archive
and the Northwatch Guild, which are only outsides. The Windows installers
for r143–r147 have not been built.

#### Hanging shop signs

Every shop's sign was a board in the house's accent colour on a wooden
arm — from the street a coloured card, the same on a baker's as on a
bookseller's. Now the trade hangs from a wrought-iron bracket out of the
wall (`tools/assets/shop-signs.py`): a pretzel, a cask, three lit candles
on a shelf, open shears, a gilded key, a horseshoe, an open book, a lit
bottle of green glass. `shopFront` records each sign in `SHOP_SIGNS`, just
past the end of the awning (which spans 0.37 of the width either side of
the door) so the emblem hangs clear of it and of the windows: over a house
of two storeys or more at 3.45 m and 1.3 × size, to be read from across the
street; over a single storey at 2.5 m and 0.85 ×, under the eaves.
`placeShopSigns` lays each trade as one batch once every shop is built
(eight draw calls; the apothecary's glass has its own green glow). The
shop's lamp hangs off the bracket's end (`shop.lampY`). `shopFront` learnt
the house's storeys from its callers for this.

The first placement put the bracket inside the awning's span, where the
emblem would have hung into the awning; shot, seen, moved.

#### Street lamps

A street lamp was a tapered wooden pole with a glowing cube on it and a
stick across. `placeCityLantern` now only records a lamp — its collider and
its light, exactly as before — and `placeStreetLamps`, after `pruneLanterns`,
lays a cast-iron lamp post with a four-paned lantern under a hood
(`tools/assets/street-lamp.py`; lit and dark models) for every lamp that
stands, with a pool of light under each lit one. The pools are laid last
now, when every pool is known.

#### The Cinder Market's strings

Its lantern strings were stepped boxes with a box lantern every 1.5 m. They
sag as one thin tube now and carry the avenues' festoon lanterns.

#### Verified

Read off runs on the sealed file, in the harness (software WebGL, the
standard profile's seed) unless it says otherwise.

- `check-parse`, `audit-source` (B and C 0; section A's new names are asset
  markers and comment words), `audit-dom`, `audit-dead` (583 functions, 0
  dead), `test-switch-frames`, `test-switch-b9`: clean.
- Runtime audit, r146 → r147: errors 0 → 0; villagers 374 → 374; draw
  calls 448 → 458; triangles 2,165,811 → 2,222,751; colliders 11,931 →
  11,931; doors 202 → 202; dialogue 17 wards / 102 branches, none
  failed; road obstructions in the carriageway 0 → 0, intruding 230 →
  230.
- Built, from `EMBER`: 143 shop signs (grocer 33, ironmonger 27, chandler
  21, draper 20, baker 17, apothecary 10, saddler 10, bookseller 5); 57
  street lamps, all lit; the market's 10 strings.
- Shots looked at: a sign of each trade from across its street (and an
  apothecary's close up), three lamps from the road, the market strings from
  the avenue and from a stall row; all 14 captures.
- Variants 6/6 built, 6/6 booted. Smoke: game booted, WebGL, bridge,
  chooser installed, `requestDevice` settles, "Emberwatch — r147".
- Not run: `npm run dist` (no Windows toolchain here).

#### In the code

- 2.94 MB (+75,743 bytes on r146).
- 2 functions added: `placeShopSigns`, `placeStreetLamps`.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r146 — avenues at night

**r146 — avenues at night** · 1.46.0 · 2026-09-30 · phase 5, world depth

#### Summary

the avenues at night. Lit windows are leaded; warm pools of light on the paving under every lit ground-floor window, hall window and door lantern (one additive mesh); door lanterns' glass lit. Chimney stacks on three houses in five, sized to their roofs, modelled crowns and pots; the forty nearest smoke, leaning with the wind. The four old fixed smoke columns, which drifted off their sources, removed. The avenues: 25 houses facing them from the gaps and 14 lantern festoons across them, baked by tools/plan-avenues.py; lit windows in every back or side wall that faces a street. Verified: parse/audit/dead clean; runtime audit against r145, no errors, 102 dialogue branches none broken, road obstructions 0, six new draw calls; 14 captures looked at; 6/6 variants built and booted (r0 after a fix); smoke clean (r146 in the title).

#### Patch notes

**State: r146 / 1.46.0, sealed 2026-09-30 ("the avenues at night").** The
owner's word this time: keep working, keep modelling, build systems where
they give the most polish. r146 is the street after dark — light where
people live, chimneys against the sky and smoke off them — and the two
avenues through the centre, which from the street read as wide empty roads.

**Next:** hanging shop signs — a wrought-iron bracket with the trade hung
from it (pretzel, cask, candles, shears, key, horseshoe, book, bottle) in
place of the plain accent-coloured board every shop has. Then the outer
ring between the walls. The Windows installers for r143–r146 have not been
built.

#### Lit windows are leaded

The window material was one flat emissive colour, so every lit window was a
bright square with nothing in it — the most repeated shape in a night
street. A 64 px canvas of leaded quarries (a frame, a mullion and a
transom, lead cames between panes that are each a little warmer or dimmer)
goes on `MATS.window` as map and emissive map: not one vertex added. It has
its own fixed generator; the world's seeded stream is untouched.

#### Light on the street

A lit window lit nothing, and a point-light budget of 5 or 14 cannot light
two thousand windows. `LIGHT_POOLS`, laid by `streetLightPools()` as one
additive mesh (one draw call, no light), puts a soft warm pool on the paving
in front of every lit ground-floor window, every hall window, every door
lantern and under every festoon (below). One texture holds both shapes, a
pool thrown out from a wall and a round one; a record with `round` gets the
second. The hooded door lanterns were drawn in the timber material — a brown
box on a bracket — and their glass is lit now.

**A CanvasTexture is flipped.** The first version drew the wall pool's
bright end at the top of its canvas, which is the pool's far edge on the
ground: every window's light lay a metre out in the street. The wall's edge
is the canvas's bottom row.

#### Chimneys, and their smoke

- `houseChimney()` gives three houses in five a stack, by a hash of the lot
  (no roll): half on the ridge at its back end, as a terrace's stand at the
  party wall, the rest up through the back slope. The shaft is sized to the
  roof it pierces — `roofRiseAt()` works out `aRoof`'s hip or gable at any
  point, `WARD_ROOF_FORM` maps `wardRoof`'s four roofs — a metre clear of it
  and, off the ridge, half way up to the ridge as well. The shaft is a box in
  the city's brick batch with its UVs at the brick texture's own size (the
  old box stretched one tile over 0.7 × 2.3 m); the crown is modelled
  (`tools/assets/chimney-crown.py`: a string course, two corbelled courses, a
  mortared cap with soot, two or three clay pots; 104 and 132 triangles) and
  laid as two batches. wardHouse, wardHome and cityHouse all call it.
- The forges' tall stacks, the workshops' flues and the taverns' chimneys
  are registered with the rest in `CHIMNEYS`: every chimney top that can
  smoke.
- `chimneySmoke()` / `updateChimneySmoke()`: the 40 chimneys nearest the
  player smoke. A column is 16 soft points rising 8 m (a forge's 11 m, and
  darker), leaning with one wind, spreading and thinning as it rises; the set
  follows the player once a second, and a newly lit chimney fades in over two
  seconds **of the clock** — faded by frames, it took half a minute on the
  harness, whose frames are capped at 0.05 s and come every three seconds.
  One draw call: points with their own size, alpha and shade in a small
  shader fogged like the rest of the world.
- The four fixed smoke columns in `buildCityAtmosphere` stood at points
  written for a smaller city, and walked away from them: `+t*.018` moved each
  column a metre a minute, forever. Removed. **`emberDiagnostics` read their
  array** (`atmosphereParticles`), which parsed fine and threw at runtime —
  the runtime audit caught it; it counts the motes and the smoke points now.

#### The avenues

`tools/plan-avenues.py` reads a dump of the avenues' surroundings
(`tools/probes/probe-avenue-dump.js`: the street plan, every house front,
every collider within 26 m of a 10 m avenue, the interior doors and the
interactions) and bakes two authored tables, both tested at build, left out
and logged if they do not fit, never moved (`EMBER.avenues`):

- **`AVENUE_FRONTAGE`** — houses facing an avenue from the gaps, fronts
  2.6 m back from the kerb (the avenue's own fronts stand 2.3–3.7 m back),
  rows of up to four with an alley after, clear of every crossing street's
  kerb by 1.5 m (so a house can make a corner), every doorway, every
  interaction, and out of the Cinder Market. `avenueFrontage()` builds them
  as any infill house is built — `wardHouse` and `housePorch` — so the street
  kit dresses them, `frontageStoreys` raises them and they get chimneys.
- **`AVENUE_FESTOONS`** — strings of lanterns across the avenues between
  iron poles 0.75 m back from either kerb (`tools/assets/festoon.py`: a
  cast-iron post with a bracket arm, 186 triangles; a hanging lantern, 82),
  kept 5 m off the crossings, which have lamps, and out of the market, which
  has strings. Each string sags 0.85 m as a thin tube in the dark batch,
  carries a lantern every 1.55 m at 1.3 × life size so it reads from down
  the avenue, one real light at its middle and a round pool under it.

Most of what lined the avenues turned out to be the sides and backs of
houses standing close to them, not gaps: the planner's collider test turned
most candidate footprints down, and it found room for 25 houses, not the
hundred the plan view suggested. Hence —

#### Walls that face a street

`wardHouse` windows its front wall only, so a house standing side-on or
back-on to a street showed it a blank wall. `streetSideWindows()` gives a
back or side wall with open ground in front of it and a carriageway within
12 m, unbroken by anything standing between, windows on every storey — the
upper ones out on the jetty where the house has one — lit, framed and
pooled like a front's. Visual only: no collider, no roll. Everywhere in the
city, not only on the avenues.

#### A second harness profile is a second world

The first runtime audit of r146 ran on a second harness profile
(`HARNESS_PROFILE`) and reported 90 more colliders and 3 more doors than
r145, with about sixty homes open in different places. The world seed lives
in the profile's localStorage and a fresh profile rolls a new one; on the
standard profile the counts were r145's exactly. §3 says so now.

#### Known, and left

- **The cost.** Nothing in the merged world is chunked: `mergeAll` makes one
  mesh per material for the whole city, so every batch draws city-wide
  whatever the camera sees, and r146's added triangles are paid in every
  view. On the harness (software GL, median of 30 frames, r145 and r146
  alternated twice, measured before the chimney pots lost their rims —
  about 40,000 triangles fewer in the sealed file): the Cinder Market 3.9–4.1
  → 4.3–4.4 s, the north avenue looking in 3.6 → 4.6–4.8 s, a west-ward
  street 2.8–2.9 → 3.2 s, over the roofs 2.4 → 2.7–2.8 s. The software
  renderer is vertex-bound, so this overstates what a GPU pays; it has not
  been measured on hardware. Chunking the batches spatially would let the
  frustum cull most of the city, at the price of draw calls — the lever, if
  it is wanted.
- The road-obstruction audit's `intruding` count went up by one: a new
  corner house on the south avenue whose bounding circle (it measures boxes
  by their diagonal) touches a side street. Its footprint keeps 0.9 m clear.

#### Verified

Read off runs on the sealed file, in the harness (software WebGL, the
standard profile's seed) unless it says otherwise.

- `check-parse`, `audit-source` (B and C 0; section A's new names are asset
  markers and comment words), `audit-dom`, `audit-dead` (581 functions, 0
  dead), `test-switch-frames`, `test-switch-b9`: clean.
- Runtime audit, r145 → r146: errors 0 → 0; villagers 374 → 374; draw calls
  442 → 448 (the six new meshes: two crown batches, the smoke, the pools,
  the poles, the lanterns); triangles 1,910,147 → 2,165,811; colliders 11,876 →
  11,931; doors 202 → 202; dialogue 17 wards / 102 branches, none failed;
  residents moving over 30 s 182 → 169, the worst cluster per sample 2 →
  3 (a separate five-sample run on the same build found no group of four);
  road obstructions in the carriageway 0, intruding 229 → 230.
- Built, from `EMBER`: frontage 25 of 25; festoons 14 of 14, 84 lanterns;
  side windows on 499 walls, 1,510 windows; 5,818 light pools; 1,187 chimney
  stacks (334 wide), 1,239 chimneys that can smoke (32 forges). Nothing left
  out; the one crossing lamp r145 logged is still the only warning.
- Shots looked at: each of the eight avenue segments from two standpoints
  before and after, a festoon close up, six house fronts from across their
  streets looking up at the chimneys, two views over the roofs, a street of
  forges, its smoke darker and higher; all 14 captures, smoke over the town
  in the city vistas.
- Variants 6/6 built and 6/6 booted — after one fix: r0's transform cuts
  every world stage from "planning the avenues" on, and the avenue tables and
  builders had been put inside that range while `EMBER` still named them, so
  r0 threw on boot. They are defined ahead of the assembly now, as
  `innerInfill` is.
- Smoke: game booted, WebGL, bridge, chooser installed, `requestDevice`
  settles, "Emberwatch — r146".
- Not run: `npm run dist` (no Windows toolchain here).

#### In the code

- 2.87 MB (+36,393 bytes on r145).
- 9 functions added: `avenueFestoons`, `avenueFrontage`, `chimneySmoke`, `houseChimney`, `placeChimneys`, `roofRiseAt`, `streetLightPools`, `streetSideWindows`, `updateChimneySmoke`.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r145 — halls and crossings

**r145 — halls and crossings** · 1.45.0 · 2026-09-30 · phase 5, world depth

#### Summary

halls and crossings. The eleven landmark halls, boxes under a flat four-sided cone, get steep roofs whose gables stand over their doors, buttresses, tall lit windows and a feature by kind (a chimney and timbered gable for a tavern, a lantern turret for an archive, a tower for a guild, a bell-cote for the shrine and chapel); rooms untouched. Lamps on two corners of each of the main avenues' 23 crossings, baked from the live street plan by tools/plan-crossings.py (45 of 46 fit). Walking the Rain Oath, which r143 had only photographed, found its causeway half a metre under the mere: it is a stone embankment walked as a deck now (13/13), and the Skywatch knoll walks 8/8. Verified: parse/audit/dead clean; runtime audit against r144, no errors, 102 dialogue branches none broken, road obstructions 0, draw calls unchanged; 14 captures looked at; 6/6 variants built and booted; smoke clean (r145 in the title).

#### Patch notes

**State: r145 / 1.45.0, sealed 2026-09-30 ("halls and crossings").** The
same instruction again; r145 carried r144's city work on to the landmark
halls and the avenues' crossings, and closed r143's two missing walk proofs
— one of which turned out to be a real bug.

**Next:** the outer ring between the walls reads least finished now (the
gate approaches and ring lanes past the inner wall), and the remaining
places without an interior of their own (the Moon Archive and the Northwatch
Guild are rooms, but their towers are only outside). The Windows installers
for r143–r145 have not been built.

#### The landmark halls

Eleven halls — the Cinder and Keg, the Southgate Rest, the Eastwall
Scriptorium and Westwall Refuge, the Moon Archive, the Pilgrim Shrine, the
Northwatch Guild, the Gilded Finch, the Wayhouse, the Cold Assay, the New
Chapel — were `interiorHouse()` boxes seven metres high under a four-sided
cone so flat it read as a lid: warehouses with a sign over the door.
`hallExterior()` gives each:

- a steep roof whose gable stands over the door, built as real triangles by
  a new helper, `aTris(tris, key, centre)` (faces turned away from `centre`,
  the rule `aRoof` uses; UVs projected in world units), with gable walls
  under both ends — `aRoof` always runs its ridge along the longer side;
- a plinth course, stepped buttresses (corners, sides, back), tall lit
  windows down each side and at the back, two beside the door and one high
  in the gable;
- one feature by kind: a chimney and a half-timbered gable for a `tavern`,
  a lit lantern turret for an `archive`, a crenellated tower for a `guild`,
  a bell-cote with its bell for a `shrine` or `chapel`. Turrets and towers
  stand on the wall-tops, above the room's ceiling.

The room, its door and its wall colliders are untouched. A buttress or a
chimney whose footprint would touch a road is left out, not moved (one lane
ends at the Gilded Finch's back wall). The Great Hall (`capped` false) is
the keep's and gets none of it.

#### The Rain Oath's causeway was under water

r143 gave the Rain Oath a capture and no walk. Walking it found the
causeway sagging to 0.8 m below the mere's surface in the middle, flags and
all: it was a landform 2.7 m wide, narrower than the terrain grid can hold
(see r143's note on cliffs — the same smear). It is a stone embankment now
(`placeRainOath`), flagged and kerbed on its top, walked as a deck at 0.34
m; the island's paving, which also sagged to 0.1 m on one side, is an
octagon of two turned decks at 0.5 m inside the stones. **Any landform
narrower than about three metres wants a deck, not terrain.**

#### Lamps at the avenues' crossings

`tools/plan-crossings.py` reads the live street plan (dumped from
`EMBER.kit.roads` and `EMBER.kit.rings`) and bakes `AVENUE_CROSSING_LAMPS`:
a lamp on two opposite corners of every place a street, a lane or the
citadel ring crosses — or ends on — one of the two 10 m avenues, 1.2 m back
from both kerbs; none in the market square or at the four inner gates,
which have their own pairs. `avenueCrossingLamps()` places each with
`authoredLantern` after the kerbs, when everything else stands, and leaves
out (and logs) any that does not fit. `EMBER.avenueLamps` exposes both.

#### Verified

Read off runs on the sealed file, in the harness (software WebGL, its own
seed) unless it says otherwise.

- `check-parse`, `audit-source` (B and C 0; section A's new names are asset
  markers and comment words), `audit-dom`, `audit-dead` (572 functions, 0
  dead), `test-switch-frames`, `test-switch-b9`: clean.
- Runtime audit, r144 → r145: errors 0 → 0; villagers 374 → 374; draw calls
  442 → 442 (the halls merge into the existing batches); triangles
  1,896,207 → 1,910,147; colliders 11,690 → 11,876; dialogue 17 wards / 102
  branches, none failed; residents moving over 30 s 184 → 182; road
  obstructions in the carriageway 0, intruding 229 → 229.
- Walk proofs: the Rain Oath 13/13 (path → causeway at 0.34 m → into the
  ring → round the knight at 0.5 m → back); before the embankment the
  causeway dipped to -0.79 m. The Skywatch 8/8 (the track at r 442 → up the
  path → the crown at 10.9 m → round the armillary).
- Crossing lamps: 46 records, 45 placed, 1 left out and logged
  (`avenue-crossing-21-aa`); none pruned.
- All 14 captures shot and looked at; the eleven halls shot from their
  streets, the Cinder and Keg's room from inside (unchanged).
- Variants 6/6 built, 6/6 booted. Smoke: game booted, WebGL, bridge,
  chooser installed, `requestDevice` settles, "Emberwatch — r145" (software
  GL and Linux Web Bluetooth flags, as before).
- Not run: `npm run dist` (no Windows toolchain here).

#### In the code

- 2.84 MB (+10,908 bytes on r144).
- 3 functions added: `aTris`, `avenueCrossingLamps`, `hallExterior`.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r144 — market and cathedral

**r144 — market and cathedral** · 1.44.0 · 2026-09-30 · phase 5, world depth

#### Summary

market and cathedral. The city itself, after r143's places outside it. The Cinder Market re-authored as a table (tools/plan-market.py): 34 modelled stalls (draper, grocer, potter) in six rows along the avenue, lantern strings on poles across the avenue and two aisles, the hearth moved off the avenue's kerb into a court, the well its interaction always pointed at, sixteen keepers behind their counters. It replaces a ring of stalls laid by trigonometry and bays nudged by offRoad(), one of them into the tavern's wall. Lots fronting the main avenues and the market stand two to four storeys (74 raised). The cathedral - a box with two cylinders - is now the Cathedral of Hours, a modelled gothic church you walk into: aisles on an arcade, flying buttresses, twin 44 m spires with lit belfries, a rose over the portal, the apse, pews, the altar, its verger, a kneeler and a pilgrim; walk proof 9/9. Verified: parse/audit/dead clean; runtime audit against r143, 17 wards / 102 dialogue branches none broken, road obstructions 0, draw calls 436 -> 442; market probe 34/34 stalls, 16 keepers; all 14 captures looked at; 6/6 variants built and booted; smoke clean (r144 in the window title).

#### Patch notes

**State: r144 / 1.44.0, sealed 2026-09-30 ("market and cathedral").** Same
instruction as r143 below; r143 built the places outside the walls, r144
turned to the city itself — "continue and fix the city rebuild". The r142
walkaround and the r143 street shots said the same three things about the
inner city: the Cinder Market was an empty paved disc with a bonfire, the
main avenues were wide roads lined with one-storey sheds, and from anywhere
above street level the city was a flat field of red roofs with nothing
standing up out of it. r144 answers each with one authored thing.

**Next:** the rest of the city in the same way. The landmark halls (the Moon
Archive, the Pilgrim Shrine, the Northwatch Guild, the Gilded Finch, the
wall halls) are still `interiorHouse()` boxes with a cone on top; each wants
the cathedral's treatment at a smaller scale. The avenues want light at
their crossings (lamps belong at turns). The Rain Oath and the Skywatch
still have no walk proof.

#### The Cinder Market (authored)

It was a 31 m paved disc with the north avenue running through it, a ring of
twelve stalls laid on trigonometry and eight bays nudged by `offRoad()` — one
into the Cinder and Keg's west wall, so its keeper stood inside the tavern —
and a stone fire drum on the avenue's kerb that had no collider.

- **A table, not a generator** (`docs/AUTHORED-CITY-DRESSING.md`):
  `CINDER_MARKET_STALLS` (34), `CINDER_MARKET_POLES` (20),
  `CINDER_MARKET_LIGHTS` (10), each record with an id, an exact transform
  and a purpose. `tools/plan-market.py` does only the arithmetic of laying
  rows along the avenue and prints the table; re-run it and paste if the
  avenue moves. Six rows parallel to the avenue: one facing it on each side
  (`e1a`, `w1a`), one back to back with that (`e1b`, `w1b`), one across an
  aisle (`e3`, `w3`). The east rows break round a hearth court.
- **`cinderMarket()`** tests every stall's footprint (4.7 x 3.2, nine
  points) against the roads and everything that stood before the market,
  then builds; a record that does not fit is left out and logged, never
  moved. The Cinder and Keg and the brick house are built first so the test
  sees them. Each stall gets two colliders — the counter and the back rack —
  and the keeper's place between them stays open.
- **Stalls are modelled** (`tools/assets/market-stall.py`): a draper, a
  grocer and a potter on one booth frame (striped awning, scalloped valance,
  side cloths, counter, stock, a lantern on a bracket off the front post).
- **Light:** lantern strings between 3.9 m poles across the avenue and both
  aisles, sagging half a metre; one real light per string, the lanterns
  themselves only glow.
- **The hearth** moved 4 m east off the avenue's kerb (`MARKET_HEARTH`), a
  stone drum with an iron rim and a collider, two benches. **The well**
  (`MARKET_WELL`) is built at last — the "listen at the market well"
  interaction had always pointed at a well nobody made — and the
  interaction stands at it.
- **People:** sixteen keepers stand behind their counters facing their
  customers (`vanethMarketKeepers`, eight of them new), four at the hearth,
  four walkers starting in the aisles. `EMBER.market` exposes the tables and
  what was built; `tools/probes/probe-cinder-market.js` checks it.

#### Main streets stand taller

Half the lots fronting the two avenues through the centre were a single
storey. `frontageStoreys()` (in `innerInfill`) raises a lot whose front faces
a main avenue (a road 9.5 m or wider) or the Cinder Market to two to four
storeys by a fixed hash — 74 lots. A home's room is one storey whatever the
shell, so only the street changes; the extra storeys get their windows.

#### The Cathedral of Hours (walk-in)

The cathedral was a 12 x 22 box with a pyramid and two cylinders, standing
on a collider circle that reached into the lane in front of it; it had no
name. It is the Cathedral of Hours now — its bells turn the watches — and
three Blender models on one transform (`tools/assets/cathedral.py`,
`placeCathedral()`): the stone (textured), the glass and the furnishing
(plain colour, glow mask).

- Nave and clerestory on an arcade of five piers a side, two aisles, flying
  buttresses with pinnacles, the west front between two towers whose
  belfries glow and whose spires reach 44 m, a rose over a three-order
  portal, the apse's five lancets, a flèche on the ridge.
- Centre (89, -55.5), unrotated: the front faces the lane at z -34 across a
  small parvis, the apse ends two metres short of the z -76 lane. The lots
  already keep clear (`COMPILER_EXCLUSIONS` 89,-46 r22).
- Colliders are traced from the script's plan numbers; the altar's dais is
  two walkable decks. Four real lights inside, lamps either side of the
  door. The verger, a kneeler and a pilgrim (role residents), talk and
  directions for it, and "light a candle" at the votive rack.
- Captures: `vista-cathedral-west-front`, `site-cathedral-nave`.
- `inline-glb.js` finds markers by prefix, so the stone asset is
  `CATHEDRAL_STONE`: a plain `CATHEDRAL` also matched `CATHEDRAL_GLASS`.

#### Verified

Read off runs on the sealed file, in the harness (software WebGL, its own
seed) unless it says otherwise.

- `check-parse`, `audit-source` (B and C 0; section A's new names are all
  words in comments or asset markers), `audit-dom`, `audit-dead` (569
  functions, 0 dead), `test-switch-frames`, `test-switch-b9`: clean.
- Runtime audit (`tools/audit-runtime.js`, watch pinned to `labour`), r143
  → r144: errors 0 → 0; villagers 363 → 374; draw calls 436 → 442 (three
  stall models, three cathedral models); triangles 1,798,426 → 1,896,207;
  colliders 11,475 → 11,690; dialogue 16 wards / 96 branches → 17 / 102,
  none failed to open, pushed away or broke; residents moving over 30 s
  168 → 184; road obstructions in the carriageway 0 → 0, intruding 229 →
  229; blocked anchors 0; gate approaches 4, broken 0; unreachable
  interactions none.
- `probe-cinder-market.js`: 34 of 34 stalls built, none skipped, 20 poles,
  10 strings, 10 lights; no stall footprint touches a road; all 16 keepers
  within 0.9 m of their stall's spot. `innerBuilt.raised` 74.
- Walk proof (`probe-walk.js`), the cathedral: lane → portal → narthex →
  central aisle → before the dais → onto it (0.2 m, then 0.4 m) → through
  the arcade → up the side aisle, 9/9. The collider map at 0.75 m shows the
  aisle and apse walls closed and a 2.8 m door gap.
- All 14 `VISUAL_CANON.captures` shot and looked at (two new:
  `vista-cathedral-west-front`, `site-cathedral-nave`; the pilgrim was moved
  out of the middle of the nave shot and the front shot tilted up to hold
  the spires).
- Variants: 6/6 built and 6/6 booted — after one fix: r0 neuters
  `villager()`, and the keeper code read the last villager's `.g`; it now
  checks one was made.
- Smoke: game booted, WebGL up, bridge wired, chooser installed,
  `requestDevice` settles, window title "Emberwatch — r144" (with this
  container's software-GL and Linux Web Bluetooth flags, as for r143).
- Not run: `npm run dist` (no Windows toolchain here).

#### Known, and left

- The road audit's **`intruding` went 229 → 230**: the counter collider of
  `cm-e1a-6`, a 4.6 x 0.63 box whose circle approximation (`hypot(hw,hd)`,
  2.32 m) reaches the avenue although the box itself stops 1.8 m short of
  it. Not a real intrusion.
- The runtime audit's **worst resident cluster went 1 → 2**. Traced: once
  the audit parks the player 100 m away, far residents freeze mid-walk, and
  four of the eighteen who share the market's perimeter loop froze near its
  south-west corner. Not visible in play; the loop is unchanged.

#### In the code

- 2.83 MB (+377,774 bytes on r143).
- 5 functions added: `cinderMarket`, `frontageStoreys`, `marketFootprintClear`, `marketStallSpot`, `placeCathedral`.
- 1 function removed: `cathedral`.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r143 — places under the moon

**r143 — places under the moon** · 1.43.0 · 2026-09-30 · phase 5, world depth

#### Summary

places under the moon. Instruction: "design landmarks and places to explore … match that visual canon as close as possible, fix the npcs, populate the world, continue and fix the city rebuild." Every reference place is now somewhere you walk into, climb and look out from, each laid out in its own frame (mostly on the moon's bearing, so its proof shot holds the moon), the climbs with walk proofs: the Fallen Hall and the Veilscar falls (nave 5/5, stair to 15.05 m); the Oathfield (56 planted oath-blades, a lychgate, the winged angel; 10/10); the Watcher's Bluff over Lowmere (a 21 m crag above a lit hamlet, a watchtower beyond; 10/10); the Foxglove crossing (a humpbacked arch over the real brook, a gate tower); the Rain Oath (a causeway over a mere to a ring of stones, the knight remodelled); the Skywatch knoll (an armillary on its crown). New beyond the seven: Foxglove Mill, whose overshot wheel turns under its flume; the Lantern Grove, a bare oak hung with thirty lanterns; the High Step, a real climb up the inner wall by the south gate (8/8). New machinery: terrain landforms, walkable stairs and decks, a Blender kit (tube, leaf) and a vertex-alpha glow mask, landmark movers. Eleven residents live out there; role residents keep their pose and only glance at you; faces read at play distance and every role wears its part; talk and directions for every new place. Night sky rebuilt to the canon (cobalt/violet, one moon direction for disc, light and glint, staged meteor showers and omen, rain). One lane that ran into the back of a house rerouted: road obstructions 0. Removed the r138 stand-ins these replace. Installers not built (no Windows toolchain in the container). Verified: parse/audit/dead clean; runtime audit against the r142 archive, 16 wards / 96 dialogue branches none broken, draw calls 449 -> 436; walk proofs above; all 12 captures looked at (three reframed); 6/6 variants built and booted; smoke clean (r143 in the window title).

#### Patch notes

**State: r143 / 1.43.0, sealed 2026-09-30 ("places under the moon").** The
owner's instruction: "design landmarks and places to explore, you have the
visual canon … go wild just trying to match that visual canon as close as
possible, fix the npcs, populate the world, continue and fix the city
rebuild." Every reference place in `docs/REFERENCE-BUILD-MODE.md` is now a
place you can walk into, climb and look out from, with its own proof capture,
and the ones with a climb have a walk proof (`tools/probes/probe-walk.js`) run
in the harness. Three places beyond the seven were added the same way. The
r138 map-spine stand-ins they replace are gone.

**Next, in the owner's order:** the city itself — "continue and fix the city
rebuild". The places are outside or on the edge of it; the inner city still
has the wide empty streets, the bare market and the plain house fronts the
r142 walkaround showed. See "What is still open" at the end of this section.

#### How the places are built (read before adding another)

- **Frames.** Each place has one frame, `axisFrame(cx, cz, ox, oz)`: `s`
  along the place's axis, `t` across it, `at(s,t)` to world, `local(lx,lz)`
  for model-local offsets. A model placed with `ry: F.ry` has its local +Z
  along `s` and +X along `-t`. Most places are laid on **the moon's bearing**
  (`MOON_DIR` flattened), so the proof shot looks along `+s` and holds the
  moon: `OATH`, `LOW`, `RAIN`, `SKY`, `GROVE`. `FALLEN` faces out from the city
  (`placeFrame`); `FOX` and `MILL` sit across the brook (`brookLine`, 38 steps
  from the source to the pond); `CIT` is radial at the inner wall's south gate.
- **Landforms** (`landform`, `planAuthoredLandforms`): mesa, ramp and bowl
  shapes laid over the terrain noise before `raiseTerrain`. They take no
  randomness. **A later landform wins where two meet** — Lowmere's order is
  shoulder, valley floor, bluff, stair ramp, landing, crag, lane. The terrain
  grid smears any cliff over about one cell, so a steep edge always gets a rock
  model in front of it, with the landform's edge set *behind* the model's face.
- **Surfaces** (`addStair`, `addDeck`, `surfacesAt`): stairs, decks, ledges and
  bridge humps the player (and role and wild residents) stand on. `surfaceAt`
  takes the highest of terrain, wall walk, stairs and surfaces; captures stand
  on it too (`canonSetCapture`), so a proof camera can no longer end up inside
  a rock.
- **Models** (`placeLandmark`): Blender scripts in `tools/assets/*.py` on the
  kit (`_kit.py`: `box`, `jbox`, `span`, `cyl`, `tube`, `leaf`, `extrude`,
  `rock`, `arch_wall`), packed by `pack-glb.js`, inlined by `inline-glb.js`.
  One GLB, one merged mesh, box-projected world UVs, or `tex:'none'` for plain
  vertex colour (the mill, the oak — a wood texture over a plaster colour read
  as mud). Vertex-colour **alpha below 1 is a glow mask** (the material's
  `glow` colour): the Oathfield's fullers, the lychgate lantern, lit windows,
  the armillary's orb, the oak's lanterns. `opts.mover` keeps a piece in its
  own frame and turns it every frame (the mill wheel, `updateLandmarkMovers`,
  only within 200 m). Points take `rx`/`rz` (tilt and roll) as well as `ry`,
  and `s` (scale).
- **Clearings.** `CANON_SITE_CLEARINGS` is filled by `planAuthoredLandforms`,
  one entry list per place; it keeps the forest and the ruined ring's rubble
  off. Do not put new places in `WILD_CLEARINGS` (see r141/r142 below: that
  array also plants cairns and signposts).

#### The places (r143)

| Place | Where | What | Proof (read off runs) |
| --- | --- | --- | --- |
| The Fallen Hall & the Veilscar | ruins clearing (338,-326) | modelled nave you walk into; a 15 m cliff, falls into a misted pool, a 40-tread stair, the wizard's shelf | `vista-ruin-waterfall`, `site-ritual-circle`, `vista-veilscar-ledge`; nave walk 5/5; stair walk up to 15.05 m, shelf 15.25 m |
| The Oathfield | behind the graveyard, `OATH` | walled terrace, 56 planted oath-blades (glowing fullers, ribbons, three broken vows), lychgate from the graveyard's back gate, the winged angel with the moon between her wings | `site-memorial-field`, `vista-oathfield-angel`; walk graveyard → dais 10/10 |
| The Watcher's Bluff over Lowmere | `LOW` (-468,-178), off the track | 21 m crag with a rock prow, ten-cottage hamlet round a green and a well, sunken lane, 56-tread stair, a watchtower on its own crag with its fire lit | `vista-lower-town-overlook`; walk track → prow 10/10, stair to 22.05 m |
| The Foxglove crossing | `FOX` on the brook | the brook widened to a small river at the crossing; humpbacked arch, gate tower, lamps | `vista-river-bridge-castle` (the mill's gable in the distance) |
| Foxglove Mill (new) | `MILL`, 40 m upstream | timber-framed mill house on a stone storey; an overshot wheel that turns under its flume on trestles; the water off the flume; a plank footbridge; the miller | shots from the footbridge, the yard and the wheel |
| The Rain Oath | `RAIN` (382,322) | a mere, a kerbed causeway, an island ring of nine stones, the knight (remodelled) on a plinth facing the moon; rain wets it | `site-rain-oath` (no walk proof) |
| The Skywatch knoll | `SKY` (-58,505) | a knoll, an armillary on its crown, the companions at the lip, a cobalt lamp line up the path | `site-quiet-companion-skywatch` (no walk proof) |
| The Lantern Grove (new) | `GROVE` (500,-10), east past the track | a level clearing; a great bare oak hung with thirty lanterns (four real lights among the boughs, not thirty); eight sitting stones and a candle stone (one modelled boulder, `grove-stone`); the keeper | `vista-lantern-grove` and three more shots |
| The High Step (new) | `CIT`, the inner wall's south gate | two flights and a landing up the wall's inner face to a watch landing on the wall walk; a guard, a pilgrim, a runner | `route-cliff-citadel-ascent`, `vista-high-step-head`; walk avenue → wall walk 8/8, to 12.9 m |

#### Residents

- Role residents (`REFERENCE_BUILD_NPC_ROLES`) moved to their places. They
  **keep their pose** when you come near and only turn their head, and only
  if you are in front of them (|bearing| < 1.9 rad) — the greeting turn used
  to spin a seated watcher round on his ledge to face the camera.
- `WILD_RESIDENTS` (own stream, `wild-residents`): eleven people who live and
  walk out there (Lowmere, the toll, the mill, the Oathfield, the Rain Oath,
  the knoll, the grove, the track). They and the role figures stand on
  `surfaceAt`, not `terrainAt`, beyond the city.
- `VANETH_CONVERSATION` has entries for every new place; `VANETH_LANDMARKS`
  lists them (`wild-*`) so residents can send you there.

#### The city: one lane off a house's back

The one standing road warning — "1 collider(s) stand on a carriageway; worst
-129,118.2" — was a crooked lane whose end stopped at (-130,115.3). `onRoad`
treats a lane's end as round, so its last 3.5 m ran into the back of the house
at (-131.9,119.8) and counted the furniture inside as standing in the road.
The row now bends south of the house onto the street at x -122 (a comment
above `crookedLanes` says which row). `roadObstructions.inRoad` 1 → 0,
`intruding` 229 → 229, road overlaps, blocked anchors and broken gate
approaches all 0.

**Trap for the next re-bake:** `tools/plan-city.js` plans lanes 2.8–4 m wide
and validates lots against that, but the game lays every lane at
`LANE_MIN` = 7. Lots planned against a 3 m lane can stand in a 7 m one. A
re-bake has to plan lanes at `LANE_MIN` too.

#### Also in r143: the sky, faces, the harness

- **The night sky to the canon.** One `MOON_DIR` drives the moonlight, the
  disc drawn in the sky shader, the water glint and the hills' baked shading
  (the moon used to be a disc pinned at a world position, so from the
  wilderness it sat behind you while its light came from elsewhere).
  Blue-black zenith, cobalt horizon, moonlit cloud; the aurora is a faint
  cobalt-violet veil, not half the frame. Meteors and the sky-eye omen are
  staged events (a shower from one radiant every ~9 minutes with foreshadow,
  peak and aftermath; the omen one Still Hours in three); rain comes and goes
  and wets the stone. `EMBER.sky` forces any of them for probes.
- **Faces that read at play distance.** An eye was one dark box three
  centimetres wide; each is now a white, an iris and a lid line, with heavier
  brows and mouth, and ears on humans — all merged into the head mesh, no
  draw calls. `villager()` takes `look {variant, species, build}`, so every
  reference role wears its part (the wizard's tall hat and lit staff); role
  props sit at the palm grip, and sitting or kneeling roles lower their body
  (`poseDrop`). `tools/probes/probe-npc-studio.js` pins a lineup for review.
- **The harness waits for real frames.** It used to shoot a fixed 1.5 s after
  each teleport; in software rendering that was one standpoint behind (the
  first shot was always the spawn). It now waits for three rendered frames.

#### Removed, and why

The r138 map-spine stand-ins the places replace: the 24-blade scatter and the
cone "winged witness" in the graveyard, and its 12-post ring; the flat citadel
"ascent" through the north gate (cobbles, cross-step bands on the carriageway,
gate spires); the overlook's 12 stand-in houses and ledge bands by the outer
wall; the Foxglove river ribbon laid under the ground and its revetments,
stepping stones and glint posts; the rain-oath strip causeway; the skywatch
ledge walk and parapet. `canonSword`, `canonPost`, `canonRouteLamp`,
`canonPavingNode` and `KIT_OATH` went with them.

#### Verified

All read off runs on the sealed file, in the harness (software WebGL, its own
seed) unless it says otherwise.

- `check-parse`, `audit-source` (B and C 0; section A 132, every new name a
  word in a comment or an asset marker), `audit-dom`, `audit-dead` (565
  functions, 0 dead), `test-switch-frames`, `test-switch-b9`: clean.
- Runtime audit (`tools/audit-runtime.js`, watch pinned to `labour`), r142
  archive → r143: errors 0 → 0; villagers 352 → 363; draw calls 449 → 436;
  triangles 1,715,330 → 1,798,426; colliders 10,543 → 11,475; dialogue 14
  wards / 84 branches → 16 / 96, none failed to open, pushed away or broke;
  residents moving over 30 s 167 → 168, worst cluster 1; road obstructions
  in the carriageway 1 → 0 (intruding 229 → 229); blocked anchors 0; gate
  approaches 4, broken 0; unreachable interactions none.
- Walk proofs (`probe-walk.js`): Fallen Hall nave 5/5 and the Veilscar stair
  to 15.05 m, shelf 15.25 m; the Oathfield 10/10; Lowmere track → prow 10/10
  (stair to 22.05 m); the High Step 8/8 (to the walk at 12.9 m).
- All 12 `VISUAL_CANON.captures` shot and looked at. Three were reframed
  after looking: the overlook (the hooded watcher, two metres from the
  camera, was a black wall across the left third), the memorial field (Sister
  Amery's walk started two metres in front of the camera; it now starts
  halfway up the way) and the High Step's head (turned half right along the
  walk; square to the wall the gate tower took half the frame).
- Variants: `build-variants.js` 6/6 (r0's `villager` swap follows the new
  `look` parameter) and `check-variants.js` 6/6, all reporting r143.
- Smoke: game booted, WebGL up, bridge wired, chooser installed, `requestDevice`
  settles and the chooser closes after cancel, window title "Emberwatch —
  r143". This container has no GPU and no Bluetooth adapter, so it took
  `--use-gl=swiftshader --enable-unsafe-swiftshader --ignore-gpu-blocklist`
  and, on Linux, `--enable-experimental-web-platform-features` for
  `navigator.bluetooth` to exist at all.
- Not run: `npm run dist` (no Windows toolchain here).

#### What is still open

- **The inner city** (the next job): wide streets with nothing in them, a bare
  market, plain house fronts, back walls facing lanes.
- The Rain Oath and the Skywatch knoll have captures but no walk proof.
- The Windows installers were not built: the container this was done in has
  no Windows toolchain. `cd app && npm run dist` on the owner's machine.
- `plan-city.js`'s lane width (above).

#### In the code

- 2.47 MB (+722,044 bytes on r142).
- 38 functions added: `addDeck`, `addPool`, `addStair`, `applyLandforms`, `axisFrame`, `boxProjectUV`, `brookLine`, `fallMaterial`, `groundPath`, `hamletCottage`, `landform`, `landformLocal`, `landformSdf`, `landmarkMaterial`, `launchMeteor`, `mistAt`, `oathHash`, `placeCitadelAscent`, `placeFallenHall`, `placeFoxglove`, `placeFrame`, `placeLamp`, `placeLandmark`, `placeLanternGrove`, `placeLowmere`, `placeMill`, `placeOathfield`, `placeRainOath`, `placeSkywatch`, `planAuthoredLandforms`, `rainWanted`, `solidFlight`, `stairFlight`, `surfacesAt`, `updateLandmarkMovers`, `updateMists`, `updateRain`, `updateSkyEvents`.
- 5 functions removed: `canonPavingNode`, `canonPost`, `canonRouteLamp`, `canonSword`, `spawnCanonMeteors`.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r142 — walkaround

**r142 — walkaround** · 1.42.0 · 2026-09-28 · phase 5, world depth

#### Summary

walkaround. Instruction: visit every visual-canon site in person and check it against what the code claims, because "the code can say something and eyes can say otherwise." Visited all 8 stored VISUAL_CANON.captures cameras and read each frame against its own one-line target description. Four real bugs, none visible in any diagnostic. Biggest: r141's own WILD_CLEARINGS fix turned out to also feed a wilderness-cairn placer and two signpost pickers, not just the rubble check it was written for — registering the four new canon sites there silently planted a cairn 2m from the rain-oath knight, inside the very shot r141 had just cleaned. Split into a second array, CANON_SITE_CLEARINGS, read only by the rubble/tree check. Also found: the same sparse-ring-reads-as-litter shape from r141 repeated at the ruins (fallen-hall-outer-circle- stone, removed); a "frame the vista with bare branches" tree at three sites sized like a full background tree at 7-11m from its own camera, reading as a solid black wall across the frame at the overlook (cut to ~1/3 scale at all three); and the skywatch companion's optional wing pair rendering as two blade shapes nearly a metre long, burying the seated figure it was meant to accent (cut down, tilt narrowed). Checked and confirmed NOT broken: the foxglove river mesh (present, correctly placed, just dark at night), the ruins' waterfall veil color (#8fb7ff confirmed — a magenta read was ambient bleed), and three reference NPCs absent from their site's wide vista shot but present and correctly posed on direct approach — a camera-framing gap, not a missing NPC. Verified: parse/audit/dead clean, 6/6 variants, smoke clean (bluetooth chooser installed, r142 in the window title).

#### Patch notes

**State: r142 / 1.42.0, sealed 2026-09-28.** r141 below fixed the one
complaint it was given. The next session's instruction was broader and more
pointed: "do visual walkaround make sure npcs match visual canon and sites
make sense visually — the code can say something and eyes can say otherwise."
So: every one of the 8 `VISUAL_CANON.captures` cameras, visited with its own
stored position and look direction (not a guessed angle), screenshotted, and
read against the one-line `target` description already written for it. Four
real problems turned up, none of them visible in any diagnostic:

1. **r141's own `WILD_CLEARINGS` fix had a side effect nobody checked for.**
   That array turned out to drive five different systems, not one — a
   wilderness-verge cairn placer and two separate signpost-arm pickers among
   them. Registering the four new canon sites there to protect them from
   `ruinedRing()`'s rubble also, silently, gave each of them a cairn and a
   signpost pointing at them as if they were ordinary wilderness landmarks.
   One cairn landed 2m from the rain-oath knight — inside the exact "money
   shot" frame the previous session had just finished cleaning up, put there
   by the cleanup itself. Fixed by splitting it into a second array,
   `CANON_SITE_CLEARINGS`, that only `inWildClearing()` (the rubble/tree
   check) reads, leaving `WILD_CLEARINGS` itself — and everything else that
   walks it — exactly as it was.
2. **The same "sparse ring of small pavers reads as litter" shape r141 fixed
   at the rain-oath site also existed at the ruins**, `fallen-hall-outer-
   circle-stone`: ten 0.64m stones on a 9.4m ring, ~5.9m apart. Visible in the
   very screenshot taken to confirm the rain-oath fix was clean. Removed.
3. **`canonBareTree()` — a "frame the vista with bare branches" accent used at
   three sites — was sized and placed as if it were a background tree**, full
   scale, standing 7-11m from its own vista camera. From that camera it
   didn't frame anything; it was a solid black wall across the entire
   foreground, at the overlook completely blocking the "warm lower-town
   roofs" the shot exists to show. Cut to roughly a third of scale everywhere
   it's used (skywatch's two, the overlook's one, the bridge's one).
4. **The skywatch companion's optional wing pair** — two cones meant to be
   "loose cloth", `ConeGeometry(.28,.95,5)` tilted .55/.78 rad and scaled
   `(.85,1,.22)` — rendered as two blade shapes nearly a metre long flaring
   past the shoulders, reading as a giant triangular hat and burying the
   seated figure it was supposed to accent. Cut to `ConeGeometry(.14,.44,5)`
   at a tighter tilt so it sits near the shoulder instead of spanning past it.

Checked and NOT wrong, worth recording so it isn't re-litigated: the
foxglove-bridge river mesh (4-vertex quad, `#8fb7ff`, correct position,
`visible:true`) — it is just genuinely hard to see against dark ground at
night, not missing. The ruins' waterfall-veil material — confirmed `#8fb7ff`
in the scene graph; a screenshot that reads it as magenta is ambient-light
bleed, not a wrong color. Three reference NPCs (the graveyard's mourner and
caretaker, the ruins' wizard) that don't appear in their site's wide vista
shot — all three are present and correctly posed when visited directly; a
scenic camera simply wasn't framed to include them, which is not the same
bug as an NPC that isn't there.

Verified: `check-parse`/`audit-source`/`audit-dom`/`audit-dead` all clean,
6/6 variants, smoke clean (bluetooth chooser installed, r142 in the window
title). **Diagnostics can only tell you the counts are right — they cannot
tell you a cairn is sitting on top of your money shot, or that a wing cone
reads as a party hat. For anything visual, go stand where the camera stands.**

#### In the code

- 1.78 MB (+1,395 bytes on r141).
- No functions added or removed.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r141 — quiet road

**r141 — quiet road** · 1.41.0 · 2026-09-27 · phase 5, world depth

#### Summary

quiet road. The owner: "in your screenshot alone, I'm seeing nonsense in the road." Three wrong answers before the right one. Not the standing- stones ring 26 m off — its crystal and hidden light pillar were both exactly where they were meant to be. Not ruinedRing()'s loose wall-rubble, though that had the same unchecked-scatter bug already fixed twice this session elsewhere (its rubble skipped the road/clearing check its own wall stub used, and six of this session's own new sites were never in WILD_CLEARINGS for it to check against) — a pixel diff against the pre-fix screenshot proved that fix changed nothing at this site. What it was: nine rain-oath-ring-stone paving nodes, added earlier this session as ring dressing, 5.4 m out, no rotation, 3.8 m apart — far enough apart that they never read as a ring, only as litter. Found by projecting all nine world positions through the exact screenshot camera and landing, pixel for pixel, on the nine visible discs; removed. Also rebuilt tools/assets/oath-knight.py's kneeling pose around a limb(a,b) helper — every jointed piece now derives its own length and rotation from the two joints it spans, after the hand-guessed version put the down leg's thigh and shin rotations on the wrong leg and the figure read as a scattered pile with a floating helmet. Verified: 0 dead functions, parse/audit/dom clean, 6/6 variants, smoke clean (bluetooth chooser installed, r141 in the window title).

#### Patch notes

**State: r141 / 1.41.0, sealed 2026-09-27.** The owner sent a screenshot of
the rain-oath knight and said, plainly: "in your screenshot alone, I'm seeing
nonsense in the road. I really want to get rid of all the BS nonsense that we
see in the road." That one sentence took most of a session to run down,
because every fast, plausible answer turned out to be wrong, in order:

1. *Is it the standing-stones ring 26 m away sharing the frame?* No — its own
   `shrineCrystal` and hidden light-pillar were both exactly where the code
   says, doing exactly what the code says. Working as designed.
2. *Is it `ruinedRing()`'s loose wall-rubble, the same "two authors, no shared
   geometry" bug already found twice this session at the ruins site and the
   foxglove bridge?* A real bug either way — its rubble scatter checked
   `onRoad`/`inWildClearing` for the wall stub but never for the loose stones
   scattered up to 3.2 m past it, and the six sites this session added
   (rain-oath, skywatch, overlook, the bridge) were never in `WILD_CLEARINGS`
   for it to check against in the first place. Both are fixed. But a pixel
   diff against the pre-fix screenshot proved, in black and white, that fixing
   it changed **zero pixels** at this site. Wrong culprit.
3. *Is the newly-Blender-modelled knight itself broken?* Yes, separately —
   `getWorldPosition()` on a `dressPoints()`-baked static mesh reads the
   mesh's own origin, not its vertices, so it reported the knight sitting at
   (0,0,0) and looked like a bug that wasn't one. The real problem, caught by
   rendering the model's own preview PNG rather than trusting the in-game
   screenshot: the kneeling pose was built from ad hoc per-part offsets and
   rotations, and the down leg's thigh and shin had the rotations that belong
   to each other, so the figure read as a scattered pile of boxes with a
   floating helmet. Rebuilt `tools/assets/oath-knight.py` around a `limb(a,b)`
   helper — every jointed piece takes the two joints it spans and derives its
   own length, center and rotation, so a hip-to-knee-to-foot chain is
   connected by construction instead of by a hand-guessed number lining up.
4. *So what is actually in the road?* Raycasting the exact screenshot camera
   found nothing at the pixels the discs occupied — because the discs are
   0.08 m tall, flush with the terrain, and a coarse grid steps over anything
   that thin. The tell was `E.setPixel(1)` never being called before the
   probe's raycasts, which left the probe's canvas a few percent off the
   screenshot's real resolution — close enough to look right, far enough to
   miss a thin object every time. Fixed the scale mismatch, then confirmed
   with the one test that cannot lie: projected all nine `rain-oath-ring-stone`
   paving-node world positions through the actual screenshot camera and got
   nine screen coordinates that landed, pixel for pixel, on the nine visible
   discs. They were mine — added earlier this session as ring dressing for
   the rain-oath site, radius 5.4 m, no rotation, 3.8 m apart. Spaced that far
   apart with nothing tying them together, they never read as a paved ring;
   they read as litter. Removed. The causeway alone carries the site.

Verified: 0 dead functions, `check-parse`/`audit-source`/`audit-dom` clean,
smoke clean (bluetooth chooser installed, r141 in the window title), 6/6
variants. The fix that actually mattered was one deleted `for` loop; getting
there took a Blender preview re-render, a `WILD_CLEARINGS` registration a
pre-existing generator never had, a per-piece exclusion check, and finally a
screen-space projection check because nothing less direct would settle it.
**Parsing is not evidence — screenshots are not always evidence either, once
the thing you're looking for is thinner than your test's resolution.**

#### In the code

- 1.78 MB (+1,360 bytes on r140).
- No functions added or removed.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r140 — modelled not assembled

**r140 — modelled not assembled** · 1.40.0 · 2026-09-25 · phase 5, world depth

#### Summary

modelled not assembled. r136-r139 ("reference build", never archived) added a "visual canon" layer — ten vista sites scattered at the map's edges, each built around one preset camera angle — entirely as aBox/aCyl/aCone calls with hand-tuned rotations, the exact pattern this project moved away from for the city itself back at r121. The owner found it on foot: two motionless figures sitting on their own walkway outside a gate, eleven lamps where four belonged, and — worst — a bridge over no water at all, waterDepthAt() there returning a flat 0. The ruins turned out to have three separate, uncoordinated generators drawing overlapping stone in the same 16 m patch: the base game's own scatter, plus two new "rib" loops, plus an 18-rod ring, none aware the others existed. Every one of these was invisible to every audit this project owns — they parse, and audit-dead doesn't know a kneeling knight from a standing one. Fixed in place (the lamps thinned, the redundant ribs removed, the skywatch pair moved 11 m off their own path), and the bridge and three of the four posed figures rebuilt as actual Blender models: tools/assets/foxglove- bridge.py, oath-knight.py, hooded-watcher.py — each rendered to a PNG and looked at before it ever touched the game, which is the entire point. The first oath-knight render scattered across the frame from a wrong rotation axis; caught in the preview, fixed, re-rendered, confirmed, only then exported. The bridge now has a real river under it, built the same way Saltmere's was. PROJECT.md's "Making assets" section now states this as the standing rule for any posed figure or one-off landmark: model it, do not assemble it from primitives in the source file. Verified: 0 dead functions, 0 new road obstructions, 352 residents, 6/6 variants, smoke clean.

#### In the code

- 1.78 MB (+64,559 bytes on r139).
- No functions added or removed.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r139 — reference build

**r139 — reference build** · 1.39.0 · 2026-09-24 (date placed between its neighbours) · phase 5, world depth

#### Summary

Part of phase 5: World depth: districts, interiors, the world beyond the wall, physical light, the reference places, sound, the forest, the halls, the people.

r136–r139 were never archived. This is the live game of the repository's first commit (`app/renderer/index.html`): the reference build, places and roles from the owner's reference frames. r136 and r138 are lost; their work is in this file.

#### In the code

- 1.71 MB (+18,142 bytes on r137).
- 10 functions added: `addMapSpineCanon`, `addReferenceBuildNpcRoles`, `addReferenceBuildPlaces`, `addReferenceRoleProp`, `applyReferenceBuildNpcPose`, `canonPavingNode`, `canonPlace`, `canonPost`, `canonRouteLamp`, `canonSegment`.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r137 — npc visual canon

**r137 — npc visual canon** · 1.37.0 · 2026-09-23 (date placed between its neighbours) · phase 5, world depth

#### Summary

Part of phase 5: World depth: districts, interiors, the world beyond the wall, physical light, the reference places, sound, the forest, the halls, the people.

r136–r139 were never archived. This one survives as the copy of the game at the root of the repository's first commit (`index.html`): the visual canon for the residents, from the owner's reference frames.

#### In the code

- 1.70 MB (+23,406 bytes on r135).
- 21 functions added: `addBridgeCastleCanon`, `addMemorialCanon`, `addMoonCanon`, `addOverlookCanon`, `addRainOathCanon`, `addRuinsCanon`, `addSkyOmenCanon`, `addSkywatchCanon`, `addVisualCanonLayer`, `addVisualSpectacleCanon`, `buildCanonRain`, `canonBareTree`, `canonGroundY`, `canonMat`, `canonRand`, `canonRecord`, `canonSetCapture`, `canonSword`, `softPointTexture`, `spawnCanonMeteors`, `updateVisualCanon`.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r135 — the crowd parts

**r135 — the crowd parts** · 1.35.0 · 2026-09-23 · phase 5, world depth

#### Summary

the crowd parts. The owner went AFK in the market and came back unable to move in any direction: npcBlocked made a resident exactly as solid as masonry, tested per axis, so a crowd that closes around you is a cage. Reproduced by ringing the player with twelve bodies — on r134 the player moves 0.00 m. Bodies are soft now: anyone the player is standing in steps to the nearest clear spot just outside arm's reach, and the same test walks 5.6 m straight out. An open doorway also stopped asking to be opened; a door whose leaves have swung wide is just a doorway. Then the interiors, where two faults had been hiding each other. A HemisphereLight has no occlusion, so every room was flooded with 2.25 of open night sky; and the great tower's crown beacon, measured from inside the Great Hall, was a violet point light of intensity 7368 at two metres against 83 for a lit hearth, reaching sixty units down through the keep. That was the flat violet wash, not the sky. Indoors the sky eases to a fifth, the beacon lights the tower instead of the ward, and no light outside the room you stand in gets a slot. The Great Hall itself was rebuilt: 950 square metres that held a twenty-metre slab, a throne and two tables shoved against it now has a dais, trestle tables with benches, two hearths, banners and wall sconces.

#### Patch notes

**State: r135 / 1.35.0, sealed 2026-09-23.** The owner went AFK in the market
and came back unable to move: the crowd had closed around them. They also
asked, reasonably, whether changes were landing at all, because the Great Hall
looked exactly as it always had. **Both the live file and the packaged
`app.asar` were checked and did contain every r134 change — but the Great Hall
had never been touched.** The r133 "furniture" fix was two specific fittings in
two other buildings. That was a reporting failure, not a build failure, and it
is worth remembering: say which room you fixed.

**People stopped being walls.** `npcBlocked` refused the player's step if
anyone stood within arm's reach, tested on each axis independently, so a
resident was exactly as solid as masonry. Stand still in a busy square and
there is eventually no direction left to walk in. Reproduced by ringing the
player with twelve bodies: on r134 the player moves **0.00 m**. The player is
no longer blocked by bodies at all; instead `partCrowd()` moves anyone the
player is standing in to the nearest clear spot just outside arm's reach,
straight away first and round them if that is blocked, every frame whether the
player is moving or not. Same test now: the ring is already parted within
600 ms and the player walks 5.6 m and 6.0 m out of it. Geometry still stops
you; people do not.

**An open doorway stopped asking to be opened.** The Great Hall's leaves swing
wide at 2.9 m and the offer reaches 5, so you stood in an open doorway looking
into the room while the game said "press E to enter". A door with leaves that
has already swung open is now simply a doorway and offers nothing — from
across the street the prompt still names the building, up close it gets out of
the way. Shuttered shop doors keep their prompt, because those you cannot walk
through.

**The interiors.** Two faults, one of them systemic:

1. **A `HemisphereLight` has no occlusion.** It lights every surface from its
   normal and a roof means nothing to it, so the inside of every hall was
   flooded with 2.25 of open night sky. Indoors the sky and moon now ease down
   to a fifth, so a room is lit by its own fires.
2. **The great tower's crown beacon was lighting the rooms under it.** Measured
   from inside the Great Hall: a violet point light of **intensity 7368 at 2 m,
   against 83 for a lit hearth**, reaching 60 units straight down through the
   keep. That, not the sky, was the flat violet wash. Its reach is now 24 — it
   lights the tower, which is its job — and `cullLights` additionally gives no
   slot to any light outside the room you are standing in, which it already did
   in reverse for a home's own lamp.

**The Great Hall was rebuilt.** 34 by 28 is 950 m², and it contained four
things: a twenty-metre stone slab, a throne, and two small tables shoved
against the slab — the "big bar with tables stuck in it". It now has a dais at
the head with the seat and the empty seat beside it, two trestle tables the
length of the hall with benches, two hearths on the end wall, banners, wall
sconces instead of poles standing in open floor, and a clear aisle from the
door to the dais. `interiorGlow`, which is used in most of the other halls,
gained a weighted base and a cap over the flame, so every one of them reads as
a floor lantern rather than a glowing cube balanced on a stick.

**The seat you could not reach.** `great-hall-seat` was anchored at
`(0,-25)` with r=4, in a room that ends at z=-14 — eleven metres outside the
room it is flagged as belonging to, so it could never fire. It is on the dais
now, beside the chair it describes.

Verified: `inRoad` 0, `roadOverlaps` 0, `blockedAnchors` 0, doors clear,
gates 0 broken, `errors` empty, no unreachable interactions, 342 residents.
Audits B 0 / C 0 / dead 0, 6/6 variants, smoke clean.

**The camp (r0 barebones).** GPT is starting a city rebuild, and the owner
asked for a small camp on the **barebones variant** first, with textures that
make sense — somewhere to get the look right before it is scaled up. Done, and
what it taught is mostly about materials:

- **One texture was doing every job.** Tree trunks, tent canvas, benches,
  firewood, poles and crates were all the city's `wood`: a red-brown plank
  texture. Planks are right for a bench, wrong for bark, wrong again for
  canvas. r0 now registers its own `bark`, `canvas`, `rock`, `ash`, `iron`
  and forest `floor`, and two needle tones. They are registered inside
  `campsite()` and never touch the city — `mergeAll` resolves `MATS[k]` at
  flush time, so a key added before the build lands is enough, and anything
  that should repeat rather than stretch must also join `UV_TILED_KEYS`.
- **`MATS.foliage` is emissive** (`0x0b2d1a` at .46). That is why a night
  forest glowed kelly green like moulded plastic. The camp's needles are
  ordinary standard materials and the tree line finally sits dark under the
  sky.
- **The orange was never the textures.** The clearing was lit by the **dusk**
  palette — an orange sky at 1.5 and a warm sun at 1.86 — underneath an aurora,
  which is the night sky. Lighting is restored from the save, so whichever mode
  was last stored is the one you get. r0 pins itself to `night`; the four
  watches still turn, they just no longer drag the sky with them. **Check the
  lighting mode before blaming a texture.**
- Tents were 3.0 across and 2.9 tall, standing higher than the tree line and
  making the fire look like a candle. They are sized off the people who sleep
  in them now.

**The fire is the Peak's.** `variants/src/barebones.js` finds `r0-flame`,
`r0-fire` and `r0-embers` **by name** and reads `flame.userData.mats` and each
tongue's `userData.ph`. That block is kept verbatim through any rework of the
camp; a probe after every rebuild confirms all five tongues and both materials
are still there.

#### In the code

- 1.67 MB (+7,302 bytes on r134).
- 5 functions added: `authoredLantern`, `interiorSconce`, `partCrowd`, `placeCityLantern`, `updateInteriorLight`.
- 2 functions removed: `blocked`, `npcBlocked`.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r134 — people in the square

**r134 — people in the square** · 1.34.0 · 2026-09-22 · phase 5, world depth

#### Summary

people in the square. The owner's note on r133 was that the residents look weird, and that r133 had been thinking functionally where they were thinking aesthetically. Both were true: the residents walked and pathed and did not clip, and they still looked wrong. Portraits of one resident per species showed why. The head was a quarter of the figure and sat straight on the collar — there was a neck mesh, but it was 0.2 tall centred on headY while the head's underside reaches headY-0.12, so it had spent its whole life inside the head. Long-ear ears used a rotation of exactly ninety degrees, so a 0.43 cone starting 0.30 out reached 0.73 from the centre on a figure with 0.32 shoulders: wings. And every leg ended in a bare cylinder with no foot. All three fixed, the feet merged into the leg mesh so the draw calls are unchanged at 27,806. Aiming the portrait camera also caught a convention error that had quietly spoiled every look-at screenshot of the session: the camera's forward vector is the negation of the one residents face along. The market was thickened at the owner's request — it had twenty stalls and bays with counters, awnings, stock and lanterns, and nobody at a single one of them. Sixteen market people later the plaza holds 24.6 on average instead of 11.1. Two residents were found standing inside walls, having walked in: the shove that unsticks a stalled resident only pushed away from other bodies, so anyone stuck in geometry alone had no escape. Wedged 2 to 0, clumps 0, 319 of 342 walking.

#### Patch notes

**State: r134 / 1.34.0, sealed 2026-09-22.** The owner's correction on r133
was exact and worth keeping in front of whoever reads this next:
*"no the npcs look weird, you're thinking functionally i'm thinking
aesthetically, thicken the market for sure."* r133 had proved the residents
walked, pathed and did not clip — and concluded they were fine. They were
fine, and they still looked wrong. **An audit that returns zero is not the
same as something looking right, and no metric in this project measures how a
resident reads.**

**Look at them before changing them — and check the camera first.** Portraits
of eight residents, one per species and build, are what this revision was
worked from. Aiming that camera exposed a convention error that had silently
spoiled every "look at X" screenshot taken this session: **`EMBER.look(yaw)`
drives a camera whose forward vector is `(-sin yaw, -cos yaw)`, the opposite
of the NPC facing convention `(sin ry, cos ry)`.** To point a camera at a
target from C, the yaw is `Math.atan2(C.x-T.x, C.z-T.z)`. Get the sign wrong
and the shot looks plausible — a street still looks like a street when you are
facing the other way down it — so nothing tells you except a subject that
never appears in frame.

**What the portraits showed, and what was done:**

- **A head a quarter of the figure tall, sitting straight on the collar.**
  There *was* a neck mesh: 0.2 tall, centred exactly on `headY`, while the
  head sphere's underside reaches `headY-0.12` — so the entire neck was inside
  the head and had never been visible. The neck is now 0.42 and dropped to
  bridge collar to jaw, and the head pivot is scaled to .86. **Scaling the
  pivot, not the sphere** takes the eyes, brows, nose, mouth, ears, hair and
  hats down with it, so nothing drifts off the face.
- **Long-ear ears stuck straight out sideways.** `rotation.z = side*PI*.5` is
  exactly horizontal: a 0.43 cone starting 0.30 out reached 0.73 from the
  centre line on a figure whose shoulders are 0.32. Wings, not ears. Shorter,
  and swept up and back off the skull.
- **Legs that stopped in the air.** Every resident ended in a bare cylinder.
  They have feet now, merged into the leg mesh the way the palm already merges
  into the sleeve — **draw calls are unchanged at 27,806**, measured against
  the r133 archive.

**The market is thickened.** It had twelve ring stalls and eight merchant bays
— counters, awnings, stock, lanterns — and **not one person at any of them**,
in a square whose ward text calls it "a dozen overlapping conversations".
Sixteen market people: eight keepers at the bay counters, four at the fire,
four walking the square. Twelve of them hold their ground, which a resident
with no route does, facing an anchor. **Plaza population went 11.1 to 24.6
average** (min 22, max 27) over eight samples in a 31 m radius.

**Two resident faults found on the way, both real:**

1. **Two residents standing inside walls**, permanently — Brother Cael in a
   0.3-thick chapel wall, and an outer resident in a shed. They are authored
   clear of it and *walk* in, so no spawn check can help. The shove that
   unsticks a stalled resident only pushes away from other **bodies**: someone
   stuck in geometry with nobody near them had no escape at all. They do now,
   and wedged went 2 to 0. **This same fix was written and then withdrawn
   during r133 because it appeared never to fire — it was validated against a
   test that did not exclude `npc.indoors`, so the only "buried" residents it
   saw were people at home in their own houses.** See §6.
2. **Two residents in the same spot, distance 0.00.** `navPlace` finds
   walkable ground and does not care who is already standing on it; adding the
   market keepers put one exactly on top of an existing resident. Spawning now
   spirals out until the spot is clear of geometry *and* of everybody else.

Verified: `inRoad` 0, `roadOverlaps` 0, `blockedAnchors` 0, doors clear, gates
0 broken, `errors` empty, 319 of 342 residents walking, 0 wedged, 0 clumps,
2 of 311 stalled (the same order as before any of this). Audits B 0 / C 0 /
dead 0, 6/6 variants, smoke clean.

**Still open:** the face itself is still two dots and a line, and hands are
still round mittens on straight arms — the next aesthetic pass, if the owner
wants one, is faces and arm rest poses. The seeded walk-in-home roll and the
world-seed UI wording remain open from r132.

#### In the code

- 1.67 MB (+6,685 bytes on r133).
- No functions added or removed.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r133 — nothing hangs on nothing

**r133 — nothing hangs on nothing** · 1.33.0 · 2026-09-22 · phase 5, world depth

#### Summary

nothing hangs on nothing. A walk round the city for clutter that makes no sense and residents that are broken. The residents turned out to be fine — nobody wedged in geometry, nobody permanently stuck, no clump that lasts longer than two people passing each other — but the clutter audit had been looking at the wrong thing for its whole life. aBox, aCyl and aCone merge into one mesh per material, so there is no individual prop left in the scene to test, and every scene-graph audit of the city's props has been inspecting a handful of giant meshes. Tapping the three constructors gives the first true inventory of Vaneth: 39,417 solids. It found 42 trade signs whose bracket never touched the board it was supposed to carry, hanging at eye level on every shopfront; the tavern light the owner reported by name, floating a metre above the bar; the same fault in the refuge's tool shelf; and 33 boxes built with no material at all, because compileDistrict never copied the accent colour off its spec and so every lot in all six authored wards drew its sign board with an undefined key. Gable ends also got windows: facade windows only ever did front and back, so any building standing side-on to its street showed a blank slab. Three false trails on the way, all recorded in PROJECT.md so they are not walked again — the largest being a stuck-NPC test that did not exclude residents who were indoors at home.

#### Patch notes

**State: r133 / 1.33.0, sealed 2026-09-22.** The owner asked for a walk round
the city to find "nonsensical clutter and broken npcs" and fix them. Both
halves were done by measurement as well as by eye, and the headline is that
**most of what was looked for was not there, and the one thing that was there
had been invisible to every audit this project owns.**

**The instrument that was missing.** `aBox`, `aCyl` and `aCone` *merge* into
one mesh per material. By the time the city is on screen there is no such
thing as an individual prop: traversing the scene graph finds a handful of
giant meshes and eight instanced meshes that are not the city at all. So every
scene-graph audit of the city's props has been looking at nothing, and three
separate tests written this session returned confident zeroes off the wrong
geometry. `tools/trace-solids.js` taps the three constructors and
`tools/audit-solids.js` reads the result — 39,417 solids, the first true
inventory of what Vaneth is made of. **Read §6 before writing another
geometry audit.**

**What it found, and what was fixed:**

- **42 trade signs hanging in mid-air.** The bracket is 0.9 long centred on
  the wall, so it reaches 0.45 out and occupies y 2.49–2.61. The board hung
  0.75 out with its top at 2.425 — short of the arm horizontally *and* clear
  of it vertically. They never touched, on every shopfront in the city, at eye
  level. The arm is now 1.5 long and set proud, and the board meets it.
- **"The lightbar."** The owner reported this one by name revisions ago. It is
  the Cinder and Keg's bar light: 3.55 m of amber at y 2.45 with a metre of
  clear air beneath it and nothing above. It now hangs off the ceiling beams.
  The Westwall Refuge's tool shelf was the same fault and now stands on two
  uprights.
- **33 boxes built with no material at all.** `compilerLot` reads
  `district.accent`, and `compileDistrict` never copied `accent` off the spec,
  so every lot in all six authored wards was built with `accent === undefined`
  and the sign board over each door got an undefined material key. One word.
- **Blank slabs along the streets.** `facadeWindows` does the front and back
  faces and has never touched the two gable ends, so any building standing
  side-on to its street showed a bare wall the full height of it. The flanks
  now carry windows — sparser than a frontage, and not on the ground floor.
  Drawn from `planHash`, deliberately **not** `worldRandom()`: this runs once
  per building across the whole city and taking draws from the world stream
  here would reshuffle everything downstream of it.

**What was looked for and is genuinely not there.** Worth recording so the
next session does not spend the same hours: **0 residents wedged in geometry,
0 persistently stuck, 0 persistent clumps** (12 pairs came within 1.15 m over
50 s, each seen once or twice — people brushing past each other, which is what
that should look like). **0 props standing in a carriageway** that are not
meant to be: the 58 solids on paving are all castle and landmark — curtain
buttresses in the citadel lane, the gatehouse, the Great Hall's doorposts.
After the fixes above, **9 solids read as floating and all 9 are false
positives**, roof lanterns sitting on roof apexes (see §6 for why).

**Three false trails, each of which looked like a finding for a while:**

1. "36 NPCs standing inside solid geometry" — residents indoors at home. A
   stuck/wedged test that does not exclude `npc.indoors` is measuring nothing.
   A safety net to push buried residents out of geometry was written, found to
   fire zero times because nothing is ever buried, and removed again.
2. "53% of buildings turn their back on the street" — three different
   orientation metrics disagreed with each other, and the collider's `ry` does
   not always match the building's visual `ry`. No number is quoted for facade
   orientation because none of them could be trusted; the blank-wall fix above
   came from a screenshot instead.
3. "2,174 floating" then "230 floating" — the first counted forest canopy, the
   second omitted cylinders and cones. Both are the same trap this project
   already fell into once at "899 floating".

**Still open, unchanged from r132:** the market is thin — 8 to 15 people in a
31 m plaza, averaging 11.1, with 49 of 287 outdoor residents having it on
their round. It reads empty for somewhere the ward text calls "a dozen
overlapping conversations". Raising it is an authoring decision, not a bug
fix, so it is left for the owner to call. The seeded walk-in-home roll and the
world-seed UI wording are also still open; see below.

#### In the code

- 1.66 MB (+1,589 bytes on r132).
- No functions added or removed.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r132 — streets that bend

**r132 — streets that bend** · 1.32.0 · 2026-09-22 · phase 5, world depth

#### Summary

streets that bend. The roads were the last part of the city still drawn with a ruler: two dead-straight cardinal avenues and a symmetric grid. Both cardinals and all eight lattice lines now keep their exact endpoints — every gate and frontage authored against them still lines up — and kink two to four times in between; the ring roads are polygons rather than circles; the lattice offsets are uneven, so the quadrants stop mirroring. Three seed-dependence bugs came out of it. The bends were drawn with the world seed, so on any other profile the roads moved and the baked city did not: the smoke run had 244 colliders standing in a carriageway while the harness showed none. The plan is now drawn by planHash, with the seed left out, and is identical on every profile. The citadel's four corner bastions, at radius 69, had always sat outside the 54 clearance disc and were missed by luck; side streets now clear a 78 precinct. And a lattice line crossing an authored ward cannot thread a 7 m carriageway between rowhouses spaced 14.3, so a street now stops at a ward and picks up beyond it, the same way it already stopped at a landmark hall — the ward is authored, the cross-street is new, so the street gives way rather than the buildings. The lot table was regenerated against the final network: 1,801 lots, up from 1,513. Verified: compiler lots in a road 7 to 0, inRoad 244 to 1, no road overlap, no blocked anchor, gate approaches whole, 303 of 326 residents walking.

#### Patch notes

**State: r132 / 1.32.0, sealed 2026-09-22.** The owner's instruction was
*"alright fix roads"*, meaning the road skeleton, which the Blender top-down
had shown to be a survey drawing: two dead-straight cardinal avenues and a
symmetric ±42/±124 lattice. Roads now bend. Both cardinals and all eight
lattice lines are laid by `crookedAvenue`, which keeps both endpoints exact —
so every gate, district and frontage authored against those numbers still
lines up — and puts two to four kinks in between; the ring roads are
`crookedRing` polygons rather than circles; the lattice offsets are uneven
(−128/−46/38/119 across, −118/−37/44/132 down) so the quadrants stop being
each other's mirror. `ringRoad()` is gone.

**Three real defects came out of doing it, and all three were seed
dependence.** They are worth reading before touching this area again:

1. **The plan must not read the world seed.** The bends were drawn with
   `terrainHash`, which mixes `WORLD_SEED`. The lot tables are baked against
   one drawing of the roads, so on any other profile the roads moved and the
   city did not: the smoke run, which has its own seed, put **244 colliders in
   a carriageway** while the harness run showed 0. The harness alone would
   never have caught this — the smoke test did, because it runs on a different
   profile. Roads are now drawn by `planHash`, the same mix with the seed left
   out, so the street plan is identical on every machine and every profile.
2. **The citadel's corner bastions were never covered.** `CITADEL_CLEAR` is a
   54 disc, but the four corner drums stand at radius 69 with a 3.5 collider
   each, so they sit outside it. The old ±42 lattice missed them by seven
   metres of luck. Side streets are now clipped against `PRECINCT_CLEAR` (78),
   which encloses the bastions with margin; the cardinal avenues are the
   gatehouse approach and keep the tight 54.
3. **A street does not run through a terrace.** `LANE_MIN` makes every
   carriageway 7 wide, and a ward row is spaced 14.3, so a lattice line
   crossing an authored ward cannot thread between two rowhouses — it lands on
   one. `layRoad` already stopped at an authored landmark hall
   (`throughBuilding`); it now does the same for the six compiler wards
   (`throughWard`, built on demand from `COMPILER_LOTS_BAKED`) when a lattice
   line asks for it. The street stops at the ward and picks up on the far
   side. **This replaced an earlier fix that nudged seven ward lots out of the
   way and dropped two of them** — the wards are authored and the cross-streets
   are new, so the street is what should give way, not the building.

**Numbers, read off runs.** Compiler lots standing in a carriageway: 7 → 0.
`roadObstructions.inRoad`: 244 on the smoke seed → 1; 0 on three of four
seeds tried. `roadOverlaps` 0, `blockedAnchors` 0, gate approaches 0 broken,
`errors` empty, 303 of 326 residents moving over thirty seconds. The lot table
was regenerated against the final network: **1,801 lots** (1,331 frontages +
470 interiors, up from 1,699), 63 lane segments, 143 shops. Audits A 67 /
B 0 / C 0 / dead 0; 6/6 variants built and 6/6 check.

**Two things left open, deliberately, for the owner to call:**

- **The city still moves with the seed in one place.** Which lots become
  walk-in homes is still a seeded roll, so `doors` came out 151 / 169 / 201 on
  three profiles. The single remaining `inRoad` collider is a consequence: one
  house sits hard against a lane, and on the seeds where it becomes a walk-in
  home, one 0.85-reach piece of its furniture is over the kerb. It is indoors
  and not visible from the street. Baking that roll would fix it and would
  also make the interior budget stable, but it changes how many interiors the
  game builds, which is a call worth making deliberately rather than in
  passing. `furnishHome`/`furnishShop`'s room mirroring was the same class of
  bug and **is** fixed here — it now uses `planHash`.
- **The world-seed UI still claims more than it does.** The owner already
  asked about this: *"if the generator is gone why is the world seed thing
  still there?"* Checked rather than assumed — `WORLD_SEED` is **not** dead. It
  still drives terrain, the wilderness, plant life, resident naming and home
  assignment. What it no longer drives is the city plan: the lots, the lanes,
  the compiler wards and now the streets are all baked or `planHash`-drawn. So
  "forge a new Vaneth" does something real, but not what it says — the city
  itself comes out identical. The honest fix is to reword it, not delete it.

#### In the code

- 1.66 MB (+23,946 bytes on r131).
- 4 functions added: `crookedAvenue`, `crookedRing`, `planHash`, `throughWard`.
- 1 function removed: `ringRoad`.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r131 — the plan redrawn

**r131 — the plan redrawn** · 2026-09-22 · phase 5, world depth

#### Summary

the plan redrawn. A Blender top-down of the exported city showed what screenshots never had: Vaneth was a bullseye. Concentric rings, four dead-straight avenues, every block a rectangle, every house the same footprint, every block interior a void, and the four quadrants mirroring each other. The lot table is rebuilt against that. Nine hand-placed quarters give character by nearest seed rather than by angle, so no quarter is another's mirror; building width spread goes from 2.8 m to 10.9 m, sheds through halls; 1,054 buildings now stand inside the blocks that used to be empty; and 95 segments of crooked lane cut through the lattice, two or three to a block, by pattern — spine, court, fork or left solid. 1,513 lots, up from 1,325, denser in every ring. Two latent crashes found on the way: sync() read a const still in its dead zone, and the function it read had a `node` out of scope, so it had never once run successfully. Verified: nothing floating, nothing buried, no building in a road, no blocked anchor, 149 walk-in doors all clear.

#### In the code

- 1.64 MB (−3 bytes on r130).
- No functions added or removed.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r130 — props and porters

**r130 — props and porters** · 2026-09-22 · phase 5, world depth

In its own panel header: *r130 props & porters*.

#### Summary

props & porters. Every held prop now uses its corresponding wrist grip; the guard shield is a forearm item, and the far LOD does not leave nested props visible. Eight living carts remain, with unencumbered porters, 2.45 m trail, 2.25 m hard clearance and a pull pose. Forge/artisan aprons, scholar book/coat and watch armour were reshaped to remove dark board silhouettes. The QA harness now ignores benign closed-pipe EPIPE errors. Full runtime audit clean. <- current

#### In the code

- 1.64 MB (−67,859 bytes on r129).
- 1 function added: `crookedLanes`.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r129 — resident hands

**r129 — resident hands** · 2026-09-22 · phase 5, world depth

#### Summary

resident hands. A reported close-up of Jarek Quarrier showed sleeves ending bluntly and a hammer hiding the wrist. Every animated arm now includes a low-poly species-toned palm and thumb, merged into its existing limb mesh; held props sit behind the grip. Scholar books now show a page face and sit below the chest. City/interior work untouched.

#### In the code

- 1.70 MB (+2,977 bytes on r128).
- No functions added or removed.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r128 — rooms you can see

**r128 — rooms you can see** · 2026-09-22 · phase 5, world depth

#### Summary

rooms you can see. The owner: "there's weird clipping in all the interiors." Not clipping — one point lamp per room, physical falloff, so the shelf beside it blew out and the floor three metres away was black. Every walk-in room gets a second light now: dim, wide, cool, high, budgeted exactly like the first and only alive while you are inside. Warm pool against cold fill, which is the grammar the owner's reference clips use. Found while fixing it: the street kit's glTF callback could reach shaderWarmMs before that `let` had been evaluated, killing every kit piece — door surrounds, frames, banners, the lot — with nothing but a console warning. Declared early now. That race means some sessions have been running with the kit missing.

#### In the code

- 1.70 MB (+2,211 bytes on r127).
- 1 function added: `interiorFill`.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r127 — one shop everywhere

**r127 — one shop everywhere** · 2026-09-21 · phase 5, world depth

In its own panel header: *r127 one shop, everywhere*.

#### Summary

one shop, everywhere. The owner's own screenshots, fixed: the Great Hall's generic wall-and-floor clutter pass (barrels, crates, sacks — the same set any tavern gets) is skipped now that the hall has its own composed furniture, and the district compiler's 20 solid-box stalls ("a bell hangs on a string", forever, nobody behind the counter) are now the same walk-in room every other shop is — 13 of 20 open, the rest stay shut the same way a blocked terrace shop does. Caught and fixed in the same pass: one shop's own interior shelf was standing in a road at the end of a tightly packed compiler row; checked directly now, the same rule r125 wrote for street lanterns. Shops 113, shop sum 669314 — a real change, not drift; parcels and resident addresses untouched, and both numbers repeat exactly across two runs and a fresh seed.

#### In the code

- 1.70 MB (+1,503 bytes on r126).
- No functions added or removed.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r126 — nothing left to roll

**r126 — nothing left to roll** · 2026-09-21 · phase 5, world depth

#### Summary

nothing left to roll. The owner: "I don't even want any part generated." The two remaining systems that move where anything stands — 268 outer residents walked down every arterial street, and the district compiler's 126 attempted lots — are baked the same way r125 baked the terrace walk. Proven with two fresh, never-used seeds: both give the exact city the fixed seed always has (shops 115, parcels 98, same shop sum, same resident-address sum). WORLD_SEED no longer moves a building, a shop or a resident anywhere. About fifteen worldRandom() calls remain, all decorative (texture dither, a ruin's rubble, which good sits on a counter) and none of them move a single fingerprint number — left as is, documented, not hidden.

#### In the code

- 1.70 MB (+49,528 bytes on r125).
- 2 functions removed: `compilerLotClear`, `outerDistrictFor`.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r125 — the city holds still

**r125 — the city holds still** · 2026-09-21 · phase 5, world depth

#### Summary

the city holds still. innerInfill's live terrace walk — worldRandom() rolls for every house and shop's width, depth, storeys, material, accent and whether it became a shop, one after another down every street — is retired. The walk was run once and its exact output frozen into a table (CITY_LOTS_BUILT / CITY_LOTS_VACANT); innerInfill replays it. Same city, verified house-for-house and shop-for-shop against the live build it replaced, but it can no longer reshuffle when something else changes, and any one lot is now a line in a table instead of a hash to reverse-engineer. First step of a larger, explicit move away from procedural generation toward one hand-finished map; the rest — residents, wilderness, clutter, the roads and districts themselves — is still generated and is the next phase, not this one.

#### In the code

- 1.65 MB (+171,442 bytes on r124b).
- 1 function removed: `frontageClear`.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r124b — material and street logic

**r124b — material and street logic** · 2026-09-21 · phase 5, world depth

In its own panel header: *r124 material & resident pass*.

#### Summary

The second file archived as r124: the material and resident pass carried on into the street logic, on the way to r125. material & resident pass. Structured 128 px painted building materials, 82% balanced rendering (98% clear / 62% performance), tight warm bloom and the existing FXAA finish. Five peoples now have three build axes and eight job silhouettes; hooded people are rare, and props are fixed to animated arm pivots rather than clipping through bodies. City layout, road and collision generation untouched.

#### In the code

- 1.48 MB (+7,281 bytes on r124).
- 6 functions added: `assignCarts`, `carryCart`, `cartGeometry`, `shopRoomCache`, `syncShopRooms`, `withBins`.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r124 — material and resident pass

**r124 — material and resident pass** · 2026-09-21 · phase 5, world depth

In its own panel header: *r124 material & resident pass*.

#### Summary

material & resident pass. Structured 128 px painted building materials, 82% balanced rendering (98% clear / 62% performance), tight warm bloom and the existing FXAA finish. Five peoples now have three build axes and eight job silhouettes; hooded people are rare, and props are fixed to animated arm pivots rather than clipping through bodies. City layout, road and collision generation untouched.

#### In the code

- 1.48 MB (+28,795 bytes on r123).
- 9 functions added: `doorLocked`, `dressLotYards`, `dressRoadEnds`, `enterShop`, `furnishShop`, `pruneLanterns`, `removeLantern`, `shopNoun`, `stockItem`.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r123 — clean poly polish

**r123 — clean poly polish** · 2026-09-21 · phase 5, world depth

In its own panel header: *r123 clean-poly polish*.

#### Summary

clean-poly polish. 72% balanced render scale with clear and performance alternatives, post-grade FXAA and smooth hard-surface/NPC kit normals. Trees, grass and their low-side-count silhouette stay faceted. The same seal carries a geometry pass: a fix for kit pieces that were exporting into the walls (surrounds, frames, timber, lanterns, leadlights now stand proud), roof dormers with lit windows, and 221 wall banners. Seed, doors, collision and residents untouched; the homes fingerprint matches r122.

#### In the code

- 1.45 MB (+8,924 bytes on r122).
- 1 function added: `roofDormers`.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r122 — street dressing

**r122 — street dressing** · 2026-09-21 · phase 5, world depth

#### Summary

street dressing. Stone quoins up the street corners of half the taller homes, a scalloped teal valance on the awning of every frame shop (100 of them), and paving that keeps crisp texels up close instead of smearing into streaks. Seed, doors, collision and residents untouched: the homes fingerprint matches r121.

#### In the code

- 1.44 MB (+16,144 bytes on r121).
- No functions added or removed.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r121 — the city takes shape

**r121 — the city takes shape** · 2026-09-20 · phase 5, world depth

In its own panel header: *r121 city kit*.

#### Summary

the city takes shape. The generator now dresses its existing façades with authored stone surrounds, shutters, upper timber, hooded lanterns and rare verdigris panes. Rendering moves from a deliberately pixel/purple default to a glossy saturated low-poly cobalt night; mixed-stature residents smoke pipes. The city keeps its seed, nav, doors, collision and routes; the balance work first measured at r120 ships alongside it.

Also: **the city takes shape** — the first authored façade pass: stone door surrounds, framed shutters, heavy timber upper fronts, hooded lantern silhouettes and sparse verdigris leadlight; the renderer shifts to a glossy saturated low-poly night, then receives a clean-poly finish (higher default render buffer, trilinear/aniso texture filtering, tight bloom, less grit). The market has readable merchant bays, while a mixed five-people resident kit brings distinct silhouettes, faces, clothes, gait and pipes/smoke. The generator, seed and collision rules stay intact. Sealed after the full runtime audit and a 6/6 variant boot check; no r121 installer yet.

#### In the code

- 1.43 MB (+55,211 bytes on r120).
- 4 functions added: `dressCityFronts`, `dressPoints`, `kitGeometry`, `update`.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r120 — measured variants

**r120 — measured variants** · 2026-09-16 · phase 5, world depth

#### Summary

measured variants. The balance probes played: The Long Night cannot hurt you if you fight back at all (five minutes, vitality never below 100) and the dark is better than the lit street, which is the opposite of its own design; Emberfall's ember read 100% at every brazier it lit, 24 of 32 in fifteen minutes. Both verdicts are the owner's to act on. EMBER.findPath lets a probe walk the streets like someone who knows them. The resident grid stopped rebuilding a few hundred arrays a frame, which took The Long Night's last hitches with it: four soaks, none.

Also: **measured variants** — Emberfall and The Long Night are played rather than soaked, and there are numbers for what they are like: both are too easy in the way the probes play them (§7). The Long Night's own hitches are gone too — the resident grid stopped handing the collector a few hundred arrays a frame

#### In the code

- 1.37 MB (+869 bytes on r119).
- No functions added or removed.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r119 — the long frames

**r119 — the long frames** · 2026-09-16 · phase 5, world depth

#### Summary

the long frames. The 300 ms hitches the soaks had been catching since r116 are found and gone. The game now says where a frame went (FRAME_COST, EMBER.frameCost), and with that, seven instrumented Wardens soaks caught four and named three causes: npcObstructed testing all 326 residents for every moving resident (now the nine cells of the resident grid), the path queue running seven long searches with no time limit (8 ms a frame now), and a bell re-anchoring every resident at once with a line-of-sight test sampled every 1.1 m (40 samples maximum, three re-anchors a frame). Six soaks after: none. Frames 2-3 ms faster at every standpoint. Two probes that play a variant rather than soak it, for the balance nobody has measured.

Also: **the long frames** — the 300 ms hitches the soaks had been catching since r116 are found and gone: every resident was testing every other resident each frame, the path queue could run seven long searches back to back, and a bell had them all re-anchor at once. Frames are 2–3 ms faster everywhere as well

#### In the code

- 1.37 MB (+3,524 bytes on r118).
- No functions added or removed.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r118 — past the wall

**r118 — past the wall** · 2026-09-15 · phase 5, world depth

#### Summary

past the wall. The places outside the city that were waiting for somebody get somebody: a lamplighter kneels sifting at the Fallen Hall (its last fragment says someone still comes back to it), an angler fishes Foxglove Pond, and r117's mourners go on. One outing system for all three, with poses that hold — bowed, kneeling, rod out over the water. Sift or skim with them there and they notice. The long frames: three caught just before r118, no heap change and no script time named; r118's six soaks had none, and the spike probe now times the game's own frame callbacks for the next one.

Also: **past the wall** — a lamplighter goes out to sift the ash at the Fallen Hall and an angler fishes Foxglove Pond, alongside r117's mourners; they kneel, fish and bow rather than stand, talk to you there, and notice you sifting or skimming a stone

#### In the code

- 1.37 MB (+5,155 bytes on r117).
- 10 functions added: `chooseOutings`, `clearSpotAround`, `endOuting`, `fishingRod`, `gateTowards`, `homeFromOuting`, `outingFree`, `pickOne`, `sendOn`, `setOut`.
- 5 functions removed: `chooseMourners`, `endMourning`, `homeFromVigil`, `mournGateFor`, `setOutToMourn`.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r117 — mourners

**r117 — mourners** · 2026-09-14 · phase 5, world depth

#### Summary

the mourners. Somebody does go out to the Old Graveyard now: at the Working Watch bell two residents whose family has a legible stone walk out through the nearest gate, stand at the stone through the Still Hours with their head bowed, and walk home at the Ember Watch. The stone names whoever is standing at it; they tell you whose it is. Residents can carry a list of legs for a long walk, and walk on the terrain outside the wall. After a context-recovery reload the ward's welcome line no longer buries "The renderer recovered". The harness takes HARNESS_TIMEOUT for long probes; probe-soak-spikes records long- animation frames: none over 150 ms in three soaks, but three 306-345 ms frames in the next three soaks without it. Still open.

Also: **the mourners** — each day two residents whose family has a legible headstone walk out through a gate to the Old Graveyard, keep the Still Hours at the stone and walk home at the Ember Watch; residents walk on the terrain outside the wall; a context-recovery reload no longer buries its own message

#### In the code

- 1.36 MB (+8,613 bytes on r116).
- 8 functions added: `chooseMourners`, `endMourning`, `graveSpot`, `headstoneFor`, `homeFromVigil`, `legsDone`, `mournGateFor`, `setOutToMourn`.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r116 — settled in

**r116 — settled in** · 2026-09-14 · phase 5, world depth

#### Summary

settled in. Residents at home are posed: crouched at the hearth with their hands to it, sat at the table, asleep on their backs in the bed. A lost WebGL context still reloads the page but puts you back where you stood (audit F15), tested by a probe that loses and restores the context through the harness, which now follows a reload. Wardens' hall commissions aim at each hall's real doorstep; Ferrier's Yard's had been behind its back wall (audit S4). probe-bloom proves the glow: +74 luminance just outside a white card with bloom on, +5 in empty sky (audit S3; the old whole-frame average once read darker with bloom on).

Also: **settled in** — residents at home sit at the table, sleep in the bed or tend the fire; a lost WebGL context no longer sends you back to the gate; Wardens' hall targets from the real doors; `probe-bloom` now proves the glow

#### In the code

- 1.36 MB (+2,707 bytes on r115).
- 2 functions added: `poseAtHome`, `recoverAfterContextLoss`.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r115 — audit fixes

**r115 — audit fixes** · 2026-09-14 · phase 5, world depth

#### Summary

the audit's fixes. The 2026-09-14 audit (run by a background agent on r113) found 16 things; this fixes 13. Switch 2: Start and Stop sent a remembered preset of 3, and a half-failed connect could still write the frozen capture body over the owner's settings — both gone; writes wait for the device's state; raw writes parse one byte at a time, so "-48" is no longer a disguised factory reset. Residents: 144 were parked on one-point routes and never pathed; now none, and those moving 25 m in two minutes went 94 → 229; the path queue served 11,749 requests a minute saturated, 18 residents never, and now 5,927 with none left out. Lights: one budget, exactly 5 or 14 lit at the gate and market in the base and every variant (Emberfall had 46); the light pool retired; homes no longer lit from the street. Moon shadows follow the player (84% of the city had none). Late-blocked homes stay shut. Long Night stopped firing on menu clicks; variant hotkeys stopped firing while typing; Ember Hour counts 12 arches; Wardens stopped sending you to door hinges. Door leaves cast no shadow: walking residents had set the Cinder and Keg's door swinging and restamping the shadow map. Cost against r114: market level, gate and pond about 1.2 ms slower on the harness. Seven dead functions deleted; tools/audit-dead.js; the Switch frame test now reads the real decode.

Also: **the audit's fixes** — the Switch panel no longer writes a remembered preset or the frozen capture body, raw writes parse strictly; residents who could not see a stop now walk (moved 25 m in two minutes: 94 → 229) and the path queue no longer starves; one light budget for the city and every variant, padded with dark lights; moon shadows follow the player; late-blocked homes stay shut; seven dead functions gone and `audit-dead.js` to find more

#### In the code

- 1.35 MB (+3,189 bytes on r114).
- 1 function added: `followMoonShadow`.
- 7 functions removed: `building`, `canRestoreSavedPosition`, `keep`, `market`, `streets`, `town`, `worldLayoutFromSave`.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r114 — people at home

**r114 — people at home** · 2026-09-14 · phase 5, world depth

#### Summary

people at home. Up to three residents live in each walk-in home, those whose address is nearest its door, and in the still hours they walk to that door and stand inside at the hearth, the table or the bed instead of vanishing; you can talk to them there, not through the wall. 35 residents in 18 homes on the harness seed. Talking to someone at home re-anchored their route inside, so at the bell they walked back in: now re-anchored from the doorstep, only when a conversation moved it. Shader warm-up while loading: no new programs compile during a four-minute soak, and the 1.9-3.5 s first-use stalls in Ember Hour and Long Night are gone. The read-only audit was rerun by a background agent against r113.

Also: **people at home** — residents who live in a walk-in home go in for the still hours and can be spoken to there; shader warm-up while loading; the read-only audit rerun

#### In the code

- 1.35 MB (+5,276 bytes on r113).
- 2 functions added: `houseColliderNear`, `warmShaders`.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r113 — walk in homes

**r113 — walk in homes** · 2026-09-14 · phase 5, world depth

In its own panel header: *r113 walk-in homes*.

#### Summary

walk-in homes. Fifty to seventy ordinary ward houses are hollow now, each with a real door onto its street and a furnished room behind it; chosen by hash and kept solid to every build stage until the residents are settled, so the seeded city matches r112 exactly (a first try that opened them early moved a resident's home). Every resident draws in one BatchedMesh: north gate 551 → 322 draw calls, market 323 → 193, frame time level on the harness. F takes the second thing in reach (a keeper behind their counter). Long Night's wraiths share four lamps instead of carrying one each, which had compiled 120 shader programs in the first waves. The market braziers are converted at a nearer range, so their foot is an orange pool, not a white disc. The runtime audit's North Ward "failure" was the audit standing inside a shop. probe-soak played the base and all six variants for four minutes each. Dr. Dabber preset work shelved by the owner.

Also: **walk-in homes and one draw for the residents** — 50–72 furnished homes, every resident in one `BatchedMesh`, F for the second thing in reach, Long Night's shader churn fixed, the market brazier's hot spot, soak-tested variants

#### In the code

- 1.35 MB (+18,723 bytes on r112).
- 12 functions added: `actOn`, `activateHomes`, `furnishHome`, `homeWanted`, `offerButton`, `offerLabel`, `openHomes`, `residentBatchInfo`, `secondAction`, `sync`, `syncResidentBatch`, `wardHome`.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r112 — bloom

**r112 — bloom** · 2026-09-13 · phase 5, world depth

#### Summary

bloom. A glow round lamps, windows, fire, crystals and the moon. Laid over the finished frame (copied, blurred at five sizes, screen-blended back) instead of three's HDR composer, which would have skipped tone mapping on the fog, sky and water r111 was tuned with. Keyed toward red and violet, because the aurora's teal is brighter by luminance than a lit window and a luminance key turned the sky to milk; cyan and green spells do not glow as a result. Menu toggle, saved. Cost on the harness +1.1 to +1.8 ms and 12 draw calls. renderer.info now resets once a frame, so calls count the bloom passes and frame still counts frames. A tuning run that switched bloom off persisted through the harness's localStorage and made the next four screenshot sets bloomless — caught by reading EMBER.bloom, and probe-bloom now leaves it on.

Also: **bloom** — a glow round lamps, windows, fire, crystals and the moon, laid over the finished frame; a menu toggle, saved

#### In the code

- 1.33 MB (+6,705 bytes on r111).
- 4 functions added: `fit`, `render`, `renderFrame`, `updateBloomButton`.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r111 — physical light

**r111 — physical light** · 2026-09-13 · phase 5, world depth

#### Summary

physical light. The owner asked for a lighting upgrade, so the r128-look layer r110 had kept alive was retired and the city relit for physically based light: colour management on, inverse-square lamps, no π. The ~300 lamps keep their tuned numbers as "lamp units" through lampLight()/lampPower(), which convert to candela and stretch each lamp's reach 2.2×, so light lands on the street in warm pools. Night fill went from violet to deep blue (the violet turned every street purple under real light), the moon from lavender to pale cool blue, windows from white cards to amber (emissive ×0.7), moon shadows soft (radius 3). Ember mode desaturated; dusk kept. The aurora sky keeps r110's colour maths. All six variants' lights converted; Emberfall's carried ember and r0's campfire at a fixed range so they do not blow out at the player's feet. Tried and dropped: AgX tone mapping, physical lights on unconverted hex, the old violet scaled up. Measured against r110 (harness, software rendering): 16.6/255 average block difference over nine standpoints, the hearth 53 → 62 luminance, the lantern street 47 → 43; same draw calls and triangles; +1.9 ms at the north gate and +2.7 ms at the market, because the longer reach keeps more lamps lit (market 5 → 14). Probes r107-r109, reach, the runtime audit (same result as r110 on this harness), six variants and the smoke test pass. New: tools/probes/probe-light-tune.js, reference-r111 shots, build-three.js --entry/--html.

Also: **physical lighting** — the layer retired, the city relit: warm lamp pools on dark streets, a blue night fill, amber windows, soft moon shadows

#### In the code

- 1.32 MB (+669 bytes on r110).
- 107 functions added: `$M`, `$f`, `$g`, `$u`, `Aa`, `Au`, `BM`, `Cs`, `Dg`, `Du`, `EM`, `Fg`, `GM`, `HM`, `H_`, `Hd`, `Hl`, `Hp`, `IM`, `JM`, `J_`, `Ju`, `KM`, `Ky`, `Ll`, `MM`, `Mn`, `Ng`, `Nl`, `Pr`, `Qf`, `Qg`, `Ql`, `Rl`, `Se`, `TM`, `Ta`, `Tf`, `U0`, `WM`, and 67 more.
- 105 functions removed: `$S`, `Ca`, `Cg`, `D_`, `Dl`, `Ef`, `F0`, `F_`, `Fu`, `GS`, `Ig`, `Il`, `Kg`, `L0`, `Lr`, `MS`, `Me`, `Mf`, `O0`, `Pg`, `Ps`, `Q_`, `Qp`, `Qy`, `Ra`, `Sb`, `Sn`, `Tg`, `US`, `U_`, `Ul`, `VS`, `W0`, `Wg`, `Xl`, `YS`, `Yd`, `Yg`, `Z0`, `ZS`, and 65 more.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r110 — three r186

**r110 — three r186** · 2026-09-13 · phase 5, world depth

In its own panel header: *r110 three.js r186*.

#### Summary

three.js r128 → r186. The engine is one generated block now, built by tools/build-three.js from pinned packages, replacing three hand-inlined r128 blocks. r186 changed colour management and light maths; unshimmed, the city rendered at half its brightness (22.7/255 average difference from r109). A compatibility layer restores r128's colour handling, π and point-light falloff, and the difference fell to 0.55-0.78 against a 0.32 noise floor. Also: NearestFilter textures had been smoothed by r128's anisotropy all along, so they are Linear now to keep that look; Clock → Timer; mergeBufferGeometries → mergeGeometries; PCFSoft → PCF. Same draw calls, ~62k fewer triangles, frame time level. Every probe from r107-r109, the runtime audit, all six variants and the Bluetooth smoke test pass on r186.

Also: three.js r128 → r186 behind an r128-look compatibility layer

#### In the code

- 1.32 MB (+79,358 bytes on r109).
- 312 functions added: `$S`, `$n`, `$p`, `$y`, `A0`, `AM`, `AS`, `A_`, `Ag`, `B0`, `BS`, `Be`, `Bg`, `C0`, `CM`, `CS`, `C_`, `Ca`, `Cg`, `D0`, `DM`, `DS`, `D_`, `De`, `Dl`, `E`, `E0`, `ES`, `E_`, `Ef`, `Eg`, `F0`, `FM`, `FS`, `F_`, `Fe`, `Fn`, `Fu`, `G0`, `GS`, and 272 more.
- 175 functions removed: `$a`, `$c`, `$h`, `$i`, `$r`, `A`, `Br`, `Cr`, `Ct`, `Ei`, `Er`, `F`, `Fr`, `GLTFRegistry`, `Gi`, `Gr`, `Hi`, `Hr`, `InterpolantFactoryMethodGLTFCubicSpline`, `Ir`, `Ja`, `Jh`, `Ji`, `Jr`, `Ka`, `Kc`, `Kh`, `Ki`, `Kr`, `Mc`, `Mi`, `Ml`, `Mr`, `Mt`, `Nr`, `Oi`, `Or`, `Pr`, `Pt`, `Q`, and 135 more.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r109 — every ward keeps shop

**r109 — every ward keeps shop** · 2026-09-13 · phase 5, world depth

#### Summary

every ward keeps shop. The only shopfronts had been a third of Eastreach; the old city had none, and the compiler's eleven "shop" buildings on the Cinder Market were an awning strip with nothing under it. About 115 shops now, mostly on gate roads, avenues and the ring boulevard, each selling what its ward would — bakers and chandlers by the market, booksellers by the archive, ironmongers in the west, saddlers on the south road. Shutters come down for the Still Hours and the Ember Watch. The nearest resident keeps each shop and stands at its counter through the working day; look over the counter and they talk. Chosen by a hash of position, so no building in the seeded city moved. Caught before shipping: a `let` one line below its first use stopped the city building. Cost: +2 draw calls, about +25k triangles.

Also: ~115 shops across every ward, with keepers, hours and shutters

#### In the code

- 1.24 MB (+11,532 bytes on r108).
- 9 functions added: `assignShopkeepers`, `buildShopShutters`, `setShopsOpen`, `shopFront`, `shopGoods`, `shopInteractions`, `shopName`, `shopsWatchTurned`, `visitShop`.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r108 — places beyond the wall

**r108 — places beyond the wall** · 2026-09-13 · phase 5, world depth

#### Summary

places beyond the wall. Each landmark now does something, and none of them keeps score. Strike the standing stones with spells until every one holds a colour and the ring answers with a pillar of light the city can see. Skim stones on Foxglove Pond. Read the headstones — their names are the city's own households, and the living family knows when you have been. Sift one fragment of the Fallen Hall's end from its ash each watch. Read the waymarks at the crossroads. Found on the way: no one had ever been able to enter the graveyard. Its wall was 128 colliders and no geometry — an invisible ring with gaps too narrow to pass. It is a dry-stone wall with a gate now, and its mausoleum is a mausoleum instead of a house with lit windows. The standing stones floated up to half a metre and the headstones 20 cm. "Watch the foxglove water" sat 149 units from the pond; it is placed from the pond itself. audit-source.js read `...fn()` as a property access and called a live function dead; fixed.

Also: things to do at the four wilderness landmarks; the graveyard made enterable (it never had been)

#### In the code

- 1.23 MB (+17,822 bytes on r107).
- 16 functions added: `addRipple`, `advanceSkim`, `finishSkim`, `loadWildMemory`, `mausoleum`, `readHeadstone`, `readWaymark`, `saveWildMemory`, `siftAsh`, `skimStone`, `standingStoneStruck`, `touchStones`, `updateWilds`, `wildGreetingNote`, `wildInteractions`, `wildWatchTurned`.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r107 — hills and water

**r107 — hills and water** · 2026-09-13 · phase 5, world depth

#### Summary

hills and water, and a way out to them. Past radius 404 the ground now rolls into hills rising to about 25 m under the peaks; the city inside stays flat. terrainAt() reads the same triangles the mesh draws, so feet stay on the visible surface — a walk uphill measured a worst gap of 0 between the player and the ground. Foxglove Pond is real water in a 1.16 m basin, fed by a brook off the western peaks whose water only runs downhill. The four gate avenues used to stop at 426 with the landmarks at 467 and no path to any of them. An earth ring track at 440 now joins every gate road to every landmark, with signposts, lanterns and cairns. Found on the way: trees growing in the pond (5), the graveyard (5) and the ruins (3), because the forest was still avoiding where the landmarks stood before the rescale. Now 0. "Aloft" was y > 3.2, which on a hill would have switched off collision with every tree on it. r0's diagnostics had thrown on every call since r106 — the variant builder never runs what it builds — so tools/check-variants.js now boots all six. The harness moved into tools/harness and can take screenshots. Tree Flip (Lemon Tree × Wedding Cake, rosin) joined the strain ledger. Cost: +1 draw call, +100k triangles, about +1.5 ms a frame in the software harness.

Also: hills and water beyond the wall, the ring track, Tree Flip in the ledger, `tools/harness` + `check-variants.js`

#### In the code

- 1.22 MB (+21,600 bytes on r106).
- 20 functions added: `brookNearest`, `brookWater`, `inWildClearing`, `nearBrook`, `planBrook`, `raiseTerrain`, `receiveWaxArrivals`, `terrainAt`, `terrainFbm`, `terrainFloor`, `terrainHash`, `terrainNoise`, `terrainRaw`, `terrainShaped`, `terrainSmooth`, `updateWater`, `waterDepthAt`, `waterMaterial`, `wildTrackStrip`, `wildTracks`.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r106 — honest diagnostics

**r106 — honest diagnostics** · 2026-09-06 · phase 5, world depth

#### Summary

the diagnostics stopped lying. outerWards() was removed back at r85 but the three fields it fed were left wired to a stub returning hardcoded zeros, so diagnostics().city reported outerBuildings:0, outerSquares:0 and outerYardDetails:0 — three numbers naming a system that no longer exists, which read as "the outer city is empty" to anything trusting them. EMBER.wards pointed at the same stub. wilderness() now counts what each pass actually leaves: 8 features, 1,096 colliders (forest 840, graveyard 130, ruined ring 84). EMBER.wards is now EMBER.wilderness. Also new: tools/check-parse.js and tools/audit-dom.js, which cross-checks markup ids against script lookups in both directions — the audit that would have caught r85's dead settings panel. And PROJECT.md, the single-file rundown of the whole project.

#### In the code

- 1.20 MB (+529 bytes on r105).
- No functions added or removed.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r105 — the whole protocol

**r105 — the whole protocol** · 2026-09-06 · phase 5, world depth

In its own panel header: *r105 the whole Switch protocol*.

#### Summary

the whole Switch 2 protocol. All thirteen notification handlers and all thirteen command builders read out of the vendor bundle: the target temperature lives in a3, statistics in a2, custom profile points in aa/ab, and a write is always its read plus 0x10. Which exposed a real bug — the b9 frame is the entire settings block, and Emberwatch had been sending a body frozen from one capture, writing that evening's light mode, brightness, auto-shut-off, haptics and temperature unit over the owner's own every time a preset was pressed. It builds from the live state frame now. The panel names every frame type instead of shouting UNEXPECTED, and the raw-write preview names the opcode — b8 is a four-byte factory reset one nibble from b9.

#### In the code

- 1.20 MB (+4,820 bytes on r104).
- 1 function added: `customPoints`.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r104 — ramparts

**r104 — ramparts** · 2026-09-06 · phase 5, world depth

#### Summary

ramparts. Both walls walkable: surfaceAt() gives the world surfaces above y=0, gravity lands on them, street-level colliders stop applying once you stand on top of them. Climbed 0->12.9 and 0->14.9, walked 65 and 67 units of circuit. Curved ramparts need solid edges — a tangent leaves a 4 m walkway inside thirty paces. Also: downloaded the vendor bundle and replaced the guessed a9 field map with their parser. Temperature is 16-bit Fahrenheit across bytes 10-11; the reported "drops to zero then climbs" was the low byte wrapping at 256 F. b5 is the heating profile, not a temperature.

#### In the code

- 1.19 MB (+6,054 bytes on r103).
- 3 functions added: `stairAt`, `surfaceAt`, `walkAt`.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r103 — switch bench

**r103 — switch bench** · 2026-09-06 · phase 5, world depth

In its own panel header: *r103 a bench in the panel*.

#### Summary

the panel became the bench. A byte grid for the whole frame with the changed cells lit and every field named on click; a log that collapses repeats and prints any frame that *differs* with the changed bytes named; inline marks so a label sits beside the traffic it describes; copy-all and copy-changes; a raw write behind an arm switch, which is the only way b5 gets decoded; and a replay box that pushes a captured log through the same decode with no device present. A standalone page was built for this first and scrapped — the panel is where the device already is

#### In the code

- 1.19 MB (+14,857 bytes on r101).
- 10 functions added: `b1now`, `b9`, `copyOut`, `diffText`, `frame`, `onFrame`, `paintGrid`, `put`, `refreshRaw`, `send`.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r101 — the switch speaks

**r101 — the switch speaks** · 2026-09-06 · phase 5, world depth

#### Summary

**a second device.** A real Switch 2 capture came back from the listening probe and the frame decoded: twenty bytes, a9 either end, 0x14 for the length, byte 7 is 0xaa for exactly the length of a heat cycle and byte 11 is the heat — identifiable because it goes on climbing with a decreasing slope for three seconds after byte 7 clears, which is thermal lag in a heater that has just switched off and nothing else in the frame does it. Note the device answers on the *demo* service, 0000fee7; the primary control service the vendor app declares did not enumerate at all on firmware V2.0.0. Emberwatch reads it and does not write to it. The command encoding is still unobserved and inventing bytes to send a heater is not a thing to do. The Switch publishes the same session signals the Puffco bridge does, so Ember Hour opens its arches and Heatline moves its fog on a Switch without either of them knowing which device is attached.

#### In the code

- 1.17 MB (+6,842 bytes on r100).
- 3 functions added: `decode`, `dropped`, `paint`.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r100 — four quarters

**r100 — four quarters** · 2026-09-05 · phase 5, world depth

#### Summary

four quarters, not one repeated four times. innerInfill drew every terrace beyond the old wall from one palette of four materials and one range of heights, so the New North, Eastreach, Westreach and the Long Southing were the same street going round a circle. Each has its own palette, its own height and depth, and a trade it leaves out in the street: loading beams and shutters on the grain lofts, awnings and sign boards and a counter in Eastreach, a chimney with a red mouth at its foot the length of Westreach, and fences and troughs for the Southing's yards. A third of the terraces carry it — all of them would read as a theme park. WARD_ATMOSPHERE had four keys naming wards wardAt has not returned since r94 and was missing eleven that it does, so most of the city was walked into in silence. And the audit now names the doors it finds blocked rather than reporting false: a terrace had gone up across the Drovers' Rest doorstep, because the infill checked carriageways and other buildings but never asked whether it was standing in a doorway.

#### In the code

- 1.16 MB (+6,528 bytes on r99).
- 2 functions added: `quarterAt`, `quarterTrade`.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r99 — the probe listens

**r99 — the probe listens** · 2026-09-05 · phase 5, world depth

#### Summary

the probe listens. The Dr. Dabber notes settled where to write on a Switch 2 and left one question open — what the device says first, since drdabber.app has both an initialPacketStackReceivedAtom and a bluetoothDeviceAuthenticatedAtom. After its survey the probe now subscribes to everything that can notify and prints twenty seconds of traffic, timestamped. That is the read-out the notes ask for, and it is the honest limit of what can be built without the hardware: the UUIDs are the app's own constants, the packet format is not in the bundle, and this project has no Switch 2 to watch.

#### In the code

- 1.16 MB (+2,060 bytes on r98).
- No functions added or removed.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r98 — word travels

**r98 — word travels** · 2026-09-05 · phase 5, world depth

#### Summary

word travels, and the gates were wrong. **The gate opening was measured in degrees.** 3.3 degrees is fourteen metres of arc at the old wall's 240 and twenty-two at the new wall's 380, so generalising citadelWall to take a radius quietly made the outer gates half again as wide — a forty-four metre hole with no masonry in it — while the flanking towers stayed pinned six metres off the centre line, which put them *inside* the opening. Four free-standing pillars in a gap. A gate is now a fixed thirteen metres either side whatever circle it is cut into, the towers stand on the jambs, and there is a gatehouse across the top. Ties do something now: sharing your jar puts it into the mouths of everyone on that resident's list, so the next door you knock on has already heard — warmly, or from a rival, who will not take the jar from you at all. Residents go in at a door rather than evaporating in the road: 320 of 326 have a doorway, the street face of the nearest house, and they arrive within 2.3 metres of it before they step out of sight. The wayfinder said "The Northern Wilds - the Working Watch" to somebody who had never been told there was a clock. It names the hour on its own line now and says what the hour means.

#### In the code

- 1.16 MB (+5,141 bytes on r97).
- 3 functions added: `doorwayNear`, `jarStanding`, `spreadTheWord`.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r97 — halls and households

**r97 — halls and households** · 2026-09-05 · phase 5, world depth

#### Summary

somewhere to go, and somebody to be. Every one of the old city's eight walk-in landmarks is inside the 240 wall, so the new quarters were bigger without being anywhere: a resident out there could name a place worth finding and every answer pointed back through the gate. Six new halls — the Lamplighters' Hall, the Wayhouse, the Cold Assay, the Drovers' Rest, the New Chapel and Ferrier's Yard — sited on the bearings halfway between the gate avenues and the diagonals, at radii that fall between ring streets, so no lot touches a carriageway. Doors 9 -> 15. And households. The first tie pass was one-directional: you could be somebody's kin without them being yours, and nothing in the world said so. People who live on the same few metres of street now take one name between them — 39 households, two or three each, from their own surname pool — and every tie is answered from the other end with the relation that matches it (972 of 1,089 edges). Rivals exist. Nobody spends the ember watch at a rival's door. All five gameplay variants retargeted: arches, braziers and warden commissions now reach the new quarters, and the hall targets aim at the paving outside the door rather than at the middle of the building

#### In the code

- 1.15 MB (+4,951 bytes on r96).
- 1 function added: `newQuarterLandmarks`.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r96 — the still hours

**r96 — the still hours** · 2026-09-05 · phase 5, world depth

#### Summary

the still hours empty the streets. When the bell turns to still, a resident who reaches their own door goes through it — 200 of 326 off the street, and the draw drops with them. Roughly a quarter never go in, always the same quarter by name, so the faces you learn to expect on a corner are still there at the worst hour. The ember watch is the other half: 137 residents stop and turn to face somebody off their own tie list. It is the only visible payoff of the relationship graph and it costs a pause and a facing. The new quarters were terraces and nothing else — every lamp, bench and planter in Vaneth comes off a hand-authored coordinate list written against the old circle, and none of them reach past 240. The outer dressing reads the street network instead: it walks every carriageway beyond the old wall and lights it, and puts a well or a shrine where a diagonal avenue meets a ring street. 274 lamps in the world now; the tier culling still lights eight. EMBER.setWatch(id) jumps the bell, because a watch is nearly three minutes and waiting one out is not a test

#### In the code

- 1.15 MB (+6,798 bytes on r95).
- 7 functions added: `lightTheRun`, `outerQuarterDressing`, `quarterShrine`, `quarterWell`, `showResident`, `updateMeetings`, `updateShelter`.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r95 — watches and ties

**r95 — watches and ties** · 2026-09-05 · phase 5, world depth

In its own panel header: *r95 watches, haunts and ties*.

#### Summary

watches, haunts and ties. Vaneth is permanently night — the aurora is the identity of the place — so the clock is the watch bell rather than the sun: four named watches of about three minutes that change where people are without touching the sky. Every resident has a home, a workplace drawn from their own ward's business, and one to three people they know, taken from their nearest neighbours so the graph is a neighbourhood and not a scatter. The bell turns and 56 of them cross more than twenty-five units of city to be somewhere else. A new dialogue topic asks after their people and answers with names, relations and bearings.

#### In the code

- 1.14 MB (+7,200 bytes on r94).
- 6 functions added: `applyWatch`, `askAboutTies`, `assignLives`, `collectWorkplaces`, `loopNear`, `whereTheyWork`.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r94 — outgrew its wall

**r94 — outgrew its wall** · 2026-09-05 · phase 5, world depth

#### Summary

**Vaneth outgrew its wall.** r85 deleted a generated outer city because it was laid on a warped grid that knew nothing of the authored passes. The lesson was not "keep the city small", it was "one street plan, one set of rules" — so the city grows the way a real one does. The wall at 240 stays exactly where it is with everything inside it untouched and becomes the *old* wall; new quarters go up outside it, on the same compiler, behind a new wall at 380. Three ring streets, four diagonal avenues, the gate roads run the whole way through. Map 900 -> 1500, wilderness pushed out past the new wall. 162 residents -> 326.

#### In the code

- 1.13 MB (+1,400 bytes on r93).
- No functions added or removed.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r93 — people use the streets

**r93 — people use the streets** · 2026-09-05 · phase 5, world depth

#### Summary

residents use the streets. The nav grid treated every walkable cell as identical, so a resident crossing a ward took the shortest line over the dirt and the streets stayed empty. Paving is the cheap surface now (1 against 3 for open ground) and string-pulling may no longer shortcut off it. The ward grid was also drawn at 4.6 and 5.4 wide in streets whose building lines are eighteen apart — a ribbon of cobble with a wide dirt verge, which is where people were walking; no lane is narrower than 7. Residents on paving 76% -> 85%. The app icon was a white circle: make-ico's downscale un-premultiplied with an extra factor of n in it, which is at least 4x on every size and saturated everything.

#### In the code

- 1.13 MB (−1,260 bytes on r88).
- 9 functions added: `aRoof`, `bearingFromPlayer`, `buildVillagerLod`, `cullLights`, `landmarkDoorstep`, `lodVillagers`, `pavedShortcutOk`, `restampShadows`, `throughBuilding`.
- 29 functions removed: `askSharedFeeling`, `blockDistrict`, `cityBlock`, `cityWall`, `denseCityWards`, `footprintOnRoad`, `groundH`, `infillDistricts`, `legacyAskAboutVaneth`, `legacyAskSmokeMemory`, `legacyAskWhyTheyStay`, `legacyCloseDialogue`, `legacyOfferFromJar`, `legacyOpenDialogue`, `legacyReleaseSocialSmoke`, `legacyShareDialogueSmoke`, `legacyShowDialogueGreeting`, `legacySitWithNpc`, `legacyWriteDialogue`, `livingJarWords`, `livingLandmark`, `northGateWard`, `npcActivityPhrase`, `outerRingRoute`, `routePoint`, `slideOffRoad`, `strainImpression`, `strainNpcCue`, `wardCourt`.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r88 — the south road

**r88 — the south road** · 2026-09-04 · phase 5, world depth

#### Summary

**r85 had deleted the settings and strain block whole.** The Chronicle removal took the two hundred lines around it as well, so openSettings, toggleStrains, currentStrain and the smoke-session helpers were undefined: every conversation threw on the first line of the greeting and left an empty panel with the markup's placeholder name, and because dialogueOpen was then stuck true, M, J and P did nothing either. Restored, with a runtime test that opens each panel and holds a conversation. Also: the south gate had a twenty-unit tavern built across it, so the south road ran under a floor and stopped at a back wall; wardRoof laid a second eaves course over the one wardHouse already laid and stacked two pitches on houses too narrow for one, which is what read as "more than one roof"; the wilderness ruins took their height and their centre height from separate rolls and floated; the mountains were plain six-sided cones and read as pyramids. Roads on the carriageway 73 -> 28, and 26 of the 28 are furniture inside buildings. The Windows key no longer snaps the camera

#### In the code

- 1.13 MB (+57,472 bytes on r86).
- 57 functions added: `addReferenceLine`, `archiveKeywords`, `archiveList`, `archiveNoteSummary`, `archivePlainText`, `archiveReferenceFrom`, `archiveValue`, `canonicalStrainName`, `chooseArchiveMatch`, `cleanArchiveValue`, `cleanStrainText`, `clearLookupPreview`, `coneAt`, `copyWorldSeed`, `currentStrain`, `ensureGrowArchive`, `footprintOnRoad`, `forgeNewVaneth`, `gateApproachRoads`, `growArchiveMatches`, `growEntriesFromCsv`, `growReferenceFrom`, `hideStrainSuggestions`, `loadGrowArchive`, `loadStrainJournal`, `localArchiveMatches`, `makeReferenceCard`, `makeReferenceNotes`, `makeStrainRecord`, `mergeArchiveMatches`, `openSettings`, `parseArchiveCsv`, `productLabel`, `queueStrainArchiveSearch`, `recordStrainSession`, `referenceForStrain`, `referencePreview`, `renderStrainJournal`, `renderStrainSession`, `returnToNorthGate`, and 17 more.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r86 — streets on earth

**r86 — streets on earth** · 2026-09-04 · phase 5, world depth

#### Summary

the city stands on earth, not pavement: cityFloor() used to lay the whole disc in the same cobble as the roads one shade darker, so no street read as a street. Second phantom wall removed from the road clipper, which had been cutting a four unit hole out of every gate approach

#### In the code

- 1.08 MB (+1,018 bytes on r85).
- No functions added or removed.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r85 — one city

**r85 — one city** · 2026-09-04 · phase 5, world depth

#### Summary

**the generated greater city is gone.** outerWards() laid 2,460 buildings on a warped grid out to radius 540 and almost every placement fault this project chased came from it. Vaneth is one walled city inside radius 240 with wilderness beyond. The Chronicle is removed, as is the saved-position restore and the ?spawn debug hook. Dead generators deleted outright.

#### In the code

- 1.08 MB (−66,192 bytes on r84).
- 4 functions added: `ruinedRing`, `updateWisps`, `wilderness`, `wisps`.
- 63 functions removed: `addReferenceLine`, `archiveKeywords`, `archiveList`, `archiveNoteSummary`, `archivePlainText`, `archiveReferenceFrom`, `archiveValue`, `canonicalStrainName`, `chooseArchiveMatch`, `chronicleEntries`, `chronicleRecord`, `cleanArchiveValue`, `cleanStrainText`, `clearLookupPreview`, `copyWorldSeed`, `currentStrain`, `ensureGrowArchive`, `forestRing`, `forgeNewVaneth`, `growArchiveMatches`, `growEntriesFromCsv`, `growReferenceFrom`, `hideStrainSuggestions`, `loadChronicle`, `loadGrowArchive`, `loadStrainJournal`, `localArchiveMatches`, `makeReferenceCard`, `makeReferenceNotes`, `makeStrainRecord`, `mergeArchiveMatches`, `openSettings`, `outerCity`, `outerWall`, `outerWards`, `parseArchiveCsv`, `productLabel`, `queueStrainArchiveSearch`, `recordStrainSession`, `referenceForStrain`, and 23 more.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r84 — rooms walls crowds

**r84 — rooms walls crowds** · 2026-09-03 · phase 5, world depth

In its own panel header: *r84 rooms, walls & crowds*.

#### Summary

interior dressing: a prop vocabulary and a pass that scales with the room and seeds off its name (the Great Hall went 12 -> 58 colliders); continuous NPC separation, since the old unstick only ran while a resident was walking and never for one standing at its stop; a wall-aware road layer, roads through walls 232 -> 0; K copies a resident flow report

#### In the code

- 1.14 MB (+14,618 bytes on r83).
- 20 functions added: `dressInterior`, `interiorBarrel`, `interiorBench`, `interiorCask`, `interiorChest`, `interiorCrate`, `interiorRack`, `interiorSack`, `interiorStool`, `interiorThrone`, `interiorTrestle`, `layRoad`, `nameSeed`, `npcCellKey`, `npcNeighbours`, `rebuildNpcGrid`, `residentFlowReport`, `roomRandom`, `sampleResidentFlow`, `throughWall`.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r83 — lots off the lanes

**r83 — lots off the lanes** · 2026-09-02 · phase 5, world depth

#### Summary

compiler lots slide along their row instead of being dropped when their one fixed spot is dirty, which made it affordable to test them against the authored road grid as well as the compiler's own lanes. Buildings standing on a carriageway: 8 -> 0, at a cost of four facade parcels. Fawwk entry corrected — Kaya Extracts / Kaya Farms is a confirmed hand-washed live rosin house; the drop itself is still unlisted

#### In the code

- 1.13 MB (+1,944 bytes on r82).
- No functions added or removed.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r82 — the great keep

**r82 — the great keep** · 2026-09-01 · phase 5, world depth

#### Summary

the keep IS the Great Hall — one square great tower whose ground floor is the walk-in hall, tower mass and four corner turrets rising off the same footprint. r81's separate hall block is gone; so is the cylinder keep. Avenue monuments walked out to the verge: they are 6.0 across the street and sat 2.0 off the centre line, which put 22 of them in the carriageway

#### In the code

- 1.12 MB (−801 bytes on r81).
- No functions added or removed.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r81 — keep and hall

**r81 — keep and hall** · 2026-09-01 · phase 5, world depth

In its own panel header: *r81 keep & hall*.

#### Summary

keep moved to the centre of the bailey and the Great Hall rebuilt against its south face as one connected mass (32x22, was 26x18 stranded behind the keep, its door facing the keep's back across six units); royal walls take the keep's stone so the join reads as one building; the bailey gets its own roads — a processional way from the gatehouse to the hall door plus lanes routed clear of the ranges; porch clutter (crates, barrels, firewood, benches, handcarts) tested against the road network, which is what put loose boxes on open paving

#### In the code

- 1.13 MB (+3,054 bytes on r80).
- No functions added or removed.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r80 — citadel approaches

**r80 — citadel approaches** · 2026-09-01 · phase 5, world depth

In its own panel header: *r80 citadel & approaches*.

#### Summary

inner-city avenues and grid lines stop at the citadel curtain instead of crossing the bailey, which is what put barracks and the keep itself in the middle of a road; the keep's plinth given a real footprint so you can no longer walk into the motte

#### In the code

- 1.12 MB (+1,709 bytes on r79).
- 1 function added: `avenueClearOfCitadel`.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r79 — residents interiors

**r79 — residents interiors** · 2026-09-01 · phase 5, world depth

In its own panel header: *r79 residents & interiors*.

#### Summary

residents merged to 6 meshes from 16.1 — draw calls 3,386 -> 1,425 at the spawn; interior counters, the Great Hall dais and lectern, the shrine altar given the footprints they never had; a lintel above every interior door, which had all been open to the sky; Fawwk added to the strain library

#### In the code

- 1.12 MB (+4,755 bytes on r78).
- 2 functions added: `interiorSolid`, `mergeTinted`.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r78 — road edges

**r78 — road edges** · 2026-09-01 · phase 5, world depth

#### Summary

kerbs stop at junctions instead of crossing through them; wall colliders flagged so the new road obstruction audit stops counting the city's own gates as obstructions; props nudged to the verge

#### In the code

- 1.12 MB (+5,202 bytes on r77).
- 4 functions added: `auditRoadObstructions`, `emitKerbs`, `offRoad`, `onOtherRoad`.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r77 — streets wood residents

**r77 — streets wood residents** · 2026-09-01 · phase 5, world depth

In its own panel header: *r77 streets, wood & residents*.

#### Summary

ward streets get kerbs so a carriageway has an edge; forest edge becomes a density gradient instead of one evenly spaced row; ward residents moved off four invisible concentric rings onto the actual street network and raised 96 -> 150; probe learns the Dr. Dabber UUIDs

#### In the code

- 1.11 MB (+3,603 bytes on r76).
- 1 function added: `forestEdgeAt`.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r76 — device probe

**r76 — device probe** · 2026-09-01 · phase 5, world depth

#### Summary

wired the Electron Bluetooth chooser — the renderer had never answered select-bluetooth-device, so requestDevice() never settled and Connect hung in the desktop app; read-only BLE device probe; chooser handshake now covered by the smoke test

#### In the code

- 1.11 MB (+12,107 bytes on r75).
- 4 functions added: `close`, `dismiss`, `probe`, `show`.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r75 — gate approaches

**r75 — gate approaches** · 2026-09-01 · phase 5, world depth

#### Summary

the four outer-gate approaches paved end to end as lamplit avenues; country tracks on out to the wilderness landmarks through carved mountain passes; frayed forest edge; road-absence audit

#### In the code

- 1.10 MB (+6,487 bytes on r74).
- 1 function added: `auditGateApproaches`.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r74 — streets residents

**r74 — streets residents** · 2026-08-31 · phase 5, world depth

In its own panel header: *r74 streets & residents*.

#### Summary

coherent world-scale paving, calmer outer-road warp, cleaner street density, rebuilt resident faces and silhouettes, nearby acknowledgement

#### In the code

- 1.09 MB (+1,640 bytes on r73).
- 2 functions added: `npcMaterial`, `tileFlatUV`.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r73 — vaneth chronicle

**r73 — vaneth chronicle** · 2026-08-31 · phase 5, world depth

#### Summary

persistent, non-checklist Vaneth Chronicle; wards, interiors and residents remembered; eight reachable world-detail interactions

#### In the code

- 1.09 MB (+8,179 bytes on r72).
- 7 functions added: `chronicleEntries`, `chronicleRecord`, `loadChronicle`, `renderChronicle`, `saveChronicle`, `toggleChronicle`, `worldInteractionReachable`.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r72 — lived in vaneth

**r72 — lived in vaneth** · 2026-08-31 · phase 5, world depth

In its own panel header: *r72 lived-in Vaneth*.

#### Summary

district atmosphere, forge smoke and ward arrival prose in two batched particle draw calls

#### In the code

- 1.08 MB (+5,846 bytes on r71).
- 2 functions added: `buildCityAtmosphere`, `updateCityAtmosphere`.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r71 — stability access

**r71 — stability access** · 2026-08-31 · phase 5, world depth

In its own panel header: *r71 stability & access*.

#### Summary

full-world doorstep repair; zero blocked anchors; safer app:// containment; leaner permissions; WebGL context recovery; reduced-motion and diagnostics

#### In the code

- 1.08 MB (+1,828 bytes on r70).
- 1 function added: `emberDiagnostics`.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r70 — district character

**r70 — district character** · 2026-08-31 · phase 5, world depth

#### Summary

district-specific civic courts and outer-quarter landmarks; corrected South Road/Citadel frontage directions; repaired and expanded world audits

#### In the code

- 1.07 MB (+6,605 bytes on r69).
- 2 functions added: `colliderContains`, `repairCityPlanAnchors`.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r69 — inner city

**r69 — inner city** · 2026-08-21 · phase 4, streets, crowds, inner city

In its own panel header: *r67 organic city*.

#### Summary

Part of r53–r69: doors, castle, pathfinding, crowds, NPC schedules, street layout, inner city

#### In the code

- 1.07 MB (+7,651 bytes on r68).
- 3 functions added: `innerInfill`, `onRoad`, `registerRing`.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r68 — streets

**r68 — streets** · 2026-08-21 · phase 4, streets, crowds, inner city

In its own panel header: *r67 organic city*.

#### Summary

Part of r53–r69: doors, castle, pathfinding, crowds, NPC schedules, street layout, inner city

#### In the code

- 1.06 MB (+7,034 bytes on r67).
- 2 functions added: `blockYard`, `frontageClear`.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r67 — organic city

**r67 — organic city** · 2026-08-21 · phase 4, streets, crowds, inner city

#### Summary

Part of r53–r69: doors, castle, pathfinding, crowds, NPC schedules, street layout, inner city

#### In the code

- 1.05 MB (+1,703 bytes on r66).
- No functions added or removed.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r66 — npc schedules

**r66 — npc schedules** · 2026-08-21 · phase 4, streets, crowds, inner city

#### Summary

Part of r53–r69: doors, castle, pathfinding, crowds, NPC schedules, street layout, inner city

#### In the code

- 1.05 MB (+13,431 bytes on r65).
- 5 functions added: `askAboutErrand`, `errandsFor`, `housePorch`, `npcActivity`, `npcActivityPhrase`.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r65 — citadel

**r65 — citadel** · 2026-08-21 · phase 4, streets, crowds, inner city

#### Summary

Part of r53–r69: doors, castle, pathfinding, crowds, NPC schedules, street layout, inner city

#### In the code

- 1.04 MB (+3,029 bytes on r64).
- 2 functions added: `tileBoxUV`, `tileRadialUV`.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r64 — crowd and electron

**r64 — crowd and electron** · 2026-08-21 · phase 4, streets, crowds, inner city

In its own panel header: *r64 nav fix*.

#### Summary

Part of r53–r69: doors, castle, pathfinding, crowds, NPC schedules, street layout, inner city

#### In the code

- 1.04 MB (+2,436 bytes on r63).
- No functions added or removed.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r63 — path and paving

**r63 — path and paving** · 2026-08-21 · phase 4, streets, crowds, inner city

In its own panel header: *r63 paths & paving*.

#### Summary

Part of r53–r69: doors, castle, pathfinding, crowds, NPC schedules, street layout, inner city

#### In the code

- 1.03 MB (+1,205 bytes on r62).
- No functions added or removed.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r62 — visual fixes

**r62 — visual fixes** · 2026-08-21 · phase 4, streets, crowds, inner city

#### Summary

Part of r53–r69: doors, castle, pathfinding, crowds, NPC schedules, street layout, inner city

#### In the code

- 1.03 MB (+2,530 bytes on r61).
- No functions added or removed.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r61 — city layout

**r61 — city layout** · 2026-08-21 · phase 4, streets, crowds, inner city

#### Summary

Part of r53–r69: doors, castle, pathfinding, crowds, NPC schedules, street layout, inner city

#### In the code

- 1.03 MB (+2,876 bytes on r60).
- 2 functions added: `avenueBreaks`, `avenueMonument`.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r60 — city rebuild

**r60 — city rebuild** · 2026-08-20 · phase 4, streets, crowds, inner city

#### Summary

Part of r53–r69: doors, castle, pathfinding, crowds, NPC schedules, street layout, inner city

#### In the code

- 1.03 MB (+5,541 bytes on r58).
- 3 functions added: `addBoxCollider`, `spellBoxHit`, `wardRoof`.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r58 — peak ready strains

**r58 — peak ready strains** · 2026-08-20 · phase 4, streets, crowds, inner city

In its own panel header: *r58 ready-state & strains*.

#### Summary

Part of r53–r69: doors, castle, pathfinding, crowds, NPC schedules, street layout, inner city

#### In the code

- 1.02 MB (+5,614 bytes on r57).
- 2 functions added: `labelNavRegions`, `navRegionAt`.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r57 — pathfinding aurora

**r57 — pathfinding aurora** · 2026-08-20 · phase 4, streets, crowds, inner city

In its own panel header: *r57 pathfinding & aurora*.

#### Summary

Part of r53–r69: doors, castle, pathfinding, crowds, NPC schedules, street layout, inner city

#### In the code

- 1.02 MB (+11,251 bytes on r56).
- 8 functions added: `buildNavGrid`, `navFindPath`, `navHeapPop`, `navHeapPush`, `navNearestOpen`, `navPlace`, `navRequest`, `navServiceQueue`.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r56 — greater vaneth

**r56 — greater vaneth** · 2026-08-20 · phase 4, streets, crowds, inner city

#### Summary

Part of r53–r69: doors, castle, pathfinding, crowds, NPC schedules, street layout, inner city

#### In the code

- 1.01 MB (+5,533 bytes on r55).
- 6 functions added: `outerDistrictFor`, `outerRingRoute`, `outerWall`, `outerWards`, `ringRoad`, `wardHouse`.
- 7 functions removed: `loadWayfinder`, `maybeDiscoverLandmarks`, `nextLandmark`, `pointWayfinderAt`, `renderChronicle`, `saveWayfinder`, `toggleChronicle`.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r55 — doors castle warmup

**r55 — doors castle warmup** · 2026-08-20 · phase 4, streets, crowds, inner city

In its own panel header: *r55 doors, castle & warm-up*.

#### Summary

Part of r53–r69: doors, castle, pathfinding, crowds, NPC schedules, street layout, inner city

#### In the code

- 1.00 MB (+27,279 bytes on r53).
- 10 functions added: `buildInteriorDoorLeaves`, `castleGatehouse`, `castleRange`, `crenelRun`, `curtainDetail`, `doorMaterial`, `migrateLegacyWarmups`, `npcBlocked`, `npcObstructed`, `updateInteriorDoors`.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r53 — interior and strain fixes

**r53 — interior and strain fixes** · 2026-08-20 · phase 4, streets, crowds, inner city

In its own panel header: *r53 bugfix pass*.

#### Summary

Part of r53–r69: doors, castle, pathfinding, crowds, NPC schedules, street layout, inner city

#### In the code

- 0.97 MB (+1 bytes on r52).
- No functions added or removed.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r52 — test ready

**r52 — test ready** · 2026-08-20 · phase 3, NPCs, collision, city compiler

In its own panel header: *r52 test-ready*.

#### Summary

Part of r36–r52: NPC conversations, city collision, seeded city compiler, test plans

#### In the code

- 0.97 MB (+19,638 bytes on r51).
- 7 functions added: `assertNextCycleSettingsAvailable`, `compilerLotTouchesRoad`, `interiorRoomAt`, `referencePreview`, `stageCompilerRoads`, `syncActiveInterior`, `syncCycleControls`.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r51 — city compiler

**r51 — city compiler** · 2026-08-20 · phase 3, NPCs, collision, city compiler

#### Summary

Part of r36–r52: NPC conversations, city collision, seeded city compiler, test plans

#### In the code

- 0.96 MB (+10,282 bytes on r50).
- 8 functions added: `auditCityPlan`, `compileDistrict`, `compileVanethCity`, `compilerArchetype`, `compilerCourt`, `compilerFront`, `compilerLot`, `compilerLotClear`.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r50 — seeded vaneth

**r50 — seeded vaneth** · 2026-08-20 · phase 3, NPCs, collision, city compiler

#### Summary

Part of r36–r52: NPC conversations, city collision, seeded city compiler, test plans

#### In the code

- 0.95 MB (+5,452 bytes on r49).
- 12 functions added: `canRestoreSavedPosition`, `copyWorldSeed`, `forgeNewVaneth`, `newWorldSeed`, `normalWorldSeed`, `persistWorldSeed`, `savedWorldSeed`, `storedWorldSeed`, `useWorldStream`, `worldLayoutFromSave`, `worldSeedFromSave`, `worldStreamSeed`.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r49 — city life

**r49 — city life** · 2026-08-20 · phase 3, NPCs, collision, city compiler

#### Summary

Part of r36–r52: NPC conversations, city collision, seeded city compiler, test plans

#### In the code

- 0.94 MB (+6,342 bytes on r48).
- 9 functions added: `batteryPercentSample`, `furnishInterior`, `interiorBanner`, `interiorBeams`, `interiorGlow`, `interiorHearth`, `interiorRug`, `interiorShelf`, `interiorTable`.
- 2 functions removed: `batterySample`, `readByte`.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r48 — smoke sessions

**r48 — smoke sessions** · 2026-08-20 · phase 3, NPCs, collision, city compiler

#### Summary

Part of r36–r52: NPC conversations, city collision, seeded city compiler, test plans

#### In the code

- 0.94 MB (+19,289 bytes on r47).
- 11 functions added: `batterySample`, `beginDialogueSmokeSession`, `clearCycleTracking`, `readByte`, `refreshBattery`, `renderBattery`, `renderStrainSession`, `saveCurrentSmokeRecipe`, `smokeSessionSeconds`, `smokeSessionTemp`, `startHeatCycle`.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r47 — living conversations

**r47 — living conversations** · 2026-08-20 · phase 3, NPCs, collision, city compiler

In its own panel header: *r47 steady control deck*.

#### Summary

Part of r36–r52: NPC conversations, city collision, seeded city compiler, test plans

#### In the code

- 0.92 MB (+36,659 bytes on r46).
- 39 functions added: `askAboutWork`, `askForDirection`, `askLandmarkStory`, `askSmokeFeeling`, `askSmokeFirstImpression`, `askSmokeInvitation`, `askSmokePairing`, `legacyAskAboutVaneth`, `legacyAskSmokeMemory`, `legacyAskWhyTheyStay`, `legacyCloseDialogue`, `legacyOfferFromJar`, `legacyOpenDialogue`, `legacyReleaseSocialSmoke`, `legacyShareDialogueSmoke`, `legacyShowDialogueGreeting`, `legacySitWithNpc`, `legacyWriteDialogue`, `livingClassifyJarWords`, `livingGreeting`, `livingJarWords`, `livingLandmark`, `livingLeadFor`, `livingList`, `livingMemoryFor`, `livingMood`, `livingNotePlayerImpression`, `livingNoteShare`, `livingNoteVisit`, `livingNpcKey`, `livingProfile`, `livingProfileLine`, `livingStrainContext`, `loadLivingNpcMemory`, `pointWayfinderAt`, `receivePlayerImpression`, `saveLivingNpcMemory`, `showSharedMoment`, `tellSmokeFeeling`.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r46 — vaneth directors cut

**r46 — vaneth directors cut** · 2026-08-20 · phase 3, NPCs, collision, city compiler

In its own panel header: *r46 steady control deck*.

#### Summary

Part of r36–r52: NPC conversations, city collision, seeded city compiler, test plans

#### In the code

- 0.88 MB (+26,030 bytes on r45).
- 21 functions added: `anyOverlayOpen`, `cityLifeDetails`, `deviceAction`, `failedConnectCleanup`, `loadWayfinder`, `maybeDiscoverLandmarks`, `nextLandmark`, `npcPathClear`, `renderChronicle`, `renderLink`, `resetTouchInput`, `returnToNorthGate`, `saveWayfinder`, `setDeviceBusy`, `spellVillagerBarrier`, `talkSpotFor`, `toggleChronicle`, `updateGraphicsButton`, `updateWayfinder`, `wardAt`, `worldRandom`.
- 1 function removed: `triggerPuffcoBonding`.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r45 — audit overhaul

**r45 — audit overhaul** · 2026-08-20 · phase 3, NPCs, collision, city compiler

In its own panel header: *r45 steady control deck*.

#### Summary

Part of r36–r52: NPC conversations, city collision, seeded city compiler, test plans

#### In the code

- 0.86 MB (+8,789 bytes on r44).
- 10 functions added: `boostSessionTime`, `boostTemperature`, `colliderBlocked`, `collidersAlong`, `collidersNearPoint`, `flushPending`, `loadGameState`, `perimeterWards`, `saveGameState`, `scheduleRefresh`.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r44 — spawn ward

**r44 — spawn ward** · 2026-08-20 · phase 3, NPCs, collision, city compiler

In its own panel header: *r44 steady control deck*.

#### Summary

Part of r36–r52: NPC conversations, city collision, seeded city compiler, test plans

#### In the code

- 0.85 MB (+1,152 bytes on r43).
- 1 function added: `northGateWard`.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r43 — session faces

**r43 — session faces** · 2026-08-19 · phase 3, NPCs, collision, city compiler

In its own panel header: *r43 steady control deck*.

#### Summary

Part of r36–r52: NPC conversations, city collision, seeded city compiler, test plans

#### In the code

- 0.85 MB (+1,348 bytes on r42).
- 1 function added: `writeSessionTime`.
- 1 function removed: `writeProfileTime`.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r42 — npc anchors

**r42 — npc anchors** · 2026-08-19 · phase 3, NPCs, collision, city compiler

In its own panel header: *r42 steady control deck*.

#### Summary

Part of r36–r52: NPC conversations, city collision, seeded city compiler, test plans

#### In the code

- 0.85 MB (−69 bytes on r41).
- 1 function added: `anchorNpcRoute`.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r41 — daggerfall wards

**r41 — daggerfall wards** · 2026-08-19 · phase 3, NPCs, collision, city compiler

In its own panel header: *r41 steady control deck*.

#### Summary

Part of r36–r52: NPC conversations, city collision, seeded city compiler, test plans

#### In the code

- 0.85 MB (+2,260 bytes on r40).
- 2 functions added: `gateApproaches`, `routePoint`.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r40 — city collision life

**r40 — city collision life** · 2026-08-19 · phase 3, NPCs, collision, city compiler

In its own panel header: *r40 steady control deck*.

#### Summary

Part of r36–r52: NPC conversations, city collision, seeded city compiler, test plans

#### In the code

- 0.84 MB (+7,227 bytes on r39).
- 5 functions added: `cityBlock`, `cityFloor`, `denseCityWards`, `spellBarrier`, `spellImpact`.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r39 — stable city controls

**r39 — stable city controls** · 2026-08-19 · phase 3, NPCs, collision, city compiler

In its own panel header: *r39 steady control deck*.

#### Summary

Part of r36–r52: NPC conversations, city collision, seeded city compiler, test plans

#### In the code

- 0.84 MB (+8,660 bytes on r38).
- 9 functions added: `cborHead`, `encodeCbor`, `setProfileColor`, `setSessionSeconds`, `spellMaterial`, `syncColorInputs`, `wardCourt`, `writeProfileColor`, `writeProfileTime`.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r38 — denser vaneth

**r38 — denser vaneth** · 2026-08-19 · phase 3, NPCs, collision, city compiler

In its own panel header: *r27 adaptive control deck*.

#### Summary

Part of r36–r52: NPC conversations, city collision, seeded city compiler, test plans

#### In the code

- 0.83 MB (+3,087 bytes on r37).
- 2 functions added: `denseForest`, `infillDistricts`.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r37 — living vaneth

**r37 — living vaneth** · 2026-08-19 · phase 3, NPCs, collision, city compiler

In its own panel header: *r27 adaptive control deck*.

#### Summary

Part of r36–r52: NPC conversations, city collision, seeded city compiler, test plans

#### In the code

- 0.83 MB (+11,641 bytes on r36).
- 11 functions added: `addRavens`, `askSharedFeeling`, `cityClutter`, `cityLantern`, `makeVanethLively`, `marketCart`, `openGroundForGrass`, `plantLife`, `planter`, `sitWithNpc`, `strainImpression`.
- 1 function removed: `smokeWords`.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r36 — npc conversations

**r36 — npc conversations** · 2026-08-19 · phase 3, NPCs, collision, city compiler

In its own panel header: *r27 adaptive control deck*.

#### Summary

Part of r36–r52: NPC conversations, city collision, seeded city compiler, test plans

#### In the code

- 0.81 MB (+10,854 bytes on r35).
- 16 functions added: `askAboutVaneth`, `askSmokeMemory`, `askWhyTheyStay`, `clearPressedKeys`, `closeDialogue`, `conversationFor`, `dialogueChoice`, `nameIndex`, `offerFromJar`, `openDialogue`, `releaseSocialSmoke`, `shareDialogueSmoke`, `showDialogueGreeting`, `smokeWords`, `villagerDistrict`, `writeDialogue`.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r35 — visible archive notes

**r35 — visible archive notes** · 2026-08-19 · phase 2, Vaneth city + strain archive

In its own panel header: *r27 adaptive control deck*.

#### Summary

Part of r20–r35: Vaneth citadel + city; strain journal, terp codex, smoke-note archive with autocomplete

#### In the code

- 0.80 MB (+2,186 bytes on r34).
- 4 functions added: `archiveNoteSummary`, `clearLookupPreview`, `makeReferenceNotes`, `setLookupPreview`.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r34 — smoke note autocomplete

**r34 — smoke note autocomplete** · 2026-08-19 · phase 2, Vaneth city + strain archive

In its own panel header: *r27 adaptive control deck*.

#### Summary

Part of r20–r35: Vaneth citadel + city; strain journal, terp codex, smoke-note archive with autocomplete

#### In the code

- 0.80 MB (+1,216 bytes on r33).
- 12 functions added: `archiveKeywords`, `archivePlainText`, `cleanArchiveValue`, `ensureGrowArchive`, `growArchiveMatches`, `growEntriesFromCsv`, `growReferenceFrom`, `loadGrowArchive`, `parseArchiveCsv`, `saveGrowArchive`, `smokeNoteCount`, `storedGrowEntry`.
- 9 functions removed: `cleanKushyValue`, `ensureKushyArchive`, `kushyArchiveMatches`, `kushyEntriesFromCsv`, `kushyReferenceFrom`, `loadKushyArchive`, `parseKushyCsv`, `saveKushyArchive`, `storedKushyEntry`.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r33 — rich smoke archive

**r33 — rich smoke archive** · 2026-08-19 · phase 2, Vaneth city + strain archive

In its own panel header: *r27 adaptive control deck*.

#### Summary

Part of r20–r35: Vaneth citadel + city; strain journal, terp codex, smoke-note archive with autocomplete

#### In the code

- 0.80 MB (+3,218 bytes on r32).
- 9 functions added: `cleanKushyValue`, `ensureKushyArchive`, `kushyArchiveMatches`, `kushyEntriesFromCsv`, `kushyReferenceFrom`, `loadKushyArchive`, `parseKushyCsv`, `saveKushyArchive`, `storedKushyEntry`.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r32 — living strain archive

**r32 — living strain archive** · 2026-08-19 · phase 2, Vaneth city + strain archive

In its own panel header: *r27 adaptive control deck*.

#### Summary

Part of r20–r35: Vaneth citadel + city; strain journal, terp codex, smoke-note archive with autocomplete

#### In the code

- 0.80 MB (+7,008 bytes on r31).
- 11 functions added: `archiveList`, `archiveReferenceFrom`, `archiveValue`, `chooseArchiveMatch`, `hideStrainSuggestions`, `localArchiveMatches`, `mergeArchiveMatches`, `queueStrainArchiveSearch`, `searchStrainArchive`, `showStrainSuggestions`, `storedArchiveReference`.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r31 — curated smoke notes

**r31 — curated smoke notes** · 2026-08-19 · phase 2, Vaneth city + strain archive

In its own panel header: *r27 adaptive control deck*.

#### Summary

Part of r20–r35: Vaneth citadel + city; strain journal, terp codex, smoke-note archive with autocomplete

#### In the code

- 0.79 MB (+272 bytes on r30).
- 1 function added: `canonicalStrainName`.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r30 — inworld smoke notes

**r30 — inworld smoke notes** · 2026-08-19 · phase 2, Vaneth city + strain archive

In its own panel header: *r27 adaptive control deck*.

#### Summary

Part of r20–r35: Vaneth citadel + city; strain journal, terp codex, smoke-note archive with autocomplete

#### In the code

- 0.79 MB (−1,298 bytes on r29).
- No functions added or removed.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r29 — plain strain guide

**r29 — plain strain guide** · 2026-08-19 · phase 2, Vaneth city + strain archive

In its own panel header: *r27 adaptive control deck*.

#### Summary

Part of r20–r35: Vaneth citadel + city; strain journal, terp codex, smoke-note archive with autocomplete

#### In the code

- 0.79 MB (−468 bytes on r28).
- No functions added or removed.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r28 — reference terp codex

**r28 — reference terp codex** · 2026-08-19 · phase 2, Vaneth city + strain archive

In its own panel header: *r27 adaptive control deck*.

#### Summary

Part of r20–r35: Vaneth citadel + city; strain journal, terp codex, smoke-note archive with autocomplete

#### In the code

- 0.79 MB (+5,766 bytes on r27).
- 5 functions added: `addReferenceLine`, `makeReferenceCard`, `makeStrainRecord`, `referenceForStrain`, `strainNpcCue`.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r27 — strain stats

**r27 — strain stats** · 2026-08-18 · phase 2, Vaneth city + strain archive

In its own panel header: *r27 adaptive control deck*.

#### Summary

Part of r20–r35: Vaneth citadel + city; strain journal, terp codex, smoke-note archive with autocomplete

#### In the code

- 0.79 MB (+634 bytes on r26).
- 1 function added: `strainKey`.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r26 — wax journal

**r26 — wax journal** · 2026-08-18 · phase 2, Vaneth city + strain archive

In its own panel header: *r26 adaptive control deck*.

#### Summary

Part of r20–r35: Vaneth citadel + city; strain journal, terp codex, smoke-note archive with autocomplete

#### In the code

- 0.79 MB (+1,347 bytes on r25).
- 2 functions added: `productLabel`, `seedWaxStock`.
- 1 function removed: `strainTypeLabel`.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r25 — personal strain journal

**r25 — personal strain journal** · 2026-08-18 · phase 2, Vaneth city + strain archive

In its own panel header: *r25 adaptive control deck*.

#### Summary

Part of r20–r35: Vaneth citadel + city; strain journal, terp codex, smoke-note archive with autocomplete

#### In the code

- 0.79 MB (+10,665 bytes on r24).
- 9 functions added: `cleanStrainText`, `currentStrain`, `loadStrainJournal`, `recordStrainSession`, `renderStrainJournal`, `saveStrainJournal`, `strainDate`, `strainTypeLabel`, `toggleStrains`.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r24 — populated vaneth

**r24 — populated vaneth** · 2026-08-18 · phase 2, Vaneth city + strain archive

In its own panel header: *r24 adaptive control deck*.

#### Summary

Part of r20–r35: Vaneth citadel + city; strain journal, terp codex, smoke-note archive with autocomplete

#### In the code

- 0.78 MB (+4,535 bytes on r23).
- 1 function added: `auditVanethGeometry`.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r23 — adaptive warmup

**r23 — adaptive warmup** · 2026-08-18 · phase 2, Vaneth city + strain archive

In its own panel header: *r23 adaptive control deck*.

#### Summary

Part of r20–r35: Vaneth citadel + city; strain journal, terp codex, smoke-note archive with autocomplete

#### In the code

- 0.77 MB (+3,234 bytes on r22).
- 5 functions added: `loadWarmups`, `recordWarmup`, `saveWarmups`, `updateWarmupDisplay`, `warmupEstimate`.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r22 — honest session lighting

**r22 — honest session lighting** · 2026-08-18 · phase 2, Vaneth city + strain archive

In its own panel header: *r22 live control deck*.

#### Summary

Part of r20–r35: Vaneth citadel + city; strain journal, terp codex, smoke-note archive with autocomplete

#### In the code

- 0.77 MB (+489 bytes on r21).
- 2 functions added: `colorWord`, `heatStatus`.
- 1 function removed: `heatEstimate`.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r21 — live telemetry

**r21 — live telemetry** · 2026-08-18 · phase 2, Vaneth city + strain archive

In its own panel header: *r21 live control deck*.

#### Summary

Part of r20–r35: Vaneth citadel + city; strain journal, terp codex, smoke-note archive with autocomplete

#### In the code

- 0.77 MB (+7,383 bytes on r20).
- 7 functions added: `clearPeakSpellPalette`, `decodeCbor`, `heatEstimate`, `loraxReadAll`, `profilePalette`, `renderRgb`, `setSpellPaletteFromPeak`.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r20 — citadel city

**r20 — citadel city** · 2026-08-18 · phase 2, Vaneth city + strain archive

In its own panel header: *r20 control deck*.

#### Summary

Part of r20–r35: Vaneth citadel + city; strain journal, terp codex, smoke-note archive with autocomplete

#### In the code

- 0.76 MB (+8,852 bytes on r19).
- 10 functions added: `blockDistrict`, `citadel`, `citadelWall`, `cityHouse`, `interiorHouse`, `marketDistrict`, `outerCity`, `plannedDistricts`, `roadBetween`, `streetPlan`.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r19 — village profiles

**r19 — village profiles** · 2026-08-18 · phase 1, Puffco BLE panel

In its own panel header: *r19 control deck*.

#### Summary

Part of r04–r19: Puffco BLE panel: diagnostics, autodetect, reconnect, auth retry, single-bond, Fahrenheit profiles

#### In the code

- 0.75 MB (+7,479 bytes on r18).
- 7 functions added: `applyQuickProfile`, `setSpellToneFromFahrenheit`, `shareSmoke`, `showGameToast`, `updateVillagers`, `villager`, `writeProfileTemp`.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r18 — fahrenheit profiles

**r18 — fahrenheit profiles** · 2026-08-18 · phase 1, Puffco BLE panel

In its own panel header: *r18 control deck*.

#### Summary

Part of r04–r19: Puffco BLE panel: diagnostics, autodetect, reconnect, auth retry, single-bond, Fahrenheit profiles

#### In the code

- 0.74 MB (+2,718 bytes on r17).
- 3 functions added: `setLighting`, `setTargetFahrenheit`, `syncQuickProfiles`.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r17 — polished controls

**r17 — polished controls** · 2026-08-18 · phase 1, Puffco BLE panel

In its own panel header: *r17 control deck*.

#### Summary

Part of r04–r19: Puffco BLE panel: diagnostics, autodetect, reconnect, auth retry, single-bond, Fahrenheit profiles

#### In the code

- 0.74 MB (+2,340 bytes on r16).
- No functions added or removed.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r16 — lorax fix audit

**r16 — lorax fix audit** · 2026-08-18 · phase 1, Puffco BLE panel

In its own panel header: *r16 direct control*.

#### Summary

Part of r04–r19: Puffco BLE panel: diagnostics, autodetect, reconnect, auth retry, single-bond, Fahrenheit profiles

#### In the code

- 0.74 MB (+1,276 bytes on r15).
- 3 functions added: `clearPlaylist`, `disposeModel`, `releaseBlobURL`.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r15 — app order

**r15 — app order** · 2026-08-18 · phase 1, Puffco BLE panel

#### Summary

Part of r04–r19: Puffco BLE panel: diagnostics, autodetect, reconnect, auth retry, single-bond, Fahrenheit profiles

#### In the code

- 0.74 MB (+103 bytes on r14).
- No functions added or removed.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r14 — single bond

**r14 — single bond** · 2026-08-18 · phase 1, Puffco BLE panel

#### Summary

Part of r04–r19: Puffco BLE panel: diagnostics, autodetect, reconnect, auth retry, single-bond, Fahrenheit profiles

#### In the code

- 0.74 MB (+76 bytes on r13).
- No functions added or removed.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r13 — auth retry

**r13 — auth retry** · 2026-08-18 · phase 1, Puffco BLE panel

#### Summary

Part of r04–r19: Puffco BLE panel: diagnostics, autodetect, reconnect, auth retry, single-bond, Fahrenheit profiles

#### In the code

- 0.74 MB (+427 bytes on r12).
- No functions added or removed.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r12 — prune compatible

**r12 — prune compatible** · 2026-08-18 · phase 1, Puffco BLE panel

In its own panel header: *r12 Lorax controls*.

#### Summary

Part of r04–r19: Puffco BLE panel: diagnostics, autodetect, reconnect, auth retry, single-bond, Fahrenheit profiles

#### In the code

- 0.74 MB (+202 bytes on r11).
- No functions added or removed.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r11 — lorax init

**r11 — lorax init** · 2026-08-17 · phase 1, Puffco BLE panel

In its own panel header: *r11 Lorax controls*.

#### Summary

Part of r04–r19: Puffco BLE panel: diagnostics, autodetect, reconnect, auth retry, single-bond, Fahrenheit profiles

#### In the code

- 0.74 MB (+688 bytes on r10).
- No functions added or removed.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r10 — device match

**r10 — device match** · 2026-08-17 · phase 1, Puffco BLE panel

#### Summary

Part of r04–r19: Puffco BLE panel: diagnostics, autodetect, reconnect, auth retry, single-bond, Fahrenheit profiles

#### In the code

- 0.74 MB (+212 bytes on r09).
- No functions added or removed.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r09 — no repairing

**r09 — no repairing** · 2026-08-17 · phase 1, Puffco BLE panel

In its own panel header: *r09 single connect*.

#### Summary

Part of r04–r19: Puffco BLE panel: diagnostics, autodetect, reconnect, auth retry, single-bond, Fahrenheit profiles

#### In the code

- 0.74 MB (−456 bytes on r08).
- No functions added or removed.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r08 — control replies

**r08 — control replies** · 2026-08-17 · phase 1, Puffco BLE panel

In its own panel header: *r08 controls*.

#### Summary

Part of r04–r19: Puffco BLE panel: diagnostics, autodetect, reconnect, auth retry, single-bond, Fahrenheit profiles

#### In the code

- 0.74 MB (+393 bytes on r07).
- No functions added or removed.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r07 — reconnect

**r07 — reconnect** · 2026-08-17 · phase 1, Puffco BLE panel

#### Summary

Part of r04–r19: Puffco BLE panel: diagnostics, autodetect, reconnect, auth retry, single-bond, Fahrenheit profiles

#### In the code

- 0.74 MB (+567 bytes on r06).
- 1 function added: `connectAttempt`.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r06 — puffco app flow

**r06 — puffco app flow** · 2026-08-17 · phase 1, Puffco BLE panel

In its own panel header: *r06 app flow*.

#### Summary

Part of r04–r19: Puffco BLE panel: diagnostics, autodetect, reconnect, auth retry, single-bond, Fahrenheit profiles

#### In the code

- 0.74 MB (+933 bytes on r05).
- 2 functions added: `discoverServices`, `triggerPuffcoBonding`.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r05 — autodetect

**r05 — autodetect** · 2026-08-17 · phase 1, Puffco BLE panel

In its own panel header: *r05 auto-detect*.

#### Summary

Part of r04–r19: Puffco BLE panel: diagnostics, autodetect, reconnect, auth retry, single-bond, Fahrenheit profiles

#### In the code

- 0.74 MB (+9 bytes on r04).
- No functions added or removed.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

## r04 — pup diagnostics

**r04 — pup diagnostics** · 2026-08-17 · phase 1, Puffco BLE panel

#### Summary

Part of r04–r19: Puffco BLE panel: diagnostics, autodetect, reconnect, auth retry, single-bond, Fahrenheit profiles

#### In the code

- 0.74 MB. The first archived revision; it builds on `snapshots/emberwatch_3.html`.

#### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.

