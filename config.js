/* =====================================================================
   EDIT ONLY THIS FILE (and put your files in the media folder).
   ===================================================================== */
const CONFIG = {
  name: "Sanandita",
  fromName: "Bhai",

  /* ---- the lock ---- */
  unlockAt: "2026-12-30T00:00:00+05:30",   // 12:00 midnight at the start of 30 December, India time
  mode: "auto",        // "auto"      = locked until unlockAt
                       // "countdown" = always show the countdown (never opens)
                       // "open"      = open now, no countdown (for you to preview)
  adminCode: "sanandita30",   // CHANGE THIS. Tap the small star on the countdown page 5 times (or add #admin to the link).
  whatsapp: "",        // your number with country code, no + sign, e.g. "919876543210". Empty = hide the reply button

  /* ---- your uploaded files (put them in /media) ---- */
  media: {
    video1: "media/video1.mp4",   // the dream video (plays with its own sound)
    video2: "media/video2.mp4",   // Radha Krishna wish video (own sound)
    voice:  "media/voice.mp3"     // optional: your own voice message for the letter page
  },
  /* One song per page. If a file is missing, the previous song simply keeps playing. null = silence. */
  music: {
    countdown: "media/music1.mp3",
    world:     null,
    creatures: "media/music4.mp3",
    tree:      "media/music2.mp3",
    memories:  null,
    blessings: "media/music5.mp3",
    garden:    "media/music6.mp3",
    letter:    "media/music7.mp3",
    cake:      "media/music8.mp3",
    reasons:   "media/music10.mp3",
    quiz:      "media/music11.mp3",
    gate:      "media/music3.mp3",
    finale:    "media/music9.mp3"
  },

  /* ---- page 2: black screen text (one line at a time) ---- */
  worldLines: [
    "Somewhere beyond this world…",
    "there is another one.",
    "A parallel world, where time moves softly…",
    "and two souls found each other,",
    "not by birth, but by something much bigger."
  ],

  /* ---- page 4: tiny creatures (kind: bunny, fox, owl, fawn, hedgehog, bird) ---- */
  creaturesTitle: "They all came to wish you…",
  creatures: [
    { kind: "bunny",    name: "Bunty",  say: "Happy Birthday, Sanandita! 🎉" },
    { kind: "fox",      name: "Chintu", say: "जन्मदिन की शुभकामनाएँ!" },
    { kind: "owl",      name: "Hooty",  say: "May every dream of yours come true." },
    { kind: "fawn",     name: "Mini",   say: "শুভ জন্মদিন!" },
    { kind: "hedgehog", name: "Pickle", say: "Stay strong, stay sweet, stay you." },
    { kind: "bird",     name: "Tuni",   say: "Fly high, always! 🌸" }
  ],

  /* ---- page 5: photo tree, in order (photo1, photo2 ...) ---- */
  treeTitle: "Our little story",
  photos: [
    { src: "media/photo1.jpg", caption: "The day we first met" },
    { src: "media/photo2.jpg", caption: "Our first long talk" },
    { src: "media/photo3.jpg", caption: "That silly fight" },
    { src: "media/photo4.jpg", caption: "Rakhi, and a promise" },
    { src: "media/photo5.jpg", caption: "Laughing for no reason" },
    { src: "media/photo6.jpg", caption: "Us, today" }
  ],

  /* ---- page 6: memory videos (edited videos, video3, video4 ...) ---- */
  memoriesTitle: "Moments we lived",
  memoryVideos: [
    { src: "media/video3.mp4", title: "Our first trip" },
    { src: "media/video4.mp4", title: "Festival days" },
    { src: "media/video5.mp4", title: "Crazy moments" },
    { src: "media/video6.mp4", title: "Just us" }
  ],

  /* ---- reasons (flip cards). Replace with your real reasons! ---- */
  reasonsTitle: "Why you are the best",
  reasons: [
    "You laugh at my worst jokes.",
    "You are brave, even when you are scared.",
    "You make every place feel like home.",
    "You never stay angry for long.",
    "You believe in me more than I do.",
    "You are simply YOU, and that is enough."
  ],

  /* ---- wish tree (she types a wish and it hangs on the branch; saved on her phone) ---- */
  wishTitle: "Hang a wish on the tree",
  wishPlaceholder: "My wish for this year…",
  wishHint: "Write a wish, tap Hang it",
  huntSecret: "You found every hidden blossom! Here is my secret: you are the first person I call about everything.",

  /* ---- fun quiz (every answer is right!) ---- */
  quizTitle: "A tiny quiz",
  quiz: [
    { q: "Who always wins our arguments?", options: ["Sanandita", "Obviously Sanandita", "Sanandita, always"], reply: "Correct! Bhai has accepted this long ago 😄" },
    { q: "Who deserves the last piece of cake?", options: ["The birthday girl", "Sanandita", "Definitely not Bhai"], reply: "Right again! All the cake is yours today 🎂" },
    { q: "Who is Bhai's favourite sister?", options: ["Sanandita", "Sanandita!", "Only Sanandita"], reply: "You are three for three! 🌸" }
  ],
  quizEnd: "Perfect score, as always!",

  /* ---- page 7: blessings ---- */
  blessings: [
    "May your smile never need a reason.",
    "May every dream of yours find its road.",
    "May you stay healthy, peaceful and fearless.",
    "May your hard work bloom into success.",
    "And may you always know your brother is right here."
  ],

  /* ---- page 8: butterfly garden. Each flower you tap releases a blessing word ---- */
  gardenTitle: "Tap the flowers",
  flowerWords: ["Health", "Joy", "Success", "Courage", "Laughter", "Peace", "Dreams"],

  /* ---- page 9: the letter ---- */
  letter: {
    title: "A letter for you",
    lines: [
      "Dear Sanandita,",
      "I don't know when you became my sister.",
      "I only know that some people arrive in your life and stay, and you are one of them.",
      "Thank you for every laugh, every fight and every silent understanding.",
      "Whatever you dream of, I will be standing right behind you."
    ],
    sign: "Your Bhai"
  },

  /* ---- page 10: cake ---- */
  candles: 5,
  cakeTitle: "Blow out the candles",

  /* ---- last page ---- */
  finalLine1: "Happy Birthday",
  finalLine2: "जन्मदिन की शुभकामनाएँ",
  finalNote: "Radhe Radhe. May Radha Krishna bless you always."
};
