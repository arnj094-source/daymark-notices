# Daymark notices

The two public files Daymark's apps read: `announcements.json` for banners and `switches.json` for feature switches. Both are written and published from Helm, and every publish needs James's confirm there.

- **What the apps do.** Each app fetches `https://raw.githubusercontent.com/arnj094-source/daymark-notices/main/announcements.json` with one plain request, at most every six hours, with no account, identifier, cookie or query string. It keeps the last good copy and says nothing when it is offline. Which banners someone saw or dismissed never leaves their phone.
- **The format.** Set by the Northstar kit (`MeridianAnnouncements.kt` and `web/meridian-announcements.js`, v1.3.0): `format`, `version` 1, and up to 20 `items`, each with an `id`, the `apps` it shows in, a `tone` (`news`, `info`, `fixed` or `warn`), a `title` of up to 80 characters, an optional `body` of up to 240, an optional `https://` `link` with its `linkLabel`, and `startsAt` and `endsAt` in UTC (`2026-12-08T09:00:00Z`), at most 92 days apart. An app shows one banner at a time: a known issue first, then the newest.
- **Switches.** `switches.json` can take a feature away in an app, or give it back, without an update. Each app reads only the ids it knows; a missing id means available, and a switch never forces anything on. The ids are listed in the Northstar kit's README.
- **The check.** `check/check.mjs` runs on every change and fails if any banner would be dropped by the apps or breaks the copy rules. Public repositories use GitHub Actions for free.

Nothing else belongs here. No keys, no data about anyone.
