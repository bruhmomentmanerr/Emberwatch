**r193 — every door walked** · 1.93.0 · 2026-12-01 · phase 5, world depth

### Summary

Every door walked. All 1,515 doors swept in the game by the rooms' own self-test; 611 house cells failed on r192 (280 set you down inside the table, the rest had furniture in the lane from the door). Tables placed off the lane, the anvil and the yard stool moved: 1,515 of 1,515 pass. Verified: the sweep, rooms walked and shot before and after, audits, unit tests, diagnostics against r192, boot time, variants 6/6, smoke.

### Patch notes

**State: r193 / 1.93.0, "Every door walked".** Built on r192. The owner asked
for every one of the thousand-odd doors to be gone through. Walking each room
by hand would take most of a day at the harness's frame rate, so the game
checks its own rooms and the walk is done on a sample.

### The sweep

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

### What it found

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

### What changed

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

### Result

On r193: all 1,515 doors pass. The cells measure 492 to 720 triangles
(median 516), 2 to 3 lamps, 8 to 16 colliders; the floor reached from the door
is at least 94% of the floor a body can stand on in every cell (median 100%).
284 cells are cramped: under 30% of their floor is free for a 0.5 m body once
furnished. That is a measure, not a fault; all of it is reachable. Walking in
from the door now goes 2 m in cell-926, 3.6 m in cell-1, 2 m in cell-32 and
2.4 m in cell-705, each to the furniture or the wall at the back.

### Not done, and next

- **Cramped rooms**: 284 cells; making them roomier means bigger cells or
  less in them.
- **Empty houses at night**: 1,180 cells, limited by the city's 380
  residents.

### Validation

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

### In the code

- 8.42 MB (+7,046 bytes on r192).
- 3 functions added: `cellRelease`, `doorSelfTest`, `homeTable`.

### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.
