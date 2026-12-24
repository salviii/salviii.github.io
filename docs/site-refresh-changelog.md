# Site refresh changelog

Status: local preview; not committed or published.

## 2026-12-20 — Listening room, creative lab, and site refresh

Local preview

### Audio

- Added a dedicated /audio/ listening room with a cover gallery, search, and filters for playlists, original sounds, and future radio shows.
- Collected all 18 liquiid playlists shown in the Spotify desktop library and all 47 public tracks on sli-songs.
- Clicking a cover opens the playlist player or original-sound queue; returning to covers preserves playback.
- Moved playback into a persistent page shell so internal links, the navbar, and browser Back/Forward do not restart it.
- Tucking retains playback; closing unloads the provider player.
- Added a playback-driven animated meter and quick sound controls to the tucked player: SoundCloud mute/unmute and Spotify pause/resume.
- Added a daily sync for public liquiid Spotify playlists and sli-songs tracks. It merges additions and available cover art without deleting older items absent from the public profile preview or importing Spotify recommendations.
- Kept provider playback and account restrictions intact; two tracks currently have no available cover metadata and show a text cover.

### Navigation and widgets

- Shared stylesheet updates now refresh the persistent shell during page navigation without restarting audio.

- Moved the floating navbar 5% of the viewport height lower on desktop and phone layouts.

- Added shared floating navigation to every HTML page and links to every active page.
- Matched the navbar to the site's white windows, grey borders, compact type, and sun mark.
- Added consistent line icons; top navigation now shows work, contact, art, and a compact audio-player button.
- Expanded the + menu with labelled line icons for all supplemental windows, available on hover, click, keyboard, and touch.
- Added reusable TV, text, artwork, writing archive, contact, notes, image placement, search, and Slash translation windows.

### Windows and appearance

- Set the default accent to rgb(38, 38, 38), while retaining each visitor's saved custom color across pages.
- Preserved the existing animated noise texture as one continuous layer.
- Removed conflicting inline minimize handlers and consolidated window controls.
- Separated tuck, close, and centered expansion; the green control restores the previous size and position on its second click.
- Made titlebar controls smaller and resized images, 3D models, galleries, and embedded players within expanded windows.
- Added bounded dragging, viewport recovery, usable mobile panels, and dock restoration.
- Removed decorative playback controls that did not control the provider player.

### Lab

- Added /lab/ as an open creative workspace with a flat architectural grid and a grid visibility toggle.
- Added browser-local notes, local image placement, drawing, erasing, clearing, and drawing export.
- Made site windows available from the lab. Notes persist in this browser; images and drawings remain for the current visit.

### Recent work

- Added a homepage recent-work section for coyote, quantum salv, and thorns, with original Instagram links, dates, and media labels.
- Imported optimized local images from the exact public Instagram posts and added the pieces to the art gallery with direct anchors.

### Slash

- Added a Translate action when visitors select recognized Slash writing throughout the site.
- Added a reusable Slash-to-English popup and support for both the site alphabet and handwritten variants, including the sample in the supplied screenshot.

### Updates and subscriptions

- Added /changelog/ with detailed release notes and the repository's commit history.
- Added changelog, journal RSS, and all-updates RSS links in footers and feed discovery links in page heads.
- Added /journal.xml for the journal and /feed.xml for combined journal, artwork, release, and newly added audio updates.
- Added feed/history generation and GitHub automation so future content updates refresh the subscription files.

### Deferred

- Shared cursors and sitewide chat are on the back burner at the user's request.
- Radio and podcast publication awaits the user's first episode; no fictional shows were added.

## 2026-11-15 — Instagram journal import and full carousels

Published

### Journal

- Added 55 newer Instagram posts, bringing the journal to 219 entries.
- Added 232 local photos and full available photo carousels, preserving captions and dates.
- Kept Instagram links for video slides. Missing song tags for the newly imported posts remain unverified.

## Validation

- Browser checks: cover filtering, provider playback, cross-page playback, Back, tuck/restore/close, SoundCloud mute/unmute, Spotify quick pause, selected Slash translation, recent-work links, history pagination, and phone layouts.
- Data checks: 65 unique audio items, 219 unique journal feed GUIDs, 223 combined updates, and 284 historical commits.
- Automated workflow publication still awaits deployment; Spotify account and preview restrictions remain under Spotify’s control.

### Spotify popup sizing

- Playlist embeds and their SDK wrappers fill the window’s available width and height in normal, expanded, and phone layouts. Long playlist titles wrap rather than stretching the popup.

### Full-width navigation blur

- The blur now spans the whole viewport, covers the top edge while content scrolls, and fades below the navbar. It adapts to night mode and lets clicks pass through.

- Limited the floating audio cover gallery to two columns, including expanded windows.

- Navigation blur is hidden at the top and fades in after scrolling, keeping opening content clear.

- Made the audio popup compact: 400 × 540 by default, 560 × 640 expanded, constrained to the viewport.

### Shared popup frames and launcher

- All popups use the lab note border, background, shadow, and titlebar. Pointer capture keeps titlebar dragging reliable across embeds and on touch; dragging an expanded window restores it.
- The bottom hover menu lives in the parent shell above popup windows, with cleanup when pages change.

- Added a matching 82px bottom-edge blur below popups and the launcher; extended the top fade 16px farther down.

### Infinite lab canvas

- Pan in any direction by dragging blank space, using a trackpad or wheel, holding Space while dragging, or using arrow keys. Pan exits drawing mode; Home returns to the origin.
- Notes, images, and lab windows keep world positions while the grid and drawing strokes move together. Existing saved notes are retained.
- Drawing remains responsive by painting new strokes incrementally and redrawing the scene only when panning or resizing.
- Browser-verified panning, independent note dragging, return home, and drawings moving with the canvas.

### Accent contrast

- Shared relative-luminance contrast selection between the shell and content pages. Accent text uses whichever of black or white has the better contrast. The sun logo follows that foreground, including active, hover, and night-mode states.

## 2026-12-23 — Work index and accent contrast

Local preview

- Rebuilt the work page around all 25 original projects, with broad category buttons, role filters, search, live counts, clear/empty states, and filter URLs that survive Back navigation.
- Filters now sit below the navbar at every tested width. Removed work-page floating clutter and hover cover cycling; shared tools remain in the + menu.
- Added a responsive three/two/one-column grid and ten optimized local cover images totaling about 1.7 MiB.
- The sun logo, navigation labels, selected controls, and accent text choose a readable black/white foreground, including night mode and hover.
- Verified filtering, role combinations, project links/Back, no-result reset, 320px and 390px layouts, and default theme restoration.

### Art, navbar, dock, and homepage follow-up

- Art is an exhibition sequence of all 28 existing works, with a large lead piece, asymmetric spacing, uncropped images, original-file links, and a focused viewer. Animated pieces are preserved; works without confirmed titles retain neutral catalog numbers.
- Navbar and dropdown are slightly larger, with compact rules for narrow screens. Minimized audio matches the paper window styling and scrolls overflowing titles, with hover/focus pause and reduced-motion support.
- Art, writing, and clock windows start open around the homepage figure, blur/fade beyond the hero, and become persistent when dragged or reopened. Phone layouts use fewer initial windows.
- Replaced delivery of the two heaviest homepage originals with smaller copies; the decorative image is now roughly 150 KiB. Originals remain in the repository.
- Verified the artwork viewer, next/close behavior, hero fade/inert state, long-title marquee, and 320px navbar/dock/gallery bounds.

## December 23 follow-up — Artist-led portfolio and minimal art book

Local preview

- Led the site with art, Slash, and writing, reflecting the user's stated priorities. Added a Writing entry and Language & writing category; all earlier projects remain reachable.
- Rebuilt 25 project detail pages with all descriptive copy visible at the top and visuals below. Added dedicated URLs for the 15 video works, preserving the legacy collection anchors.
- Preserved the existing GIFs, 3D model, live-site embed, font tester/download, and Slash translation. Delivery images preserve transparency when needed. The shared project inventory is data/projects.json; rebuild its pages with `python3 scripts/build-project-pages.py`.
- Reduced the art page to a small heading, Book / Grid controls, and images. Removed dropdown content, moved the artist's process text to the about page, and added fit/detail/zoom/pan viewing.
- Simplified navbar page labels to text; audio and contact icons sit together. Added hover/focus feedback to tabs and navigation.
- Explicitly resumed and looped the homepage figure animation; movement was verified visually between frames.
- Browser checked project image navigation, dedicated project routes and Back, type testing, Slash translation, Book / Grid, zoom/pan, and 320px layouts. Structural scan: all 35 active pages have valid local references and anchors.

### Art gallery restoration

- At the user’s request, restored only the art page to its earlier exhibition layout and full-image viewer, removing the experimental Book / Grid and crop controls. All 28 works remain. Project pages, navbar, homepage, and portfolio priorities are unchanged.

### Floating tools and listening room follow-up — local preview
- Navbar moved up 5px. Menu opens on pointer hover, keeps click/touch and keyboard behavior, and always uses the saved accent with contrasting text. The + launcher morphs from square to circle without rotating.
- Marquee and update date live in the persistent shell so they stay fixed across page scrolling/navigation. Small halos behind the navbar and + appear only after scrolling; no edge-wide bottom veil remains.
- Journal subscriptions now start below the navigation. Inner-page color/clock widgets start closed. The clock includes the date and an explicitly approximate device-timezone area without geolocation prompts or IP lookup.
- Expanded photo galleries have exactly three columns and a full scrolling body. Homepage art opens a separate 28-artwork selector, while /art.html retains the live site's original presentation.
- Audio tiles stretch to equal square covers. The /audio page alone shows the current selection as a spinning cover disc, animated activity bars, and playback/source controls, synchronized with the persistent player. Motion stops while paused and respects reduced-motion preferences. Bars indicate playback activity, not analyzed sound samples.
- Tucked audio uses the + menu frame, normal-weight controls, title marquee, spinning cover disc, and previous/next source buttons. Spotify previous/next changes playlists; Spotify's own player retains individual-track skipping. SoundCloud controls include playback and mute.
- TV upgrades are explicitly initialized for newly created windows, with all 21 videos and filters/search/player controls. Project typography, arrows, selected writing cover, shared footers and earlier scroll-fade changes are retained.
- Asset versions refreshed; 4 existing data/feed tests pass. Nothing published or pushed.

### Black & Tan and Book Garden — local preview
- Added /projects/black-and-tan.html and its Work card, project pagination, sitemap entry, published recap cover and outbound Instagram watch link. Public post on December 23, 2026 explicitly credits @liquiidmetal for video and edits. General ongoing social-work description is grounded in the existing client workflow, without publishing internal planning or claiming agency production.
- A separate local 7-Eleven reel was found; inclusion awaits the user's confirmation of authorship. The published year-end video has not been downloaded from Instagram.
- Book Garden is UX/UI design throughout the current homepage, Work index/role filter, project metadata and page copy.

### Journal, community and follow-up — local preview
- Journal now uses the early-Twitter profile/timeline structure from the supplied visual reference. The final tabs are Posts (all 219 entries) and Photos (396 unique photo URLs in a grid). Captions, all album slides, song labels, source links, share links and RSS remain. The writing archive is again a floating window, with the shared homepage renderer.
- The user clarified that the frozen artwork was the colored marks, not the framed painting or 3D figure. Restored the framed cover, and replaced the flattened colored-mark delivery PNG with `spawn-hero-animated.png`: all 104 original frames and the same 13-second infinite loop, resized from 2048px to 700px. Its size is 8,698,373 bytes versus 56,319,859 bytes originally (about 85% smaller). Art cover cycling also waits for decoded delivery images.
- Added Lab zoom (25–200%, centered buttons, pointer-anchored ctrl/cmd+wheel, 100% reset/Home). World positions, drawing strokes, grid scale and dragged windows transform together; fullscreen windows stay unscaled. Verified a drag of 80×50 screen pixels at 83% moves the note by exactly 80×50 screen pixels. Removed the temporary test note.
- Audio dock skip arrows removed; real SVG play/pause added. SoundCloud retains separate mute. iPod-inspired phone layout centers the cover disc and circular controls. Navbar spacing reverted to the earlier compact layout as requested.
- Added /links/ with exact supplied friend URLs, and menu/footer access. sa1ina.com responds 200; Warren's site rejected automated HEAD access (401), so its visitor availability is not established by that check.
- Artwork statement removed from Info, retained on Art. Art introductory text clears the navbar by ~85px in desktop/320px checks.
- Opt-in community window and backend implemented. Temporary sitewide chat, same-page cursors, nickname, live participant count, hide-cursor, clear-view, leave, reconnection and keyboard access are available via the + menu. The persistent shell preserves the connection across pages. Server input/identity/rate/origin tests pass.
- Two local browser sessions exchanged a test message and cursor positions, kept their count through navigation, projected cursors correctly through Lab zoom, and updated counts on close/leave. The test room was isolated from the default visitor room. No external service deployed; live endpoint intentionally unset. See community-setup.md.

### Final journal and visual refinements
- Header imagery reaches the page top behind the navbar/marquee. Profile uses the requested two-line bio and the sun logo for both profile and post avatars.
- Photos starts as a three-column grid. On desktop with a fine pointer, one downward scroll reveals an 80vw gallery (1024px at a 1280px viewport), with 330px squares. Its tabs stay aligned and switching back to Posts restores the regular layout. Mobile has no reveal behavior.
- Post previews use the first four tiles and a +N overlay where needed. View all retains every original photo/video slide; the photo viewer reopens correctly after closing.
- Floating archive restoration and the audio/chat tabs share one shell dock; page-owned tabs are cleaned up on navigation. Archive restores within a 375px viewport.
- Audio visualization remains intentionally simulated at the user's request, now with irregular per-bar motion instead of a repeated wave. It stops on pause and respects reduced motion.
- Navbar label is now “salva's website”. Compact spacing is restored. Public chat/cursor hosting and verification of imported journal song credits remain outstanding.

### Final identity and gallery reveal
- Navbar brand: “salva's website”; journal bio uses the exact requested two lines; profile and all post avatars use the sun logo.
- The earlier 139/80 text/media filtering experiment is superseded: the final tabs are Posts and a separate 396-photo grid.
- Full-width header reaches the page top. Post media is Twitter-style preview tiling, with every original slide still available via View all/full image viewing.
- Desktop/fine-pointer Photos reveals an 80%-width gallery after one scroll; it remains unchanged on mobile. The floating archive quietly recedes for the immersive desktop gallery and returns with Posts; explicitly reopened/moved windows remain usable.
- Final checks: 38 active HTML documents, 27 JavaScript files, 9 inline blocks, valid feeds and 8 passing tests. Remaining notes are recorded in pre-push-audit.md. No push/deployment performed.

- Journal header now uses the supplied car-window photograph in assets/journal/header.png. The writing cover on Work/home remains the previously selected coastline image.
