**r194 — a family behind every door** · 1.94.0 · 2026-12-11 · phase 5, world depth

### Summary

A family behind every door. The 1,180 house cells nobody from the street sleeps in each have their own household in the still hours (2,502 people, one to three a house, children and elders asleep in the beds), made when you knock and spoken to where they sit. The knock's greeting is no longer replaced by the room's line, and a cell's banner names the ward outside its door, not the Eastern Wilds. Verified: a knock in the game, the street households, audits, unit tests, diagnostics against r193, boot time, variants 6/6, smoke.

### Patch notes

**State: r194 / 1.94.0, "A family behind every door".** Built on r193. The
owner asked for the to-do list to be worked from a random pick; the pick was
the empty houses at night. Next on the owner's list, after this, is the
residents' movement: fluid, as a PS2-era game's people move (see the end of
this section).

### What was wrong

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

### What changed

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

### Result

All 1,180 empty cells have a household: 290 of one, 458 of two, 432 of three;
2,502 people, 244 of them children and 188 elders. No household has two people
of one name, and none shares a name with a resident on the street. A knock
builds a household in 35 to 38 ms. With the 193 street residents in their 133
cells, every one of the 1,313 house cells has somebody at home in the still
hours.

### Not done, and next

- **Residents' movement, fluid as a PS2-era game's people** (the owner,
  2026-12-01): walk cycles that blend instead of snapping, easing in and out
  of a walk, turning in arcs rather than on the spot, weight shifts and head
  turns when standing, sitting and rising as motions, feet that do not slide.
- **The households sit still**: posed, not breathing or turning to look at
  you; the same is true of the street residents at home.
- **Cramped rooms**: 284 cells.

### Validation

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

### In the code

- 8.43 MB (+6,806 bytes on r193).
- 4 functions added: `folkFigure`, `folkPlan`, `hideFolk`, `seatFolk`.

### Play it

Download the `.html` below and open it in a Chromium browser (Chrome or Edge): the whole game is that one file. Chrome can also use Web Bluetooth from a local HTML file on supported systems; browser, OS and adapter support still matter. The newest release also includes the Windows desktop app, with its own Bluetooth chooser and pairing prompts.
