// Frame-accurate Night 1 ("Greywick Rock Lighthouse") timeline — synced verbatim to DfQTUGYxxyb.mp4 (96.2s)
// Structure mirrors Odd Hour Tales' exact 17 shots & spoken dialogue, fused with Synergy City 2.5D Comic FX.
window.NIGHT1_STORY = {
  duration: 96.20,
  fps: 24,
  location: 'GREYWICK ROCK · LIGHTHOUSE',
  nightLabel: 'NIGHT 1 / 7',

  // Shot ranges in exact seconds (derived from rea-video DfQTUGYxxyb/video/rhythm.md)
  shots: [
    { id: 1,  scene: 'ext_pier_wide',    start: 0.00,  end: 3.20,  clock: null,      lightOn: false, ships: 0, hud: false },
    { id: 2,  scene: 'ext_moss_boat',    start: 3.20,  end: 10.03, clock: null,      lightOn: false, ships: 0, hud: false },
    { id: 3,  scene: 'ext_harlan_intro', start: 10.03, end: 16.70, clock: null,      lightOn: false, ships: 0, hud: false },
    { id: 4,  scene: 'rules_wall_open',  start: 16.70, end: 19.73, clock: null,      lightOn: false, ships: 0, hud: false },
    { id: 5,  scene: 'rules_sheet',      start: 19.73, end: 43.97, clock: null,      lightOn: false, ships: 0, hud: false },
    { id: 6,  scene: 'stairs_94',        start: 43.97, end: 45.90, clock: null,      lightOn: false, ships: 0, hud: false },
    { id: 7,  scene: 'stairs_96',        start: 45.90, end: 48.30, clock: null,      lightOn: false, ships: 0, hud: false },
    { id: 8,  scene: 'stairs_pov_99',    start: 48.30, end: 49.30, clock: null,      lightOn: false, ships: 0, hud: false },
    { id: 9,  scene: 'lamp_enter',       start: 49.30, end: 50.70, clock: null,      lightOn: false, ships: 0, hud: false },
    { id: 10, scene: 'lamp_switch',      start: 50.70, end: 52.50, clock: null,      lightOn: false, ships: 0, hud: false },
    { id: 11, scene: 'lamp_flash_ext',   start: 52.50, end: 56.20, clock: '6:42 PM', lightOn: true,  ships: 0, hud: true  },
    { id: 12, scene: 'desk_logbook',     start: 56.20, end: 60.70, clock: '6:42 PM', lightOn: true,  ships: 0, hud: true  },
    { id: 13, scene: 'clock_3am',        start: 60.70, end: 64.00, clock: '3:00 AM', lightOn: true,  ships: 0, hud: true  },
    { id: 14, scene: 'radio_mayday',     start: 64.00, end: 71.00, clock: '3:00 AM', lightOn: true,  ships: 0, hud: true  },
    { id: 15, scene: 'ext_no_boat',      start: 71.00, end: 75.63, clock: '3:01 AM', lightOn: true,  ships: 0, hud: true  },
    { id: 16, scene: 'desk_radio_plea',  start: 75.63, end: 88.80, clock: '3:01 AM', lightOn: true,  ships: 0, hud: true  },
    { id: 17, scene: 'choice_modal',     start: 88.80, end: 96.20, clock: '3:01 AM', lightOn: true,  ships: 0, hud: false },
  ],

  // Exact rules printed line by line on Shot #5 (19.73s - 43.97s)
  rules: [
    { num: '1.', text: 'The light must burn from dusk to dawn. Always.', at: 20.4 },
    { num: '2.', text: 'Never answer the radio after 3 AM.', at: 25.0 },
    { num: '3.', text: 'Nobody comes to the island at night. Nobody.', at: 29.0 },
    { num: '4.', text: '99 steps to the lamp. If you count 100, go back down.', at: 33.8 },
    { num: '5.', text: 'Never let anyone out there in.', at: 39.6, scribbledAt: 40.3 },
  ],

  // Comic callout pills (Yellow #FFD166 or Alert Red #E63946!)
  callouts: [
    { start: 0.15,  end: 2.95,  text: 'NIGHT 1 / 7',            variant: 'red',    kind: 'cmy' },
    { start: 10.20, end: 13.50, text: '30 YEARS. GONE.',        variant: 'yellow', kind: 'pill' },
    { start: 44.10, end: 47.90, text: '99 STEPS TO THE LAMP.',  variant: 'yellow', kind: 'pill' },
    { start: 52.58, end: 54.60, text: 'LIGHT: ON!',             variant: 'cmy',    kind: 'cmy' },
    { start: 64.15, end: 66.80, text: 'MAYDAY! CH 16',          variant: 'red',    kind: 'pill' },
    { start: 71.15, end: 75.10, text: 'NO BOAT OUT THERE.',     variant: 'red',    kind: 'pill' },
  ],

  // 2–4 frame posterized halftone impact flashes (exact Spider-Verse signature!)
  flashes: [
    { at: 3.20,  dur: 0.09, type: 'coral' },
    { at: 40.30, dur: 0.11, type: 'coral' },   // Rule 5 scratch-out slam!
    { at: 52.50, dur: 0.16, type: 'burst' },   // Fresnel lamp switches ON!
    { at: 61.68, dur: 0.10, type: 'coral' },   // Clock hits 3:00 AM!
    { at: 64.02, dur: 0.10, type: 'coral' },   // Radio spikes MAYDAY!
    { at: 88.80, dur: 0.12, type: 'coral' },   // Choice modal slam!
  ],

  // Verbatim captions aligned to spoken audio (safe zone top: <=1205px, max 4–5 words per chunk!)
  captions: [
    { s: 0.35,  e: 1.50,  speaker: null,            html: `YOU TOOK A <span class='hl'>JOB</span>` },
    { s: 1.50,  e: 3.05,  speaker: null,            html: `NO ONE <span class='red'>ELSE WANTED.</span>` },
    { s: 3.65,  e: 5.15,  speaker: 'MOSS',          html: `<span class='hl'>SEVEN</span> NIGHTS!` },
    { s: 5.15,  e: 6.45,  speaker: 'MOSS',          html: `I'LL BE BACK <span class='hl'>IN THE MORNING!</span>` },
    { s: 6.45,  e: 7.50,  speaker: 'MOSS',          html: `MORNING, <span class='hl'>KID!</span>` },
    { s: 7.50,  e: 9.40,  speaker: 'MOSS',          html: `<span class='red'>NEVER</span> AT NIGHT!` },
    { s: 10.10, e: 12.10, speaker: null,            html: `THE LAST KEEPER, <span class='hl'>HARLAN,</span>` },
    { s: 12.10, e: 14.30, speaker: null,            html: `KEPT THIS LIGHT <span class='hl'>30 YEARS.</span>` },
    { s: 14.30, e: 16.45, speaker: null,            html: `A MONTH AGO, HE <span class='red'>VANISHED.</span>` },
    { s: 16.80, e: 19.45, speaker: null,            html: `HIS <span class='hl'>RULES</span> WERE PINNED TO THE WALL.` },
    { s: 19.95, e: 21.85, speaker: null,            html: `RULE <span class='hl'>ONE.</span>` },
    { s: 21.85, e: 24.45, speaker: null,            html: `BURN DUSK TO DAWN. <span class='hl'>ALWAYS.</span>` },
    { s: 24.95, e: 26.70, speaker: null,            html: `RULE <span class='hl'>TWO.</span>` },
    { s: 26.70, e: 28.95, speaker: null,            html: `NEVER ANSWER AFTER <span class='red'>3 AM.</span>` },
    { s: 29.05, e: 30.80, speaker: null,            html: `RULE <span class='hl'>THREE.</span>` },
    { s: 30.80, e: 33.40, speaker: null,            html: `<span class='red'>NOBODY</span> COMES AT NIGHT.` },
    { s: 33.90, e: 36.60, speaker: null,            html: `<span class='hl'>99 STEPS</span> TO THE LAMP.` },
    { s: 36.60, e: 39.25, speaker: null,            html: `IF YOU COUNT 100, <span class='red'>GO BACK DOWN.</span>` },
    { s: 39.65, e: 43.30, speaker: null,            html: `RULE FIVE WAS <span class='red'>SCRATCHED OUT. HARD.</span>` },
    { s: 44.15, e: 46.20, speaker: null,            html: `<span class='hl'>99</span> STEPS. COUNT THEM.` },
    { s: 46.20, e: 49.00, speaker: null,            html: `HARLAN <span class='hl'>ALWAYS DID.</span>` },
    { s: 52.60, e: 55.60, speaker: null,            html: `DUSK. THE <span class='hl'>LIGHT IS ON.</span>` },
    { s: 56.40, e: 58.15, speaker: null,            html: `YOU WRITE IT <span class='hl'>DOWN.</span>` },
    { s: 58.15, e: 60.45, speaker: null,            html: `LIKE HARLAN DID. <span class='hl'>EVERY NIGHT.</span>` },
    { s: 61.50, e: 63.75, speaker: null,            html: `<span class='red'>THREE O'CLOCK.</span>` },
    { s: 64.45, e: 66.20, speaker: 'RADIO · CH 16', html: `<span class='red'>MAYDAY! MAYDAY!</span>` },
    { s: 66.20, e: 67.85, speaker: 'RADIO · CH 16', html: `VESSEL <span class='hl'>MARIGOLD.</span>` },
    { s: 67.85, e: 69.35, speaker: 'RADIO · CH 16', html: `WE LOST OUR <span class='hl'>ENGINE!</span>` },
    { s: 69.35, e: 70.95, speaker: 'RADIO · CH 16', html: `CAN'T SEE <span class='red'>YOUR LIGHT!</span>` },
    { s: 71.30, e: 73.10, speaker: null,            html: `THE <span class='hl'>LIGHT IS ON.</span>` },
    { s: 73.10, e: 75.40, speaker: null,            html: `AND THERE IS <span class='red'>NO BOAT</span> OUT THERE.` },
    { s: 76.10, e: 78.60, speaker: 'RADIO · CH 16', html: `KEEPER, <span class='hl'>PLEASE ANSWER.</span>` },
    { s: 78.60, e: 81.90, speaker: 'RADIO · CH 16', html: `WE HAVE <span class='red'>CHILDREN</span> ON BOARD.` },
    { s: 88.95, e: 91.15, speaker: null,            html: `THE CALL STARTED AT <span class='red'>3:00 AM.</span>` },
    { s: 91.15, e: 93.80, speaker: null,            html: `DO YOU <span class='hl'>ANSWER?</span>` },
  ],
};
