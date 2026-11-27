# 🎂 Interactive Birthday Website for Her ✨

A scrapbook / Y2K collage-style digital birthday card experience built with pure HTML5, CSS3, and vanilla JavaScript (no build step, no npm, no bundlers). It works smoothly on mobile devices and desktops, and can be hosted completely free on **Netlify** or **GitHub Pages**.

---

## 📸 Overview of the Experience

1. **Screen 1: Unlock Screen** — Striped lavender/yellow background, cute scalloped photo frame, cat wizard sticker, and an interactive numeric phone-lock keypad where she enters her 4-digit passcode.
2. **Screen 2: "Surprise?" Screen** — Peeking white cat over a purple-bordered cream sign. Tapping "YES" moves forward; tapping "NO" triggers a funny angry panda & sad bear mini-modal with a shrinking "NO" button!
3. **Screen 3: Happy Birthday Screen** — Bunting banner across the top, cutout photo with wavy outline and party hat, balloons held by a halftone hand, disco ball, ransom-note cutout letter title (`HAPPY BIRTHDAY`), and colorful confetti.
4. **Screen 4: Blow & Make a Wish** — Halftone birthday cake with red drip frosting, star candies, and a red striped candle. Features real microphone blow-detection (Web Audio API) plus a direct tap fallback to extinguish the flame with smoke puffs and celebration.
5. **Screen 5: "Select Any Gift"** — Ribbon banner with 3 interactive wobbling red gift boxes. Picking one unwraps a personalized romantic gift bonus message.
6. **Screen 6: Calendar ("It's Your Day")** — Purple grid background, "it's your dayyy" sticky note, calendar month view with a hand-drawn animated red heart circling her birthday, heart sunglasses sticker, and a vertical film strip with two photos.
7. **Screen 7: Wax-Sealed Envelope** — Cream envelope with a gold wax seal. Tapping the seal cracks it open with a sound effect and slides open the letter.
8. **Screen 8: Love Letter** — Gingham-framed photo with ribbon bow and a handwritten red typewriter-style love letter that types out line by line.
9. **Screen 9: "Museum of Us" Gallery** — Floating drifting polaroids with parallax motion on tilt/mouse. Tapping any polaroid opens a full lightbox modal with captions. Ends with a heartfelt closing message and a replay button.

---

## 📁 Project Structure

```text
├── index.html              # Main HTML markup for all 9 screens
├── css/
│   └── style.css           # Scrapbook Y2K styles, animations, responsive layout
├── js/
│   ├── config.js           # 🌟 EVERYTHING editable is in this single file!
│   └── app.js              # Screen manager, audio, mic blowing, confetti, animations
├── assets/
│   ├── photos/             # Her photos & couple polaroids (photo1.jpg - photo10.jpg, cutout.png)
│   ├── stickers/           # Halftone cats, balloons, cake, disco ball, wax seal SVGs/PNGs
│   └── audio/              # Background song (song.mp3 / song.wav)
└── README.md               # Customization and deployment guide
```

---

## ⚙️ How to Personalize Everything (in `js/config.js`)

You **never need to edit `index.html`**. Open `js/config.js` in any text editor to customize all details:

### 1. Her Name & Birthday Details
```javascript
name: "Sarah",                 // Her name
birthdayDate: "24 November",   // e.g. "24 November" or "18 June"
dayNumber: 24,                 // Day number for the calendar
dayBeforeNumber: 23,           // Day before for the calendar
monthName: "NOVEMBER",         // Month name capitalized
```

### 2. Changing the Passcode
```javascript
passcode: "2411",              // 4-digit code (e.g. DDMM like her birthday)
passcodeHint: "Hint: Her birthday in DDMM format 🎈",
wrongPasscodeMessages: [
  "Oops! Nice try, silly! 🙈",
  "Hmm... not quite! Think of a special date! 💖"
],
```

### 3. Background Music
Place her favorite song in `assets/song.mp3` or `assets/audio/song.mp3`:
```javascript
music: {
  src: "assets/song.mp3",
  title: "Our Song",
  volume: 0.55,
  autoPlayOnFirstTap: true     // Automatically starts playing smoothly on her first tap
}
```

### 4. Customizing the Love Letter (Screen 8)
Edit the array of lines in `screen8.letterLines`:
```javascript
letterLines: [
  "My dearest,",
  "From the first day we met, my world became a thousand times softer and brighter.",
  "Your laugh is my absolute favorite melody, and your happiness is my forever priority.",
  "Thank you for being my biggest cheerleader, my quiet comfort, and my favorite adventure.",
  "I love every little thing about you—your kindness, your smile, and your beautiful soul.",
  "I hope this year brings you all the pure magic and joy you so genuinely deserve.",
  "Happy Birthday, my love. Forever yours ❤️"
]
```

### 5. Customizing the Gift Boxes (Screen 5)
```javascript
gifts: [
  {
    id: 1,
    title: "Gift #1",
    bonusMessage: "A lifetime supply of warm hugs, forehead kisses & back rubs 🤗💕"
  },
  {
    id: 2,
    title: "Gift #2",
    bonusMessage: "Unlimited midnight ice cream runs & coffee date vouchers ☕🍦"
  },
  {
    id: 3,
    title: "Gift #3",
    bonusMessage: "My entire heart, forever unconditionally yours 💖🔒"
  }
]
```

### 6. Museum Gallery Captions (Screen 9)
```javascript
photos: [
  { url: "assets/photos/photo1.jpg", caption: "First coffee date ☕ Where all our laughter began!" },
  { url: "assets/photos/photo2.jpg", caption: "Sunny picnic afternoons with you 🧺" },
  // ... add or customize captions for all 10 photos
]
```

---

## 📷 Swapping Photos

Place your actual photos into the `assets/photos/` folder:

| Filename | Where it appears | Recommended Format |
| :--- | :--- | :--- |
| `photo1.jpg` | Screen 1 circular frame & Gallery | Square or portrait photo |
| `photo2.jpg` | Screen 6 film strip & Gallery | 4:3 or square photo |
| `photo3.jpg` | Screen 6 film strip & Gallery | 4:3 or square photo |
| `photo4.jpg` | Screen 8 love letter & Gallery | Portrait photo |
| `photo5.jpg` – `photo10.jpg` | Screen 9 "Museum of Us" Gallery | Any orientation / memories |
| `cutout.png` | Screen 3 Happy Birthday centerpiece | **Transparent background PNG** |

> [!TIP]
> **How to create `cutout.png` easily:**
> - On an iPhone: Open any photo in the Photos app, tap and hold on her or the two of you until a shimmering outline appears, tap **Share** > **Save Image** as a PNG with transparent background.
> - Or use free tools like [remove.bg](https://www.remove.bg/) or Canva to remove the background in 5 seconds.

---

## 🎨 Swapping Stickers

All stickers are stored in `assets/stickers/`:
- If you have your own halftone PNG stickers, replace the corresponding file in `assets/stickers/` with transparent PNGs (e.g. `cat-wizard.svg`, `cake.svg`, `gift-box-1.svg`).
- The project comes pre-packaged with complete, high-quality vector SVG stickers that look charming and playful out-of-the-box.

---

## 🚀 How to Deploy Completely Free

### Method 1: Netlify Drop (Easiest — 30 seconds!)
1. Go to [app.netlify.com/drop](https://app.netlify.com/drop) (free Netlify account).
2. Drag and drop the entire project folder directly into the browser window.
3. Netlify will deploy it instantly and give you a live URL (e.g., `https://romantic-birthday-sarah.netlify.app`).
4. You can change the subdomain in **Site settings** > **Change site name**.

### Method 2: GitHub Pages (Free forever)
1. Create a new repository on [GitHub](https://github.com/) (e.g. `birthday-card`).
2. Push your files or upload them via the GitHub website.
3. In your repository, go to **Settings** > **Pages**.
4. Under **Build and deployment** > **Branch**, select `main` (or `master`) and `/root`, then click **Save**.
5. Your website will be live at `https://<your-username>.github.io/<repo-name>/`.

---

## 💻 Local Testing

You can preview the card on your computer:
- With Python:
  ```bash
  python -m http.server 8000
  ```
  Then open `http://localhost:8000` in your browser.
- With Node:
  ```bash
  npx serve .
  ```
- Or simply double-click `index.html` to open it in Chrome, Safari, or Edge.
