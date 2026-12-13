(() => {
  "use strict";

  // =========================
  // Ice-Blue Password Lock Gate
  // =========================
  const SECRET_PASSWORD = "tel";
  let isUnlocked = false;
  const lockScreen = document.getElementById("lock-screen");
  const lockCard = document.getElementById("lock-card");
  const lockForm = document.getElementById("lock-form");
  const lockPasswordInput = document.getElementById("lock-password-input");
  const togglePwBtn = document.getElementById("toggle-pw-btn");
  const lockErrorEl = document.getElementById("lock-error");

  if (togglePwBtn && lockPasswordInput) {
    togglePwBtn.addEventListener("click", () => {
      const showing = lockPasswordInput.type === "text";
      lockPasswordInput.type = showing ? "password" : "text";
      togglePwBtn.textContent = showing ? "👁️" : "🙈";
    });
  }

  if (lockForm) {
    lockForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const attempt = (lockPasswordInput.value || "").trim().toLowerCase();
      if (attempt === SECRET_PASSWORD) {
        isUnlocked = true;
        lockErrorEl.textContent = "";
        playSparkleChime();
        launchConfetti(85, window.innerWidth / 2, window.innerHeight * 0.45);
        lockScreen.classList.add("unlocking");
        window.setTimeout(() => {
          document.body.classList.remove("is-locked");
          lockScreen.classList.add("hidden");
        }, 420);
      } else {
        lockErrorEl.textContent = "Almost! Think about what your boyfriend loves about you most 🩵🌸";
        lockCard.classList.remove("shake");
        void lockCard.offsetWidth;
        lockCard.classList.add("shake");
        lockPasswordInput.select();
      }
    });
  }

  // =========================
  // Default Personal Message
  // =========================
  const DEFAULT_MESSAGE =
    "Happy birthday , my beautiful girl \n" +
    "I don't think you might realise how much your name means to me. Priya is just not the name it just feels like it's part of my life and I want it to always connect with me in this  and other 9 lives alwayssss.. not forever you might get bored so only 9\n" +
    "But in other lives i want to fall in love at first sight ( I want to feel that love at first sight ) i think it will happen when I see you soon but iska mtlb yeh nhi abhi wala mujhe pasand nhi like how we meet. I love how we fall in love together every coincidence comes together and we meet i never forget Or maybe god knows how deeply I will love you and bring us together and make you mine .\n" +
    "Sometimes I wish I found you sooner and more sooner being with you makes me complete. You heals me ( your smile, your cute laugh, your cute voice ,your everything).\n" +
    "I love youuuuuuuuu\n" +
    "I love youuuuu I promise you even you showed me the worst part of yourself . I would still be there for you . I don't care about how hard life gets or how bad yours mood, i don't care about perfect days or perfect version of you. I want all of your happy days , difficult days and the day you feel fall apart . If you ever feel anytime it's too much to bear come to me and lighten your heart . Through every storm and every season my heart will be your home . I'll always be there for you \n\n" +
    "I'll still choose you , Not ones, not sometimes\n" +
    "Every single day .. I'll be yours and there for you";
  const DEFAULT_SIGNOFF = "Forever yours, Happy Birthday Bbyyy! 💖";

  const STORAGE_KEY_MSG = "priya_bday_custom_msg_v2";
  const STORAGE_KEY_SIGNOFF = "priya_bday_custom_signoff_v2";

  // =========================
  // State
  // =========================
  let currentPage = 1;
  const totalPages = 6;
  let poppedCount = 0;
  let balloonSpawner = null;
  let petalSpawner = null;
  let fireworksLoop = null;
  let cakeCut = false;

  // Web Audio state
  let audioCtx = null;
  let musicPlaying = false;
  let musicTimer = null;

  // =========================
  // DOM Elements
  // =========================
  const pages = Array.from(document.querySelectorAll(".page"));
  const stepDots = Array.from(document.querySelectorAll(".step-dot"));
  const petalsLayer = document.getElementById("petals-layer");
  const fxCanvas = document.getElementById("fx-canvas");
  const fxCtx = fxCanvas.getContext("2d");

  // Balloons
  const balloonSky = document.getElementById("balloon-sky");
  const poppedCountEl = document.getElementById("popped-count");
  const wishToastEl = document.getElementById("wish-toast");
  const releaseBalloonsBtn = document.getElementById("release-balloons-btn");

  // Cake
  const candles = Array.from(document.querySelectorAll(".candle"));
  const blowAllBtn = document.getElementById("blow-all-btn");
  const cutCakeBtn = document.getElementById("cut-cake-btn");
  const resetCakeBtn = document.getElementById("reset-cake-btn");
  const cakeWrapper = document.getElementById("cake-wrapper");
  const knifeFx = document.getElementById("knife-fx");
  const cakeInstruction = document.getElementById("cake-instruction");

  // Photos Lightbox
  const openLightboxBtn = document.getElementById("open-lightbox-btn");
  const photoModal = document.getElementById("photo-modal");
  const photoModalClose = document.getElementById("photo-modal-close");
  const photoModalX = document.getElementById("photo-modal-x");

  // Envelope & Message Editor
  const openEnvelopeBtn = document.getElementById("open-envelope-btn");
  const letterPaper = document.getElementById("letter-paper");
  const letterBodyEl = document.getElementById("letter-body");
  const letterSignoffEl = document.getElementById("letter-signoff");
  const editMessageBtn = document.getElementById("edit-message-btn");
  const messageModal = document.getElementById("message-modal");
  const messageModalClose = document.getElementById("message-modal-close");
  const messageModalX = document.getElementById("message-modal-x");
  const customMessageInput = document.getElementById("custom-message-input");
  const customSignoffInput = document.getElementById("custom-signoff-input");
  const saveMessageBtn = document.getElementById("save-message-btn");
  const copyLinkBtn = document.getElementById("copy-link-btn");
  const resetMessageBtn = document.getElementById("reset-message-btn");
  const copyStatusEl = document.getElementById("copy-status");

  // Music & Finale
  const musicToggleBtn = document.getElementById("music-toggle");
  const fireworksBtn = document.getElementById("fireworks-btn");

  // =========================
  // Web Audio Synth (No external files needed)
  // =========================
  function ensureAudio() {
    if (!audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) audioCtx = new Ctx();
    }
    if (audioCtx && audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function playTone(freq, duration = 0.25, type = "triangle", gainVal = 0.08, delay = 0) {
    const ctx = ensureAudio();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(gainVal, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.03);
  }

  function playPopSound() {
    const ctx = ensureAudio();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(140, now + 0.09);
    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.11);
  }

  function playSparkleChime() {
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
      playTone(freq, 0.28, "sine", 0.06, i * 0.07);
    });
  }

  // Happy Birthday melody notes [frequency, beats]
  const BIRTHDAY_MELODY = [
    [261.63, 0.75], [261.63, 0.25], [293.66, 1], [261.63, 1], [349.23, 1], [329.63, 2],
    [261.63, 0.75], [261.63, 0.25], [293.66, 1], [261.63, 1], [392.0, 1], [349.23, 2],
    [261.63, 0.75], [261.63, 0.25], [523.25, 1], [440.0, 1], [349.23, 1], [329.63, 1], [293.66, 1.5],
    [466.16, 0.75], [466.16, 0.25], [440.0, 1], [349.23, 1], [392.0, 1], [349.23, 2.2]
  ];

  function scheduleBirthdayTune() {
    if (!musicPlaying) return;
    const beatSec = 0.42;
    let offset = 0;
    BIRTHDAY_MELODY.forEach(([freq, beats]) => {
      const dur = beats * beatSec;
      playTone(freq * 1.5, dur * 0.92, "sine", 0.055, offset);
      offset += dur;
    });
    musicTimer = window.setTimeout(scheduleBirthdayTune, (offset + 0.6) * 1000);
  }

  function toggleMusic() {
    musicPlaying = !musicPlaying;
    musicToggleBtn.classList.toggle("playing", musicPlaying);
    musicToggleBtn.setAttribute("aria-pressed", String(musicPlaying));
    musicToggleBtn.querySelector(".music-text").textContent = musicPlaying ? "Pause Tune" : "Play Tune";
    if (musicPlaying) {
      ensureAudio();
      scheduleBirthdayTune();
    } else if (musicTimer) {
      clearTimeout(musicTimer);
      musicTimer = null;
    }
  }

  musicToggleBtn.addEventListener("click", toggleMusic);

  // =========================
  // Canvas Confetti & Fireworks
  // =========================
  const particles = [];
  let fxAnimating = false;

  function resizeCanvas() {
    fxCanvas.width = window.innerWidth;
    fxCanvas.height = window.innerHeight;
  }
  resizeCanvas();
  window.addEventListener("resize", resizeCanvas);

  const CONFETTI_COLORS = ["#e84a7f", "#f6b93b", "#74b9ff", "#a29bfe", "#55efc4", "#ff7675", "#fd79a8"];

  function launchConfetti(count = 70, originX = window.innerWidth / 2, originY = window.innerHeight * 0.45) {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 3 + Math.random() * 8;
      particles.push({
        x: originX,
        y: originY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 3.5,
        size: 5 + Math.random() * 6,
        color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
        rotation: Math.random() * 360,
        vRot: (Math.random() - 0.5) * 12,
        alpha: 1,
        gravity: 0.16,
        shape: Math.random() > 0.35 ? "rect" : "circle"
      });
    }
    startFxLoop();
  }

  function launchFirework() {
    const x = window.innerWidth * (0.18 + Math.random() * 0.64);
    const y = window.innerHeight * (0.16 + Math.random() * 0.36);
    launchConfetti(55, x, y);
  }

  function startFxLoop() {
    if (fxAnimating) return;
    fxAnimating = true;
    requestAnimationFrame(tickFx);
  }

  function tickFx() {
    fxCtx.clearRect(0, 0, fxCanvas.width, fxCanvas.height);
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += p.gravity;
      p.vx *= 0.99;
      p.rotation += p.vRot;
      p.alpha -= 0.011;

      if (p.alpha <= 0 || p.y > fxCanvas.height + 40) {
        particles.splice(i, 1);
        continue;
      }

      fxCtx.save();
      fxCtx.globalAlpha = p.alpha;
      fxCtx.translate(p.x, p.y);
      fxCtx.rotate((p.rotation * Math.PI) / 180);
      fxCtx.fillStyle = p.color;
      if (p.shape === "rect") {
        fxCtx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.65);
      } else {
        fxCtx.beginPath();
        fxCtx.arc(0, 0, p.size * 0.45, 0, Math.PI * 2);
        fxCtx.fill();
      }
      fxCtx.restore();
    }

    if (particles.length > 0) {
      requestAnimationFrame(tickFx);
    } else {
      fxAnimating = false;
      fxCtx.clearRect(0, 0, fxCanvas.width, fxCanvas.height);
    }
  }

  // =========================
  // Ambient Floating Petals
  // =========================
  const PAGE_PETALS = {
    1: ["🌻", "🌸", "✨", "🌷"],
    2: ["🎈", "✨", "💫", "🩷"],
    3: ["✨", "🍓", "🎂", "💛"],
    4: ["🦋", "💙", "🌸", "✨"],
    5: ["💌", "🌸", "🌿", "💖"],
    6: ["🎉", "💖", "✨", "🥳"]
  };

  const LOCK_PETALS = ["🩵", "💙", "🤍", "🌸", "🌺", "🪻", "❄️", "✨"];

  function spawnPetal() {
    const pool = !isUnlocked ? LOCK_PETALS : (PAGE_PETALS[currentPage] || PAGE_PETALS[1]);
    const el = document.createElement("span");
    el.className = "petal";
    el.textContent = pool[Math.floor(Math.random() * pool.length)];
    el.style.left = `${Math.random() * 100}vw`;
    el.style.setProperty("--drift", `${(Math.random() - 0.5) * 140}px`);
    const dur = 6 + Math.random() * 5;
    el.style.animationDuration = `${dur}s`;
    el.style.fontSize = `${0.95 + Math.random() * 0.7}rem`;
    petalsLayer.appendChild(el);
    window.setTimeout(() => el.remove(), dur * 1000);
  }

  function startPetals() {
    if (petalSpawner) clearInterval(petalSpawner);
    petalSpawner = window.setInterval(spawnPetal, 750);
  }
  startPetals();

  // =========================
  // Multi-Page Navigation
  // =========================
  function goToPage(target) {
    const num = Math.max(1, Math.min(totalPages, Number(target) || 1));
    currentPage = num;
    document.body.setAttribute("data-page", String(num));

    pages.forEach((p) => {
      p.classList.toggle("active", Number(p.dataset.page) === num);
    });
    stepDots.forEach((d) => {
      d.classList.toggle("active", Number(d.dataset.target) === num);
    });

    // Update URL hash cleanly without jumping
    if (history.replaceState) {
      history.replaceState(null, "", `#page-${num}`);
    }

    // Page-specific lifecycle
    stopBalloons();
    stopFinaleFireworks();

    if (num === 2) {
      startBalloons();
    } else if (num === 6) {
      startFinaleFireworks();
      playSparkleChime();
    }

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  document.querySelectorAll(".next-btn").forEach((btn) => {
    btn.addEventListener("click", () => goToPage(btn.dataset.next));
  });
  document.querySelectorAll(".prev-btn").forEach((btn) => {
    btn.addEventListener("click", () => goToPage(btn.dataset.prev));
  });
  stepDots.forEach((dot) => {
    dot.addEventListener("click", () => goToPage(dot.dataset.target));
  });

  // Keyboard navigation
  document.addEventListener("keydown", (e) => {
    if (!isUnlocked) return;
    const inModal = !photoModal.classList.contains("hidden") || !messageModal.classList.contains("hidden");
    if (inModal) {
      if (e.key === "Escape") {
        closePhotoModal();
        closeMessageModal();
      }
      return;
    }
    if (e.key === "ArrowRight" && currentPage < totalPages) goToPage(currentPage + 1);
    if (e.key === "ArrowLeft" && currentPage > 1) goToPage(currentPage - 1);
  });

  // =========================
  // Page 2: Flying Balloons
  // =========================
  const BALLOON_PALETTE = [
    "radial-gradient(circle at 30% 28%, #ffb6d0, #e84a7f)",
    "radial-gradient(circle at 30% 28%, #ffe29a, #f4b740)",
    "radial-gradient(circle at 30% 28%, #a8d8ff, #5584e6)",
    "radial-gradient(circle at 30% 28%, #d3b8ff, #8c67e8)",
    "radial-gradient(circle at 30% 28%, #aef2d8, #3db88b)"
  ];

  const BALLOON_WISHES = [
    "Your smile makes every day brighter ✨",
    "May all your dreams bloom beautifully 🌸",
    "Forever my favorite person 💖",
    "Endless happiness & warm hugs for you 🫂",
    "Stay just as radiant as you are, Priya! 🦋",
    "Wishing you a year full of magic 🌟",
    "You deserve the entire world today! 🎂"
  ];

  function spawnBalloon() {
    if (currentPage !== 2) return;
    const b = document.createElement("button");
    b.type = "button";
    b.className = "balloon";
    b.setAttribute("aria-label", "Pop birthday balloon");
    b.style.left = `${6 + Math.random() * 82}%`;
    b.style.background = BALLOON_PALETTE[Math.floor(Math.random() * BALLOON_PALETTE.length)];
    const dur = 5.4 + Math.random() * 3.4;
    b.style.setProperty("--dur", `${dur}s`);
    b.style.setProperty("--sway", `${(Math.random() - 0.5) * 44}px`);
    b.textContent = Math.random() > 0.5 ? "✨" : "💖";

    const popHandler = () => {
      if (b.dataset.popped) return;
      b.dataset.popped = "1";
      playPopSound();

      const rect = b.getBoundingClientRect();
      const skyRect = balloonSky.getBoundingClientRect();
      const relX = rect.left - skyRect.left + rect.width / 2;
      const relY = rect.top - skyRect.top + rect.height / 2;

      poppedCount += 1;
      poppedCountEl.textContent = String(poppedCount);
      const wish = BALLOON_WISHES[(poppedCount - 1) % BALLOON_WISHES.length];
      wishToastEl.textContent = wish;

      const burst = document.createElement("div");
      burst.className = "pop-burst";
      burst.style.left = `${relX}px`;
      burst.style.top = `${relY}px`;
      burst.textContent = "Pop! 💕";
      balloonSky.appendChild(burst);
      window.setTimeout(() => burst.remove(), 1300);

      launchConfetti(22, rect.left + rect.width / 2, rect.top + rect.height / 2);
      b.remove();
    };

    b.addEventListener("click", popHandler);
    balloonSky.appendChild(b);
    window.setTimeout(() => {
      if (b.parentNode) b.remove();
    }, dur * 1000);
  }

  function startBalloons() {
    for (let i = 0; i < 4; i++) {
      window.setTimeout(spawnBalloon, i * 320);
    }
    if (balloonSpawner) clearInterval(balloonSpawner);
    balloonSpawner = window.setInterval(spawnBalloon, 950);
  }

  function stopBalloons() {
    if (balloonSpawner) {
      clearInterval(balloonSpawner);
      balloonSpawner = null;
    }
  }

  releaseBalloonsBtn.addEventListener("click", () => {
    for (let i = 0; i < 5; i++) {
      window.setTimeout(spawnBalloon, i * 160);
    }
  });

  // =========================
  // Page 3: Cake Blow & Cut
  // =========================
  function updateCakeState() {
    const anyLit = candles.some((c) => c.dataset.lit === "true");
    if (!anyLit && !cakeCut) {
      cutCakeBtn.disabled = false;
      blowAllBtn.disabled = true;
      cakeInstruction.textContent = "Step 2: All candles are out! Make your wish & press 'Cut the Cake!' 🔪🍰";
    } else if (anyLit) {
      cutCakeBtn.disabled = true;
      blowAllBtn.disabled = false;
      cakeInstruction.textContent =
        "Step 1: Tap each glowing candle (or press Blow Candles) to make your birthday wish!";
    }
  }

  function blowCandle(candleEl) {
    if (candleEl.dataset.lit !== "true") return;
    candleEl.dataset.lit = "false";
    candleEl.classList.add("blowing");
    playTone(300 + Math.random() * 80, 0.14, "sine", 0.04);
    updateCakeState();
  }

  candles.forEach((c) => {
    c.addEventListener("click", () => blowCandle(c));
  });

  blowAllBtn.addEventListener("click", () => {
    candles.forEach((c, idx) => {
      window.setTimeout(() => blowCandle(c), idx * 110);
    });
  });

  cutCakeBtn.addEventListener("click", () => {
    if (cakeCut) return;
    cakeCut = true;
    cutCakeBtn.disabled = true;
    knifeFx.classList.remove("slicing");
    void knifeFx.offsetWidth;
    knifeFx.classList.add("slicing");

    window.setTimeout(() => {
      cakeWrapper.classList.add("is-cut");
      cakeInstruction.textContent = "Yay!! Happy Birthday, Priya! Have the sweetest slice! 🍰💖";
      resetCakeBtn.classList.remove("hidden");
      const rect = cakeWrapper.getBoundingClientRect();
      launchConfetti(85, rect.left + rect.width / 2, rect.top + rect.height / 2);
      playSparkleChime();
    }, 450);
  });

  resetCakeBtn.addEventListener("click", () => {
    cakeCut = false;
    cakeWrapper.classList.remove("is-cut");
    knifeFx.classList.remove("slicing");
    resetCakeBtn.classList.add("hidden");
    candles.forEach((c) => {
      c.dataset.lit = "true";
      c.classList.remove("blowing");
    });
    updateCakeState();
  });

  // =========================
  // Page 4: Photo Lightbox
  // =========================
  function openPhotoModal() {
    photoModal.classList.remove("hidden");
  }
  function closePhotoModal() {
    photoModal.classList.add("hidden");
  }
  openLightboxBtn.addEventListener("click", openPhotoModal);
  photoModalClose.addEventListener("click", closePhotoModal);
  photoModalX.addEventListener("click", closePhotoModal);

  // =========================
  // Page 5: Cat Envelope & Custom Message
  // =========================
  function encodeUtf8Base64(str) {
    const bytes = new TextEncoder().encode(str);
    let bin = "";
    bytes.forEach((b) => (bin += String.fromCharCode(b)));
    return btoa(bin);
  }

  function decodeUtf8Base64(b64) {
    const bin = atob(b64);
    const bytes = Uint8Array.from(bin, (ch) => ch.charCodeAt(0));
    return new TextDecoder().decode(bytes);
  }

  function loadMessage() {
    const params = new URLSearchParams(window.location.search);
    const urlMsg = params.get("m");
    const urlSign = params.get("s");
    let msg = DEFAULT_MESSAGE;
    let sign = DEFAULT_SIGNOFF;

    if (urlMsg) {
      try {
        msg = decodeUtf8Base64(urlMsg);
      } catch (_) {}
    } else {
      const saved = localStorage.getItem(STORAGE_KEY_MSG);
      if (saved) msg = saved;
    }

    if (urlSign) {
      try {
        sign = decodeUtf8Base64(urlSign);
      } catch (_) {}
    } else {
      const savedSign = localStorage.getItem(STORAGE_KEY_SIGNOFF);
      if (savedSign) sign = savedSign;
    }

    letterBodyEl.textContent = msg;
    letterSignoffEl.textContent = sign;
    customMessageInput.value = msg;
    customSignoffInput.value = sign;
  }
  loadMessage();

  openEnvelopeBtn.addEventListener("click", () => {
    openEnvelopeBtn.classList.add("hidden");
    openEnvelopeBtn.setAttribute("aria-expanded", "true");
    letterPaper.classList.remove("hidden");
    playSparkleChime();
    const rect = letterPaper.getBoundingClientRect();
    launchConfetti(45, rect.left + rect.width / 2, rect.top + 80);
  });

  function openMessageModal() {
    copyStatusEl.textContent = "";
    messageModal.classList.remove("hidden");
  }
  function closeMessageModal() {
    messageModal.classList.add("hidden");
  }

  editMessageBtn.addEventListener("click", openMessageModal);
  messageModalClose.addEventListener("click", closeMessageModal);
  messageModalX.addEventListener("click", closeMessageModal);

  saveMessageBtn.addEventListener("click", () => {
    const msg = customMessageInput.value.trim() || DEFAULT_MESSAGE;
    const sign = customSignoffInput.value.trim() || DEFAULT_SIGNOFF;
    localStorage.setItem(STORAGE_KEY_MSG, msg);
    localStorage.setItem(STORAGE_KEY_SIGNOFF, sign);
    letterBodyEl.textContent = msg;
    letterSignoffEl.textContent = sign;
    copyStatusEl.textContent = "Saved! Your message is now inside Priya's letter 💖";
    window.setTimeout(closeMessageModal, 750);
  });

  copyLinkBtn.addEventListener("click", async () => {
    const msg = customMessageInput.value.trim() || DEFAULT_MESSAGE;
    const sign = customSignoffInput.value.trim() || DEFAULT_SIGNOFF;
    const url = new URL(window.location.href);
    url.searchParams.set("m", encodeUtf8Base64(msg));
    url.searchParams.set("s", encodeUtf8Base64(sign));
    url.hash = "#page-1";
    try {
      await navigator.clipboard.writeText(url.toString());
      copyStatusEl.textContent = "Shareable link copied! Anyone opening it sees your custom letter 🔗";
    } catch {
      copyStatusEl.textContent = "Copy from address bar after saving!";
    }
  });

  resetMessageBtn.addEventListener("click", () => {
    localStorage.removeItem(STORAGE_KEY_MSG);
    localStorage.removeItem(STORAGE_KEY_SIGNOFF);
    customMessageInput.value = DEFAULT_MESSAGE;
    customSignoffInput.value = DEFAULT_SIGNOFF;
    letterBodyEl.textContent = DEFAULT_MESSAGE;
    letterSignoffEl.textContent = DEFAULT_SIGNOFF;
    copyStatusEl.textContent = "Restored default birthday letter.";
  });

  // =========================
  // Page 6: Finale Fireworks
  // =========================
  function startFinaleFireworks() {
    launchFirework();
    window.setTimeout(launchFirework, 380);
    if (fireworksLoop) clearInterval(fireworksLoop);
    fireworksLoop = window.setInterval(launchFirework, 1600);
  }

  function stopFinaleFireworks() {
    if (fireworksLoop) {
      clearInterval(fireworksLoop);
      fireworksLoop = null;
    }
  }

  fireworksBtn.addEventListener("click", () => {
    launchFirework();
    window.setTimeout(launchFirework, 220);
    window.setTimeout(launchFirework, 440);
    playSparkleChime();
  });

  // Restore page from URL hash on initial load
  const match = window.location.hash.match(/^#page-(\d)$/);
  if (match) {
    goToPage(Number(match[1]));
  }
})();
