# salvi.world audit and update plan

Audit baseline: commit `2e5b5be` (`master`). This is an audit and design plan; application code has not been changed for this pass.

## Agreed direction

| Area | Decision |
| --- | --- |
| Default accent | `rgb(38, 38, 38)` / `#262626`; retain the visitor color picker. |
| Desktop windows | Keep the site's window aesthetic, repair sizing and controls, and distinguish tuck-away from stop/close. |
| Audio collection | All liquiid radio Spotify playlists and all public tracks from `https://soundcloud.com/sli-songs`. |
| Audio continuity | Keep playback running during internal site navigation and when tucked away. Exit stops playback. |
| Multiplayer | Live cursors and short chat messages, inspired by ellesho.me. |
| Phone layout | A bottom toolbar opens usable panels instead of miniature desktop windows. |

## How the site is currently made

- Twenty root HTML documents. Seventeen share `style/main.css` and `scripts/shared.js`; `old.html`, `index2.html`, and `index-projects.html` are separate legacy variants.
- Plain HTML/CSS/JavaScript, with no package manifest or application build pipeline in the working tree. The homepage additionally loads a bundled model-viewer component for its 3D content.
- Shared CSS: 2,403 lines. Shared JavaScript: 668 lines. Across the HTML documents there are 22 inline script blocks and 86 inline event-handler attributes.
- Navigation, footer, widgets, and some interactions are copied into individual HTML files. The shared script also creates more widget markup from HTML strings.
- Navigation uses full document loads. There is no persistent application frame, client-side route lifecycle, or shared audio controller.
- The journal loads 219 entries from `journal.json`. Its images are local files; recent entries have stable IDs and carousel media. Fifty-five song credits remain unverified, and six video slides link to Instagram.
- Hosting is GitHub Pages at `salvi.world`. The existing `.github/jekyll.yml` is a stale-looking Jekyll configuration outside the workflows directory, targets `main`, and references a `blog` folder that is not present. It is not the active Pages deployment workflow; the last push used GitHub's Pages build/deployment.

## Main findings

| Priority | Finding and evidence | Proposed correction |
| --- | --- | --- |
| High | Minimize is handled twice: inline handlers in `index.html:59` and `journal.html:142` toggle the same class as the delegated listener in `scripts/shared.js:14`. A live desktop click left the audio widget unminimized. | Give each control one handler in a shared window controller. Use explicit open, tucked, maximized, and closed states. |
| High | The audio window is narrower than Spotify's supported layout. The live window measured 258 px at a 1280 px viewport and 108 px at a 390 px viewport. CSS makes it progressively smaller, down to a 100 px content width (`style/main.css:1593–1653`). | Use at least a 280 px audio embed area. On phones, use a screen-width panel within safe margins. Retain the provider's supported player dimensions. |
| High | Audio is recreated on page changes. The same #10 playlist is embedded in the homepage, journal, and summoned player (`index.html:75`, `journal.html:158`, `scripts/shared.js:527`). | Keep one audio service/player outside the content area that navigation replaces. Centralize playlist and track metadata. |
| High | Exit and tuck-away do not have reliable playback semantics. Existing close handlers sometimes hide a window and sometimes remove it. No provider pause/stop is called; the outer play/previous/next icons have no playback controller. | Tuck hides the panel while preserving the player. Exit pauses and unloads the active source. Use real provider APIs or the provider's built-in controls; show no decorative controls that do nothing. |
| High | Heavy media affects loading. The homepage eagerly references `assets/spawn.png` (56.3 MB). `assets/art/art-grid.PNG`, also used on the homepage, is 33.4 MB. | Generate web-sized derivatives, load appropriate resolutions, and defer offscreen media. Keep originals separate from normal delivery. |
| Medium | The summoned clock sets `top:30%` but inherits the base `bottom:5%` (`scripts/shared.js:560`, `style/main.css:587`). Both vertical anchors can stretch its box. | Use one positioning model, explicit content-sized height, stable numeral width, and viewport bounds. This cause is identified from source; the summoned-clock behavior was not runtime-tested successfully. |
| Medium | The + menu opens on mouseenter and toggles on click, then closes on a mouseleave timer (`scripts/shared.js:609–668`). During the browser audit its menu items were hidden when selected. | Use an accessible button with consistent click/tap behavior, explicit expanded state, outside-click dismissal, and keyboard navigation. Keep hover as an optional enhancement. |
| Medium | Summoning appends a new window every time (`scripts/shared.js:631`). Timers such as the clock's interval have no destruction handle. Dragging is mouse-based, and maximize currently centers rather than maximizes. | Use one instance per utility, track cleanup functions, support pointer input, clamp dragging to the screen, and implement maximize/restore deliberately. |
| Medium | At phone width, the audio window controls measured 12×12 px. They are non-focusable spans. Several embeds have no title, and no reduced-motion rules exist. | Use labeled buttons with comfortable touch targets, visible focus, titled embeds, and reduced-motion behavior. |
| Medium | Broad CSS rules and scattered overrides complicate layout: the global selector sets every element's margins and text alignment; repeated media queries and page-level `!important` rules override shared widgets. | Define shared layout tokens and window styles, scope component rules, and consolidate breakpoints. |
| Medium | Search covers seven top-level pages, rather than the whole project collection (`scripts/shared.js:323`). Animated grain, cursor trails, and paint timers run continuously. | Define the intended search scope and build a small search index. Pause unnecessary animation/work when inactive or hidden. |
| Low | Twenty-four missing local references were found, all in the three legacy HTML files. The active seventeen pages had no missing file references in this scan. Homepage journal previews use `innerHTML` with caption text, and the displayed update date is hardcoded. | Decide whether to retain the legacy routes, use text nodes for caption previews, and derive the update date from the actual release. |

The HTML inline JavaScript passed 22 syntax checks. These checks establish parsing and reference integrity, not full functional correctness.

The repository has approximately 932 MB of media/design files. This is repository volume, **not** a measurement of bytes transferred by one page. Large originals and Blender backups should be reviewed separately from the files a visitor actually needs.

## Audio collection discovery

Spotify owner profile found through the existing #10 playlist:

https://open.spotify.com/user/215wjyt47ljgwradc6clfqnra

The initial public page exposed the following candidates. This is **not yet the complete catalogue**; the public source initially returned ten playlist cards, including an unrelated Spotify-generated playlist that has been excluded below. The existing #10 link is added separately.

| Title | Spotify URL |
| --- | --- |
| liquiid radiio #24 - bleed | https://open.spotify.com/playlist/1RRI31vkpaiGCliirIPBp6 |
| liquiid radiio (♾️) latino | https://open.spotify.com/playlist/6LiTyiSpxsDV1C1sQkf8tp |
| liquiid radiio #23 - habitat | https://open.spotify.com/playlist/5W9bbZQyKg8bSoygffH1xS |
| liquiid radiio #22 - florida | https://open.spotify.com/playlist/6UcKlXAi6wE4d5MhZmtbaC |
| liquiid radio #15 | https://open.spotify.com/playlist/3qqdYVWzjoOtuyBNLy91h0 |
| liquiid metal #14 (candidate; confirm grouping) | https://open.spotify.com/playlist/77xwZMXCgwCewKC9f7pYO7 |
| liquiid radio #14 | https://open.spotify.com/playlist/3EXdfQJQQk01UtNwgCytX1 |
| liquiid radio #13 | https://open.spotify.com/playlist/4tB8te8GUJU2ZRalzCLZZA |
| liquiid radiio #12 | https://open.spotify.com/playlist/3mPBdSkCf0ZXpawwusoXGG |
| liquiid radio #10 | https://open.spotify.com/playlist/0zM4GAv9I4pJJqM5NfUw3C |

SoundCloud profile:

https://soundcloud.com/sli-songs

The public profile reports **47 tracks**. Its initial HTML lists ten, including the CASTLE versions, BEWARE OF DOG, eye SURFACE, radiance.m4a, alchemy, disjointed, saturday slush, and spinal fluid on the rocks. Full public-track enumeration remains part of implementation; do not treat those ten as the complete collection or publish private material by assumption.

Proposed library:

- **liquiid radio:** artwork, title, session number, source link, and playlist selection; newest first.
- **personal tracks:** SoundCloud artwork, track title, duration when available, and source link.
- Load the selected provider rather than creating an embed for every catalogue item.
- Only one provider plays at a time. Switching to a SoundCloud track pauses Spotify, and vice versa.
- Retain the same active player during internal navigation. A browser refresh or tab close still ends the page's playback session.
- Tucked state shows a small now-playing entry in the desktop dock/mobile toolbar. Exiting stops playback and releases the player.
- Spotify's available playback remains subject to its embed experience and listener context. Supported controls and playback continuity must be checked in the target browsers.

## Proposed structure

Keep the existing content and visual identity, and consolidate the shared interface into a persistent frame:

1. **Theme:** one default accent token (`#262626`), contrast-aware text, and readable night-mode links. Respect explicitly chosen visitor colors; provide a reset-to-default action.
2. **Window manager:** shared markup, accessible controls, one instance of each utility, state transitions, saved desktop geometry, viewport bounds, and disposal hooks.
3. **Navigation:** replace the page content while keeping the shared frame and audio DOM alive. Preserve direct URLs, browser back/forward, hashes, query strings, page titles, and ordinary external/download links. Each page needs explicit initialization and cleanup; simply re-inserting all existing inline scripts is not a safe migration strategy.
4. **Audio library:** one catalogue and provider adapters for Spotify and SoundCloud. The UI controls selection, tucking, exit, and current playback state.
5. **Mobile toolbar:** bottom controls for Audio, Windows, Chat/Visitors, and Menu. Open panels above the toolbar, respect safe-area insets, and keep close/tuck actions consistent with desktop.
6. **Cursor party:** a separate realtime service, with the static site remaining on GitHub Pages. Proposed default: visitors share cursors/chat with others viewing the same page; a small count can show visitors across the site. Short messages are transient, with mute/hide controls and basic message limits. No account is needed for the initial version.

## Implementation order and acceptance checks

1. Repair shared window behavior and theme tokens; optimize the worst homepage media assets. Verify one click causes one action and windows stay on screen at desktop/tablet/phone widths.
2. Introduce the persistent frame and page lifecycle. Verify direct page entry, back/forward, journal anchors, search, galleries, drawing, and 3D content still work without accumulating listeners or timers.
3. Finish the audio catalogue and provider integration. Start a source, navigate several pages, tuck and reopen, then exit. Confirm time continues during navigation/tucking and playback stops on exit. Verify only one source plays.
4. Finish the mobile toolbar/panels and keyboard/reduced-motion behavior. Test real touch interaction as well as simulated dimensions.
5. Add cursors/chat and verify with two independent browser sessions, including different scroll positions, route changes, disconnects, and mute/hide behavior.

## Decisions still useful before implementation

- Should newly published radio playlists and SoundCloud tracks appear automatically, or should catalogue updates happen when the site is updated?
- Should the audio library initially open to the newest radio session, personal tracks, or a source chooser? Playback should begin from a visitor action.
- For chat, use the proposed same-page room, or one shared chat across the entire site?

## Sources

- Existing repository source and live homepage observations at 1280×720 and 390×844.
- Spotify embed sizing: https://developer.spotify.com/personal/documentation/embeds/tutorials/creating-an-embed
- Spotify iframe controls: https://developer.spotify.com/personal/documentation/embeds/references/iframe-api
- SoundCloud Widget API: https://developers.soundcloud.com/docs/api/html5-widget
- Cursor Party implementation: https://github.com/partykit/cursor-party
- Reference site: https://ellesho.me/page/

No application changes have been committed or deployed during this audit.

## Local implementation preview

Implemented for local review before publishing: default #262626 accent (saved custom choices retained), one window lifecycle with tuck/close/centered expansion, bounded titlebar dragging, usable Spotify sizing and mobile panels; shared floating navigation on all 21 HTML pages including archived layouts; /lab/ with a flat architectural grid, browser-local notes, image placement, drawing/export, and access to the site windows.

Approved next phases: automatic audio library updates, Spotify/SoundCloud source chooser, persistent audio through navigation, and a single sitewide chat with shared cursors. These services are not part of this window/layout preview yet.

## Audio and subscription implementation

The local preview now includes a persistent static-page shell, a cover-first audio gallery with 18 liquiid Spotify playlists and all 47 public sli-songs tracks, provider-driven quick controls in the tucked dock, expanded-window content sizing, shared line icons and complete navigation, a complete popup menu, three verified recent artworks, selection-based Slash translation, release notes and repository history, and journal/all-updates RSS. Daily public catalog sync and feed/history generation workflows are prepared locally. Chat and shared cursors were explicitly deferred. See `site-refresh-changelog.md` for the full change list and validation.
