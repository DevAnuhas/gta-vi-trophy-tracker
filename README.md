# GTA VI Trophy Tracker

[Open the PS5 trophy tracker](https://devanuhas.github.io/gta-vi-trophy-tracker/) · [100% checklist](https://devanuhas.github.io/gta-vi-trophy-tracker/100-percent-checklist/) · [Platinum roadmap](https://devanuhas.github.io/gta-vi-trophy-tracker/platinum-roadmap/)

![Road to Platinum, a GTA VI tracker with 55 PS5 trophies and 35 completion goals](docs/assets/gta-vi-platinum.jpg)

Check off your Grand Theft Auto VI trophies as they unlock on PS5. The tracker adds platinum after the other 54 trophies. You can hide spoilers, bookmark objectives, log partial progress and keep notes for your next session.

## Save your progress

Progress stays in local storage in your browser. The site has no account system, analytics or PlayStation Network sync. The unlock rates are a December 2026 snapshot of Exophase players.

Use **Settings → Export backup** before switching browsers or devices. To bring over progress from the offline file, export it there and choose **Settings → Import backup** on the website. Backups include your notes. Keep them private.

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
