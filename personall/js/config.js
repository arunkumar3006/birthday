/**
 * ===================================================================
 * 🎂 BIRTHDAY WEBSITE CONFIGURATION
 * ===================================================================
 * Customise all your girlfriend's details, photos, passcode, letters,
 * and messages right here! You never need to touch the HTML.
 */

window.BIRTHDAY_CONFIG = {
  // 🌟 Recipient Information
  name: "Anu",                   // Her name (appears across screens and letter)
  birthdayDate: "28 November",   // e.g. "28 November" or "18 June"
  dayNumber: 28,                 // Day number for the calendar
  dayBeforeNumber: 27,           // Day before for the calendar
  monthName: "NOVEMBER",         // Month name capitalized

  // 🔐 Passcode Screen (Screen 1)
  // Format: 4 digits (e.g. DDMM like "2811" for 28th November)
  passcode: "2811",
  passcodeHint: "Hint: Your birthday in DDMM format ૮ ˶ᵔ ᵕ ᵔ˶ ა 🎈✨",
  wrongPasscodeMessages: [
    "Oopsie! Nice try, silly! (⁄ ⁄>⁄ ▽ ⁄<⁄ ⁄) 🙈💕",
    "Hmm... not quite! Think of our favorite date! ₊˚⊹♡ 💖",
    "Wrong code! Try your special birthday (DDMM) 🍰✨ (˶˃ ᵕ ˂˶)"
  ],

  // 🎵 Background Music
  music: {
    src: "assets/audio/Lauv - I Like Me Better [Official Audio].mp3",
    title: "I Like Me Better - Lauv",
    volume: 0.55,
    startTime: 48,                // Starts right at the romantic chorus
    autoPlayOnFirstTap: true      // Starts gently on user's first interaction
  },

  // -------------------------------------------------------------
  // SCREEN 1: UNLOCK SCREEN
  // -------------------------------------------------------------
  screen1: {
    titleScript: "unlock",
    titleSubScript: "for surprise",
    cardTitle: "Enter passcode",
    photo: "assets/photos/unlock-anu.jpg?v=2",
    catSticker: "assets/stickers/couple-chibi.png"
  },

  // -------------------------------------------------------------
  // SCREEN 2: "SURPRISE?" SCREEN
  // -------------------------------------------------------------
  screen2: {
    questionText: "Do you want to see your gift?",
    yesBtnText: "YES PLEASE",
    noBtnText: "NO THANKS",
    angryTitle: "How dare you click NO! 😾💢 (╥﹏╥)",
    tryAgainBtnText: "TRY AGAIN 🐾 ₊˚⊹♡",
    catSticker: "assets/stickers/cat-tulips.png",
    angryDuoSticker: "assets/stickers/cat-gun.png"
  },

  // -------------------------------------------------------------
  // SCREEN 3: HAPPY BIRTHDAY SCREEN
  // -------------------------------------------------------------
  screen3: {
    cutoutPhoto: "assets/photos/cutout.png?v=4",
    buntingSticker: "assets/stickers/bunting.svg",
    balloonsSticker: "assets/stickers/balloons-hand.svg",
    discoSticker: "assets/stickers/disco-ball.svg",
    partyHatSticker: "assets/stickers/party-hat-purple.svg",
    ransomWords: ["HAPPY", "BIRTHDAY"],
    subtitle: "To the sweetest girl in the whole wide universe 🌸✨ ( ˘ ³˘)♥"
  },

  // -------------------------------------------------------------
  // SCREEN 4: BLOW AND MAKE A WISH
  // -------------------------------------------------------------
  screen4: {
    curvedTitle: "blow and make a wish",
    instructionText: "Make a wish and blow into your mic or tap the candle! 🎂🧁 (｡•̀ᴗ-)✧",
    cakeSticker: "assets/stickers/cake.svg",
    catSticker: "assets/stickers/cat-bouquets.png",
    blownSuccessMessage: "Yay! Wish granted! (˶ᵔ ᵕ ᵔ˶) May all your dreams come true! ੈ✩‧₊˚ 💖"
  },

  // -------------------------------------------------------------
  // SCREEN 5: "SELECT ANY GIFT"
  // -------------------------------------------------------------
  screen5: {
    bannerTitle: "select any gift 🎁✨",
    subtitle: "Tap a gift box to open its secret surprise! 🎀🧁",
    gifts: [
      {
        id: 1,
        title: "Gift #1",
        targetScreen: 6,
        subtitle: "Calendar & Special Day 🗓️",
        boxSticker: "assets/stickers/gift-box-1.svg",
        bonusMessage: "A lifetime supply of warm hugs, forehead kisses & back rubs (っᵔᵕᵔ)っ 🤗💕"
      },
      {
        id: 2,
        title: "Gift #2",
        targetScreen: 7,
        subtitle: "Love Letter & Wax Seal 💌",
        boxSticker: "assets/stickers/gift-box-2.svg",
        bonusMessage: "Unlimited midnight ice cream runs & cozy coffee dates 🍦☕ ₊˚⊹♡"
      },
      {
        id: 3,
        title: "Gift #3",
        targetScreen: 9,
        subtitle: "Museum of US Memories 🏛️🖼️",
        boxSticker: "assets/stickers/gift-box-3.svg",
        bonusMessage: "My entire heart, forever unconditionally yours 💖🔒 ૮ ˶ᵔ ᵕ ᵔ˶ ა"
      }
    ]
  },

  // -------------------------------------------------------------
  // SCREEN 6: CALENDAR - "IT'S YOUR DAY"
  // -------------------------------------------------------------
  screen6: {
    stickyNoteText: "it's your dayyy ˗ˏˋ 🍓 ˎˊ˗",
    sunglassesSticker: "assets/stickers/heart-sunglasses.svg",
    envelopeIcon: "assets/stickers/envelope-mini.svg",
    filmStripPhotos: [
      "assets/photos/photo2.jpg",
      "assets/photos/photo3.jpg"
    ]
  },

  // -------------------------------------------------------------
  // SCREEN 7: ENVELOPE
  // -------------------------------------------------------------
  screen7: {
    waxSealSticker: "assets/stickers/wax-seal.svg",
    instructionText: "Tap the golden wax seal to open your love letter 💌ೀ"
  },

  // -------------------------------------------------------------
  // SCREEN 8: LOVE LETTER
  // -------------------------------------------------------------
  screen8: {
    photo: "assets/photos/photo4.jpg?v=2",
    bowSticker: "assets/stickers/ribbon-bow.svg",
    letterLines: [
      "Happy birthday to my favourite person! ❤️",
      "I hope this year brings you everything you've been wishing for and so much more. Thank you for making my days happier, my bad days easier, and my life a little more beautiful just by being in it. 🥹💗",
      "I'm so lucky to have you, and I can't wait to make a million more memories with you. Here's to you, your dreams, and all the happiness you deserve.",
      "Happy birthday, my love. I love you more than you know. 🎂💕"
    ]
  },

  // -------------------------------------------------------------
  // SCREEN 9: "MUSEUM OF US" GALLERY
  // -------------------------------------------------------------
  screen9: {
    titlePrefix: "museum of",
    titleSubject: "our memories",
    photos: [
      {
        url: "assets/photos/museum1.jpg",
        caption: "🌼 💖 ✨",
        zoom: 1.25,
        pos: "50% 30%"
      },
      {
        url: "assets/photos/museum2.jpg",
        caption: "🌙 💑 💕",
        zoom: 1.85,
        pos: "48% 72%"
      },
      {
        url: "assets/photos/museum3.jpg",
        caption: "🫶🏻 💗 ✨",
        zoom: 1.22,
        pos: "50% 28%"
      },
      {
        url: "assets/photos/museum4.jpg",
        caption: "🥹 ❤️ 🌸",
        zoom: 1.2,
        pos: "50% 35%"
      },
      {
        url: "assets/photos/museum5.jpg",
        caption: "🎀 💞 💖",
        zoom: 1.22,
        pos: "55% 32%"
      },
      {
        url: "assets/photos/museum6.jpg",
        caption: "👫🏻 🌿 💕",
        zoom: 1.65,
        pos: "52% 62%"
      },
      {
        url: "assets/photos/museum7.jpg",
        caption: "☀️ 🌺 ❤️",
        zoom: 1.85,
        pos: "48% 42%"
      },
      {
        url: "assets/photos/photo3.jpg",
        caption: "💍 💝 ✨",
        zoom: 1.25,
        pos: "50% 30%"
      }
    ],
    closingMessage: "Happy Birthday, my soulmate! 💑🍥 Every moment with you is magical 🎀. I'm SO lucky to have you in my life! Wishing you endless love, joy, and happiness today and always! 💗",
    replayButtonText: "Experience Again ↺ ✨"
  }
};
