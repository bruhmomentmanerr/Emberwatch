**r192 — somebody home** · 1.92.0 · 2026-12-01 · phase 5, world depth

### Summary

Somebody home. Residents paired with the nearest cell door within 25 m, up to the room's spots, as the walk-in homes' are: 193 residents in 133 cells, against 33 in 30, so a still-hours knock finds them. Verified: audits, unit tests, a household sent home and knocked for in the game, diagnostics against r191, boot time, variants 6/6, smoke.

### Patch notes

**State: r192 / 1.92.0, "Somebody home".** Built on r191. The owner asked to
continue the overhaul with households first, then a sweep of every door
(the sweep's results are in this section's validation, run on this build).

### What was wrong

r188 found a cell's household by its doorway: a resident whose still-hours
door (`doorwayNear`, a point on the nearest house's wall facing their
address) happened to fall within 3 m of a cell's door. That found 33
residents in 30 of 1,313 houses, so almost every knock in the still hours was
answered by nobody.

### What changed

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

### Not done, and next

- **Empty houses at night**: 1,180 cells, limited by the city's 380
  residents.

### Validation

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

### In the code

- 8.42 MB (+1,914 bytes on r191).
- 1 function added: `assignCellHouseholds`.

### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.
