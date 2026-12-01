# Changelog

## Unreleased

### Video questions (phase 73)
- A question can have a YouTube link. The projector plays the video while the question runs (without sound at first, with a button for it), follows the host's pause and "show again", and starts at the right second after a reload. Phones show only the answers.
- On the projector the video is on one side and the answers on the other, with sound, and without YouTube's title overlay (the frame is cropped). A YouTube Short (a `/shorts/` link) is shown upright.
- The editor previews the video and offers "set the time to the video's length"; the speed bonus rewards early answers as before. The longest question time is now 600 seconds.
- Only the link is stored, inside the question's JSON: no migration. The projector uses YouTube's privacy-enhanced player (`youtube-nocookie.com`, allowed by the Content-Security-Policy); the privacy notice and records of processing say so.

## 1.14.0 – 2026-11-13

### E-mail code login, open sign-up and host budgets (phase 71)
- Hosts log in with a 6-digit code sent to their e-mail address instead of a password (10 minutes, once, 5 tries). Admins keep their password ("Use a password instead", remembered per device in `quizmoo.loginWith`). Without e-mail configured the app keeps username and password logins.
- Sign-up asks for an e-mail address and a username, confirmed with a code, and needs no approval any more; at most 30 new accounts a day. The admins' notice now names each new host with their address.
- Accounts from before add and confirm an address at their next login (an editor's password ends then); waiting sign-ups from before become active the same way. Admins create accounts by e-mail address.
- My settings → Account: the e-mail address (change it with a code), usage against the account's limits, and the password only for accounts that have one. Deleting an account and unlocking the screens work with an e-mailed code for accounts without a password.
- Budgets per account, enforced by the server: picture and content storage, quizzes, library questions, share codes, open games, games a month and players per game. Admins set the defaults and each account's own values on the Users page, which also shows every account's address and usage, sorts by storage, and compares the database size with the hosting plan's limit. Nothing saved is deleted by a budget.
- Migration `0023_email_login` (additive): `users.email`, `email_verified_at`, `must_add_email`, `budget`, `games_month`, `games_month_count`, tables `email_codes` and `app_settings`. Rolling back to 1.13.0 works, but accounts whose password ended can then only get in after the admin sets a new password.
- `pnpm load-test --games N` runs several games at once, for sizing the hosting plan. For testing, `MAILPIT_URL` hands e-mails to a local Mailpit (`pnpm mail:up`, inbox on http://localhost:8025) instead of sending them.
- Privacy notice, terms, cookies page, records of processing and help updated. `TERMS_VERSION` raised to 2026-11-13: every host accepts the updated terms once.

### Admin area, host avatars and a welcoming home page (phase 72)
- Admin section with three pages: Users (a compact list with search, filters for hosts, admins, near a limit and suspended, and sorting), Limits (the database against the hosting plan, the default budget, sign-up on or off and its daily maximum, stored in `app_settings.signup`) and Names. Each account has its own page (`/host/users/$userId`) with Overview, Budget, Permissions and Content tabs.
- Per-account permissions: role, suspend and reactivate (`users.status = 'suspended'`: sessions end, running games end, logins refused with `errors.accountSuspended`, content kept), log out everywhere, and feature switches for pictures, share codes, the question library and scheduled games (`users.permissions`, refused with `errors.featureOff`). The admin's own account is never changed from these pages.
- Host avatars from the players' set: picked in My settings, changeable by the admin, a stable one per account until then; shown in the list, the account page, the sidebar and the home page.
- The home page: a greeting for the time of day with the cow, confetti once on the first visit (`host_settings.welcomed_at`), a getting-started checklist ticked from the host's own data (`GET /api/me/home`), quick actions (new quiz, play again, import, enter a code), the best-attended game and the fullest limit.
- Tours for the Users list, the account page and Limits; the home tour covers the checklist and quick actions; help updated.
- Fixed: the tail of tooltips that open to the side; Add user offered a password form in a tab opened before e-mail was switched on (site settings are read again after a minute); dialogs with many fields scroll as a whole on phones only.
- Migration `0024_admin_area` (additive): `users.avatar`, `users.permissions`, `host_settings.welcomed_at`, `host_settings.checklist_dismissed`; hosts from before are marked welcomed.

### Player reactions
- The six emoji are no longer always on screen: a round button in the phone's bottom left corner opens them as a column, bubble by bubble, and folds them away after sending, on Escape or on a tap elsewhere. The player lobby tour points at it.
- After a reaction the button rests for 5 seconds (was 2), shown by a ring on the button's edge running out.

## 1.13.0 – 2026-11-12

### Tours, help and patch notes for the new features
- The tours cover the new features: the quiz list points at the question library and "Enter a code", the editor at "Select questions" (and mentions Add from library), the host's lobby and running game at the reaction controls, the players' lobby at "Who's here". The question library has a tour of its own (`library` in `hostTourIds`, so it is remembered on the account like the others).
- The help page has a "Question library and sharing" section (the library, linked copies, selecting questions, share codes, entering a code) with a link to the library.
- What's new for 1.13.0.

### Player reactions and "Who's here" (phase 58)
- Players send emoji reactions (👏 😂 😮 👍 ❤️ 🐮) between questions: in the lobby, round intros, the reveal, the scoreboard and at the end, never while a question runs or counts down. They float up to the top of the projector and the other phones with the sender's name (at most 12 at once; a quiet row of counts with reduced motion). A player's own tap floats at once; the bar then rests for 2 seconds.
- The server takes at most 3 reactions per player in 6 seconds, drops the rest silently without disconnecting, and sends what it collected at most every 750 ms (`player:react`, `game:reactions`). Reactions are not game state: nothing about them is stored.
- The phone's waiting screen has a "Who's here" list, folded by default, grouped by team in a team game; while it is open a reaction pops up beside its sender's name.
- A new Game flow setting, "Emoji reactions" (on by default; batch edit and My settings too). The host mutes and allows them live from the running game's top bar (with the last minute's count) or the lobby's switch; the mute survives a restart (`reactionsMuted`, `muteReactions` command). "Show reactions" in the phone's game menu hides other players' reactions on that device (`quizmoo.reactions`, listed on the cookies page).
- The help page explains reactions and the player list for players and hosts.

### App dialogs instead of browser prompts
- Removing a player, removing a team, closing a game from the lobby and leaving a library question with unsaved changes now ask in the app's own confirmation dialog (`confirmAction` in `lib/confirm.ts`, shown by `ConfirmHost` in the root layout) instead of the browser's. Only closing the tab with unsaved changes keeps the browser's prompt, which a page cannot replace.

### Partial credit for multiple choice (phase 59)
- A multiple-choice question can give part of its points: each right answer picked earns its share, each wrong one cancels a right one, never below zero (`partialCredit`). With 2 right answers, 1 of them earns half; a right and a wrong pick earn nothing. The speed bonus applies on top.
- Each multiple-choice question chooses its scoring in the editor, "Partial credit" or "All or nothing", next to its points. New questions start on Partial credit; every question saved before keeps scoring all or nothing (`scoring` missing), so old quizzes, games and files score exactly as before. The starter quiz's two multiple-choice questions use partial credit.
- A partly right answer is its own verdict (`correct: 'partial'`) with its own colour and mark: "Partly right, 2 of 3 right answers" on the phone's reveal, its review card and stats, the host's board (tile, counts), the review panel, the projector's reveal and recap, and the results page (a "Partly right" column and count). It neither continues nor breaks the streak and earns no streak bonus; the best streak at the end follows the same rule. "Share right" and the awards count fully right answers only.
- In a majority team (and when a captain does not confirm) a partial-credit question is decided per option: an option is in the team's answer when most of the team picked it.
- The phone's question screen explains the rule; the help page's multiple choice and points entries too.
- Spreadsheets have a 14th column, scoring (`partial`/`részleges` or `all`/`mind`); an empty cell and older files mean all or nothing. Batch edit has a "Multiple-choice scoring" group. Quizmoo files carry the setting with no format change.

### Copy questions to another quiz (phase 64, part 1)
- The editor's question list has a select mode ("Select questions"): a checkbox on every question, and on every round to tick all of its questions, with Select all, Done (or Escape) and a bar of actions. Dragging is off while selecting. On a phone it works in the list's sheet.
- "Copy to quiz" (in the select mode's bar and in a question's More actions menu) copies the questions to the end of another of the host's quizzes, picked in a dialog with a search; the copies get fresh ids and leave their round behind, and editing one never changes the other. A quiz they would take past 200 questions cannot be picked. A toast confirms and opens the quiz. New route `POST /api/quizzes/:id/questions`: all or nothing, the 200-question limit checked in the same update (`errors.tooManyQuestions`).
- Deleting several ticked questions at once, with one Undo for all of them.
- Saving a quiz now checks that every picture on its questions, options and rounds belongs to the host (`errors.imageNotFound`); pictures already in the stored quiz are let through, so an older quiz never stops saving. Before, only the logo was checked.

### Question library (phase 64, part 2)
- A question library ("Kérdéstár") per host account: questions kept outside any quiz, with free-form tags (up to 10, 1–30 characters, the same tag in another case counts once). Up to 2000 questions (`errors.bankFull`, checked under a per-host lock). New table `bank_questions` (migrations `0020_bank_questions` and `0021_bank_auto_sync`, additive), deleted with the account.
- Routes: `GET /api/bank` (search in the text, options and accepted answers without accents, type and tag filters, 50 per page), `GET /api/bank/:id`, `POST /api/bank` (copies with fresh ids, no round, not switched off; pictures must be the host's), `PUT /api/bank/:id`, `POST /api/bank/delete`, `POST /api/bank/restore` (Undo, under the old id), `GET /api/bank/tags`, `GET /api/bank/:id/uses` and `POST /api/bank/:id/sync`.
- Linked copies: a question added from the library, or saved to it, keeps a link in its quiz (`Question.bank`: the library id and a `questionHash` of the content at that moment). Editing a library question then offers "Update the quizzes too?" with the quizzes holding an older version; a copy changed in its own quiz is marked "Changed in this quiz" and starts unticked. Updating keeps each copy's id, place, round, switch and colour. The question's page lists every quiz using it (up to date, older version, changed there).
- "Update the quizzes automatically" per library question (off by default): every save then brings the new version to the copies not changed in their quiz, in the same transaction; changed copies still wait for "Update quizzes". Changes go one way only: an edit in a quiz reaches the library only through "Save changes to the library" (a linked question's More actions menu, shown once it was changed there), which replaces the library's version after a confirmation.
- Editor: "Save to library…" in a question's More actions menu (or "Open in question library" for a linked one) and in the select mode's bar, with a tag field that offers the host's tags; "Add from library" under the question types opens a picker with search, type and tag filters, a preview and multi-select. The copies go after the selected question, into its round, keeping their own time and points.
- A "Question library" page (`/host/library`, in the sidebar under Quizzes and in the quiz list's header) lists the questions with their answer and tags, two columns on wide screens, more loading while scrolling. "New question" and each question open a page laid out like the editor (`/host/library/new`, `/host/library/$questionId`): the editor's workspace with its top bar (no sidebar or app bar), the tags and the quizzes using it where the editor has its question list, the question form in the middle and the docked phone preview on the right. The page saves as it is edited, like the quiz editor; a new question is created by its first valid save and its address becomes the question's own (masked route, so the form is not remounted while typing). Delete has a confirmation and Undo; "Import from spreadsheet" reads the quiz template into the library (rounds left out).
- The account overview counts library questions before deletion, "Download my data" includes them, and the daily image clean-up keeps pictures a library question uses.

### Share codes (phase 64, part 3)
- A host shares a question, a selection of questions or a whole quiz through a code like `QM-7K4PX-2XNAQ` and its link (`/share/<code>`), with a QR code. "Share…" is in a question's More actions menu, the editor's select bar, each library question and each quiz card's menu. A code works for 7 days, 30 days (the default) or without expiry.
- Codes use 31 characters without 0, O, 1, I and L (about 49 bits) and are read in any case, with or without the dashes or the `QM` prefix, or from a pasted link (`normaliseShareCode`). "Enter a code" is on the quiz list and the question library.
- Anyone with the code sees the questions without their answers (`GET /api/share/:code`, `toPublicQuestion`, an ordering question shuffled), without logging in; 20 lookups a minute per address. A wrong, expired or revoked code gives the same answer (`errors.shareCodeNotFound`).
- A logged-in host adds a shared quiz to their quizzes ("Add to my quizzes": a copy with its rounds, settings and description; the sharer's logo and event name stay behind), and shared questions to their question library or the end of one of their quizzes. A shared quiz never goes into the library or another quiz, and loose questions never become a quiz of their own. `POST /api/share/:code/redeem`: fresh ids, no library links, nothing switched off in the library or an existing quiz, the pictures copied into the receiver's account (so the sharer's later changes never break the copy), all in one transaction; the 200-question, 2000-library-question and 1000-picture limits apply; 30 redeems an hour per account.
- Sharing the same quiz, or the same questions, again gives the same code: its copy is brought up to date and its expiry starts again from the new choice; the dialog says so.
- Copy code and Copy link work on plain http (a laptop on the venue LAN) too: the fallback copy now runs inside the open dialog, whose focus trap had made it copy nothing while reporting success.
- Each code keeps its own copy of the questions, taken when it was made (or last shared again). The library's new "My share codes" tab lists the live codes with their question count, uses, dates, Copy link, the QR code and Revoke (after a confirmation), which deletes the code and its copy at once. Expired codes are deleted by the daily job, and the image clean-up keeps pictures a live code uses. At most 100 live codes per host (`errors.tooManyShareCodes`).
- New table `share_codes` (migration `0022_share_codes`, additive), deleted with the account; counted in the account overview and included in "Download my data". Nothing about the people who open or use a code is stored beyond a use count.
- The terms say that anyone with a code sees the shared questions and that the sharer is responsible for what they share; the privacy notice lists library questions and share codes and how long they are kept. The terms version is now 2026-11-12, so every host accepts them again at the next login.
- Logging in from a share page returns to it.

### Fixed
- The front page and the other public pages no longer log a 401 error in the browser for every visitor: the logo asks the new `GET /api/auth/session` (always 200) whether a host is logged in, instead of `/api/auth/me` (a 1.12.0 regression that failed seven e2e specs).

## 1.12.0 – 2026-11-05

### Tutorial tours and a help page (phase 34)
- Every main host page shows a short tour the first time it opens: home, quizzes, the editor, the new game dialog, the game's lobby, the first running question, results and My settings. Each bubble points at one control with a soft ring around it and a light dim, shows the progress ("2 / 5" and dots), and has Back, Next and a close button; the arrow keys step and Escape ends it. The page stays usable while a tour is open.
- Steps adapt to the screen: a step whose control is not shown is left out and the progress counts only what remains; on a phone, steps point at the phone's own controls (the bottom bar, the list button, the +). A tour waits, or hides, while a dialog or menu it is not part of is open.
- Which tours a host has seen is kept on the account (`GET /api/me/tours`, `PUT /api/me/tours/:tour`, `DELETE /api/me/tours`, a new `tours_seen` column on `host_settings`, in the data export too), so a tour seen on the laptop does not show again on the phone. "Show all tours again" is in My settings, Account.
- Players get a short tour in the lobby while they wait, once per device (`quizmoo.tours`, listed on the cookies page). Nothing appears while a question runs.
- A "?" button in the header (and the same items in the editor's and the running game's menu, and the players' game menu) shows the page's tour again and opens Help.
- A new help page (`/help`) explains the app for players (joining, answering each question type, points, teams, reconnecting) and for hosts (quizzes, the editor, game settings, starting and running a game, results, My settings, the admin pages). Each section shows a small picture of the controls it describes, drawn with the app's own buttons, colours and labels, so it follows the theme, the colour mode and the language; each point carries an icon and the control's name as the app shows it, and links lead to the page in question. The FAQ has 22 questions in three groups: playing, hosting, and data. Linked from the host navigation, the "?" menu, the game menu and the footer of the join, login and sign-up pages; each tour's last bubble links to its section.
- The help page opens with a back link: to the host's home when logged in, to the join page otherwise. The header logo on the public pages (help, legal pages, projector) now also leads a logged-in host to their home instead of the join page.
- `e2e/tour.e2e.ts` covers the first run, stepping, closing for good, the replay, the keyboard, a phone and a player. The other specs switch the tours off on their device.

### Tooltips in the app's own look (phase 57)
- Every tooltip is the app's own bubble now instead of the browser's plain grey one: the toasts' look in small, with a tail pointing at the element and a springy pop, in the game theme's colours and both colour modes. About 50 places changed, on the host pages, the editor, the admin pages, the phone and the projector (`Hint`, `components/hint.tsx`).
- They open on mouse hover and on keyboard focus, never on a tap, and not when a dialog or menu hands focus back after a mouse click. `e2e/tooltips.e2e.ts` checks all four.
- Every control that shows only an icon, a picture or a label hidden at that width has a tooltip: menu buttons, drag handles, delete and remove buttons, the X of dialogs and sheets, the password eye, the date picker's arrows, the team and message editors and the phone's end pages among them. `e2e/hints.e2e.ts` walks the host, player and projector pages at 1024 and 1440 px and fails on any such control without one, so new screens keep to it.
- A small tile on the host's player board shows its name, time and points on the name, so the answer chip and the offline mark inside it keep their own hints.

## 1.11.0 – 2026-11-05

### Every text in the app, reviewed (phase 54)
- Both dictionaries were read through key by key for one voice: plain, friendly, game-like, Hungarian always in the "te" form. About 370 strings changed. Question groups are called rounds ("kör"/"round") everywhere in the UI, as the game already did; "Play again" is "Visszavágó" in Hungarian, since "Új kör" read as "new round"; standings, PIN and admin wording is consistent; Hungarian no longer chains "a(z) {{n}}." where a number follows an article; English lost its stiff and machine-like phrasing. Old release notes and the words the spreadsheet importer reads are unchanged.
- The legal pages keep a professional tone, in plainer and more precise words, with GDPR terms as the official Hungarian translation uses them. Three points now say the same in both languages: an account may be neither shared nor passed on, the content licence covers only providing the service to the host, and a player's seat is removed when they leave the game or, once expired after two days, the next time Quizmoo opens on that device (which is what the code does). The terms version is now 2026-11-05, so every host accepts them again at the next login.
- The results CSV names rounds "Kör"/"Round" and solo players "Solo".

### A starter quiz for every new host (phase 55)
- Every new account gets "Quizmoo próbakvíz" / "Quizmoo starter quiz": 20 questions, funny and tricky, covering every question type, three rounds with intro pictures and their own rules, a picture question and picture answers, 2 to 6 options, a 0-point warm-up poll, double points, a tolerance, several accepted answers and a host-graded answer. It comes in the sign-up page's language, or the admin's when an admin makes the account; a failure to add it is logged and never stops the account.
- The quiz list has a "Starter quiz" button (an icon on phones, and a larger one when the list is empty) that adds a fresh copy any time (`POST /api/quizzes/starter`).
- The pictures are drawings kept as SVG in `apps/server/src/starter/drawings.ts` and rendered to WebP when the quiz is added, stored as the host's own images. No stock photos and no outside service. The seed script uses the starter quiz too.

### Fixed
- The role field in the admin's "Add user" dialog had no label: `users.role` was both a string and an object in the dictionaries, and the object won. The label is `users.roleLabel` now.

## 1.10.1 – 2026-11-04

### Fixes in the patch notes (phase 37)
- Each release on the What's new page can list its fixes (`fixed` in `ReleaseNotes`), shown after the news under "Fixed" with a wrench icon and a quieter look. A release may have news only, fixes only (`sections: []`, as 1.7.1 now has) or both; `releases.test.ts` refuses an empty release and fix lists that differ between the languages.
- The earlier releases got their fixes too, from this changelog and the pull requests: 1.10.0, 1.9.0 (the drag fixes moved there from the news), 1.7.1, 1.6.0, 1.3.0 and 1.1.0.
- `docs/deploy.md` and `DEPLOYMENT.md` tell the releaser to fill in `fixed`.

### One front page
- The separate login page is gone: hosts log in on the front page's Host tab (`/?side=host`, with `?redirect=` for the page to return to). The host pages' guard, logout, the lock screen and account deletion lead there, and `/login` only forwards to it, so old links and bookmarks keep working. The e2e specs log in through the Host tab; `legal.e2e.ts` checks the forwarding.

### Fixed
- The join page no longer keeps a PIN no game answers: when the PIN in the address (`?pin=`) gets "No such game", it is removed from the address, so a refresh starts with an empty form. QR join links and the waiting page of a scheduled game keep their PIN.
- The logo in the header leads to the host's home page (`/host`) on the host pages instead of the players' join page; elsewhere it still opens the join page.
- The join page's Play / Host switch no longer jumps: both sides stay mounted in one grid cell, the box around them animates to the chosen side's measured height, and the sides slide and fade in the direction of the switch. A spacer under the card resizes the other way at the same time, so the card's top and the hero stay in place and only the card's bottom edge moves.

### Docs
- The event checklist follows the current app (Open projector, the end pages, Try it, switched-off questions, lock joining; the removed "Show on screen"); the README's features and project status are brought up to date; finished plans are deleted and their rows in the plans index unlinked; done items left the backlog's open lists.
- The decisions and reasons from the deleted plans (phases 26, 37, 39 to 47, 50 and 51) are kept in eight feature history skills: `hosting-and-releases`, `question-groups`, `question-order`, `host-live-board`, `game-pacing`, `lock-joining`, `typo-tolerance` and `seasonal-look`. Picture details and the editor's question defaults went into `quiz-editor`. `implement-phase` now moves a plan's decisions into a skill before the plan is deleted.

## 1.10.0 – 2026-11-03

### The phone's end-of-game screens, step by step (phase 52)
- The phone's last screen is four pages instead of one long scroll: Standings, Answers, Facts and My stats. The player moves between them with the step pills at the top, Back and Next at the bottom (Next names the page it opens), a sideways swipe or the arrow keys. The page is kept in the address (`?page=`), so a refresh stays on it. "Back to home" is on the last page; "Join the next round" stays on top of every page.
- Standings: the player's place in a big card (in team mode the team's, with the player's own rank and points under it), the podium, and the ranks just above and below the player (`aroundOf`).
- Answers: the question cards as before, but closed until tapped, with "4 of 5 right" on top. The points chip inside the result stamp now takes the stamp's colours inverted, which fixes its contrast in light mode.
- Facts: questions, players, the share right on average and the game length, the hardest and easiest question with a bar, the awards (Fastest finger, On a roll, Know-it-all, Climber; "That's you!" on the player's own) and the gap between first and second place.
- My stats: right answers, best streak, average time, fastest right answer, the rank after each question as a line, and points per question as bars.
- The figures come with the snapshots: once the game is finished and the results are released to that audience, every snapshot carries `endFacts` (the room's figures and awards) and a player's own carries `myFacts` (answer times, best streak, rank after each question). Both are derived from the stored answers by `game/end-facts.ts`; nothing new is stored. While results are held, both are null.

### The projector's end of the game (phase 53)
- After the game the projector shows four results pages, Podium, Leaderboard, Awards and Game facts, and a question recap the host opens when they want it. Each turns in from the side, and a step bar at the bottom shows where the show is.
- Podium: third and second place rise as before, then a drum roll ("And the winner is…") holds first place back before its pillar rises and the crown drops in, followed by the season's confetti.
- Leaderboard: every player (every team in team mode) with rank, avatar, right answers (members for teams) and score, rising row by row from the bottom; two columns of six, and more than twelve rows turn over every 6 s.
- Awards: the four awards from `endFacts` as big cards, one after another. Game facts: the figures counting up, the hardest and easiest question with a bar, the gap between first and second place. Recap: one asked question at a time in two cards: the question with its number badge, picture and the right answer as a green stamp; beside it a ring with the share right and a word about it ("Easy peasy!" to "A real brain-teaser!", "What the room thinks" for a poll), the answer bars (free answers: the six most common and "Other", so 30 players fit) and the figures, only when the host presses "Show the questions".
- The host controls the pages from a panel in the Finished card: a button per page, Back and Next, "Automatic" (a new results page about every 10 s, a long leaderboard 6 s per set of rows, starting again after the last), and a Question recap section with "Show the questions" and "Back to the results". Back, Next and automatic mode never go into the recap; once open, Back and Next move between its questions and automatic mode plays them (8 s each), then returns to the results. On a projector opened by the host (same browser, logged in), the step bar at the bottom has the same controls: Back and Next arrows, the pages as buttons, Automatic on or off and "Show the questions"; Space and the arrow keys work too. A public projector only shows the steps.
- The page is game state (`endShow`: page, recap question, automatic mode, `pageEndsAt`; `endLoopPages` are the pages that go round), changed by the host commands `endPage`, `endPageStep` and `endAuto` (pure `game/end-show.ts`) once the projector shows the results. The realtime layer's page timer moves it on in automatic mode and is re-armed after a restart. Host and projector snapshots carry `endShow` and, on the recap page, `recap` (that question's reveal); phone snapshots carry neither, and the phones keep their own pages.
- There is one projector screen: the separate results slideshow (`/screen/results/$gameId`, opened with "Show on screen" from a game's results page) is removed, with its slideshow hook and texts. The results are shown on the game's own projector, when and how the host decides.
- The host's "Projector:" line names the end page, and "The podium is on the projector" now reads "The results are on the projector". The finished projector fits a 1080 screen without scrolling.

## 1.9.0 – 2026-11-03

### Smoother drag with 200 questions (phase 48)
- The sortable lists' sensor options are module constants (`lib/sortable.ts`). `useSensor` memoises on its options object, so new options on every render gave every sortable item new listeners and rendered every row again on each move of a drag.
- The editor's question list and a group's Questions tab render each row's contents in a memoised component (`RowContent`); during a drag only the rows' outer `li` follows dnd-kit. The question list passes id-taking row handlers that stay the same between renders.
- While a question or group is dragged near the edge of the editor's list, only the panel the list scrolls in (the sidebar, the sheet) scrolls; the page around it stays put (`autoScroll.canScroll`), so the rows no longer slide under the pointer and move the drop target.
- Tighter question cards in the editor's list, so the text gets more room: the question's number in a column at the card's left edge, which shows the grip while the card is hovered (the whole card drags); a slightly bigger type icon, which is also the eye switch (it shows the eye while the card is hovered, always on touch screens) instead of a column of its own beside the text and picture. Group headers follow the same pattern: the grip in the left column while hovered, and the group icon as the eye switch for all its questions.
- "Group" in the list's header adds the new, empty group just above the selected question (above its group when it is in one; `addEmptyGroup`), instead of at the end of the list. A default name already in use moves on to the next free number.
- The "switched off" summary is a chip beside the list's title (in the phone's sheet, beside the sheet's title) instead of a line of its own, so switching the first question off no longer pushes the list down.
- Dragging question 1 to question 150 in a 200-question quiz with the CPU slowed 4× (median of 5): long tasks 13.1 s → 0.87 s, 95th percentile frame 90 → 30 ms, frames over 100 ms 24 → 3, longest frame 651 → 411 ms (the drop). Without slowing: longest frame 50 ms.

### Play-through preview in the editor (phase 49)
- "Try it" above the editor's phone preview plays the quiz on the preview from the selected question (or the selected group's first question): answer on the phone frame, see the real reveal screen with right or wrong, the points and the correct answer, then Next. A bar above the frame shows the question number and the score; Stop goes back to the normal preview. The timer runs but never closes the question; a late answer counts as given at the end of the time. Nothing is saved and no game is created.
- The play-through follows the game's rules: switched-off questions are skipped, a group's own rules apply (speed bonus, streak bonus), typed answers get the quiz's typo tolerance. Results always show, also when the game holds them back. A text question without accepted answers says "No grading in the preview"; polls thank for the vote as in a game.
- Editing the question being played plays it again from the start and takes back its points; deleting it or switching it off stops the play-through.
- The scoring rules (`normalise`, typo matching, `isCorrect`, `pointsFor`, `displayOrder`, `toPublicQuestion`, `settingsFor`) moved from the server's game engine to `packages/shared/src/scoring.ts`, so the preview counts exactly as a game; the server re-exports them unchanged. The preview's state and its reveal snapshot are pure functions in `features/editor/preview-play.ts`.

## 1.8.0 – 2026-11-01

### Seasonal themes (phase 50)
- Nine seasons by the device's local date (`features/season/calendar.ts`): New Year, Carnival, Valentine's Day, Women's Day, April Fools' Day, Easter, Halloween, St Nicholas' Day and Christmas. Where two windows overlap, the season whose main day is closer wins. Halloween now ends on 31 October, for the cow too.
- Each season has its own theme (hue, accent, tint and chroma only, so both colour modes keep their contrast; Halloween also has pumpkin orange buttons on purple surfaces that lean towards black), decorations along the edges (`season-decor.tsx`, `scenes.tsx`, `particles.tsx`: hanging pieces, repeating SVG strips, corner pieces and falling particles drawn per season, transform-only animations, a separate chunk loaded only during a season), a greeting pill on the join and login pages, and a costume for the cow in the logo.
- New theme `seasonal`, the default: the season's look on every game screen, Classic outside the seasons. With another theme, `seasonalLook: { host, screen, phones }` in the Look group decides which game screens still take the season (host control by default). Migration 0017 moves quizzes and host game defaults from `classic` to `seasonal`; other themes and stored games are unchanged.
- A per-device switch (`quizmoo.seasonal`): a button next to the colour mode, and switches in the game menu and the app menu, shown only during a season. The new look spreads out in a circle from the button (View Transitions, skipped under reduced motion).
- Admins see every season with its running or next dates under My settings, Account; picking one previews it on that device (`quizmoo.seasonPreview`). The pencil changes the days before and after a season's main day (0 to 31) or switches the season off for every device: table `season_windows` (migration 0018), public `GET /api/seasons`, admin-only `PUT` and `DELETE /api/seasons/:season`. Devices load the changes at start and keep the built-in dates when the server cannot be reached.

### The cow for every season (phase 51)
- Six lines per season for the cow's speech bubble (`SEASON_LINES`), written separately in Hungarian and English; during a season every other line is the season's.
- `celebrate(season)` mixes the season's shapes into the podium confetti (`shapeFromPath`, fixed colours per shape: pumpkins and bats, hearts, flowers, eggs, boots, trees, stars and baubles). Outside a season, and on screens that do not show it, the confetti is unchanged; reduced motion still skips it.

## 1.7.1 – 2026-10-30

### Fixed
- The release notes on the What's new page are reworded in plain, descriptive language in both languages: the 1.7.0 and 1.6.0 titles and intros, section headings in 1.6.0, 1.5.0, 1.4.0 and 1.2.0 (the animated logo), and smaller wording in 1.7.0 and 1.1.0.

## 1.7.0 – 2026-10-30

### Typo tolerance for typed answers (phase 47)
- New game setting "Accept small typos" (Scoring group, on by default, for the whole quiz): a typed answer still counts with one mistake from 4 characters, two from 8, three from 12 and four from 18 (a missing, extra or wrong character, or two neighbours swapped), measured after the usual normalising. Digits stay exact ("Apollo 12" never counts for "Apollo 11", "12" never for "13"). A near miss scores like an exact answer.
- The phone's reveal says "Close enough" under Correct and shows what was typed next to the right spelling, and the end-of-game review notes it; the host's board, the shown question's counts and the results page tag it "Typo accepted". Summaries say "Exact spelling" when the setting is off.
- Answer records carry `nearMiss`; snapshots add `CurrentAnswer.nearMiss`, `PlayerSnapshot.lastNearMiss`, `PlayerQuestionResult.nearMiss` and `RevealInfo.nearKeys`. Games saved before the setting existed keep exact matching.

### Picture details in the editor (phase 46)
- A question's, group's or logo picture is now a card: a larger 16:9 preview, beside it what phones and the projector get (size in pixels, file size, format) and Replace and Remove as buttons; it stacks on phones. Option pictures show the details as a tooltip on the thumbnail.
- New owner-only route `GET /api/images/:id/info` (`{ width, height, bytes, mime }`, 404 for another host's image); the upload response carries the same fields, so a fresh upload shows them at once.

### Lock joining (phase 45)
- The host can close a game to new players and open it again: a "Lock joining" switch in the lobby's join card, and a door button in the running game's top bar when late joining is on. Players already in can always come back.
- While locked, the join page shows "Joining is closed" instead of the name form (a phone that already played in the game keeps the form) and notices an unlock within 10 s; the projector's lobby replaces its QR code and link with a "Joining is closed" card; the host's own QR code fades under a "Joining closed" badge. A refused join gets `errors.joiningLocked`.
- The lock is game state, so a server restart keeps it.

## 1.6.0 – 2026-10-27

The host decides the order, everyone knows how long the game takes, and there is something to look at between questions.

### Game flow (phase 44, includes 41)
- Between questions (in the reveal, not while grading, and on the scoreboard) the host can make any question still to come the next one: "Play next" in the Questions tab. The rest keep their order, and results list the questions in the order played. A question picked inside the round under way joins it; picked elsewhere, it keeps its round when it lands in front of it or is the round's last one left, otherwise it plays on its own and the round still opens with its intro later. The button says so beforehand ("joins the round …", "leaves the round …").
- The Questions tab has a header that stays in view: a search over both lists (text, round, type or number, ignoring case and accents) and the question that plays next, which pops when the pick changes. "Still to come" and "Questions so far" fold, remembered on the device; a played question is only in the second list.
- Estimated length ("about 25 min"): the time limits plus 20 s per question, 15 s for a round intro that waits for the host, 10 s for a scoreboard the settings show, plus the countdown. Shown in the quiz lists, the editor's top bar, the new game dialog (redone as the settings change), the three lobbies, and during the game as "about N min left" in the host's top bar, on the projector's question screen and on the phones' "Answer sent!" and waiting screens. The quiz list response carries what the estimate needs (time limits, rounds, switched-off questions) instead of the questions.
- Between questions the projector shows cards along the bottom: progress (questions done, round, time left), what's next (number, type, time and points, never the text) and the top 3 (never while results are held back; on the scoreboard only progress and what's next, in a side column). Phones show progress and what's next in one compact card on their waiting screens. Each part is a setting under Look.
- An optional 3-2-1 countdown before every question (off, 3 s or 5 s, under Game flow): a big number on the projector and the phones with the next question's number, type and round, the ring in the host's strip, and "Start now" to skip it. It cannot be paused.

### Host page
- Quick message in the game's top bar: each of the game's quick messages opens its times to the right (its own first, then until cleared, 10, 30 and 60 s); one click sends it, important ones stay important. A dot on the button says a message is showing.
- The host sees the message on their own game page, as the phones and the projector show it; its × clears it on every screen (no swipe there, so a stray one cannot clear it for the room).
- The phones' result screen after a question shows which question it was (number and text) above the result.
- The app bar is folded into the running game's and the editor's top bars: the cow opens the language, the look, the host's pages and Log out, and hops when pressed. The side panels toggle works again, and buttons no longer flicker when the pointer rests on their bottom edge.

## 1.5.0 – 2026-10-27

The host's live board: who answered what, at a glance, without scrolling.

### The host's live board (phase 43)
- The running game's host page is one board that fills a laptop window without scrolling: a top bar (way back, PIN, where the game is, connections, lock, projector, end game), the question strip (question, timer, answers per option, correct answer), the player board, and a rail with the controls and the panels. The host sidebar is hidden while a game runs.
- Every player has a tile that fills in as their answer comes in:
  - waiting, then the answer in its option's colour and symbol;
  - how fast, and right or wrong at once (the server sends the verdict while the question runs).
  
  Offline players are faded with a mark, and players who left say so. In team mode the tiles are grouped per team, with the team's answer and whether the captain confirmed it.
- Between questions the same tiles show the results: green or red, the points and the rank change, with "3 right · 1 wrong · 2 did not answer" above them and the average and fastest time in the strip.
- The tiles take the largest size that fits: big for a family game, one line each for a full room (60 players fit at 1280 × 800).
- Per-device options:
  - tiles or list;
  - order by name, rank, answer time or missing answers first;
  - "Hide answers" (answered or not only, for when players can see the laptop);
  - side panels on or off.
- A button in the top bar slides the host menu back in, and away again (remembered on the device).
- In the Message tab the shown message uses the panel's full width, with Clear under it. The preview opens on the phone's screen first. In the Players tab each player's name gets the card's full width, with the team and the actions under it.
- The panels are tabs next to the board: Standings, Message (with a dot while a message shows), Players (remove, captain, move, team modes), Questions (show one again) and Preview.

## 1.4.0 – 2026-10-25

Questions switched off for an event without deleting them, and a handier editor for big quizzes.

### Questions switched off (phase 42)
- A question can be switched off for one event without deleting it: "In the game" in the question's header, or the eye on its row in the list. It stays in the quiz (and in Quizmoo files), but new games leave it out. A group's switch turns all its questions off or on; a group whose questions are all off is skipped in the game, intro included.
- Switched-off rows are dashed and faded with a crossed-out eye, a partly switched-off group shows how many are off, and a switched-off question or group says so above its form with "Switch on". Above the list, "4 of 19 questions switched off" offers "All on" (with Undo) for the next event.
- Play waits while every question is off. The quiz list and the host home page show "3 switched off", and the new game dialog says how many questions it skips.

### Editor
- A search field above the question list finds questions by their text or options and groups by title or info, ignoring case and accents; the matches show as a plain list (with each question's group) while it is in use.
- "New question" and "New group" in the top bar, and the same two buttons at the top of the question list as well as at its end. Adding something scrolls the list to it.
- The list's controls form one compact header that stays at the top of the sidebar (and the phone's list sheet) while the list scrolls: title, search, jump, the add buttons, Shuffle and Collapse as icons, and the switched-off line.
- A button next to the search brings the selected question into view, opening its group; opening the list on a phone does the same. The selected card stands out: a primary border, a bar on its left and a primary tint.
- The quiz's title can be changed in the General settings tab too.
- Default time and points for new questions: per quiz in the General tab (with "Apply to N questions" for those that follow the quiz, leaving groups with their own values alone), and in My settings → Games for new quizzes. A group's own time and points still win inside it. After updating, run `pnpm --filter @quizmoo/server db:migrate` (production deploys migrate on start).

## 1.3.0 – 2026-10-25

Random question order, and question screens that use the whole screen on phones and the projector.

### Random question order
- New game setting "Shuffle question order" (Game flow), saved with the quiz and changeable in the new game dialog: the server shuffles the questions once when the game is created. A group (round) moves as one block, like a single question, and its questions are shuffled among themselves. Screens, results and the CSV follow the game's order.
- A group can keep its question order ("Keep question order" in its form, a lock on its card in the list): it still moves as a block, but its questions stay as they are. Quizmoo files keep the lock; spreadsheets do not.
- The editor's question list has a Shuffle button next to "Collapse all": it asks first, the rows slide to their new places, and Undo puts the old order back for 10 s (until the next edit).

### Question screens on phones and the projector
- Phones: the settings button moved from its own strip at the bottom into a slim top bar, which also holds the question number, the round and the timer's ring during a question (the quiz title otherwise), with the timer's bar right under it. The question picture fills the page's width when the height allows and scales up in its own proportions; on a 390 × 844 phone with four answers a square picture grew from 178 to 353 px (122 to 302 px in a round), still without scrolling. A game page now fills the visible screen (`dvh`), so no empty strip stays at the bottom when the browser bar slides away.
- Projector: one row with the question number, the round, the answers so far and the timer's ring, the bar under it; the picture as big as it fits above the answers' grid. A question always fits the screen (checked at 1920 × 1080 with a wide, a square and no picture).
- "Paused" floats over the page instead of pushing the question down: a big pill in the middle of the dimmed phone screen (the settings button stays usable), a pill near the top of the projector.

## 1.2.0 – 2026-10-25

Rounds within a quiz, quizzes of up to 200 questions, and the cow's antics.

### Question groups (rounds)
- A quiz can be split into rounds: each group has a title, info, a picture, an optional colour tag, and its own time and points for new questions ("Apply to N questions" sets them on the ones already in it). Questions outside groups may come before, between and after rounds, so a warm-up or a bonus question still works. A quiz now holds up to 200 questions in up to 50 groups. After updating, run `pnpm --filter @quizmoo/server db:migrate` (production deploys migrate on start).
- In the editor a group is one card in the list, with its questions inside: drag questions in and out, drag a whole group, fold one group or all of them, start a group above a question, and delete a group with or without its questions (with Undo). Questions take colour tags too. The phone preview can be hidden from the top bar to give the list and the form more room.
- Every round opens with an intro on the projector and the phones ("Round 2 of 5", title, info, picture, question count). It waits for the host's "Start round" or starts by itself after 3–120 s; Hold and Release stop and resume the countdown.
- The standings follow each round by themselves or only when the host shows them, and answers can be revealed at the end of each round: the host then walks through the round's answers before the standings. These, the intro and the scoring and answering rules can be set for the whole quiz and changed per round; the host's settings line names a round's own rules.
- The lobbies say "24 questions in 4 rounds", question screens show the round as a chip, and the results page and its CSV group the questions by round.
- Spreadsheets carry groups (`group` / `csoport` rows, closed by `group-end` / `csoport-vége`) and the colour tags in a new last column; older spreadsheets still import. Quizmoo files keep groups with their pictures and rules.
- Large games: phones no longer receive the host's per-question statistics, each broadcast builds the shared part of the snapshots once, and the server merges queued saves of a game, so a 200-question game with 60 players keeps the same speed from the first question to the last and its saved state stays current.

### The cow's antics
- The cow does something silly by itself now and then (every 30–60 s at random, the first time after 10–20 s): a wink, an eye roll, crossed eyes, its tongue, a sneeze ("Hapci!"), or a short line in a speech bubble. It does this on the join, login and sign-up pages, in the header logo (which is now the drawn cow, without the bubbles), and as a small waiting cow in the phone lobby, on the "Answer sent!" screen and in the projector lobby. Nothing plays while the tab is hidden or when the device asks for reduced motion.
- For about a week around special days it dresses up and has its own lines: a party hat from 28 December to 3 January, heart eyes from 11 to 17 February, a fake nose and glasses with "fun facts" from 29 March to 4 April, bunny ears from the Thursday before to the Wednesday after Easter Sunday, a witch hat from 28 October to 3 November, a Santa hat from 3 to 9 December (Mikulás) and from 20 to 27 December. 1 April is always April Fools; otherwise Easter wins where the two weeks overlap. Development builds take `?cow=<season>` and `?cowAntics=fast` to try them.

## 1.1.0 – 2026-10-21

The first hosted release, for friends and family.

### What's new and the version
- Hosts get a "What's new" page in the navigation with patch notes written for them, in Hungarian and English, newest first. A dot marks it until the host opens the notes of the running version; this is remembered on the account, so it clears on every device. After updating, run `pnpm --filter @quizmoo/server db:migrate` (production deploys migrate on start).
- The version (`v1.1.0`) shows next to the legal links under the join, login and sign-up cards and in the host sidebar. It comes from the root `package.json`; a test fails when the version has no patch notes.

### Home page
- The join card now has a Play / Host switch: Play (chosen by default, where QR codes land) holds the PIN as before, Host holds the login form and "Ask for one" when sign-up is open, instead of the small "Host login" link under the card.

### Host control during a game
- The host can show the standings after any question, whatever the scoreboard setting, also when answers are revealed only at the end; then the projector and the phones show the totals and ranks so far, without the last question's points or rank arrows.
- A Standings card on the host control lists teams and players by rank in every phase after the lobby, with the real scores also while results are held back (only the host sees them), and "Results so far" opens the running game's results in a new tab.
- The main button and the question's Pause, +30 s and Skip stay in view while the page scrolls: at the bottom above the tab bar on phones, at the top of the main column on laptops. "End game" moved below the question.
- Player names are shown in full on the host control (the fastest right answer, the player list, the standings, the answers and the grading groups) instead of being cut off.
- "Show answers" between questions, whatever the quiz's reveal setting: the last question, all so far, or the ones the host ticks go on the projector and the phones one at a time (Previous, Next, Back to the game). Each phone shows whether its player was right; while answers are held until the end, points and scores stay hidden. "Show again" in "Questions so far" also works then.
- A chip in the host's control bar always says what the phones and the projector show right now, and "What everyone sees" shows the projector live, scaled down, and the screen the phones get.
- "End game" asks how: "Show the podium" as before, or "Close the game", which ends it at once from any point, skips the podium and any results waiting for release, tells every phone and the projector the game is over and disconnects them; the host lands on the results, which stay in the history. Ending a game still in its lobby closes it.
- "Lock screen" replaces "Hide screen": it locks every host page of the account, on every device it is logged in on, until the host types their lock code or password. While locked the server sends the host's screens only what the projector shows, refuses host commands and answers every other host request with 423, so neither a reload, another tab nor the browser's developer tools reveal answers, scores or quizzes. The projector and the phones carry on. Five unlock tries a minute.
- The lock code (4 to 8 digits) is set in My settings (Account) as the default for new games, in the new game dialog for one game, or when locking a game without one; with none, the password unlocks. Codes are stored only as argon2 hashes. After updating, run `pnpm --filter @quizmoo/server db:migrate` (production deploys migrate on start).

### Sign-up e-mails
- Admins can get an e-mail when someone signs up as a host: My settings, Account, "Sign-up e-mails", with "Send a test e-mail". It says how many sign-ups are waiting (never who) and links to the Users page; at most one e-mail every 15 minutes, sign-ups in between are counted in the next one. Sent through Brevo's HTTPS API when `BREVO_API_KEY` and `MAIL_FROM` are set (Railway's Hobby plan blocks SMTP); the privacy page names the provider from `MAIL_PROVIDER`.
- A logged-out visitor who opens a host page (such as the e-mail's link) returns to it after logging in.
- The address is visible only to its own admin, never logged, included in "Download my data", and deleted when the admin removes it or becomes a host. After updating, run `pnpm --filter @quizmoo/server db:migrate` (production deploys migrate on start).

### Hosted beta
- Privacy page (`/privacy`, Hungarian and English), linked from the join and login pages: what is stored, for how long, cookies, where it runs, and whom to ask, with the operator's name and e-mail from `OPERATOR_NAME` and `OPERATOR_EMAIL`.
- Hosts can sign up on `/register` when `REGISTRATION_OPEN=true`: the account waits until an admin approves or rejects it under "Waiting for approval" on the Users page. Username and password only, no e-mail; unapproved sign-ups are deleted after 7 days.
- A Feedback item in the host navigation when `FEEDBACK_URL` is set, and a feedback issue form in the repository.
- Proxies are trusted only when `TRUST_PROXY` is set, and then exactly that many, so a client can no longer fake its address to get round the login limit. Request logs no longer contain IP addresses.
- `scripts/smoke.mjs` checks a deployed address end to end; `railway.json` sets the build and health check; `docs/deploy.md` describes Railway first, with releases, rollback, backups and a restore drill.

### Admin pages
- The admin pages (Users, Names) have their own "Admin" group in the sidebar, and an "Admin" heading in the phone's Account menu.
- The Users page shows a card per account: role, when it joined and last logged in, its quizzes, games played, players reached, active games, images and their size, and active logins. A search finds an account by name; sign-ups waiting for approval stay on top.
- Admins can set a new password for an account (it must be changed at the next login, and every login of it ends), make it an admin or a host, log it out everywhere, and delete it with everything it owns after typing its name. None of these works on the admin's own account, so there is always an admin left. Deleting a host ends their running games first.
- The last login time is stored for each account (shown to admins only, deleted with the account); the privacy page says so. After updating, run `pnpm --filter @quizmoo/server db:migrate` (production deploys migrate on start).
- The Names page edits the "Surprise me" names one by one: each row shows the avatar the name gets, names are added one at a time or as a pasted list (duplicates skipped), renamed and removed in place, and a name the join would refuse is marked at once. A search, a name count per language, and the same unsaved changes bar as My settings.

### My settings
- My settings is split into four tabs, Games first: Games, Messages, Branding, Account. The open tab is in the address, and a dot marks each tab with unsaved changes.
- The Account tab shows your username, role, when you joined and last logged in; sets this device's language and light or dark look; changes the password; logs out every other login; and deletes the account with all its quizzes, games, results and images after asking for the password again. The only admin cannot delete their own account.

### Legal pages and data rights
- A full privacy notice (what, why, legal basis, how long, who else, your rights, complaints to NAIH), terms of use, a cookies and storage page listing everything the browser keeps, and an imprint, in Hungarian and English, linked from the join, login and sign-up pages and the host navigation. The hosting provider is named with the new `HOSTING_PROVIDER` setting.
- Signing up needs the box "I'm 16 or older, I accept the terms of use and I've read the privacy notice"; the accepted version and time are stored. Accounts made by an admin, existing accounts, and everyone after a terms change accept the terms at their next login; until then they can only download their data, delete the account or log out. After updating, run `pnpm --filter @quizmoo/server db:migrate` (production deploys migrate on start).
- "Download my data" on My settings → Account: one JSON file with the account, settings, quizzes, image list and games with results.
- The Quizmoo logo in the header links to the join page, so the legal pages have a way back.
- A calm one-time note on the first visit that only necessary things are stored, with a link to the details. The join page says the nickname is shown to everyone in the game.

### Security
- Fixed: rate limits could be skipped with a percent-encoded path. Database errors are logged without their values, and request logs without query strings.
- Wrong game PINs are limited per network address; a host's browser loses control of running games as soon as its login ends; images over 50 megapixels are refused; a host can have at most 20 open games and 1,000 images.
- Unused images, expired logins and games nobody finished are cleaned up daily; old player seats are removed from the browser after two days.
- Over HTTPS the session cookie is `__Host-quizmoo_session` (everyone logs in once again after this update); production sockets accept only the app's own pages; production behind a proxy refuses to start without an https `APP_ORIGIN`; a Permissions-Policy header; the local Postgres in `docker-compose.yml` listens on this computer only.

### New name
- The app is now called Quizmoo, with a cow as its logo (in the header and as the browser tab icon).
- Hosts are logged out once after the update, and phones forget their saved language, colour mode and game once.

### Design
- New design system: shadcn/ui components on Radix, design tokens for colours, radii and shadows, the Nunito font (served by the app itself), icons.
- Light, dark and system colour mode on every screen, chosen per device and remembered, applied before the page is drawn (no flash).
- Four game themes (Classic, Arcade, Sunset, Mint), set per quiz and overridable per game; phones, the projector and the host control follow the game's theme.
- New layout for hosts: sidebar on laptops, bottom tab bar on phones; restyled login, quiz list (cards), game history (table on laptops, cards on phones), results, users, password, editor forms and host control.
- Errors from the server that no form field causes are shown as toasts.
- Accessibility: visible focus rings, contrast checked automatically in both modes, reduced-motion setting respected.

### Game screens
- Motion everywhere players and the audience look: buttons lift and sink, a soft colour backdrop drifts behind every page, questions and answers pop in, the timer is a ring, points count up, the reveal bars grow, the scoreboard shows who moved up or down, the podium rises third, second, first with confetti.
- Join page: one box per PIN digit (typing, pasting and SMS-style autofill all work), and a camera button that reads the projector's QR code inside the app (over HTTPS).
- Answer colours and symbols are game settings: four palettes (Vivid, Candy, Neon, Earth) and four symbol sets (shapes, letters, numbers, icons), independent of the theme so answers stand out from the background. New quizzes get coloured answer buttons on phones by default; quizzes saved before the answer style existed now get them too.
- Four more themes: Ocean, Berry, Forest and Graphite (a nearly neutral one for formal events).
- Projector: the reveal shows the question's image, the correct answer in its colour, the bars and the figures in one layout; the podium adds a crown, confetti and the runners-up; the results summary has on-screen arrows and a progress bar; a projector opened by the host shows the next step as a button next to the keyboard shortcut.
- Phones: rank change arrows on the reveal and the scoreboard, a "Well played" card for everyone outside the top three.
- Results page: each question's image next to its statistics.
- Editor: the phone preview renders in the quiz's theme and palette and shows a sample question when none is selected, so every visual setting is previewed at once.

### Quiz editor
- New layout: the question list, the question being edited and the phone preview side by side on a laptop, with the quiz title, save state and Play in a top bar; on phones the list opens from a bar at the bottom and the preview behind a button. Description and game settings moved into a "Quiz settings" panel.
- Questions and answer options are reordered by dragging: with the mouse, by pressing and holding on a touch screen, or with the keyboard (Space, arrows, Space). Move up and down stay as buttons; move to top or bottom is in the question's menu.
- Adding a question shows the types as cards and inserts the new one after the current question. Duplicating needs no confirmation, and deleting needs none either: an "Undo" in the notification brings the question back in place for 10 seconds.
- Option rows show the colour and symbol the option gets in the game, a large "Correct" toggle, and Enter jumps to the next option or adds one.
- Images can be dropped or pasted (a screenshot pasted anywhere in the editor becomes the question's image), with an upload progress bar and a "Replace" button.
- Problems are listed under "N to fix" in the top bar, each taking you to its field, and marked with a red dot in the list; Play explains why it is disabled.
- Saving tells the truth: saved, saving, offline (sent automatically once the connection is back) or failed (with a retry button). Leaving the editor with changes that cannot be saved asks first.
- Keyboard shortcuts: Ctrl+D duplicate, Ctrl+Enter add, Alt+Up/Down move, "?" for the list. They never fire while typing in a field.
- Quiz list: search by title, sort by last edited or title; a duplicated quiz opens straight in the editor.
- The top bar stays in view while scrolling (tablets and laptops). On a laptop the quiz settings open beside the question and the phone preview instead of over them, so theme and colour choices are previewed as they are made.
- Drop-down lists (time limit, points, sorting) have the app's own look instead of the browser's.
- A quiz can be deleted from the editor too (at the bottom of the quiz settings).
- Quiz list: "Select" turns the cards into a selection. The selected quizzes can be deleted together, or given the same look, scoring, game flow, or time limit and points for every question; groups that are not ticked keep each quiz's own settings.

### Look and feel
- Opening the quiz settings on a laptop is animated: the question list slides out to the left, the question narrows and the settings slide in from the right with a soft spring; closing plays it backwards.
- Scrollbars in the app's style: a rounded thumb in the theme colour that grows under the pointer.
- Notifications and host messages share one design: rounded bubbles with a pressed edge in the message's colour (green for done, red for errors, amber for warnings, the theme colour for information and host messages), springing in with a small bounce, with a round icon that pops in. Error icons shake, the host's megaphone toots, and the Undo button is chunky. A host message falls in from the top of the screen like bubble gum (splat, stretch, wobble) and, when cleared, winds up, wobbles and flies back up off the screen; it never grows past the screen edge, and the content below glides down and back up with it instead of jumping. The host's message box previews the banner exactly as phones see it.
- Springy details: focus rings, switch thumbs (which stretch while held), check marks, dialogs, side panels and menus.
- Every button, menu item and choice card gives a short elastic "bubble gum" wobble when pressed; icons in buttons tilt on hover, choice cards lift, menus spring open, quiz cards fade in one after the other. Reduced-motion settings switch all of it off.
- Four subdued themes for formal company events (Navy, Petrol, Stone, Bordeaux, next to Graphite) and two calmer answer colour sets (Muted, Corporate).
- The results summary on the projector can be paused (button or P), so it no longer has to move on by itself.

### Connection and host messages
- The connection bar shows how long the connection has been gone ("Reconnecting… 12 s", or "No network" when the device itself is offline), and a short "Reconnected" message appears once it is back. The page reconnects at once when the network returns or the phone is unlocked.
- An answer tapped during a connection drop is sent as soon as the phone is back in the game, retried once if the server's reply was lost, and stays marked as sending until then. If it still cannot be delivered while the question is open, the player is told to tap again; it is never lost silently.
- Host buttons pressed while the host's own connection is coming back wait for it and then go through; before, they could be rejected.
- Phones can no longer show an older state over a newer one after a reconnect: every update is numbered and an older one is ignored.
- Host control: each player shows how long they have been offline, the header shows "connected / total" and the round-trip time to the server (green, amber, red), and a hint appears next to Start or Next question when more than a fifth of the players are reconnecting.
- Host messages: "Get ready!", "Short break", "Last question!" or any text up to 200 characters, shown as a banner on every phone and the projector until the host clears it or the next question starts. Reloaded phones and a restarted server keep it.

### Play features
- Streak bonus (a game setting, off by default): correct answers in a row earn +100 from the second, up to +500. Phones show "3 in a row +200" on the reveal; the host's standings show the streak.
- New question type "Put in order": the editor's order is the correct one, phones get the items shuffled and sort them by dragging or with arrow buttons; scored all or nothing; the reveal shows the correct order and how many players put each item in its place.
- Avatars: players pick an animal when joining (a random one is preselected); it shows next to their name in the lobby, on the scoreboard, the podium, the host control and the results.
- Offensive names are refused on the join page with a polite message.
- Host control: while a question runs, the host sees it as the players do (image, text, timer) with the correct answer, the answers so far as live bars, and who has not answered yet.
- Ordering questions on phones: an item is dragged from anywhere on it, at once (no press and hold), and the list no longer replays its entrance animation after a drop.
- Join page: an OK button under the PIN closes the phone's keyboard. The avatar opens into 60 emoji in four groups (animals, food, fantasy, fun). "Surprise me" picks a whole silly name from a list admins edit on the new Names page (one list per language), never one already taken in the game.
- Play again: after a game the host starts a new round of the same quiz with the same settings; phones get "Join the next round" (one tap, same name, avatar and team) and the projector switches to the new lobby by itself.

### Host control
- Pause and Resume during a question: the clock stops on the host control, the projector and every phone ("Paused"), and nobody can answer until the host resumes. The time left and the speed points stay as they were before the pause. Space on the projector resumes, and a server restart keeps the game paused.
- Host messages can disappear by themselves after 10 s, 30 s or 60 s. The message itself shows the time left as a striped bar that drains on every phone, the projector and the host's preview, and turns warm and wobbles near the end. "Until cleared" stays the default.
- Join page: only the PIN is asked first. The name, avatar and team appear once the PIN has found the game (with the quiz's title), and the phone's keyboard closes by itself after the last digit.
- Show again: between questions the host can put any question already played back on the projector and the phones (from "Questions so far" in the review panel) to talk it through. Each phone shows its own result on it; scores and ranks do not change. "Back to the game" returns to where the game was.
- After the podium is shown, the host control says it is on the projector and has an "Open projector" button. Opening the projector again brings up the window that is already open instead of opening a second one.

### Phone and results screens
- Phones in a game have the whole screen: no header; the language and light or dark mode are in a small round menu button in the top right corner.
- A question with an image shows the image and every answer together without scrolling: the image shrinks to the space the answers leave.
- The end-of-game review on phones is one card per question, open at first: the question as a large heading, then a chip in the result's colour ("Correct! +900", "Not this time", "Voted", "No answer"). The whole card takes that colour (border, pressed edge, a coloured band behind the title and a light tint below), and your answer and the correct one follow on separate lines. Each card folds away with its arrow.
- The results page starts with a summary: the podium, number of players and questions, the average share of right answers, the average answer time, and the easiest and hardest question. Players and questions follow in two tabs.
- Host control between questions: a panel about the question on the screens says what they show (answers revealed, the scoreboard after it, or shown again) and gives the question's type, time and points, its image, the correct answer, how many answered and were right, the average time, the fastest right answer, the answer bars and who did not answer.
- The new game dialog shows the settings in three groups (game flow, look, scoring) with short summaries. "Change" opens one group; a group changed for this game is marked and can be reset to the quiz's settings.

### Change answers
- New game setting "Change answers" (scoring group, off by default): players can change their answer while the question runs, and the last one counts, with its time for the speed bonus.
- An optional lock-in stops changes 5 or 10 seconds before the end; a player who has not answered yet can still answer until the time is up.
- On the phone, the answered view offers "Change answer" with the seconds left; changing shows the question again with the previous answer selected, and "Keep it" goes back.

### Team answers
- Teams choose how they answer by default: in the lobby each team's captain picks "Captain decides" (the default), "Majority vote" or "Everyone counts" (the average, as before). A team of one gets no picker. The host can instead set "Same for all teams" with one mode, and can change a team's mode in the lobby or between questions, from the next question on.
- Every team has a captain: the first to join, shown with a crown. The captain can pass it on, the host can give it to anyone, and if the captain's phone drops, the earliest teammate online takes over, also during a question.
- Captain decides: everyone suggests an answer and can change it until the captain confirms; the captain sees the suggestions and confirms one (or a teammate's from the list). If nobody confirms by the end, the team's majority counts and the phones say so; the host's reveal and the results mark it.
- Majority vote: the answer most members gave counts for the whole team (a tie goes to the first answer, number questions take the median).
- On the phones, teammates' picks show live as avatars on the options (three, then "+N"), and "Team picks" lists everyone with their answer or "thinking…". Other teams see nothing of it.
- Teams that answer as one score their answer once; the projector and host count teams, the host sees each team's answer and whether it is confirmed, and the results page and CSV list the team answers.
- Games and quizzes saved with the earlier "One shared answer" mode play as "Captain decides".

### Small improvements
- The selected answer stands out on every answer colour, palette and theme: a ring in the theme's colour around the option and a round check badge, in light and dark mode.
- A team of one in "Captain decides" just answers: no confirmation, no captain note.
- The end-of-game review on the phones says "Your team's answer" for team answers, and when the captain did not confirm.
- Quizmoo can be installed as an app (home screen icon, opens like an app). The service worker keeps only the app's own files; games, the API and images always come from the server. A page a phone has opened still loads without the network and shows "Connection lost".
- The admin's names page no longer nests a list inside a paragraph.
- The new game dialog is much bigger: the setting groups are tabs on the left with their summaries, the whole group's settings on the right, and Create game always in view; on a phone it fills the screen.
- A "Custom" theme with the host's own colours: a colour wheel for the main and the accent colour and a colour strength from muted to vivid. Text stays readable in light and dark mode whatever is picked.
- The custom theme shows a small lobby card in its colours, so the accent colour's effect is visible while picking, and the colour strength goes down to black and white.
- "Custom" answer colours: any colour per answer, black and white included; the text on each answer is white or dark, whichever reads better.
- The quiz editor's settings panel takes the whole width beside the phone preview (the question form folds away while it is open) and shows the settings in two columns.
- Games can be scheduled up to 30 days ahead ("Later" in the new game dialog): the PIN and the join link are reserved at once to share, the join page shows when the game starts, and joining opens at that time. The host can open it early, move the time or call it off; scheduled games come first in the games list. The host still presses Start.
- "Copy link" in the host lobby.
- While waiting for a scheduled game, players can fill in their name, avatar and team ahead; a reload keeps the PIN and their details, "Leave" goes back to an empty join page, and "Add to calendar" saves the game as a calendar event (an .ics file made in the browser, with the PIN, the join link and a reminder 10 minutes before). The host's scheduled card has the same button.
- Join page scrolling on phones: tapping the PIN boxes brings the join card to the top of the screen, and once the game is found the page settles with the Quizmoo name at the top.
- The start time is picked on the app's own calendar: a month grid that bubbles open with the same wobble as the buttons, hours and minutes in 24-hour style, all usable with the keyboard.

### My settings
- Every host account has a My settings page (in the navigation, where "Change password" was): quick messages, game defaults and the password change.
- Quick messages are one list of up to 25: the built-in ones (in the app's language until their text is edited) and the host's own. Any of them can be edited, removed, timed (until cleared, 10, 30 or 60 s, or any 5 to 600 s) and reordered by dragging, with the keyboard or with the arrows; removed built-in ones can be brought back. One click in the message box sends a message with its own time, unless a time (now also a custom number of seconds) is picked first.
- A game keeps the quick messages it was created with, also through a restart. "Save" next to Send adds the typed message to the host's messages and to the running game at once; "Edit" changes a quick message's time or takes it out of this game only.
- Game defaults: new quizzes start with the host's usual game settings instead of the app's.
- The settings are stored per host account, reachable only by that host, and deleted with the account.
- Motion: the sidebar's highlight springs to the chosen page, toasts are as wide as the page's panels and bubble in and out, rows moved with the arrows or shortcuts slide past each other (quick messages, the editor's question list, the ordering question), tab panels, rows and the unsaved changes bar animate in and out instead of blinking, and panels spring to their new height. The settings tabs are bigger and coloured, and the unsaved changes bar stands apart from the page under it.
- The quiz editor's settings on a phone use the full width, with a one-line summary in the header and the same space on both sides when a scrollbar shows.
- Password fields (login, password change, new users) have an eye button on the right that shows the characters.
- The new game dialog on a phone gives the settings about a third more height: a one-row header, and Now / Later next to Create game in one row (the X closes it). Its groups are pill tabs with icons like on My settings (the open one filled, on laptops too), a group changed for this game gets a dot, Now / Later is one sliding pill, and the custom colours' explanations open from an info button.
- Joyful controls everywhere: dialog and sheet close buttons are round chunky buttons whose X turns on hover; switches sit on the primary edge with a springing thumb and a check; a radio's dot springs in when chosen and shrinks away quietly; pressing something that turns a choice off gets a soft dip instead of the wobble.
- Game settings that come and go (team settings, the custom colours, the answer lock, help lines, the "Changed for this game" bar, the start time for Later) open and close smoothly, and what is below slides along instead of jumping.
- Phones and tablets keep their own scrollbars (thin, hidden while not scrolling, taking no space); the styled scrollbar is for mouse devices.
- Hosts land on a home page after logging in: a greeting, their figures (quizzes, games played, players), running games with "Back to the game", scheduled games, the recently edited quizzes with Play and the latest results. The quiz list moved to `/host/quizzes`; "Home" is the first item in the navigation, and on phones the admin pages (Users, Names) are in the Account menu.
- Branding: a host uploads a logo and sets an event name on My settings. The new game dialog (Look) starts with the last event name used and has "Show my branding" and "Also on the phones"; the projector's lobby and podium then show the logo and the name, and the phones' lobby too when chosen. A game keeps its branding through a restart and in "Play again"; a logo can only be the host's own image and is deleted with the account.
- Each quiz can have its own branding in its settings: a logo and an event name that replace the ones from My settings (left empty, My settings is used), or branding turned off, so its games show no logo or event name on the projector or the phones unless the host turns it on in the new game dialog.
- The editor's quiz settings are split into tabs (General, Game flow, Look, Scoring, Branding), so only one group shows at a time.

### Flexible teams
- Teams are set up for each game in the new game dialog, not in the quiz: "Who makes the teams" is the host ("I set the teams", as before), the players, or both. The quiz editor, My settings and the batch edit no longer have team names; a quiz's saved names prefill the dialog.
- Players can create a team on the join page ("New team" with a name; the creator is its captain), or join one from the list, which shows how many have joined. Team names are required, unique and pass the name filter; a game has at most 30 teams. A player alone plays as a team of one.
- The host adds, renames and removes teams in the lobby, and moves players between teams by dragging a tile (mouse, or a long press on touch) or with "Move" (touch and keyboard), in the lobby and between questions. Points earned stay with the old team. Players of a removed team pick another one on their phones; the game starts once everyone has a team. A team a player created goes when its last member leaves the lobby.
- "Players can join late" (off by default): latecomers join a running game and answer from the current question on.
- The captaincy can be passed at any point of the game: by the captain from the phone's menu, or by the host with the crown, also during a question (the new captain confirms at once).
- "Play again" keeps the teams, so phones rejoin theirs.
- The host's message stays pinned to the top of the phone while the player scrolls (long questions, the end-of-game review), as wide as a toast.
- Phones say what happened to their team: "The host moved you to …", "… joined your team", "You're the captain of … now", and to the old captain who the new one is.
- Once a whole team has its answer, its phones show what the team sent instead of only "Answer sent": the team's answer (with who confirmed it, or how many votes it had) and every member's pick; in "Everyone counts", that everyone has answered, with the picks. The reveal shows the same (also when correct answers are held back until the end), since the question closes as soon as every team has answered.
- Team-mode lobby tiles are rows with a small avatar and the whole name; make captain, move and remove are in one menu per player.
- The phone lobby shows the game PIN in big digits with "Copy PIN" (also over plain http on the venue wifi), and the phone's round menu keeps it (with the quiz title) at hand for the whole game, so players can tell others where to join.
- The phone lobby says what the game is like: the quiz, how many questions, how players score (on their own, in teams, teams and solo players), and the rules that are on (speed bonus, streak bonus, answer changes, answers revealed at the end, late joining).
- A player answering alone (classic, a team of one, a solo player) sees what they sent instead of only a check: the answer in its button colours and symbols, how long it took and which question it was.
- Mixed play: with "Players may play on their own" (new game dialog, off by default) the join page also offers "On my own". Solo players answer for themselves and are ranked with the teams by their own points on the scoreboard, the podium and the results ("Teams and solo players"), shown with their avatar; the results and the CSV mark them "On their own". The host lobby groups them under "On their own"; the host moves players between a team and playing alone (drag, the player's menu, or "Move" between questions), and their solo points wait for them when they come back.

### Player and host polish
- The phone's round menu is touch-sized (every row at least 48 px, larger text, wider), shows who the player joined as (avatar, name, team) and has "Leave game" with a confirmation. In the lobby the player is removed; once the game runs they stay in the standings and results with their points, the host sees "Left the game", the question no longer waits for them, and the phone cannot rejoin as the same player.
- Teammates who are offline show as "offline" on the team card and in "Team picks" (a dashed chip and a faded avatar), and a teammate who left as "left"; neither is "thinking…" any more.
- "Team picks" stays open on the next questions once opened (remembered per game in that tab).
- The player's own answer stays in view until the next question instead of a bare "Answer sent!": a team member's pick or vote before the team is done (with the teammates' picks below), the kept answer when results are held back until the end, and in the reveal when the answer was not the correct one (or a poll vote, or waiting for grading).
- Confirmation dialogs on phones have full-size buttons (they were squashed to half height).
- Players can swipe a host message away (left or right) or close it with ×, on their own phone only; it stays hidden after a reload. A swiped message just flies off; one closed with × wobbles out as before. The host can send a message as "Important" (a switch in the message box, off by default; a quick message can be set to always go out as important in My settings), and important messages cannot be hidden.
- Every toast can be swiped away sideways too.
- The phone's round menu button moved to the bottom left corner, in reach of a thumb, and opens upwards; messages and toasts at the top are full width again and never under it.
- A message or toast wobbling out is no longer cut off at the bottom.
- On a laptop or desktop the waiting screen has its own two-column layout: who the player is and the PIN on the left, the team and what the game is like on the right (its rules side by side), instead of the phone's narrow column.
- The phone lobby puts the team first: a big banner in the game's colour with the team's name (or "You're playing on your own"), then that the game is about to start and how many have joined, then the PIN, the team members with their count, and what the game is like.
- The host's lobby in a classic game lists players as rows with the whole name (on up to two lines), two to a column on a laptop, instead of narrow tiles that cut names off.
- The host gets a short note when players join, go offline, come back, leave or are removed. Many at once become one note ("12 players joined"), and a player who drops and is back within a second or two shows nothing. A bell next to the connection badge turns these notes off on that browser.
- "Running now" on the host's home lists unfinished games of the last 12 hours, the same games the server keeps running after a restart.
- "Surprise me" has about 180 built-in names per language, written separately for Hungarian and English players instead of translated (wordplay, films, cartoons, history and memes each audience knows), and gives the avatar that fits the name ("Pattogó Pingvin" gets the penguin). Names an admin adds on the Names page get their avatar from a word in the name (penguin, pingvin…), else a random one.

### Game history
- The game history loads 30 games at a time, more as you scroll down (or with "Load more"), so it stays quick with hundreds of games.
- Search by quiz title or a player's name, without minding capitals or accents ("karacsony" finds "Karácsony kvíz"), or by PIN; a game found by a player says who. The search starts from the third character. Filter running or finished games and the last day, 7 or 30 days. The search stays in the address, so a reload or a shared link keeps it.
- New results page: the game's PIN, date and length, the figures and the actions in one header card, Delete included; the winner large (the best player too in team mode) with second and third; the easiest and hardest question; players, teams and questions in large tabs, medals for the top three. Laid out for laptops and phones.
- The sidebar keeps the current page highlighted when the game history has a search.
- Games are listed by when they start, so scheduled games are at the top.
- Each host keeps at most 200 finished games (`MAX_GAMES_PER_HOST`); finishing one more deletes the oldest. Running and scheduled games never count. The 90-day limit stays, and the page says both.
- After updating, run `pnpm --filter @quizmoo/server db:migrate` (production deploys migrate on start).

### Quiz files
- Write questions without the app, in Excel, LibreOffice, Google Sheets or a notes app on the phone, and import them: Quizzes > Import takes a spreadsheet (CSV) with one question per row, every question type included.
- "Download template" gives a spreadsheet that explains every column in its first rows and has an example of each question type, in the app's language (Hungarian files use `;` and decimal commas, as Hungarian Excel expects). Type words work in either language, with or without accents.
- A broken spreadsheet is not imported: the dialog lists each problem with its row and column and what to write there.
- Any quiz can be downloaded as a spreadsheet (questions only) or as a Quizmoo file (`.quizmoo.json`) with every setting and picture, from the quiz list's menu and from the editor; a Quizmoo file imports as a full copy, on another install too. The format is described in `docs/quiz-files.md`.

### Development
- The web dev server runs on port 15173, away from the 5173+ ports other local Vite projects take.
- CI runs typecheck, tests and build only; the end-to-end suite runs locally before each pull request.

### Host lobby
- While players join, the host control is one layout around the QR code: the QR code, the PIN in big digits, the join link and "Open projector" in one card, with Start and the players next to it.
- Players appear as avatar tiles that pop in, grouped by team in team mode; offline players show a dashed tile and how long they have been away; each tile has a small remove button.
- The standings table of zeros is gone from the lobby, and "End game" moved to the bottom.

### Home screen
- The join and login pages open with the cow and the Quizmoo name big and centre stage, with a short tagline; on laptops the cow is on the left and the form on the right.
- The cow bobs, blinks and flicks its ears, the name's letters drop in, and answer shapes float around the edges. Tap the cow and it jumps and says something ("Moo!" and three more lines).
- The Hungarian texts are rewritten across the app in a friendly, informal tone ("Csatlakozz!" instead of "Csatlakozás a játékhoz"), hosts and editors included.
- The pages stay as fast as before: no new downloads, every animation runs on the graphics thread, nothing jumps while loading, and everything stands still with reduced motion.

### Fixes
- The selected answer on phones (colourful buttons) is marked inside the option, in its text colour, instead of with a ring that reached into the neighbouring answers.
- The quiz editor no longer shows two scrollbars when the quiz settings are open beside a short question.
- Rate limiting applies to API requests only. Static files were counted too, so many phones sharing one public IP (venue wifi with a cloud deployment) could get errors and a blank page while loading the app.

## 1.0.0 – 2026-10-07

First release.

### Playing
- Players join with a QR code or a 6-digit PIN and a nickname; up to 60 players per game.
- Question types: single and multiple choice, true/false, free text (automatic or host-graded), number with tolerance, poll; optional images.
- Individual and team mode; speed bonus; shuffled options.
- Reconnect and page reload keep the player's identity and score.
- Projector screen with QR code, live answer count, answer distribution, scoreboard and podium.

### Hosting
- Quiz editor with autosave, validation, phone preview and image upload.
- Game settings per quiz, overridable per game: when correct answers and the scoreboard are shown, answer button style, final results released by the host (projector and phones separately).
- Host control for laptop and phone: next question, scoreboard, +30 s, skip, end, remove player, grade free-text answers.
- Game history, results page (podium, per-question statistics, sortable player and team tables), CSV export for Excel, results summary on the projector.
- User management for administrators.

### Operations
- One Docker image (API, realtime and web app on one origin) with PostgreSQL; migrations run on start.
- Every game transition is persisted; a restart resumes running games.
- Graceful shutdown on SIGTERM; `/api/health` with database status and running game count.
- Automatic deletion of finished games after the retention period (default 90 days).
- Security headers and Content Security Policy, request size limits, rate-limited login.
- Load test (60 players, 20% reconnecting) and browser end-to-end test, both in the repository; the end-to-end test runs in CI against the Docker image.
