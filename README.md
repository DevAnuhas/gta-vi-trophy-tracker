# GTA VI Trophy Tracker

[Open the PS5 trophy tracker](https://devanuhas.github.io/gta-vi-trophy-tracker/) · [100% checklist](https://devanuhas.github.io/gta-vi-trophy-tracker/100-percent-checklist/) · [Platinum roadmap](https://devanuhas.github.io/gta-vi-trophy-tracker/platinum-roadmap/)

![Road to Platinum, a GTA VI tracker with 55 PS5 trophies and 35 completion goals](docs/assets/gta-vi-platinum.jpg)

Track your Grand Theft Auto VI trophies on PS5 by hand or with a public PSN online ID. The tracker adds platinum after the other 54 trophies. You can hide spoilers, bookmark objectives, log partial progress and keep notes for your next session.

## Sync a public PSN profile

1. Choose **Sync PSN**, enter your online ID and select **Find my trophies**. Never enter a PlayStation password.
2. Check the profile and unlock count, then select **Connect & sync**. If the lookup can’t find you, check your trophy privacy and [update your profile on PSRay](https://psray.net/?lang=en).
3. Open **My guide** to see your remaining trophies. Select your ID in the header to refresh, pause automatic checks or disconnect.

The browser reads public trophy data from the [PSRay API](https://psray.net/docs/api?lang=en). Automatic checks run when you open the tracker and every 15 minutes while it’s visible and idle. PSRay can lag behind your PS5. Refreshing reads its latest snapshot. It cannot force a fresh update from PlayStation.

The tracker combines unlocks and takes the higher of manual and synced counts where available. Disconnecting removes the connected profile and restores your manual progress. A failed refresh leaves your last successful snapshot in place.

## Pick your next trophy

[My guide](https://devanuhas.github.io/gta-vi-trophy-tracker/platinum-roadmap/) removes earned trophies, highlights the next objective and explains how to earn it. **Easiest first** weighs estimated challenge and work remaining. **Closest first** favors the largest share already complete. Both prioritize nearly finished objectives, defer later chapters and use player unlock rates to break ties. Adjust the estimated chapter if your save is further along.

Difficulty and chapter suggestions are estimates. Unlock rates reflect Exophase players in December 2026. The game’s completion percentage helps rank A Long Road, but each of its 35 checklist goals still needs separate evidence.

## Save your progress

Progress stays in local storage in your browser. Using sync sends the online ID to PSRay for lookup. Notes, bookmarks and manual progress stay on your device. The site has no account system or analytics.

Use **Settings → Export backup** before switching browsers or devices. To bring over progress from the offline file, export it there and choose **Settings → Import backup** on the website. A backup includes your merged unlocks, counters and notes. Keep it private. It excludes the PSN ID and connection settings. Restoring a backup replaces local data and makes the imported progress manual.

## Development

The site uses HTML, CSS and JavaScript modules. Node.js 20 or newer can regenerate the three pages and sitemap without installing dependencies.

```sh
npm run build
npm test
```

Edit trophy data in [trophies.js](docs/assets/trophies.js), page metadata in [site.js](docs/assets/site.js) and the shared HTML in [template.html](src/template.html). Preserve the trophy order and counter keys for compatibility with saved progress. Commit regenerated HTML and the sitemap alongside source changes.

GitHub Pages publishes the `docs` directory from `main`. For local HTTP testing, mount that directory at `/gta-vi-trophy-tracker/`. For a different deployment URL, update `home` in the site configuration and rebuild.

## Credits

This is an unofficial fan project. Grand Theft Auto VI and its artwork belong to [Rockstar Games](https://www.rockstargames.com/VI). Key art via [iGrandTheftAuto](https://www.igrandtheftauto.com/gta6/images). Trophy artwork and guide information via [PowerPyx](https://www.powerpyx.com/gta-6-grand-theft-auto-vi-trophy-guide-roadmap/). Trophy names and player unlock rates via [Exophase](https://www.exophase.com/game/grand-theft-auto-vi-psn/trophies/).

Completion targets were checked against [PowerPyx](https://www.powerpyx.com/gta-6-100-completion-checklist-guide/) and [GTABase](https://www.gtabase.com/articles/gta-6/gta-6-100-completion-guide-interactive-checklist). [Anton](docs/assets/fonts/anton.OFL) and [Figtree](docs/assets/fonts/figtree.OFL) are distributed under the SIL Open Font License.
