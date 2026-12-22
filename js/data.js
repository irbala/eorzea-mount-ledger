/*
 * Eorzea Mount Ledger: the dataset.
 *
 * Source: ffxiv.consolegameswiki.com (Mounts list, each trial page and each
 * exchange NPC page), read on 22 December 2026. Nothing here is guessed: if
 * the wiki did not state a value, the field is left null.
 *
 * How the pieces fit together
 * ---------------------------
 * TRIALS   one entry per Extreme trial (or Minstrel's Ballad). A trial owns
 *          its totem currency, so the totem balance the player tracks belongs
 *          to the trial, never to a mount.
 * MOUNTS   one entry per mount. `trials` lists every trial that can drop it.
 *          Most mounts have one trial; Nightmare drops from three.
 *          A mount's totem progress is read from the trial named in
 *          `exchange`, so two mounts that pointed at the same trial would
 *          share one balance automatically.
 * NPCS     the exchange vendors, referenced by id from trial.totem.npc.
 *
 * Adding a new patch: add the trial to TRIALS, the mount to MOUNTS (with the
 * trial id in `trials` and `exchange`), drop an 80x80 icon in /icons named
 * after the mount id, and you are done. Saved progress is keyed by these ids,
 * so never rename an id once it is published.
 *
 * Deliberately left out (they are not Extreme trial drops):
 * Kirin, Firebird, Kamuy of the Nine Tails, Landerwaffe and Apocryphal
 * Bahamut, which are sidequest rewards for owning a set of trial mounts.
 */

export const EXPANSIONS = [
  { id: "arr", name: "A Realm Reborn", short: "ARR", hue: "#8fb3ff" },
  { id: "hw", name: "Heavensward", short: "HW", hue: "#9ec9ff" },
  { id: "sb", name: "Stormblood", short: "SB", hue: "#ff8f9a" },
  { id: "shb", name: "Shadowbringers", short: "ShB", hue: "#b79cff" },
  { id: "ew", name: "Endwalker", short: "EW", hue: "#ffd27a" },
  { id: "dt", name: "Dawntrail", short: "DT", hue: "#7fe0c3" },
];

export const NPCS = {
  eschina: { name: "Eschina", place: "Rhalgr's Reach", x: 13.8, y: 11.8 },
  bertana: { name: "Bertana", place: "Idyllshire", x: 5.9, y: 5.2 },
  fathard: { name: "Fathard", place: "Eulmore", x: 10.1, y: 11.7 },
  cintana: { name: "C'intana", place: "Mor Dhona", x: 22.7, y: 6.7 },
  nesvaaz: { name: "Nesvaaz", place: "Radz-at-Han", x: 10.6, y: 10.0 },
  uahshepya: { name: "Uah'shepya", place: "Solution Nine", x: 8.6, y: 13.5 },
  smithyKugane: { name: "Smithy", place: "Kugane", x: 9.7, y: 8.9 },
  smithyTuli: { name: "Smithy", place: "Tuliyollal", x: 13.3, y: 13.1 },
};

/* totem: { name, qty, npc } where qty is the price of the mount. */
const t = (name, qty, npc) => ({ name, qty, npc });

export const TRIALS = [
  // A Realm Reborn: no totem exchange for these mounts, drop only.
  { id: "howling-eye-ex", name: "The Howling Eye (Extreme)", exp: "arr", level: 50, ilvl: 65, patch: "2.1", totem: null },
  { id: "navel-ex", name: "The Navel (Extreme)", exp: "arr", level: 50, ilvl: 67, patch: "2.1", totem: null },
  { id: "bowl-of-embers-ex", name: "The Bowl of Embers (Extreme)", exp: "arr", level: 50, ilvl: 70, patch: "2.1", totem: null },
  { id: "whorleater-ex", name: "The Whorleater (Extreme)", exp: "arr", level: 50, ilvl: 80, patch: "2.2", totem: null },
  { id: "striking-tree-ex", name: "The Striking Tree (Extreme)", exp: "arr", level: 50, ilvl: 85, patch: "2.3", totem: null },
  { id: "akh-afah-ex", name: "The Akh Afah Amphitheatre (Extreme)", exp: "arr", level: 50, ilvl: 95, patch: "2.4", totem: null },

  // Heavensward: exchanged with Bertana in Idyllshire.
  { id: "limitless-blue-ex", name: "The Limitless Blue (Extreme)", exp: "hw", level: 60, ilvl: 165, patch: "3.0", totem: t("Expanse Totem", 99, "bertana") },
  { id: "thok-ast-thok-ex", name: "Thok ast Thok (Extreme)", exp: "hw", level: 60, ilvl: 175, patch: "3.0", totem: t("Hive Totem", 99, "bertana") },
  { id: "thordans-reign", name: "The Minstrel's Ballad: Thordan's Reign", exp: "hw", level: 60, ilvl: 190, patch: "3.1", totem: t("Heavens' Ward Helm Fragment", 99, "bertana") },
  { id: "s1t7-ex", name: "Containment Bay S1T7 (Extreme)", exp: "hw", level: 60, ilvl: 205, patch: "3.2", totem: t("Fiend Totem", 99, "bertana") },
  { id: "nidhoggs-rage", name: "The Minstrel's Ballad: Nidhogg's Rage", exp: "hw", level: 60, ilvl: 220, patch: "3.3", totem: t("Horde Totem", 99, "bertana") },
  { id: "p1t6-ex", name: "Containment Bay P1T6 (Extreme)", exp: "hw", level: 60, ilvl: 235, patch: "3.4", totem: t("Goddess Totem", 99, "bertana") },
  { id: "z1t9-ex", name: "Containment Bay Z1T9 (Extreme)", exp: "hw", level: 60, ilvl: 250, patch: "3.5", totem: t("Demon Totem", 99, "bertana") },

  // Stormblood: exchanged with Eschina in Rhalgr's Reach.
  { id: "pool-of-tribute-ex", name: "The Pool of Tribute (Extreme)", exp: "sb", level: 70, ilvl: 300, patch: "4.0", totem: t("Revel Totem", 99, "eschina") },
  { id: "emanation-ex", name: "Emanation (Extreme)", exp: "sb", level: 70, ilvl: 300, patch: "4.0", totem: t("Bliss Totem", 99, "eschina") },
  { id: "shinryus-domain", name: "The Minstrel's Ballad: Shinryu's Domain", exp: "sb", level: 70, ilvl: 320, patch: "4.1", totem: t("Shinryu Totem", 99, "eschina") },
  { id: "jade-stoa-ex", name: "The Jade Stoa (Extreme)", exp: "sb", level: 70, ilvl: 340, patch: "4.2", totem: t("Byakko Totem", 99, "eschina") },
  { id: "tsukuyomis-pain", name: "The Minstrel's Ballad: Tsukuyomi's Pain", exp: "sb", level: 70, ilvl: 350, patch: "4.3", totem: t("Lunar Totem", 99, "eschina") },
  { id: "great-hunt-ex", name: "The Great Hunt (Extreme)", exp: "sb", level: 70, ilvl: 350, patch: "4.36", totem: t("Rathalos Scale+", 50, "smithyKugane") },
  { id: "hells-kier-ex", name: "Hells' Kier (Extreme)", exp: "sb", level: 70, ilvl: 370, patch: "4.4", totem: t("Suzaku Totem", 99, "eschina") },
  { id: "wreath-of-snakes-ex", name: "The Wreath of Snakes (Extreme)", exp: "sb", level: 70, ilvl: 380, patch: "4.5", totem: t("Seiryu Totem", 99, "eschina") },

  // Shadowbringers: Fathard in Eulmore, later ones C'intana in Mor Dhona.
  { id: "crown-immaculate-ex", name: "The Crown of the Immaculate (Extreme)", exp: "shb", level: 80, ilvl: 430, patch: "5.0", totem: t("Immaculate Totem", 99, "fathard") },
  { id: "dancing-plague-ex", name: "The Dancing Plague (Extreme)", exp: "shb", level: 80, ilvl: 430, patch: "5.0", totem: t("King Totem", 99, "fathard") },
  { id: "hades-elegy", name: "The Minstrel's Ballad: Hades's Elegy", exp: "shb", level: 80, ilvl: 450, patch: "5.1", totem: t("Hades Totem", 99, "fathard") },
  { id: "cinder-drift-ex", name: "Cinder Drift (Extreme)", exp: "shb", level: 80, ilvl: 470, patch: "5.2", totem: t("Ruby Totem", 99, "cintana") },
  { id: "seat-of-sacrifice-ex", name: "The Seat of Sacrifice (Extreme)", exp: "shb", level: 80, ilvl: 480, patch: "5.3", totem: t("Totem of Light", 99, "fathard") },
  { id: "castrum-marinum-ex", name: "Castrum Marinum (Extreme)", exp: "shb", level: 80, ilvl: 500, patch: "5.4", totem: t("Emerald Totem", 99, "cintana") },
  { id: "cloud-deck-ex", name: "The Cloud Deck (Extreme)", exp: "shb", level: 80, ilvl: 510, patch: "5.5", totem: t("Diamond Totem", 99, "cintana") },

  // Endwalker: Nesvaaz in Radz-at-Han.
  { id: "zodiarks-fall", name: "The Minstrel's Ballad: Zodiark's Fall", exp: "ew", level: 90, ilvl: 560, patch: "6.0", totem: t("Astral Totem", 99, "nesvaaz") },
  { id: "hydaelyns-call", name: "The Minstrel's Ballad: Hydaelyn's Call", exp: "ew", level: 90, ilvl: 560, patch: "6.0", totem: t("Umbral Totem", 99, "nesvaaz") },
  { id: "endsingers-aria", name: "The Minstrel's Ballad: Endsinger's Aria", exp: "ew", level: 90, ilvl: 580, patch: "6.1", totem: t("Ultimatum Totem", 99, "nesvaaz") },
  { id: "storms-crown-ex", name: "Storm's Crown (Extreme)", exp: "ew", level: 90, ilvl: 600, patch: "6.2", totem: t("Windswept Archfiend Totem", 99, "nesvaaz") },
  { id: "mount-ordeals-ex", name: "Mount Ordeals (Extreme)", exp: "ew", level: 90, ilvl: 610, patch: "6.3", totem: t("Flamecloaked Archfiend Totem", 99, "nesvaaz") },
  { id: "voidcast-dais-ex", name: "The Voidcast Dais (Extreme)", exp: "ew", level: 90, ilvl: 630, patch: "6.4", totem: t("Voidcast Archfiend Totem", 99, "nesvaaz") },
  { id: "abyssal-fracture-ex", name: "The Abyssal Fracture (Extreme)", exp: "ew", level: 90, ilvl: 640, patch: "6.5", totem: t("Voidvessel Totem", 99, "nesvaaz") },

  // Dawntrail: Uah'shepya in Solution Nine.
  { id: "worqor-lar-dor-ex", name: "Worqor Lar Dor (Extreme)", exp: "dt", level: 100, ilvl: 690, patch: "7.0", totem: t("Skyruin Totem", 99, "uahshepya") },
  { id: "everkeep-ex", name: "Everkeep (Extreme)", exp: "dt", level: 100, ilvl: 690, patch: "7.0", totem: t("Resilient Totem", 99, "uahshepya") },
  { id: "sphenes-burden", name: "The Minstrel's Ballad: Sphene's Burden", exp: "dt", level: 100, ilvl: 710, patch: "7.1", totem: t("Totem Eternal", 99, "uahshepya") },
  { id: "recollection-ex", name: "Recollection (Extreme)", exp: "dt", level: 100, ilvl: 730, patch: "7.2", totem: t("Knight Totem", 99, "uahshepya") },
  { id: "necrons-embrace", name: "The Minstrel's Ballad: Necron's Embrace", exp: "dt", level: 100, ilvl: 740, patch: "7.3", totem: t("Grave Totem", 99, "uahshepya") },
  { id: "windward-wilds-ex", name: "The Windward Wilds (Extreme)", exp: "dt", level: 100, ilvl: 740, patch: "7.35", totem: t("Guardian Arkveld Certificate", 99, "smithyTuli") },
  { id: "hell-on-rails-ex", name: "Hell on Rails (Extreme)", exp: "dt", level: 100, ilvl: 760, patch: "7.4", totem: t("Runaway Totem", 99, "uahshepya") },
  { id: "unmaking-ex", name: "The Unmaking (Extreme)", exp: "dt", level: 100, ilvl: 770, patch: "7.5", totem: t("Totem of Naught", 99, "uahshepya") },
];

/*
 * drop: the wiki's own wording for how the mount drops.
 * exchange: id of the trial whose totem buys the mount, or null (drop only).
 * note: extra facts from the wiki that matter for farming.
 */
export const MOUNTS = [
  // A Realm Reborn
  { id: "nightmare", name: "Nightmare", exp: "arr", patch: "2.1", trials: ["howling-eye-ex", "navel-ex", "bowl-of-embers-ex"], exchange: null, drop: "Random drop", note: "Drops from The Howling Eye, The Navel or The Bowl of Embers (Extreme)." },
  { id: "xanthos", name: "Xanthos", exp: "arr", patch: "2.2", trials: ["howling-eye-ex"], exchange: null, drop: "Random drop" },
  { id: "gullfaxi", name: "Gullfaxi", exp: "arr", patch: "2.2", trials: ["navel-ex"], exchange: null, drop: "Random drop" },
  { id: "aithon", name: "Aithon", exp: "arr", patch: "2.2", trials: ["bowl-of-embers-ex"], exchange: null, drop: "Random drop" },
  { id: "enbarr", name: "Enbarr", exp: "arr", patch: "2.2", trials: ["whorleater-ex"], exchange: null, drop: "Random drop" },
  { id: "markab", name: "Markab", exp: "arr", patch: "2.3", trials: ["striking-tree-ex"], exchange: null, drop: "Random drop" },
  { id: "boreas", name: "Boreas", exp: "arr", patch: "2.4", trials: ["akh-afah-ex"], exchange: null, drop: "Random drop" },

  // Heavensward
  { id: "white-lanner", name: "White Lanner", exp: "hw", patch: "3.0", trials: ["limitless-blue-ex"], exchange: "limitless-blue-ex", drop: "Random drop" },
  { id: "round-lanner", name: "Round Lanner", exp: "hw", patch: "3.1", trials: ["thordans-reign"], exchange: "thordans-reign", drop: "Random drop" },
  { id: "warring-lanner", name: "Warring Lanner", exp: "hw", patch: "3.2", trials: ["s1t7-ex"], exchange: "s1t7-ex", drop: "Random drop" },
  { id: "rose-lanner", name: "Rose Lanner", exp: "hw", patch: "3.2", trials: ["thok-ast-thok-ex"], exchange: "thok-ast-thok-ex", drop: "Random drop" },
  { id: "dark-lanner", name: "Dark Lanner", exp: "hw", patch: "3.3", trials: ["nidhoggs-rage"], exchange: "nidhoggs-rage", drop: "Random drop" },
  { id: "sophic-lanner", name: "Sophic Lanner", exp: "hw", patch: "3.4", trials: ["p1t6-ex"], exchange: "p1t6-ex", drop: "Random drop" },
  { id: "demonic-lanner", name: "Demonic Lanner", exp: "hw", patch: "3.5", trials: ["z1t9-ex"], exchange: "z1t9-ex", drop: "Random drop" },

  // Stormblood
  { id: "reveling-kamuy", name: "Reveling Kamuy", exp: "sb", patch: "4.0", trials: ["pool-of-tribute-ex"], exchange: "pool-of-tribute-ex", drop: "Random drop" },
  { id: "blissful-kamuy", name: "Blissful Kamuy", exp: "sb", patch: "4.0", trials: ["emanation-ex"], exchange: "emanation-ex", drop: "Random drop" },
  { id: "legendary-kamuy", name: "Legendary Kamuy", exp: "sb", patch: "4.1", trials: ["shinryus-domain"], exchange: "shinryus-domain", drop: "Random drop" },
  { id: "auspicious-kamuy", name: "Auspicious Kamuy", exp: "sb", patch: "4.2", trials: ["jade-stoa-ex"], exchange: "jade-stoa-ex", drop: "Random drop" },
  { id: "lunar-kamuy", name: "Lunar Kamuy", exp: "sb", patch: "4.3", trials: ["tsukuyomis-pain"], exchange: "tsukuyomis-pain", drop: "Random drop" },
  { id: "rathalos", name: "Rathalos", exp: "sb", patch: "4.36", trials: ["great-hunt-ex"], exchange: "great-hunt-ex", drop: "Random drop", note: "Monster Hunter collaboration. Bought with Rathalos Scale+ at the Smithy, not with totems." },
  { id: "euphonious-kamuy", name: "Euphonious Kamuy", exp: "sb", patch: "4.4", trials: ["hells-kier-ex"], exchange: "hells-kier-ex", drop: "Random drop" },
  { id: "hallowed-kamuy", name: "Hallowed Kamuy", exp: "sb", patch: "4.5", trials: ["wreath-of-snakes-ex"], exchange: "wreath-of-snakes-ex", drop: "Random drop" },

  // Shadowbringers
  { id: "innocent-gwiber", name: "Innocent Gwiber", exp: "shb", patch: "5.0", trials: ["crown-immaculate-ex"], exchange: "crown-immaculate-ex", drop: "Random drop" },
  { id: "fae-gwiber", name: "Fae Gwiber", exp: "shb", patch: "5.0", trials: ["dancing-plague-ex"], exchange: "dancing-plague-ex", drop: "Random drop" },
  { id: "shadow-gwiber", name: "Shadow Gwiber", exp: "shb", patch: "5.1", trials: ["hades-elegy"], exchange: "hades-elegy", drop: "Random drop" },
  { id: "ruby-gwiber", name: "Ruby Gwiber", exp: "shb", patch: "5.2", trials: ["cinder-drift-ex"], exchange: "cinder-drift-ex", drop: "Random drop" },
  { id: "gwiber-of-light", name: "Gwiber of Light", exp: "shb", patch: "5.3", trials: ["seat-of-sacrifice-ex"], exchange: "seat-of-sacrifice-ex", drop: "Random drop" },
  { id: "emerald-gwiber", name: "Emerald Gwiber", exp: "shb", patch: "5.4", trials: ["castrum-marinum-ex"], exchange: "castrum-marinum-ex", drop: "Random drop" },
  { id: "diamond-gwiber", name: "Diamond Gwiber", exp: "shb", patch: "5.5", trials: ["cloud-deck-ex"], exchange: "cloud-deck-ex", drop: "Random drop" },

  // Endwalker
  { id: "lynx-of-eternal-darkness", name: "Lynx of Eternal Darkness", exp: "ew", patch: "6.0", trials: ["zodiarks-fall"], exchange: "zodiarks-fall", drop: "Random drop" },
  { id: "lynx-of-divine-light", name: "Lynx of Divine Light", exp: "ew", patch: "6.0", trials: ["hydaelyns-call"], exchange: "hydaelyns-call", drop: "Random drop" },
  { id: "bluefeather-lynx", name: "Bluefeather Lynx", exp: "ew", patch: "6.1", trials: ["endsingers-aria"], exchange: "endsingers-aria", drop: "Random drop" },
  { id: "lynx-of-imperious-wind", name: "Lynx of Imperious Wind", exp: "ew", patch: "6.2", trials: ["storms-crown-ex"], exchange: "storms-crown-ex", drop: "Random drop" },
  { id: "lynx-of-righteous-fire", name: "Lynx of Righteous Fire", exp: "ew", patch: "6.3", trials: ["mount-ordeals-ex"], exchange: "mount-ordeals-ex", drop: "Random drop" },
  { id: "lynx-of-fallen-shadow", name: "Lynx of Fallen Shadow", exp: "ew", patch: "6.4", trials: ["voidcast-dais-ex"], exchange: "voidcast-dais-ex", drop: "Random drop" },
  { id: "lynx-of-abyssal-grief", name: "Lynx of Abyssal Grief", exp: "ew", patch: "6.5", trials: ["abyssal-fracture-ex"], exchange: "abyssal-fracture-ex", drop: "Random drop" },

  // Dawntrail
  { id: "wings-of-ruin", name: "Wings of Ruin", exp: "dt", patch: "7.0", trials: ["worqor-lar-dor-ex"], exchange: "worqor-lar-dor-ex", drop: "Random drop" },
  { id: "wings-of-resolve", name: "Wings of Resolve", exp: "dt", patch: "7.0", trials: ["everkeep-ex"], exchange: "everkeep-ex", drop: "Random drop" },
  { id: "wings-of-eternity", name: "Wings of Eternity", exp: "dt", patch: "7.1", trials: ["sphenes-burden"], exchange: "sphenes-burden", drop: "Random drop" },
  { id: "wings-of-the-knighthood", name: "Wings of the Knighthood", exp: "dt", patch: "7.2", trials: ["recollection-ex"], exchange: "recollection-ex", drop: "Random drop" },
  { id: "wings-of-death", name: "Wings of Death", exp: "dt", patch: "7.3", trials: ["necrons-embrace"], exchange: "necrons-embrace", drop: "Random drop" },
  { id: "felyne-support-team-cart", name: "Felyne Support Team Cart", exp: "dt", patch: "7.35", trials: ["windward-wilds-ex"], exchange: "windward-wilds-ex", drop: "Rare drop", note: "Monster Hunter collaboration. Also drops from the normal version, The Windward Wilds. Bought with Guardian Arkveld Certificates at the Smithy, not with totems." },
  { id: "wings-of-mist", name: "Wings of Mist", exp: "dt", patch: "7.4", trials: ["hell-on-rails-ex"], exchange: "hell-on-rails-ex", drop: "Random drop" },
  { id: "wings-of-nihility", name: "Wings of Nihility", exp: "dt", patch: "7.5", trials: ["unmaking-ex"], exchange: "unmaking-ex", drop: "Random drop" },
];

export const SOURCE = {
  name: "FFXIV Console Games Wiki",
  url: "https://ffxiv.consolegameswiki.com/wiki/Mounts_list",
  checked: "22 December 2026",
  latestPatch: "7.5",
};
