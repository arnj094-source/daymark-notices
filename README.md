# Daymark notices

The one public file that Daymark's apps (Folio, Span, Dawn and Path) read for announcement banners: `announcements.json`. Banners are written and published from Helm, and every publish needs James's yes.

- **What the apps do.** Each app fetches `https://raw.githubusercontent.com/arnj094-source/daymark-notices/main/announcements.json` with one plain request, at most every six hours, with no account, identifier, cookie or query string. It keeps the last good copy and says nothing when it is offline. Which banners someone saw or dismissed never leaves their phone.
- **The format.** Set by the Meridian kit (`MeridianAnnouncements.kt` and `web/meridian-announcements.js`, v1.3.0): `format`, `version` 1, and up to 20 `items`, each with an `id`, the `apps` it shows in, a `tone` (`news`, `info`, `fixed` or `warn`), a `title` of up to 80 characters, an optional `body` of up to 240, an optional `https://` `link` with its `linkLabel`, and `startsAt` and `endsAt` in UTC (`2026-12-08T09:00:00Z`), at most 92 days apart. An app shows one banner at a time: a known issue first, then the newest.
- **The check.** `check/check.mjs` runs on every change and fails if any banner would be dropped by the apps or breaks the copy rules. Public repositories use GitHub Actions for free.

Nothing else belongs here. No keys, no data about anyone.
