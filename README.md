# Eorzea Mount Ledger

**Every Trial. Every Totem. Every Mount.**

A personal companion for collecting every Extreme trial mount in Final Fantasy XIV. Tick off mounts, count your totems per trial, log farming runs and watch your collection fill up, expansion by expansion.

**Live app:** https://irbala.github.io/eorzea-mount-ledger/

## Features

- **Dashboard**: completion ring, collected and remaining counts, total runs and totems, your next mounts and recently collected ones
- **Mount Collection**: all 44 Extreme trial mounts with icon, trial, expansion, patch and totem progress. One click marks a mount collected
- **Totem tracking**: one balance per trial, with plus and minus buttons or typing. It shows what is left and the percentage, and the balance stays after you collect the mount
- **Trial Farm**: every trial grouped by expansion, with a Log a run button. Totems are never added automatically unless you turn that on
- **Statistics**: completion by expansion, most farmed trial, total runs and the mounts with the most totems still to earn
- **Search, filters and sorting** by status, expansion, trial and totem progress
- **Saving**: progress is kept in your browser. You can export it to JSON, import it again or reset everything
- **Installable**: works offline and can be installed as an app from the browser menu

## What is included

All mounts that drop from an Extreme trial or Minstrel's Ballad, or that are bought with that trial's totems, from A Realm Reborn to Dawntrail patch 7.5. That includes the Monster Hunter collaboration mounts, Rathalos and the Felyne Support Team Cart.

Not included: mounts from the collection sidequests (Kirin, Firebird, Kamuy of the Nine Tails, Landerwaffe, Apocryphal Bahamut), because they are not trial drops.

## Project structure

```
index.html            page layout
css/app.css           all styles
js/data.js            the dataset: expansions, trials, mounts, exchange NPCs
js/store.js           saving, loading, import validation
js/app.js             the interface
icons/                mount icons, named by mount id
app-icons/            app icons for install
manifest.webmanifest  install settings
sw.js                 offline support
```

No build step and no dependencies: open `index.html` through any static server.

### Adding a new mount after a patch

1. Add the trial to `TRIALS` in `js/data.js`
2. Add the mount to `MOUNTS`, with the trial id in `trials` and `exchange`
3. Put an 80×80 icon in `icons/` named after the mount id
4. Add the icon path to `FILES` in `sw.js` and bump `VERSION`

Never rename an existing id: saved progress is stored by id.

## Credits

Data from the [FFXIV Console Games Wiki](https://ffxiv.consolegameswiki.com/wiki/Mounts_list), checked 22 December 2026.
FINAL FANTASY XIV and all mount icons © SQUARE ENIX CO., LTD. This is an unofficial fan project and is not affiliated with Square Enix.
