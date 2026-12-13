# Sanandita's birthday app

## Open it on your computer
Open this folder in VS Code and run "Live Server" on index.html (phones and Chrome need a server, double-clicking the file will not do everything).

## What to edit
1. config.js: name, words, captions, blessings, letter, quiz, reasons, admin code, WhatsApp number.
2. media/ folder: your videos, music and photos (see PUT_YOUR_FILES_HERE.txt).

## The lock
- Opens at 12:00 midnight at the start of 30 December 2026 (India time), set in config.js as unlockAt.
- It reads the time from the website's server when possible, so changing the phone clock does not open it early.
- This is a surprise lock, not a bank lock. Someone who knows how to read website code could skip it.

## Admin (you only)
Tap the small star at the bottom-left of the countdown page 5 times (or add #admin to the link). Enter the admin code from config.js (change it first!).
You can: open it now, always show the countdown, run a 20-second test countdown, or jump to any page.
These choices are saved only on the phone where you used them. Or edit mode in config.js: "auto", "countdown" or "open".

## Page order
1 Countdown, 2 Parallel world, 3 Video 1, 4 Tiny creatures, 5 Photo tree, 6 Memory videos, 7 Reasons, 8 Quiz, 9 Blessings, 10 Butterfly garden, 11 Letter, 12 Cake, 13 Gate, 14 Video 2, 15 Finale.

## Put it online
Upload the whole folder to a host with https, for example Netlify Drop or GitHub Pages. Anyone with the link can see the photos, so share the link only with her and do not use a public GitHub repository for private photos. Keep each video under about 20 MB so it loads on phones.
On 29 December send her the link so she can add it to the home screen. Then it shows the countdown until midnight.
- Android Chrome: menu, then Install app or Add to Home screen
- iPhone Safari: Share, then Add to Home Screen

## Sound
Phones allow sound only after a touch. The countdown shows and animates by itself; the music starts on her first touch. If she has not touched when it reaches zero, a hint asks her to touch or scroll slightly to continue.

## v2 look: "Ink & Fire"
New design (css/ink.css + js/scene.js): burning sky, rotating sun, mountains, temple, banyan, birds, smoke and embers behind every page; the camera pans slowly as you go page to page; pages change with a black ink-brush sweep; angled forged buttons and gold-cornered panels. Nothing else changed: config.js and the media file names are the same.

## v3 look: "Sakura Scrapbook" (pink)
- 5 depth layers: sky/moon, far hills + paper cranes, layer 3 = cherry-blossom trees, layer 4 = close hanging branches with leaves, layer 5 = petals that react to touch, mouse and phone tilt. All trees are grown in code from a seed, so they are unique. Optional: your own transparent PNGs in media/layers/ (see the note there).
- New: Wish tree page (she types a wish, it hangs as a paper tag, saved on her phone) and a hidden-blossom hunt (12 hidden blossoms, a secret message at the end if she finds all; edit huntSecret in config.js).
- Tap anywhere to scatter petals; swipe to blow wind.
