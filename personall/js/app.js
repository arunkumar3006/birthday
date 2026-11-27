/**
 * ==========================================================================
 * 🎂 BIRTHDAY WEBSITE INTERACTIVE LOGIC (app.js)
 * Scrapbook / Y2K Experience — Mobile-First Digital Birthday Card
 * ==========================================================================
 */

(function () {
  'use strict';

  // Read configuration or create safe defaults
  const CFG = window.BIRTHDAY_CONFIG || {};

  // DOM Elements
  const stage = document.getElementById('mobile-stage');
  const screens = document.querySelectorAll('.screen');
  const audioBtn = document.getElementById('audio-toggle-btn');
  const bgAudio = document.getElementById('bg-audio');

  // Canvases
  const sparklesCanvas = document.getElementById('sparkles-canvas');
  const confettiCanvas = document.getElementById('confetti-canvas');
  const sCtx = sparklesCanvas.getContext('2d');
  const cCtx = confettiCanvas.getContext('2d');

  // Global State
  let currentScreen = 1;
  let enteredPasscode = '';
  let audioStarted = false;
  let isAudioPlaying = false;
  let candleBlown = false;
  let micStream = null;
  let audioContext = null;
  let analyser = null;
  let micAnimationId = null;
  let letterTyped = false;
  let noClickCount = 0;

  // ==========================================================================
  // 1. SOUND SYSTEM & SYNTHESIZER (Fallback Chime Music Box)
  // ==========================================================================
  let synthCtx = null;

  function initSynthContext() {
    if (!synthCtx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        synthCtx = new AudioCtx();
      }
    }
    if (synthCtx && synthCtx.state === 'suspended') {
      synthCtx.resume();
    }
  }

  function playTone(freq, duration = 0.4, type = 'sine', gainVal = 0.15) {
    initSynthContext();
    if (!synthCtx) return;
    try {
      const osc = synthCtx.createOscillator();
      const gain = synthCtx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, synthCtx.currentTime);
      gain.gain.setValueAtTime(gainVal, synthCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, synthCtx.currentTime + duration);
      osc.connect(gain);
      gain.connect(synthCtx.destination);
      osc.start();
      osc.stop(synthCtx.currentTime + duration);
    } catch (e) {
      // Audio fallback fail safe
    }
  }

  function playChime() {
    playTone(523.25, 0.4, 'sine', 0.12);
    setTimeout(() => playTone(659.25, 0.4, 'sine', 0.12), 100);
    setTimeout(() => playTone(783.99, 0.5, 'sine', 0.15), 200);
  }

  function playCrackSound() {
    playTone(150, 0.1, 'triangle', 0.2);
    setTimeout(() => playTone(300, 0.15, 'sine', 0.15), 50);
  }

  function playErrorSound() {
    playTone(220, 0.15, 'sawtooth', 0.1);
    setTimeout(() => playTone(180, 0.25, 'sawtooth', 0.12), 120);
  }

  // ==========================================================================
  // CUTE & INTERACTIVE EMOJI SYSTEM
  // ==========================================================================
  const cuteFloatingParticles = ['💖', '✨', '🎀', '🧸', '🍓', '🫧', '🌸', '🍰', '💕', '⭐'];

  function spawnFloatingEmojiParticle(x, y, customEmoji = null) {
    const p = document.createElement('div');
    p.className = 'floating-tap-heart';
    p.textContent = customEmoji || cuteFloatingParticles[Math.floor(Math.random() * cuteFloatingParticles.length)];
    p.style.left = `${x}px`;
    p.style.top = `${y}px`;
    const randX = (Math.random() - 0.5) * 60;
    const randRot = (Math.random() - 0.5) * 40;
    p.style.setProperty('--rand-x', `${randX}px`);
    p.style.setProperty('--rand-rot', `${randRot}deg`);

    stage.appendChild(p);
    setTimeout(() => p.remove(), 1250);
  }

  function setupGlobalTapInteraction() {
    stage.addEventListener('click', (e) => {
      // Avoid spawning clutter on keypad buttons or audio control
      if (e.target.closest('#audio-toggle-btn') || e.target.closest('.key-btn')) return;
      const rect = stage.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      spawnFloatingEmojiParticle(x, y);
    });

    // Make the couple photo frame clickable for romantic celebrations
    const photoBox = document.getElementById('scalloped-photo-box');
    if (photoBox) {
      photoBox.addEventListener('click', (e) => {
        e.stopPropagation();
        playChime();
        const rect = photoBox.getBoundingClientRect();
        const stageRect = stage.getBoundingClientRect();
        const cx = rect.left - stageRect.left + rect.width / 2;
        const cy = rect.top - stageRect.top + rect.height / 2;
        for (let i = 0; i < 6; i++) {
          setTimeout(() => {
            spawnFloatingEmojiParticle(cx + (Math.random() - 0.5) * 50, cy + (Math.random() - 0.5) * 50, '💖');
          }, i * 65);
        }
      });
    }
  }

  // Safely wrap text-node emojis in interactive bouncy spans (ignoring SVG, scripts, buttons)
  function makeEmojisInteractive(container) {
    if (!container) return;
    try {
      const emojiRegex = /(\p{Extended_Pictographic}|\p{Emoji_Presentation})/gu;
      const walker = document.createTreeWalker(container, NodeFilter.SHOW_TEXT, null, false);
      const textNodes = [];
      while (walker.nextNode()) {
        const node = walker.currentNode;
        const parent = node.parentNode;
        if (!parent) continue;

        // CRITICAL: Ignore SVG elements, scripts, styles, buttons, and already-wrapped emojis
        if (
          (parent.closest && parent.closest('svg')) ||
          parent.ownerSVGElement ||
          parent.tagName === 'svg' ||
          parent.tagName === 'text' ||
          parent.tagName === 'textPath' ||
          parent.tagName === 'SCRIPT' ||
          parent.tagName === 'STYLE' ||
          (parent.classList && (parent.classList.contains('cute-emoji') || parent.classList.contains('key-btn') || parent.classList.contains('key-label')))
        ) {
          continue;
        }

        if (node.nodeValue && node.nodeValue.match(emojiRegex)) {
          textNodes.push(node);
        }
      }

      textNodes.forEach((node) => {
        try {
          const parent = node.parentNode;
          if (!parent) return;
          if ((parent.closest && parent.closest('svg')) || parent.ownerSVGElement) return;

          const frag = document.createDocumentFragment();
          const parts = node.nodeValue.split(emojiRegex);
          parts.forEach((part) => {
            if (part && part.match(emojiRegex)) {
              const span = document.createElement('span');
              span.className = 'cute-emoji';
              span.textContent = part;
              span.setAttribute('role', 'button');
              span.setAttribute('tabindex', '0');
              span.addEventListener('click', (e) => {
                e.stopPropagation();
                playTone(880 + Math.random() * 200, 0.12, 'sine', 0.12);
                span.classList.remove('emoji-pop');
                void span.offsetWidth;
                span.classList.add('emoji-pop');
                const rect = span.getBoundingClientRect();
                const stageRect = stage.getBoundingClientRect();
                spawnFloatingEmojiParticle(rect.left - stageRect.left + rect.width / 2, rect.top - stageRect.top, part);
              });
              frag.appendChild(span);
            } else if (part && part.length > 0) {
              frag.appendChild(document.createTextNode(part));
            }
          });
          parent.replaceChild(frag, node);
        } catch (innerErr) {
          // Ignore safely
        }
      });
    } catch (err) {
      console.warn('makeEmojisInteractive bypassed:', err);
    }
  }

  function setupBackgroundAudio() {
    if (CFG.music && CFG.music.src) {
      bgAudio.src = encodeURI(CFG.music.src);
      bgAudio.volume = CFG.music.volume || 0.5;
      if (typeof CFG.music.startTime === 'number' && CFG.music.startTime > 0) {
        bgAudio.addEventListener('loadedmetadata', () => {
          if (!audioStarted && bgAudio.currentTime < CFG.music.startTime) {
            try { bgAudio.currentTime = CFG.music.startTime; } catch (e) {}
          }
        }, { once: true });
      }
    }

    const startAudioOnGesture = () => {
      initSynthContext();
      if (!audioStarted && CFG.music && CFG.music.autoPlayOnFirstTap) {
        audioStarted = true;
        if (typeof CFG.music.startTime === 'number' && bgAudio.currentTime < CFG.music.startTime) {
          try { bgAudio.currentTime = CFG.music.startTime; } catch (e) {}
        }
        bgAudio.play().then(() => {
          isAudioPlaying = true;
          audioBtn.classList.add('playing');
        }).catch(() => {
          // If browser policy blocks, user can tap the music button
          isAudioPlaying = false;
        });
      }
      window.removeEventListener('click', startAudioOnGesture);
      window.removeEventListener('touchstart', startAudioOnGesture);
    };

    window.addEventListener('click', startAudioOnGesture, { passive: true });
    window.addEventListener('touchstart', startAudioOnGesture, { passive: true });

    audioBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      initSynthContext();
      if (!bgAudio.src || bgAudio.src === '') {
        // Play cute ambient chime
        playChime();
        return;
      }
      if (bgAudio.paused) {
        bgAudio.play().then(() => {
          isAudioPlaying = true;
          audioBtn.classList.add('playing');
        }).catch(() => {});
      } else {
        bgAudio.pause();
        isAudioPlaying = false;
        audioBtn.classList.remove('playing');
      }
    });
  }

  // ==========================================================================
  // 2. CANVAS SPARKLES & CONFETTI ENGINE
  // ==========================================================================
  let sparkles = [];
  let confettiParticles = [];

  function resizeCanvases() {
    const rect = stage.getBoundingClientRect();
    sparklesCanvas.width = rect.width;
    sparklesCanvas.height = rect.height;
    confettiCanvas.width = rect.width;
    confettiCanvas.height = rect.height;
  }

  function initSparkles() {
    sparkles = [];
    const count = 28;
    for (let i = 0; i < count; i++) {
      sparkles.push({
        x: Math.random() * sparklesCanvas.width,
        y: Math.random() * sparklesCanvas.height,
        size: Math.random() * 3 + 2,
        opacity: Math.random(),
        speed: Math.random() * 0.02 + 0.008,
        growing: Math.random() > 0.5,
        color: ['#fde047', '#e9d5ff', '#f472b6', '#ffffff'][Math.floor(Math.random() * 4)]
      });
    }
  }

  function drawSparkleStar(ctx, cx, cy, spikes, outerRadius, innerRadius, color, alpha) {
    let rot = Math.PI / 2 * 3;
    let x = cx;
    let y = cy;
    const step = Math.PI / spikes;

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(cx, cy - outerRadius);
    for (let i = 0; i < spikes; i++) {
      x = cx + Math.cos(rot) * outerRadius;
      y = cy + Math.sin(rot) * outerRadius;
      ctx.lineTo(x, y);
      rot += step;

      x = cx + Math.cos(rot) * innerRadius;
      y = cy + Math.sin(rot) * innerRadius;
      ctx.lineTo(x, y);
      rot += step;
    }
    ctx.lineTo(cx, cy - outerRadius);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
    ctx.fill();
    ctx.restore();
  }

  function animateSparkles() {
    sCtx.clearRect(0, 0, sparklesCanvas.width, sparklesCanvas.height);
    sparkles.forEach((s) => {
      if (s.growing) {
        s.opacity += s.speed;
        if (s.opacity >= 0.85) s.growing = false;
      } else {
        s.opacity -= s.speed;
        if (s.opacity <= 0.1) {
          s.growing = true;
          s.x = Math.random() * sparklesCanvas.width;
          s.y = Math.random() * sparklesCanvas.height;
        }
      }
      drawSparkleStar(sCtx, s.x, s.y, 4, s.size * 2, s.size * 0.6, s.color, s.opacity);
    });
    requestAnimationFrame(animateSparkles);
  }

  function launchConfetti(durationMs = 2500, count = 70) {
    const colors = ['#ef4444', '#fde047', '#a855f7', '#3b82f6', '#ec4899', '#10b981'];
    const width = confettiCanvas.width;
    for (let i = 0; i < count; i++) {
      confettiParticles.push({
        x: width * 0.5 + (Math.random() - 0.5) * 120,
        y: confettiCanvas.height * 0.35,
        vx: (Math.random() - 0.5) * 12,
        vy: -Math.random() * 12 - 4,
        size: Math.random() * 8 + 5,
        color: colors[Math.floor(Math.random() * colors.length)],
        rotation: Math.random() * 360,
        rotSpeed: (Math.random() - 0.5) * 10,
        gravity: 0.35,
        opacity: 1,
        life: 0,
        maxLife: Math.random() * 80 + 70
      });
    }
  }

  function animateConfetti() {
    cCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
    for (let i = confettiParticles.length - 1; i >= 0; i--) {
      const p = confettiParticles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += p.gravity;
      p.rotation += p.rotSpeed;
      p.life++;
      p.opacity = 1 - p.life / p.maxLife;

      if (p.life >= p.maxLife || p.y > confettiCanvas.height) {
        confettiParticles.splice(i, 1);
        continue;
      }

      cCtx.save();
      cCtx.translate(p.x, p.y);
      cCtx.rotate((p.rotation * Math.PI) / 180);
      cCtx.fillStyle = p.color;
      cCtx.globalAlpha = Math.max(0, p.opacity);
      cCtx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
      cCtx.restore();
    }
    requestAnimationFrame(animateConfetti);
  }

  // ==========================================================================
  // 3. SCREEN NAVIGATION & ROUTING
  // ==========================================================================
  function goToScreen(targetScreenNum) {
    const currentEl = document.querySelector(`.screen[data-screen="${currentScreen}"]`);
    const nextEl = document.querySelector(`.screen[data-screen="${targetScreenNum}"]`);

    if (!nextEl) return;

    if (currentEl) {
      currentEl.classList.remove('active');
    }

    currentScreen = targetScreenNum;
    nextEl.classList.add('active');
    nextEl.scrollTop = 0;

    // Trigger Screen-specific entrance actions
    handleScreenEntrance(targetScreenNum);
  }

  function handleScreenEntrance(screenNum) {
    if (screenNum === 3) {
      // Confetti celebration on entering Happy Birthday screen!
      playChime();
      launchConfetti(3000, 80);
    } else if (screenNum === 4) {
      initCandleInteraction();
    } else if (screenNum === 5) {
      renderGiftBoxes();
    } else if (screenNum === 8) {
      startLoveLetterTypewriter();
    } else if (screenNum === 9) {
      launchConfetti(2000, 60);
    }
  }

  // Set up all static Back / Next buttons
  function setupNavigationLinks() {
    document.querySelectorAll('.nav-link').forEach((link) => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        const target = parseInt(link.getAttribute('data-goto'), 10);
        if (!isNaN(target)) {
          playTone(600, 0.1, 'sine', 0.08);
          goToScreen(target);
        }
      });
    });
  }

  // ==========================================================================
  // 4. SCREEN 1: UNLOCK & PASSCODE LOGIC (Ultra-Interactive Keypad)
  // ==========================================================================
  function setupPasscodeScreen() {
    const pinDots = document.querySelectorAll('.passcode-slot, .pin-dot');
    const feedback = document.getElementById('unlock-feedback');
    const keypadCard = document.getElementById('keypad-card') || document.querySelector('.keypad-card');
    const catSticker = document.getElementById('cfg-unlock-cat');
    const catBubble = document.getElementById('cat-reaction-bubble');
    let bubbleTimeout = null;

    const keyFrequencies = {
      '1': 523.25, // C5
      '2': 587.33, // D5
      '3': 659.25, // E5
      '4': 698.46, // F5
      '5': 783.99, // G5
      '6': 880.00, // A5
      '7': 987.77, // B5
      '8': 1046.50, // C6
      '9': 1174.66, // D6
      '0': 659.25  // E5
    };

    const catReactions = ['(˶˃ ᵕ ˂˶)', '💖', '(｡♥‿♥｡)', '✨', '૮ ˶ᵔ ᵕ ᵔ˶ ა', '🎀', '( ˘ ³˘)♥', '🍓', '🧸', '🌸', '🐾'];

    function triggerCatReaction(type = 'press') {
      if (!catSticker) return;
      const isCuteSticker = catSticker.tagName === 'CUTE-STICKER';
      if (type === 'press') {
        const emoji = catReactions[Math.floor(Math.random() * catReactions.length)];
        if (isCuteSticker) {
          if (typeof catSticker.mood === 'function') catSticker.mood('joy', 350);
          if (typeof catSticker.say === 'function') catSticker.say(emoji);
        } else if (catBubble) {
          catBubble.textContent = emoji;
          catBubble.classList.add('show');
          clearTimeout(bubbleTimeout);
          bubbleTimeout = setTimeout(() => catBubble.classList.remove('show'), 650);
        }
        const tilt = (Math.random() - 0.5) * 14;
        catSticker.style.transform = `scale(1.12) rotate(${tilt}deg)`;
        setTimeout(() => {
          catSticker.style.transform = '';
        }, 180);
      } else if (type === 'error') {
        if (isCuteSticker && typeof catSticker.say === 'function') {
          catSticker.say('😿 nope!');
        } else if (catBubble) {
          catBubble.textContent = '😿❓';
          catBubble.classList.add('show');
          clearTimeout(bubbleTimeout);
          bubbleTimeout = setTimeout(() => catBubble.classList.remove('show'), 1200);
        }
        catSticker.style.transform = 'scale(0.92) rotate(-10deg)';
        setTimeout(() => {
          catSticker.style.transform = '';
        }, 400);
      } else if (type === 'success') {
        if (isCuteSticker) {
          if (typeof catSticker.poke === 'function') catSticker.poke();
          if (typeof catSticker.say === 'function') catSticker.say('yay!! 😻🎉');
        } else if (catBubble) {
          catBubble.textContent = '😻🎉';
          catBubble.classList.add('show');
        }
        catSticker.style.transform = 'scale(1.25) translateY(-14px)';
      }
    }

    function triggerBtnEffect(btn) {
      if (!btn) return;
      if (navigator.vibrate) {
        try { navigator.vibrate(18); } catch (e) {}
      }
      btn.classList.add('active-press');
      setTimeout(() => btn.classList.remove('active-press'), 140);

      // Add ripple
      const ripple = document.createElement('span');
      ripple.className = 'key-ripple-circle';
      const size = btn.clientWidth;
      ripple.style.width = ripple.style.height = `${size}px`;
      ripple.style.left = '0px';
      ripple.style.top = '0px';
      btn.appendChild(ripple);
      setTimeout(() => ripple.remove(), 380);
    }

    function updatePinDots() {
      pinDots.forEach((dot, index) => {
        if (index < enteredPasscode.length) {
          dot.classList.add('filled');
          dot.textContent = '★';
        } else {
          dot.classList.remove('filled');
          dot.classList.remove('error-dot');
          dot.classList.remove('error-slot');
          dot.textContent = '';
        }
      });
    }

    function checkPasscode() {
      const correctCode = CFG.passcode || '2811';
      if (enteredPasscode === correctCode) {
        feedback.style.color = '#059669';
        feedback.textContent = 'Unlocked! Here we go! 💕✨';
        triggerCatReaction('success');
        playChime();
        launchConfetti(2200, 60);

        setTimeout(() => {
          goToScreen(2);
          enteredPasscode = '';
          updatePinDots();
          feedback.textContent = '';
          if (catBubble) catBubble.classList.remove('show');
          if (catSticker) catSticker.style.transform = '';
        }, 650);
      } else {
        feedback.style.color = '#dc2626';
        const msgs = CFG.wrongPasscodeMessages || ['Oops! Try again silly! 🙈'];
        const randomMsg = msgs[Math.floor(Math.random() * msgs.length)];
        feedback.textContent = randomMsg;
        triggerCatReaction('error');
        playErrorSound();

        pinDots.forEach((d) => {
          d.classList.add('error-dot');
          d.classList.add('error-slot');
        });
        if (keypadCard) keypadCard.classList.add('shake');

        setTimeout(() => {
          if (keypadCard) keypadCard.classList.remove('shake');
          enteredPasscode = '';
          updatePinDots();
        }, 550);
      }
    }

    function handleKeyInput(key, btn) {
      if (btn) {
        triggerBtnEffect(btn);
        if (window.CuteStickers && typeof window.CuteStickers.burst === 'function') {
          const r = btn.getBoundingClientRect();
          window.CuteStickers.burst(r.left + r.width / 2, r.top + r.height / 2, ['💖', '✨', '🌸'], 4, 48);
        }
      }
      const freq = keyFrequencies[key] || 520;
      playTone(freq, 0.12, 'sine', 0.14);
      triggerCatReaction('press');

      if (enteredPasscode.length < 4) {
        enteredPasscode += key;
        updatePinDots();
        if (enteredPasscode.length === 4) {
          setTimeout(checkPasscode, 160);
        }
      }
    }

    document.querySelectorAll('.unlock-corner-sticker').forEach((el) => {
      let bTimer = null;
      let dragState = null;
      let posX = 0;
      let posY = 0;

      // Prevent native browser image ghost-drag
      const img = el.querySelector('img');
      if (img) img.setAttribute('draggable', 'false');

      function triggerStickerTap() {
        playTone(784, 0.12, 'sine', 0.12);
        setTimeout(() => playTone(987.77, 0.14, 'sine', 0.12), 65);
        el.classList.remove('corner-squish');
        void el.offsetWidth;
        el.classList.add('corner-squish');
        const bub = el.querySelector('.corner-bubble');
        if (bub) {
          bub.classList.add('show');
          clearTimeout(bTimer);
          bTimer = setTimeout(() => bub.classList.remove('show'), 1400);
        }
        if (window.CuteStickers && typeof window.CuteStickers.burst === 'function') {
          const r = el.getBoundingClientRect();
          window.CuteStickers.burst(r.left + r.width / 2, r.top + r.height / 2, ['💖', '✨', '🥰', '🌸'], 8, 85);
        }
      }

      el.addEventListener('pointerdown', (e) => {
        e.stopPropagation();
        dragState = {
          sx: e.clientX,
          sy: e.clientY,
          ox: posX,
          oy: posY,
          moved: false
        };
        try { el.setPointerCapture(e.pointerId); } catch (err) {}
      });

      el.addEventListener('pointermove', (e) => {
        if (!dragState) return;
        const dx = e.clientX - dragState.sx;
        const dy = e.clientY - dragState.sy;
        if (Math.hypot(dx, dy) > 5) {
          dragState.moved = true;
          el.classList.add('dragging');
        }
        if (!dragState.moved) return;

        // Keep sticker within stage bounds
        const stageRect = stage.getBoundingClientRect();
        const elRect = el.getBoundingClientRect();
        let nextX = dragState.ox + dx;
        let nextY = dragState.oy + dy;

        const minX = stageRect.left - (elRect.left - posX) + 4;
        const maxX = stageRect.right - (elRect.right - posX) - 4;
        const minY = stageRect.top - (elRect.top - posY) + 4;
        const maxY = stageRect.bottom - (elRect.bottom - posY) - 4;

        posX = Math.max(minX, Math.min(maxX, nextX));
        posY = Math.max(minY, Math.min(maxY, nextY));
        el.style.translate = `${posX}px ${posY}px`;
      });

      const endDrag = (e) => {
        if (!dragState) return;
        const wasMoved = dragState.moved;
        dragState = null;
        el.classList.remove('dragging');
        try { el.releasePointerCapture(e.pointerId); } catch (err) {}

        if (wasMoved) {
          // Cute landing plop + sparkle burst at new spot!
          playTone(620, 0.08, 'sine', 0.1);
          el.classList.remove('corner-squish');
          void el.offsetWidth;
          el.classList.add('corner-squish');
          if (window.CuteStickers && typeof window.CuteStickers.burst === 'function') {
            const r = el.getBoundingClientRect();
            window.CuteStickers.burst(r.left + r.width / 2, r.top + r.height / 2, ['✨', '💖', '⭐'], 6, 65);
          }
        } else {
          triggerStickerTap();
        }
      };

      el.addEventListener('pointerup', endDrag);
      el.addEventListener('pointercancel', endDrag);

      el.addEventListener('dblclick', (e) => {
        e.stopPropagation();
        playChime();
        if (img) {
          img.animate([
            { transform: 'rotate(0deg) scale(1)' },
            { transform: 'rotate(360deg) scale(1.22)', offset: 0.5 },
            { transform: 'rotate(720deg) scale(1)' }
          ], { duration: 800, easing: 'ease-in-out' });
        }
        if (window.CuteStickers && typeof window.CuteStickers.burst === 'function') {
          const r = el.getBoundingClientRect();
          window.CuteStickers.burst(r.left + r.width / 2, r.top + r.height / 2, ['💖', '🎉', '✨', '🌸', '🥰'], 14, 120);
        }
      });
    });

    function handleDeleteInput(btn) {
      if (btn) triggerBtnEffect(btn);
      playTone(340, 0.1, 'triangle', 0.1);
      triggerCatReaction('press');
      if (enteredPasscode.length > 0) {
        enteredPasscode = enteredPasscode.slice(0, -1);
        updatePinDots();
      }
    }

    function handleClearInput(btn) {
      if (btn) triggerBtnEffect(btn);
      playTone(400, 0.15, 'sine', 0.08);
      triggerCatReaction('press');
      enteredPasscode = '';
      updatePinDots();
      if (feedback) feedback.textContent = '';
    }

    // Delegated click & touch on the keypad container for instant response
    const keypadGrid = document.querySelector('.keypad-grid');
    if (keypadGrid) {
      keypadGrid.addEventListener('click', (e) => {
        const btn = e.target.closest('.key-btn');
        if (!btn) return;
        e.preventDefault();
        const key = btn.getAttribute('data-key');
        const action = btn.getAttribute('data-action');

        if (key !== null) {
          handleKeyInput(key, btn);
        } else if (action === 'delete') {
          handleDeleteInput(btn);
        } else if (action === 'clear') {
          handleClearInput(btn);
        }
      });
    }

    // Hardware Keyboard Listener for laptop / desktop users
    window.addEventListener('keydown', (e) => {
      if (currentScreen !== 1) return;
      let key = e.key;
      // Support Numpad keys (e.g. "Numpad1" -> "1")
      if (e.code && e.code.startsWith('Numpad') && e.code.length === 7) {
        key = e.code.replace('Numpad', '');
      }
      if (key >= '0' && key <= '9') {
        e.preventDefault();
        const btn = document.querySelector(`.key-btn[data-key="${key}"]`);
        handleKeyInput(key, btn);
      } else if (key === 'Backspace' || key === 'Delete') {
        e.preventDefault();
        const btn = document.querySelector('.key-btn[data-action="delete"]');
        handleDeleteInput(btn);
      } else if (key === 'Escape' || key.toLowerCase() === 'c') {
        e.preventDefault();
        const btn = document.querySelector('.key-btn[data-action="clear"]');
        handleClearInput(btn);
      }
    });
  }

  // ==========================================================================
  // 5. SCREEN 2: SURPRISE? & ANGRY PANDA MINI MODAL
  // ==========================================================================
  function setupSurpriseScreen() {
    const yesBtn = document.getElementById('btn-surprise-yes');
    const noBtn = document.getElementById('btn-surprise-no');
    const angryModal = document.getElementById('angry-modal');
    const tryAgainBtn = document.getElementById('btn-try-again');
    const tulipsWrap = document.getElementById('cat-tulips-wrap');
    const tulipsImg = document.getElementById('cfg-surprise-cat');
    const tulipsBubble = document.getElementById('cat-tulips-bubble');
    const gunTrigger = document.getElementById('cat-gun-trigger');
    const gunImg = document.getElementById('cfg-angry-duo');
    const gunFlash = document.getElementById('gun-muzzle-flash');
    const gunBubble = document.getElementById('gun-speech-bubble');

    const tulipLines = ['for u! 🌷💕', 'say yes please! 🥺', 'pretty tulips! 🌸', 'open your gift! 🎁'];
    let tulipIdx = 0;
    let tulipTimer = null;

    if (tulipsWrap && tulipsImg) {
      tulipsWrap.addEventListener('click', (e) => {
        e.stopPropagation();
        playTone(660, 0.1, 'sine', 0.12);
        setTimeout(() => playTone(880, 0.14, 'sine', 0.12), 65);
        tulipsImg.classList.remove('tulip-squish');
        void tulipsImg.offsetWidth;
        tulipsImg.classList.add('tulip-squish');
        if (tulipsBubble) {
          tulipsBubble.textContent = tulipLines[tulipIdx % tulipLines.length];
          tulipIdx++;
          tulipsBubble.classList.add('show');
          clearTimeout(tulipTimer);
          tulipTimer = setTimeout(() => tulipsBubble.classList.remove('show'), 1400);
        }
        if (window.CuteStickers && typeof window.CuteStickers.burst === 'function') {
          const r = tulipsImg.getBoundingClientRect();
          window.CuteStickers.burst(r.left + r.width / 2, r.top + r.height / 2, ['🌷', '💖', '✨', '🎀'], 10, 95);
        }
      });
    }

    const gunLines = ['PEW!! SAY YES! 💥', 'NO IS FORBIDDEN! 🔫', 'CLICK TRY AGAIN! 😤', 'BANG!! ❤️💥'];
    let gunIdx = 0;
    let gunBubbleTimer = null;

    function fireGunCat() {
      // Comic pew-bang sound
      playTone(420, 0.07, 'sawtooth', 0.14);
      setTimeout(() => playTone(160, 0.14, 'square', 0.15), 40);

      if (gunImg) {
        gunImg.classList.remove('gun-recoil');
        void gunImg.offsetWidth;
        gunImg.classList.add('gun-recoil');
      }
      if (gunFlash) {
        gunFlash.classList.remove('flash-pop');
        void gunFlash.offsetWidth;
        gunFlash.classList.add('flash-pop');
      }
      if (gunBubble) {
        gunBubble.textContent = gunLines[gunIdx % gunLines.length];
        gunIdx++;
        gunBubble.classList.add('show');
        clearTimeout(gunBubbleTimer);
        gunBubbleTimer = setTimeout(() => gunBubble.classList.remove('show'), 1300);
      }
      if (window.CuteStickers && typeof window.CuteStickers.burst === 'function' && gunImg) {
        const r = gunImg.getBoundingClientRect();
        window.CuteStickers.burst(r.left + r.width * 0.18, r.top + r.height * 0.55, ['💥', '❤️', '🔫', '💢', '💨'], 12, 130);
      }
    }

    if (gunTrigger) {
      gunTrigger.addEventListener('click', (e) => {
        e.stopPropagation();
        fireGunCat();
      });
    }

    yesBtn.addEventListener('click', () => {
      playChime();
      goToScreen(3);
    });

    noBtn.addEventListener('click', () => {
      playErrorSound();
      angryModal.classList.add('active');
      noClickCount++;

      // Make NO button progressively smaller & playful!
      const newScale = Math.max(0.65, 1 - noClickCount * 0.12);
      noBtn.style.transform = `scale(${newScale})`;

      setTimeout(fireGunCat, 180);
    });

    tryAgainBtn.addEventListener('click', () => {
      playTone(550, 0.1, 'sine', 0.1);
      angryModal.classList.remove('active');
    });
  }

  // ==========================================================================
  // 6. SCREEN 3: HAPPY BIRTHDAY INTERACTIVE PHOTO & SCENE
  // ==========================================================================
  function setupScreen3Interactivity() {
    // A. Interactive Musical Ransom Letters ("H-A-P-P-Y B-I-R-T-H-D-A-Y")
    const word1Container = document.getElementById('ransom-word-1');
    const word2Container = document.getElementById('ransom-word-2');
    const words = (CFG.screen3 && CFG.screen3.ransomWords) || ['HAPPY', 'BIRTHDAY'];

    // Musical scale for the 13 letters
    const letterNotes = [
      523.25, 587.33, 659.25, 698.46, 783.99, // H A P P Y (C5-G5)
      880.00, 987.77, 1046.50, 1174.66, 1318.51, 1396.91, 1567.98, 1760.00 // B I R T H D A Y (A5-A6)
    ];

    let noteIdx = 0;
    function createLetterTiles(word, container) {
      container.innerHTML = '';
      for (let i = 0; i < word.length; i++) {
        const span = document.createElement('span');
        span.className = 'ransom-letter';
        span.textContent = word[i];
        span.setAttribute('role', 'button');
        span.setAttribute('tabindex', '0');
        const pitch = letterNotes[noteIdx % letterNotes.length];
        noteIdx++;

        span.addEventListener('click', (e) => {
          e.stopPropagation();
          playTone(pitch, 0.22, 'sine', 0.16);
          span.classList.remove('pop-note');
          void span.offsetWidth;
          span.classList.add('pop-note');

          const rect = span.getBoundingClientRect();
          const stageRect = stage.getBoundingClientRect();
          const cx = rect.left - stageRect.left + rect.width / 2;
          const cy = rect.top - stageRect.top;
          spawnFloatingEmojiParticle(cx, cy, ['⭐', '✨', '🎵', '🎶', '🎀'][Math.floor(Math.random() * 5)]);
        });

        container.appendChild(span);
      }
    }

    if (words[0]) createLetterTiles(words[0], word1Container);
    if (words[1]) createLetterTiles(words[1], word2Container);

    // B. Interactive Couple Photo Frame with 3D Parallax & Love Reactions
    const photoFrame = document.getElementById('couple-photo-frame');
    const loveBubble = document.getElementById('photo-love-bubble');
    const doubleTapHeart = document.getElementById('double-tap-heart');
    const partyHat = document.getElementById('cfg-party-hat');
    const balloons = document.getElementById('cfg-balloons');
    const disco = document.getElementById('cfg-disco');

    const loveNotes = [
      "Happy Birthday my princess! 👑💖",
      "(˶˃ ᵕ ˂˶) 💕 The prettiest birthday girl!",
      "Forever grateful for you 🌸✨",
      "Cutest smile in the universe ₊˚⊹♡",
      "( ˘ ³˘)♥ Mwah! Happy Birthday!",
      "My favourite person forever 🧸💕",
      "You make every single day better ✨🥰",
      "May all your wishes come true 🎂✨"
    ];
    let loveNoteIdx = 0;
    let lastTapTime = 0;
    let hatOnLeft = true;

    if (photoFrame) {
      // 3D Tilt on Pointer / Mouse Move
      photoFrame.addEventListener('mousemove', (e) => {
        const rect = photoFrame.getBoundingClientRect();
        const relX = (e.clientX - rect.left) / rect.width - 0.5;
        const relY = (e.clientY - rect.top) / rect.height - 0.5;
        photoFrame.style.transform = `perspective(600px) rotateY(${relX * 16}deg) rotateX(${-relY * 16}deg) scale(1.04)`;
      });

      photoFrame.addEventListener('mouseleave', () => {
        photoFrame.style.transform = '';
      });

      // Tap / Click & Double Tap Handling
      photoFrame.addEventListener('click', (e) => {
        e.stopPropagation();
        const now = Date.now();
        const isDoubleTap = (now - lastTapTime) < 320;
        lastTapTime = now;

        // Play romantic chord
        playTone(523.25, 0.15, 'sine', 0.12);
        setTimeout(() => playTone(659.25, 0.18, 'sine', 0.14), 60);
        setTimeout(() => playTone(783.99, 0.22, 'sine', 0.16), 120);

        // Heart pulse on photo frame
        photoFrame.classList.remove('heart-pop');
        void photoFrame.offsetWidth;
        photoFrame.classList.add('heart-pop');

        // Cycle love note message in the bubble
        loveNoteIdx = (loveNoteIdx + 1) % loveNotes.length;
        if (loveBubble) {
          loveBubble.textContent = loveNotes[loveNoteIdx];
          loveBubble.classList.remove('bubble-pop');
          void loveBubble.offsetWidth;
          loveBubble.classList.add('bubble-pop');
        }

        // Spawn a burst of hearts from tap position
        const stageRect = stage.getBoundingClientRect();
        const tapX = e.clientX - stageRect.left;
        const tapY = e.clientY - stageRect.top;
        const emojis = ['💖', '💕', '✨', '🥰', '🌸', '🎀'];
        for (let i = 0; i < 7; i++) {
          setTimeout(() => {
            const rx = tapX + (Math.random() - 0.5) * 50;
            const ry = tapY + (Math.random() - 0.5) * 40;
            spawnFloatingEmojiParticle(rx, ry, emojis[Math.floor(Math.random() * emojis.length)]);
          }, i * 45);
        }

        // Mini confetti shower
        launchConfetti(1500, 25);

        // Handle double tap big glowing heart
        if (isDoubleTap && doubleTapHeart) {
          playTone(880, 0.25, 'sine', 0.18);
          doubleTapHeart.classList.remove('show-heart');
          void doubleTapHeart.offsetWidth;
          doubleTapHeart.classList.add('show-heart');
        }
      });
    }

    // C. Interactive Party Hat: Tapping switches between his head and her head!
    if (partyHat) {
      partyHat.addEventListener('click', (e) => {
        e.stopPropagation();
        hatOnLeft = !hatOnLeft;

        // Play playful hopping sound
        playTone(740, 0.1, 'sine', 0.14);
        setTimeout(() => playTone(1100, 0.2, 'sine', 0.18), 70);

        if (hatOnLeft) {
          partyHat.classList.remove('hat-right');
          partyHat.classList.add('hat-left');
          partyHat.style.setProperty('--hat-rot', '-12deg');
          if (loveBubble) {
            loveBubble.textContent = "Party hat looks so cute on you! 👑🎉";
            loveBubble.classList.remove('bubble-pop');
            void loveBubble.offsetWidth;
            loveBubble.classList.add('bubble-pop');
          }
        } else {
          partyHat.classList.remove('hat-left');
          partyHat.classList.add('hat-right');
          partyHat.style.setProperty('--hat-rot', '14deg');
          if (loveBubble) {
            loveBubble.textContent = "Birthday Queen mode! 🎀✨ (˶˃ ᵕ ˂˶)";
            loveBubble.classList.remove('bubble-pop');
            void loveBubble.offsetWidth;
            loveBubble.classList.add('bubble-pop');
          }
        }

        partyHat.classList.remove('hat-wiggle');
        void partyHat.offsetWidth;
        partyHat.classList.add('hat-wiggle');

        const rect = partyHat.getBoundingClientRect();
        const stageRect = stage.getBoundingClientRect();
        spawnFloatingEmojiParticle(rect.left - stageRect.left + rect.width / 2, rect.top - stageRect.top, '⭐');
      });
    }

    // D. Interactive Balloons: Tap to bob and float
    if (balloons) {
      balloons.addEventListener('click', (e) => {
        e.stopPropagation();
        playTone(440, 0.1, 'sine', 0.12);
        setTimeout(() => playTone(554.37, 0.1, 'sine', 0.12), 70);
        setTimeout(() => playTone(659.25, 0.18, 'sine', 0.15), 140);

        balloons.classList.remove('bounce');
        void balloons.offsetWidth;
        balloons.classList.add('bounce');

        const rect = balloons.getBoundingClientRect();
        const stageRect = stage.getBoundingClientRect();
        spawnFloatingEmojiParticle(rect.left - stageRect.left + rect.width * 0.6, rect.top - stageRect.top + 20, '🎈');
        spawnFloatingEmojiParticle(rect.left - stageRect.left + rect.width * 0.4, rect.top - stageRect.top + 50, '✨');
      });
    }

    // E. Interactive Disco Ball: Tap to spin fast and shower sparkles
    if (disco) {
      disco.addEventListener('click', (e) => {
        e.stopPropagation();
        [659.25, 830.61, 987.77, 1318.51].forEach((freq, idx) => {
          setTimeout(() => playTone(freq, 0.25, 'sine', 0.12), idx * 50);
        });

        disco.classList.remove('spin-fast');
        void disco.offsetWidth;
        disco.classList.add('spin-fast');

        launchConfetti(2000, 45);

        const rect = disco.getBoundingClientRect();
        const stageRect = stage.getBoundingClientRect();
        spawnFloatingEmojiParticle(rect.left - stageRect.left + rect.width / 2, rect.top - stageRect.top + 40, '🪩');
        spawnFloatingEmojiParticle(rect.left - stageRect.left + rect.width / 2, rect.top - stageRect.top + 20, '✨');
      });
    }

    // F. Interactive Cats on Screen 3 (Bouquet cat & Tulip cat)
    [
      { id: 'cfg-birthday-cat', emojis: ['🎂', '🌹', '💖', '✨', '🎀'] },
      { id: 'cfg-birthday-cat-left', emojis: ['💐', '🌸', '🌷', '💖', '✨'] }
    ].forEach(({ id, emojis }) => {
      const catEl = document.getElementById(id);
      if (catEl) {
        catEl.addEventListener('click', (e) => {
          e.stopPropagation();
          playTone(659.25, 0.1, 'sine', 0.12);
          setTimeout(() => playTone(880, 0.16, 'sine', 0.14), 70);
          catEl.animate([
            { transform: 'scale(1)' },
            { transform: 'scale(1.22, 0.85)', offset: 0.3 },
            { transform: 'scale(0.92, 1.15) translateY(-10px)', offset: 0.6 },
            { transform: 'scale(1)' }
          ], { duration: 480, easing: 'ease-out' });
          if (window.CuteStickers && typeof window.CuteStickers.burst === 'function') {
            const r = catEl.getBoundingClientRect();
            window.CuteStickers.burst(r.left + r.width / 2, r.top + r.height / 2, emojis, 10, 100);
          }
        });
      }
    });
  }

  // ==========================================================================
  // 7. SCREEN 4: BLOW AND MAKE A WISH (MIC + TAP FALLBACK)
  // ==========================================================================
  function initCandleInteraction() {
    candleBlown = false;
    const flame = document.getElementById('candle-flame');
    const smoke = document.getElementById('smoke-puff');
    const target = document.getElementById('candle-flame-target');
    const instructions = document.getElementById('cfg-wish-instructions');
    const micStatus = document.getElementById('mic-status-indicator');

    flame.classList.remove('blown-out');
    smoke.classList.remove('rise');

    function extinguishCandle() {
      if (candleBlown) return;
      candleBlown = true;

      flame.classList.add('blown-out');
      smoke.classList.add('rise');
      playChime();
      launchConfetti(3500, 90);

      instructions.textContent = (CFG.screen4 && CFG.screen4.blownSuccessMessage) ||
        'Your wish is safely made! ✨ (May all your dreams come true)';
      instructions.style.color = '#059669';

      if (micStatus) {
        micStatus.innerHTML = '<span>🕯️ Wish Granted!</span>';
        micStatus.style.background = '#d1fae5';
        micStatus.style.color = '#065f46';
      }

      // Stop mic listener
      stopMicListening();

      // Auto-advance to Screen 5 after celebration
      setTimeout(() => {
        goToScreen(5);
      }, 2200);
    }

    // Tap fallback (works on any device without microphone permissions)
    target.addEventListener('click', extinguishCandle);
    target.addEventListener('touchstart', extinguishCandle, { passive: true });

    // Interactive bouquet cat below the cake
    const wishCat = document.getElementById('cfg-wish-cat');
    if (wishCat && !wishCat.dataset.bound) {
      wishCat.dataset.bound = '1';
      wishCat.addEventListener('click', (e) => {
        e.stopPropagation();
        playTone(659.25, 0.1, 'sine', 0.12);
        setTimeout(() => playTone(880, 0.14, 'sine', 0.14), 65);
        wishCat.animate([
          { transform: 'scale(1)' },
          { transform: 'scale(1.2, 0.85)', offset: 0.3 },
          { transform: 'scale(0.92, 1.15) translateY(-10px)', offset: 0.6 },
          { transform: 'scale(1)' }
        ], { duration: 460, easing: 'ease-out' });
        if (window.CuteStickers && typeof window.CuteStickers.burst === 'function') {
          const r = wishCat.getBoundingClientRect();
          window.CuteStickers.burst(r.left + r.width / 2, r.top + r.height / 2, ['💐', '🌸', '🌷', '💖', '✨'], 10, 95);
        }
      });
    }

    // Microphone Blow Detection
    startMicListening(extinguishCandle);
  }

  function startMicListening(onBlowDetected) {
    if (candleBlown) return;
    const micStatus = document.getElementById('mic-status-indicator');

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      if (micStatus) micStatus.innerHTML = '<span>👉 Tap candle to blow!</span>';
      return;
    }

    navigator.mediaDevices.getUserMedia({ audio: true }).then((stream) => {
      micStream = stream;
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      audioContext = new AudioCtx();
      analyser = audioContext.createAnalyser();
      analyser.fftSize = 256;

      const source = audioContext.createMediaStreamSource(stream);
      source.connect(analyser);

      const bufferLength = analyser.frequencyBinCount;
      const dataArray = new Uint8Array(bufferLength);

      let blowFrames = 0;

      function checkAudioLevel() {
        if (candleBlown) return;
        analyser.getByteFrequencyData(dataArray);

        // Sum energy in lower frequencies typical of blowing noise
        let sum = 0;
        for (let i = 0; i < 30; i++) {
          sum += dataArray[i];
        }
        const avg = sum / 30;

        // If average volume exceeds blowing threshold
        if (avg > 55) {
          blowFrames++;
          if (blowFrames >= 3) {
            onBlowDetected();
            return;
          }
        } else {
          blowFrames = Math.max(0, blowFrames - 1);
        }

        micAnimationId = requestAnimationFrame(checkAudioLevel);
      }

      checkAudioLevel();
      if (micStatus) micStatus.innerHTML = '<span>🎙️ Blow into mic now!</span>';
    }).catch(() => {
      // User declined or permission denied: graceful fallback
      if (micStatus) {
        micStatus.innerHTML = '<span>👉 Tap the candle flame!</span>';
      }
    });
  }

  function stopMicListening() {
    if (micAnimationId) {
      cancelAnimationFrame(micAnimationId);
      micAnimationId = null;
    }
    if (micStream) {
      micStream.getTracks().forEach((track) => track.stop());
      micStream = null;
    }
    if (audioContext && audioContext.state !== 'closed') {
      audioContext.close().catch(() => {});
    }
  }

  // ==========================================================================
  // 8. SCREEN 5: "SELECT ANY GIFT" INTERACTION (Direct Navigation to Surprises)
  // ==========================================================================
  const openedGifts = new Set();
  let selectedGiftId = null;

  function renderGiftBoxes() {
    const giftRow = document.getElementById('gift-boxes-row');
    const revealCard = document.getElementById('gift-reveal-message');
    const gifts = (CFG.screen5 && CFG.screen5.gifts) || [];
    if (!giftRow) return;

    // Dynamically update next-link on Screen 5 to advance to next unvisited gift
    const s5Next = document.querySelector('#screen-gifts .next-link');
    if (s5Next) {
      if (!openedGifts.has(1)) s5Next.setAttribute('data-goto', '6');
      else if (!openedGifts.has(2)) s5Next.setAttribute('data-goto', '7');
      else if (!openedGifts.has(3)) s5Next.setAttribute('data-goto', '9');
      else s5Next.setAttribute('data-goto', '6');
    }

    giftRow.innerHTML = '';
    gifts.forEach((gift) => {
      const box = document.createElement('div');
      box.className = 'gift-box-item';
      box.setAttribute('data-id', gift.id);

      const isOpened = openedGifts.has(gift.id);
      const isSelected = selectedGiftId === gift.id;

      if (isSelected) {
        box.classList.add('selected');
      } else if (selectedGiftId !== null) {
        box.classList.add('unselected');
      }

      box.innerHTML = `
        <div class="gift-speech-bubble">${gift.id === 1 ? 'open me! 🎁' : gift.id === 2 ? 'pick me! 💖' : 'tap me! ✨'}</div>
        <img class="gift-box-img" src="assets/stickers/gift-pink-bow.png" alt="${gift.title}">
        <div class="gift-box-title">${gift.title}</div>
        <div class="gift-box-status">${isOpened ? '✓ Opened 💖' : 'Tap to open ✨'}</div>
      `;

      const bubble = box.querySelector('.gift-speech-bubble');
      const imgEl = box.querySelector('.gift-box-img');

      box.addEventListener('pointerenter', () => {
        if (bubble) bubble.classList.add('show');
      });
      box.addEventListener('pointerleave', () => {
        if (bubble) bubble.classList.remove('show');
      });

      box.addEventListener('click', (e) => {
        e.stopPropagation();
        selectedGiftId = gift.id;
        openedGifts.add(gift.id);

        playTone(523.25, 0.15, 'sine', 0.12);
        setTimeout(() => playTone(659.25, 0.18, 'sine', 0.14), 70);
        setTimeout(() => playTone(783.99, 0.25, 'sine', 0.16), 140);
        launchConfetti(2000, 50);

        if (imgEl) {
          imgEl.animate([
            { transform: 'scale(1)' },
            { transform: 'scale(1.25, 0.8)', offset: 0.3 },
            { transform: 'scale(0.9, 1.2) translateY(-14px)', offset: 0.6 },
            { transform: 'scale(1)' }
          ], { duration: 420, easing: 'ease-out' });
        }
        if (window.CuteStickers && typeof window.CuteStickers.burst === 'function') {
          const r = box.getBoundingClientRect();
          window.CuteStickers.burst(r.left + r.width / 2, r.top + r.height / 2, ['🎁', '💖', '✨', '🎀', '🌸'], 10, 105);
        }

        box.classList.add('selected');

        // Target destinations requested by user:
        // Gift 1 -> Screen 6 (Calendar)
        // Gift 2 -> Screen 7 (Envelope)
        // Gift 3 -> Screen 9 (Museum of US)
        const targetScreen = gift.targetScreen || (gift.id === 1 ? 6 : gift.id === 2 ? 7 : 9);

        setTimeout(() => {
          goToScreen(targetScreen);
        }, 420);
      });

      giftRow.appendChild(box);
    });

    // Keep revealCard hidden so only the 3 big gift boxes appear cleanly
    if (revealCard) {
      revealCard.innerHTML = '';
      revealCard.classList.remove('show');
    }
  }

  function setupGiftScreen() {
    renderGiftBoxes();
  }

  // ==========================================================================
  // 9. SCREEN 6: CALENDAR BUILDER (Opens 3-Photo Birthday Collage on Date 28)
  // ==========================================================================
  function buildCalendarGrid() {
    const daysGrid = document.getElementById('calendar-days-grid');
    const collageOverlay = document.getElementById('bday-collage-overlay');
    const collageCloseBtn = document.getElementById('collage-close-btn');
    if (!daysGrid) return;
    daysGrid.innerHTML = '';

    const bDay = CFG.dayNumber || 28;
    const bDayBefore = CFG.dayBeforeNumber || (bDay - 1);

    // November 2026 starts on Sunday (offset = 0)
    const firstDayOffset = 0;
    const totalDays = 30;

    for (let i = 0; i < firstDayOffset; i++) {
      const emptyCell = document.createElement('div');
      emptyCell.className = 'cal-day empty';
      daysGrid.appendChild(emptyCell);
    }

    for (let d = 1; d <= totalDays; d++) {
      const cell = document.createElement('div');
      cell.className = 'cal-day';

      if (d === bDay) {
        cell.classList.add('birthday-target');
        cell.setAttribute('role', 'button');
        cell.setAttribute('tabindex', '0');
        cell.setAttribute('title', 'Click me!');
        cell.innerHTML = `<span class="cal-day-num">${d}</span><span class="cal-click-me-badge">click me</span>`;

        const openCollage = (e) => {
          e.stopPropagation();
          playChime();
          launchConfetti(2200, 55);
          if (window.CuteStickers && typeof window.CuteStickers.burst === 'function') {
            const rect = cell.getBoundingClientRect();
            window.CuteStickers.burst(rect.left + rect.width / 2, rect.top + rect.height / 2, ['🎂', '💖', '✨', '🎉', '🌸'], 12, 110);
          }
          if (collageOverlay) collageOverlay.classList.add('active');
        };

        cell.addEventListener('click', openCollage);
        cell.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            openCollage(e);
          }
        });
      } else {
        cell.textContent = d;
        if (d === bDayBefore) {
          cell.classList.add('day-before');
        }
      }

      daysGrid.appendChild(cell);
    }

    if (collageCloseBtn && collageOverlay) {
      collageCloseBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        playTone(520, 0.1, 'sine', 0.08);
        collageOverlay.classList.remove('active');
      });
    }

    // Interactive chibi couple & big photo card on Calendar screen
    const calChibi = document.getElementById('cfg-calendar-chibi');
    if (calChibi && !calChibi.dataset.bound) {
      calChibi.dataset.bound = '1';
      calChibi.addEventListener('click', (e) => {
        e.stopPropagation();
        playTone(659.25, 0.1, 'sine', 0.12);
        setTimeout(() => playTone(880, 0.16, 'sine', 0.14), 70);
        calChibi.animate([
          { transform: 'scale(1)' },
          { transform: 'scale(1.2, 0.85)', offset: 0.3 },
          { transform: 'scale(0.92, 1.15) translateY(-10px)', offset: 0.6 },
          { transform: 'scale(1)' }
        ], { duration: 460, easing: 'ease-out' });
        if (window.CuteStickers && typeof window.CuteStickers.burst === 'function') {
          const r = calChibi.getBoundingClientRect();
          window.CuteStickers.burst(r.left + r.width / 2, r.top + r.height / 2, ['💖', '✨', '🥰', '🌸'], 10, 95);
        }
      });
    }

    const calBigPhoto = document.getElementById('calendar-big-photo-card');
    if (calBigPhoto && !calBigPhoto.dataset.bound) {
      calBigPhoto.dataset.bound = '1';
      calBigPhoto.addEventListener('click', (e) => {
        e.stopPropagation();
        const img = calBigPhoto.querySelector('img');
        const lightbox = document.getElementById('photo-lightbox');
        const lightboxImg = document.getElementById('lightbox-img');
        const lightboxCaption = document.getElementById('lightbox-caption');
        if (window.CuteStickers && typeof window.CuteStickers.burst === 'function') {
          const r = calBigPhoto.getBoundingClientRect();
          window.CuteStickers.burst(r.left + r.width / 2, r.top + r.height / 2, ['💖', '✨', '💕'], 8, 80);
        }
        if (img && lightbox && lightboxImg && lightboxCaption) {
          playTone(720, 0.12, 'sine', 0.1);
          lightboxImg.src = img.src;
          lightboxCaption.textContent = "Us together 💖✨";
          lightbox.classList.add('active');
        }
      });
    }

    // Make the 3 collage photos interactive (tap to open in lightbox + heart burst)
    document.querySelectorAll('.collage-photo-slot').forEach((slot) => {
      slot.addEventListener('click', (e) => {
        e.stopPropagation();
        const img = slot.querySelector('img');
        const lightbox = document.getElementById('photo-lightbox');
        const lightboxImg = document.getElementById('lightbox-img');
        const lightboxCaption = document.getElementById('lightbox-caption');
        if (window.CuteStickers && typeof window.CuteStickers.burst === 'function') {
          const r = slot.getBoundingClientRect();
          window.CuteStickers.burst(r.left + r.width / 2, r.top + r.height / 2, ['💖', '✨', '🌸'], 8, 80);
        }
        if (img && lightbox && lightboxImg && lightboxCaption) {
          playTone(720, 0.12, 'sine', 0.1);
          lightboxImg.src = img.src;
          lightboxCaption.textContent = slot.getAttribute('data-caption') || '';
          lightbox.classList.add('active');
        }
      });
    });
  }

  // ==========================================================================
  // 10. SCREEN 7: ENVELOPE WAX SEAL (Direct Full-Screen Opening)
  // ==========================================================================
  function setupEnvelopeInteraction() {
    const seal = document.getElementById('wax-seal-btn');
    const envelope = document.getElementById('envelope-trigger');
    const openBtn = document.getElementById('open-surprise-btn');
    const nameEl = document.getElementById('cfg-envelope-name');
    if (nameEl && CFG.name) {
      nameEl.textContent = CFG.name;
    }

    function openEnvelope(e) {
      if (e) e.stopPropagation();
      if (!seal || !envelope) return;
      if (seal.classList.contains('cracking') || envelope.classList.contains('fullscreen-open')) return;
      playCrackSound();
      seal.classList.add('cracking');

      const screenEnv = document.getElementById('screen-envelope');

      if (window.CuteStickers && typeof window.CuteStickers.burst === 'function') {
        const rect = seal.getBoundingClientRect();
        window.CuteStickers.burst(rect.left + rect.width / 2, rect.top + rect.height / 2, ['💌', '💖', '✨', '🌸', '💕'], 14, 125);
      }

      // Fade out header/button, expand proportional envelope smoothly, flip flap & rise polka-dot card!
      setTimeout(() => {
        if (screenEnv) screenEnv.classList.add('env-opening');
        envelope.classList.add('fullscreen-open', 'opened-card');
        playChime();
        launchConfetti(2400, 65);
      }, 200);

      // Transition into live-writing Love Letter (Screen 8)
      setTimeout(() => {
        goToScreen(8);
        setTimeout(() => {
          seal.classList.remove('cracking');
          envelope.classList.remove('opened-card', 'fullscreen-open');
          if (screenEnv) screenEnv.classList.remove('env-opening');
        }, 450);
      }, 1550);
    }

    if (seal) seal.addEventListener('click', openEnvelope);
    if (envelope) envelope.addEventListener('click', openEnvelope);
    if (openBtn) openBtn.addEventListener('click', openEnvelope);
  }

  // ==========================================================================
  // 11. SCREEN 8: LOVE LETTER TYPEWRITER EFFECT (Writes live on every visit)
  // ==========================================================================
  let letterTypingTimer = null;

  function startLoveLetterTypewriter() {
    const container = document.getElementById('typewriter-content');
    const cursor = document.getElementById('typewriter-cursor');
    const screenEl = document.getElementById('screen-letter');
    if (!container) return;

    if (letterTypingTimer) {
      clearTimeout(letterTypingTimer);
      letterTypingTimer = null;
    }

    const lines = (CFG.screen8 && CFG.screen8.letterLines) || [];
    const fullText = lines.join('\n\n');
    const chars = Array.from(fullText);

    container.textContent = '';
    if (cursor) {
      cursor.style.display = 'inline-block';
    }
    if (screenEl) {
      screenEl.scrollTop = 0;
    }

    let charIndex = 0;
    const typingSpeed = 35; // ms per character

    function typeNextChar() {
      if (currentScreen !== 8) return;
      if (charIndex < chars.length) {
        const ch = chars[charIndex];
        container.textContent += ch;
        charIndex++;
        const delay = ch === '\n' ? 240 : typingSpeed;
        letterTypingTimer = setTimeout(typeNextChar, delay);
      } else {
        letterTypingTimer = null;
        if (cursor) {
          cursor.style.display = 'none';
        }
      }
    }

    // Small initial pause so the slide transition finishes before writing begins
    letterTypingTimer = setTimeout(typeNextChar, 320);
  }

  // ==========================================================================
  // 12. SCREEN 9: "MUSEUM OF US" GALLERY & LIGHTBOX
  // ==========================================================================
  function setupGalleryScreen() {
    const grid = document.getElementById('gallery-polaroids-grid');
    const lightbox = document.getElementById('photo-lightbox');
    const lightboxImg = document.getElementById('lightbox-img');
    const lightboxCaption = document.getElementById('lightbox-caption');
    const lightboxClose = document.getElementById('lightbox-close');
    const replayBtn = document.getElementById('btn-replay');

    const photos = (CFG.screen9 && CFG.screen9.photos) || [];
    grid.innerHTML = '';

    photos.forEach((item, index) => {
      const card = document.createElement('div');
      card.className = 'gallery-polaroid';
      const zoom = item.zoom || 1.3;
      const pos = item.pos || '50% 35%';
      card.innerHTML = `
        <div class="polaroid-img-wrap">
          <img src="${item.url}" alt="Memory ${index + 1}" loading="lazy" style="object-position: ${pos}; transform: scale(${zoom}); transform-origin: ${pos};">
        </div>
        <div class="polaroid-caption">${item.caption}</div>
      `;

      card.addEventListener('click', () => {
        playTone(700, 0.1, 'sine', 0.1);
        lightboxImg.src = item.url;
        lightboxCaption.textContent = item.caption;
        lightbox.classList.add('active');
      });

      grid.appendChild(card);
    });

    lightboxClose.addEventListener('click', () => {
      lightbox.classList.remove('active');
    });

    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) {
        lightbox.classList.remove('active');
      }
    });

    // Replay button returns to the beginning
    replayBtn.addEventListener('click', () => {
      playChime();
      letterTyped = false;
      noClickCount = 0;
      goToScreen(1);
    });

    // Interactive custom stickers inside Museum of US closing card
    document.querySelectorAll('.gallery-cute-sticker').forEach((st) => {
      st.addEventListener('click', (e) => {
        e.stopPropagation();
        playTone(659.25, 0.1, 'sine', 0.12);
        setTimeout(() => playTone(880, 0.16, 'sine', 0.14), 65);
        st.animate([
          { transform: 'scale(1)' },
          { transform: 'scale(1.24, 0.84)', offset: 0.3 },
          { transform: 'scale(0.92, 1.15) translateY(-10px)', offset: 0.6 },
          { transform: 'scale(1)' }
        ], { duration: 460, easing: 'ease-out' });
        if (window.CuteStickers && typeof window.CuteStickers.burst === 'function') {
          const r = st.getBoundingClientRect();
          const set = (st.getAttribute('data-burst') || '💖,✨,🌸').split(',');
          window.CuteStickers.burst(r.left + r.width / 2, r.top + r.height / 2, set, 10, 95);
        }
      });
    });

    // Device Tilt / Parallax Effect
    setupParallaxEffect(grid);
  }

  function setupParallaxEffect(container) {
    // Mouse Parallax for desktop
    stage.addEventListener('mousemove', (e) => {
      const rect = stage.getBoundingClientRect();
      const xPercent = (e.clientX - rect.left) / rect.width - 0.5;
      const yPercent = (e.clientY - rect.top) / rect.height - 0.5;

      const polaroids = container.querySelectorAll('.gallery-polaroid');
      polaroids.forEach((card, idx) => {
        const factor = (idx % 3 + 1) * 6;
        card.style.transform = `translate(${xPercent * factor}px, ${yPercent * factor}px)`;
      });
    });

    // Gyroscope Parallax for Mobile
    if (window.DeviceOrientationEvent) {
      window.addEventListener('deviceorientation', (e) => {
        if (e.gamma !== null && e.beta !== null) {
          const tiltX = Math.min(15, Math.max(-15, e.gamma)) / 15;
          const tiltY = Math.min(15, Math.max(-15, e.beta - 45)) / 15;

          const polaroids = container.querySelectorAll('.gallery-polaroid');
          polaroids.forEach((card, idx) => {
            const factor = (idx % 3 + 1) * 4;
            card.style.transform = `translate(${tiltX * factor}px, ${tiltY * factor}px)`;
          });
        }
      });
    }
  }

  // ==========================================================================
  // 13. CONFIG CONTENT INJECTION
  // ==========================================================================
  function injectConfigContent() {
    // Screen 1
    if (CFG.screen1) {
      const s1 = CFG.screen1;
      const tEl = document.getElementById('cfg-unlock-title');
      if (s1.titleScript && tEl) tEl.textContent = s1.titleScript;
      const subEl = document.getElementById('cfg-unlock-sub');
      if (s1.titleSubScript && subEl) subEl.textContent = s1.titleSubScript;
      const cardEl = document.getElementById('cfg-card-title');
      if (s1.cardTitle && cardEl) cardEl.textContent = s1.cardTitle;
      const photoEl = document.getElementById('cfg-unlock-photo');
      if (s1.photo && photoEl) photoEl.src = s1.photo;
      const unlockCat = document.getElementById('cfg-unlock-cat');
      if (s1.catSticker && unlockCat && unlockCat.tagName === 'IMG') unlockCat.src = s1.catSticker;
    }

    // Screen 2
    if (CFG.screen2) {
      const s2 = CFG.screen2;
      if (s2.questionText) document.getElementById('cfg-surprise-question').textContent = s2.questionText;
      if (s2.yesBtnText) document.getElementById('btn-surprise-yes').textContent = s2.yesBtnText;
      if (s2.noBtnText) document.getElementById('btn-surprise-no').textContent = s2.noBtnText;
      if (s2.angryTitle) document.getElementById('cfg-angry-title').textContent = s2.angryTitle;
      if (s2.tryAgainBtnText) document.getElementById('cfg-try-again-text').textContent = s2.tryAgainBtnText;
      const surpriseCat = document.getElementById('cfg-surprise-cat');
      if (s2.catSticker && surpriseCat && surpriseCat.tagName === 'IMG') surpriseCat.src = s2.catSticker;
      const angryDuo = document.getElementById('cfg-angry-duo');
      if (s2.angryDuoSticker && angryDuo && angryDuo.tagName === 'IMG') angryDuo.src = s2.angryDuoSticker;
    }

    // Screen 3
    if (CFG.screen3) {
      const s3 = CFG.screen3;
      if (s3.cutoutPhoto) document.getElementById('cfg-cutout-photo').src = s3.cutoutPhoto;
      if (s3.buntingSticker) document.getElementById('cfg-bunting').src = s3.buntingSticker;
      if (s3.balloonsSticker) document.getElementById('cfg-balloons').src = s3.balloonsSticker;
      const discoEl = document.getElementById('cfg-disco');
      if (s3.discoSticker && discoEl) discoEl.src = s3.discoSticker;
      if (s3.partyHatSticker) document.getElementById('cfg-party-hat').src = s3.partyHatSticker;
      if (s3.subtitle) document.getElementById('cfg-birthday-subtitle').textContent = s3.subtitle;
    }

    // Screen 4
    if (CFG.screen4) {
      const s4 = CFG.screen4;
      if (s4.cakeSticker) document.getElementById('cfg-cake').src = s4.cakeSticker;
      const wishCat = document.getElementById('cfg-wish-cat');
      if (s4.catSticker && wishCat && wishCat.tagName === 'IMG') wishCat.src = s4.catSticker;
      if (s4.instructionText) document.getElementById('cfg-wish-instructions').textContent = s4.instructionText;
    }

    // Screen 5
    if (CFG.screen5) {
      const s5 = CFG.screen5;
      if (s5.bannerTitle) document.getElementById('cfg-gift-banner').textContent = s5.bannerTitle;
      if (s5.subtitle) document.getElementById('cfg-gift-sub').textContent = s5.subtitle;
    }

    // Screen 6
    if (CFG.screen6) {
      const s6 = CFG.screen6;
      if (s6.stickyNoteText) document.getElementById('cfg-calendar-sticky').textContent = s6.stickyNoteText;
      if (CFG.monthName) {
        const m = CFG.monthName;
        document.getElementById('cfg-calendar-month').textContent = m.charAt(0).toUpperCase() + m.slice(1).toLowerCase();
      }
      const sunEl = document.getElementById('cfg-sunglasses');
      if (s6.sunglassesSticker && sunEl) sunEl.src = s6.sunglassesSticker;
      if (s6.filmStripPhotos) {
        const fp1 = document.getElementById('cfg-film-photo-1');
        const fp2 = document.getElementById('cfg-film-photo-2');
        if (s6.filmStripPhotos[0] && fp1) fp1.src = s6.filmStripPhotos[0] + '?v=2';
        if (s6.filmStripPhotos[1] && fp2) fp2.src = s6.filmStripPhotos[1];
      }
    }

    // Screen 7
    if (CFG.screen7) {
      const s7 = CFG.screen7;
      const sealEl = document.getElementById('cfg-wax-seal');
      if (s7.waxSealSticker && sealEl) sealEl.src = s7.waxSealSticker;
      const instEl = document.getElementById('cfg-envelope-inst');
      if (s7.instructionText && instEl) instEl.textContent = s7.instructionText;
    }

    // Screen 8
    if (CFG.screen8) {
      const s8 = CFG.screen8;
      if (s8.photo) document.getElementById('cfg-letter-photo').src = s8.photo;
      if (s8.bowSticker) document.getElementById('cfg-bow-sticker').src = s8.bowSticker;
    }

    // Screen 9
    if (CFG.screen9) {
      const s9 = CFG.screen9;
      const titlePrefix = document.getElementById('cfg-gallery-title-prefix');
      if (titlePrefix && s9.titlePrefix) titlePrefix.textContent = s9.titlePrefix;
      const titleSub = document.getElementById('cfg-gallery-title-subject');
      if (titleSub && s9.titleSubject) titleSub.textContent = s9.titleSubject;
      if (s9.closingMessage) {
        const msg = s9.closingMessage.replace('[NAME]', CFG.name || 'Anu');
        const closingEl = document.getElementById('cfg-closing-message');
        if (closingEl) closingEl.textContent = msg;
      }
      const replayEl = document.getElementById('cfg-replay-text');
      if (replayEl && s9.replayButtonText) replayEl.textContent = s9.replayButtonText;
    }
  }

  // ==========================================================================
  // 14. INITIALIZATION
  // ==========================================================================
  function init() {
    try { resizeCanvases(); window.addEventListener('resize', resizeCanvases); } catch (e) { console.error('Canvas resize error:', e); }
    try { initSparkles(); animateSparkles(); animateConfetti(); } catch (e) { console.error('Sparkles error:', e); }
    try { injectConfigContent(); } catch (e) { console.error('Config injection error:', e); }
    try { setupPasscodeScreen(); } catch (e) { console.error('Passcode screen error:', e); }
    try { setupGlobalTapInteraction(); } catch (e) { console.error('Global tap error:', e); }
    try { setupBackgroundAudio(); } catch (e) { console.error('Audio setup error:', e); }
    try { setupNavigationLinks(); } catch (e) { console.error('Navigation links error:', e); }
    try { setupSurpriseScreen(); } catch (e) { console.error('Surprise screen error:', e); }
    try { setupScreen3Interactivity(); } catch (e) { console.error('Screen 3 interactive error:', e); }
    try { setupGiftScreen(); } catch (e) { console.error('Gift screen error:', e); }
    try { buildCalendarGrid(); } catch (e) { console.error('Calendar error:', e); }
    try { setupEnvelopeInteraction(); } catch (e) { console.error('Envelope error:', e); }
    try { setupGalleryScreen(); } catch (e) { console.error('Gallery error:', e); }
    try { makeEmojisInteractive(stage); } catch (e) { console.warn('Emoji interactivity bypassed:', e); }

    // Start on Screen 1
    goToScreen(1);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
