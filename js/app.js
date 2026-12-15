import { ForestCanvasEngine } from "./forest-canvas.js";
import { OwlEngine } from "./owl-engine.js";

/**
 * Pure Web Audio API Forest Ambient Synthesizer (muted by default).
 * Day: gentle breeze + soft woodland bird chirps.
 * Night: soft breeze + gentle cricket pulses + rare distant owl hoot.
 */
class ForestSoundscape {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.isPlaying = false;
    this.theme = "day";
    this.loopTimer = null;
  }

  start() {
    if (this.isPlaying) return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    this.ctx = new AudioCtx();
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.setValueAtTime(0.001, this.ctx.currentTime);
    this.masterGain.gain.exponentialRampToValueAtTime(0.22, this.ctx.currentTime + 1.2);
    this.masterGain.connect(this.ctx.destination);

    // Soft wind breeze (filtered brown/pink noise)
    const bufferSize = this.ctx.sampleRate * 3;
    const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      data[i] = (lastOut + 0.02 * white) / 1.02;
      lastOut = data[i];
      data[i] *= 1.8;
    }
    const noise = this.ctx.createBufferSource();
    noise.buffer = noiseBuffer;
    noise.loop = true;

    const filter = this.ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = 340;
    filter.Q.value = 0.7;

    const windGain = this.ctx.createGain();
    windGain.gain.value = 0.28;

    noise.connect(filter);
    filter.connect(windGain);
    windGain.connect(this.masterGain);
    noise.start();

    this.isPlaying = true;
    this.scheduleNatureCue();
  }

  stop() {
    if (!this.isPlaying) return;
    clearTimeout(this.loopTimer);
    this.isPlaying = false;
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
    }
  }

  setTheme(theme) {
    this.theme = theme;
  }

  scheduleNatureCue() {
    if (!this.isPlaying || !this.ctx) return;
    const wait = this.theme === "day" ? 2600 + Math.random() * 3400 : 2400 + Math.random() * 3800;
    this.loopTimer = setTimeout(() => {
      if (!this.isPlaying || !this.ctx) return;
      if (this.theme === "day") {
        this.playBirdChirp();
      } else {
        if (Math.random() < 0.28) this.playOwlHoot();
        else this.playCricketTrill();
      }
      this.scheduleNatureCue();
    }, wait);
  }

  playBirdChirp() {
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = "sine";
    const base = 1900 + Math.random() * 800;
    osc.frequency.setValueAtTime(base, now);
    osc.frequency.exponentialRampToValueAtTime(base * 1.38, now + 0.09);
    osc.frequency.exponentialRampToValueAtTime(base * 0.92, now + 0.19);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.075, now + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.24);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.26);
  }

  playCricketTrill() {
    const now = this.ctx.currentTime;
    for (let i = 0; i < 4; i++) {
      const t = now + i * 0.085;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(3850 + Math.random() * 140, t);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(0.032, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.068);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 0.072);
    }
  }

  playOwlHoot() {
    const now = this.ctx.currentTime;
    [0, 0.44].forEach((offset, idx) => {
      const t = now + offset;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(idx === 0 ? 410 : 355, t);
      osc.frequency.exponentialRampToValueAtTime(idx === 0 ? 375 : 320, t + 0.34);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(0.09, t + 0.08);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.36);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 0.38);
    });
  }
}

/* ==========================================================================
   INITIALIZE APPLICATION
   ========================================================================== */
document.addEventListener("DOMContentLoaded", () => {
  const htmlEl = document.documentElement;
  const headerEl = document.getElementById("site-header");
  const themeToggle = document.getElementById("theme-toggle");
  const switchModeCta = document.getElementById("switch-mode-cta");
  const sceneBadgeText = document.getElementById("scene-badge-text");
  const soundToggle = document.getElementById("sound-toggle");

  // 1. Start Real-Time Forest Canvas
  const forestCanvas = new ForestCanvasEngine(document.getElementById("forest-canvas"));
  forestCanvas.start();

  // 2. Initialize Articulated Owl & Forest Branch Engine
  const owlEngine = new OwlEngine({
    owlEl: document.getElementById("owl-actor"),
    branchesLayer: document.getElementById("branches-layer"),
    mouseEl: document.getElementById("field-mouse"),
    forestCanvas,
  });

  // 3. Optional Forest Ambient Soundscape
  const soundscape = new ForestSoundscape();
  soundToggle?.addEventListener("click", () => {
    const enabled = soundToggle.getAttribute("aria-pressed") === "true";
    if (enabled) {
      soundscape.stop();
      soundToggle.setAttribute("aria-pressed", "false");
    } else {
      soundscape.start();
      soundToggle.setAttribute("aria-pressed", "true");
    }
  });

  // 4. Interactive Candle Wick Glow in Origin Section
  const originFrame = document.querySelector(".botanical-frame");
  const lightWickBtn = document.getElementById("light-wick-btn");
  const setCandleLit = (lit) => {
    if (!originFrame || !lightWickBtn) return;
    originFrame.classList.toggle("is-lit", lit);
    lightWickBtn.setAttribute("aria-pressed", String(lit));
    const lbl = lightWickBtn.querySelector(".wick-label");
    if (lbl) lbl.textContent = lit ? "熄滅燭光" : "試著點亮燭光";
  };

  lightWickBtn?.addEventListener("click", () => {
    const isLit = lightWickBtn.getAttribute("aria-pressed") === "true";
    setCandleLit(!isLit);
  });

  // 5. Day / Night Realistic Forest Scene Controller
  const applyTheme = (theme) => {
    htmlEl.setAttribute("data-theme", theme);
    const isNight = theme === "night";
    themeToggle?.setAttribute("aria-pressed", String(isNight));
    forestCanvas.setTheme(theme);
    soundscape.setTheme(theme);

    if (sceneBadgeText) {
      sceneBadgeText.textContent = isNight
        ? "☽ 目前為夜間森林場景 · 月光穿林與螢火蟲閃爍"
        : "☀ 目前為日間森林場景 · 陽光穿過樹冠與蝶影翩飛";
    }
    if (switchModeCta) {
      switchModeCta.textContent = isNight ? "切換回日間晨光森林" : "切換夜林模式感受燭光";
    }

    // Automatically ignite the warm Origin candle preview in Night Mode for cozy ambiance
    setCandleLit(isNight);
  };

  themeToggle?.addEventListener("click", () => {
    const next = htmlEl.getAttribute("data-theme") === "night" ? "day" : "night";
    applyTheme(next);
  });

  switchModeCta?.addEventListener("click", () => {
    const next = htmlEl.getAttribute("data-theme") === "night" ? "day" : "night";
    applyTheme(next);
  });

  // 6. Smooth Parallax on Background Forest Canopy Layers + Compact Header State
  const canopyFar = document.querySelector(".canopy-far");
  const canopyMid = document.querySelector(".canopy-mid");
  const celestialLayer = document.querySelector(".celestial-layer");

  const updateParallax = () => {
    const sy = window.scrollY;
    headerEl?.classList.toggle("scrolled", sy > 40);
    if (canopyFar) canopyFar.style.transform = `translate3d(0, ${(-sy * 0.045).toFixed(1)}px, 0)`;
    if (canopyMid) canopyMid.style.transform = `translate3d(0, ${(-sy * 0.095).toFixed(1)}px, 0)`;
    if (celestialLayer) celestialLayer.style.transform = `translate3d(0, ${(sy * 0.025).toFixed(1)}px, 0)`;
  };
  window.addEventListener("scroll", updateParallax, { passive: true });
  updateParallax();

  // 8. Scroll Reveal for Content Cards
  const reveals = document.querySelectorAll(".reveal");
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.14, rootMargin: "0px 0px -40px 0px" }
  );
  reveals.forEach((el) => io.observe(el));

  // 9. Gallery Lightbox Modal
  const lightboxModal = document.getElementById("lightbox-modal");
  const lightboxImg = document.getElementById("lightbox-img");
  const lightboxCaption = document.getElementById("lightbox-caption");
  const lightboxClose = document.getElementById("lightbox-close");

  const closeLightbox = () => {
    lightboxModal?.classList.remove("is-open");
    lightboxModal?.setAttribute("aria-hidden", "true");
  };

  document.querySelectorAll(".gallery-tile").forEach((tile) => {
    tile.addEventListener("click", () => {
      const src = tile.getAttribute("data-lightbox");
      const cap = tile.getAttribute("data-caption") || "";
      if (lightboxImg && src) {
        lightboxImg.src = src;
        lightboxImg.alt = cap;
      }
      if (lightboxCaption) lightboxCaption.textContent = cap;
      lightboxModal?.classList.add("is-open");
      lightboxModal?.setAttribute("aria-hidden", "false");
    });
  });

  lightboxClose?.addEventListener("click", closeLightbox);
  lightboxModal?.addEventListener("click", (e) => {
    if (e.target === lightboxModal) closeLightbox();
  });

  // 9.5 Six Forest Scents Interactive Picker & Single-Vessel Photo Switcher
  const SCENTS_CATALOG = {
    moss: {
      no: "NO. 01 / FOREST COLLECTION",
      name: "霧曉苔徑",
      en: "Misty Moss Trail",
      sub: "雨後苔蘚・冷杉嫩葉・岩蘭草",
      mood: "晨間清新 · 01",
      tagClass: "tag-day",
      desc: "彷彿剛下過微雨的清晨步入山林小徑，冷杉針葉與潮潤苔蘚在空氣裡緩緩散開，帶來潔淨透徹的森林呼吸感，適合早晨甦醒與專注工作時點燃。",
      top: "冷杉嫩葉、露水青草、青檸皮",
      mid: "雨後苔蘚、山羊齒蕨、潮濕石木",
      base: "岩蘭草、白雪松、清淨白麝香",
      scene: "推薦時刻：晨間閱讀・午後書房",
      img: "assets/product-white-pots.jpg",
    },
    tea: {
      no: "NO. 02 / FOREST COLLECTION",
      name: "雲杉白茶",
      en: "Spruce & White Tea",
      sub: "高山白茶・無花果葉・白檀木",
      mood: "輕柔茶木 · 02",
      tagClass: "tag-day",
      desc: "清透的高山白茶與青翠無花果葉交織出微甜草木氣息，尾韻緩緩轉為柔暖白檀木，像陽光斜照在窗台植栽上的安穩午後。",
      top: "高山白茶芽、無花果葉、佛手柑",
      mid: "銀針茶韻、山谷鈴蘭、鼠尾草",
      base: "白檀木、溫潤雪松、棉柔白麝香",
      scene: "推薦時刻：午後咖啡・放空片刻",
      img: "assets/product-white-hoya.jpg",
    },
    hinoki: {
      no: "NO. 03 / FOREST COLLECTION",
      name: "檜林深處",
      en: "Deep Hinoki Woods",
      sub: "台灣扁柏・紅檜木屑・老山檀香",
      mood: "沉靜純木 · 03",
      tagClass: "tag-night",
      desc: "以台灣高山檜木林為靈感，純粹厚實的扁柏與紅檜木屑氣息沉靜安定，點燃瞬間彷彿置身雲霧繚繞的千年神木步道，讓思緒自然沉澱。",
      top: "青檸皮、台灣肖楠葉、冷杉針",
      mid: "台灣扁柏、紅檜木屑、松脂",
      base: "老山檀香、廣藿香、溫潤乳香",
      scene: "推薦時刻：冥想靜心・雨天午後",
      img: "assets/product-blue-globe.jpg",
    },
    mimosa: {
      no: "NO. 04 / FOREST COLLECTION",
      name: "金合歡暖陽",
      en: "Sunlit Mimosa",
      sub: "金合歡花・洋甘菊・溫潤雪松",
      mood: "暖陽花木 · 04",
      tagClass: "tag-day",
      desc: "捕捉林間樹梢盛開的金黃合歡花球香氣，微甜蓬鬆的花粉揉合洋甘菊與柔和雪松木質，如春日林隙微風般輕盈療癒。",
      top: "苦橙葉、甜橙皮、晨光梨香",
      mid: "金合歡花、洋甘菊、野生花蜜",
      base: "溫潤雪松、零陵香豆、安息香",
      scene: "推薦時刻：週末晨間・親友相聚",
      img: "assets/product-white-pots.jpg",
    },
    ember: {
      no: "NO. 05 / FOREST COLLECTION",
      name: "暮色營火",
      en: "Dusk Ember",
      sub: "癒創木・烘烤栗木・暖意琥珀",
      mood: "深夜暖木 · 05",
      tagClass: "tag-night",
      desc: "日落後山谷營地裡微弱跳動的木柴火光，煙燻癒創木與烘烤栗木揉合暖意琥珀，微醺而富有層次，最契合深夜書桌與獨處靈感時光。",
      top: "黑胡椒粒、杜松子、煙燻佛手柑",
      mid: "癒創木、烘烤栗木、乾燥松果",
      base: "暖琥珀、大西洋雪松、絲絨香草木",
      scene: "推薦時刻：深夜書桌・小酌微醺",
      img: "assets/product-blue-globe.jpg",
    },
    moon: {
      no: "NO. 06 / FOREST COLLECTION",
      name: "月夜棲羽",
      en: "Moonlit Plume",
      sub: "真正薰衣草・絲柏・印度檀木",
      mood: "舒眠夜林 · 06",
      tagClass: "tag-night",
      desc: "獻給夜林守護者的柔和安眠香調。純淨薰衣草與洋甘菊輕拂過微涼絲柏，收尾於溫厚印度檀木與沒藥樹脂，陪你安穩滑入深沉夢鄉。",
      top: "真正薰衣草、洋甘菊花蕾、微涼尤加利",
      mid: "地中海絲柏、花梨木、鼠尾草",
      base: "印度檀木、沒藥樹脂、柔棉白麝香",
      scene: "推薦時刻：睡前放鬆・深夜閱讀",
      img: "assets/product-white-hoya.jpg",
    },
  };

  const spotlightImg = document.getElementById("spotlight-img");
  const spotlightTag = document.getElementById("spotlight-tag");
  const spotlightNo = document.getElementById("spotlight-no");
  const spotlightTitle = document.getElementById("spotlight-title");
  const spotlightSub = document.getElementById("spotlight-sub");
  const spotlightDesc = document.getElementById("spotlight-desc");
  const spotlightTopNote = document.getElementById("spotlight-top-note");
  const spotlightMidNote = document.getElementById("spotlight-mid-note");
  const spotlightBaseNote = document.getElementById("spotlight-base-note");
  const spotlightScene = document.getElementById("spotlight-scene");
  const spotlightCheckoutBtn = document.getElementById("spotlight-checkout-btn");
  const vesselThumbs = document.querySelectorAll(".vessel-thumb");
  const scentCards = document.querySelectorAll(".scent-card");

  const setActiveVesselThumb = (imgSrc) => {
    if (spotlightImg && imgSrc) spotlightImg.src = imgSrc;
    vesselThumbs.forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.img === imgSrc);
    });
  };

  vesselThumbs.forEach((btn) => {
    btn.addEventListener("click", () => setActiveVesselThumb(btn.dataset.img));
  });

  const selectScent = (scentId) => {
    const item = SCENTS_CATALOG[scentId];
    if (!item) return;

    scentCards.forEach((card) => {
      const active = card.dataset.scentId === scentId;
      card.classList.toggle("is-active", active);
      card.setAttribute("aria-checked", String(active));
    });

    if (spotlightNo) spotlightNo.textContent = item.no;
    if (spotlightTitle) {
      spotlightTitle.innerHTML = `${item.name} <span class="en-name">${item.en}</span>`;
    }
    if (spotlightSub) spotlightSub.textContent = item.sub;
    if (spotlightDesc) spotlightDesc.textContent = item.desc;
    if (spotlightTopNote) spotlightTopNote.textContent = item.top;
    if (spotlightMidNote) spotlightMidNote.textContent = item.mid;
    if (spotlightBaseNote) spotlightBaseNote.textContent = item.base;
    if (spotlightScene) spotlightScene.textContent = item.scene;
    if (spotlightTag) {
      spotlightTag.textContent = item.mood;
      spotlightTag.className = `product-tag ${item.tagClass}`;
    }
    const fullLabel = `${item.name} ${item.en}`;
    if (spotlightCheckoutBtn) {
      spotlightCheckoutBtn.textContent = `選擇「${item.name}」前往結帳`;
      spotlightCheckoutBtn.dataset.scent = fullLabel;
    }
    setActiveVesselThumb(item.img);
  };

  scentCards.forEach((card) => {
    card.addEventListener("click", () => selectScent(card.dataset.scentId));
  });

  // 10. Checkout & Conservation Donation Modal
  const reserveModal = document.getElementById("reserve-modal");
  const reserveDialog = reserveModal?.querySelector(".reserve-dialog");
  const reserveClose = document.getElementById("reserve-close");
  const reserveForm = document.getElementById("reserve-form");
  const reserveEdition = document.getElementById("reserve-edition");
  const reserveQty = document.getElementById("reserve-qty");
  const reserveName = document.getElementById("reserve-name");
  const reserveContact = document.getElementById("reserve-contact");
  const summaryTotal = document.getElementById("summary-total");
  const summaryDonateAmt = document.getElementById("summary-donate-amt");
  const summaryCharity = document.getElementById("summary-charity");
  const reserveSuccess = document.getElementById("reserve-success");
  const reserveSuccessMsg = document.getElementById("reserve-success-msg");
  const reserveThanksQuote = document.getElementById("reserve-thanks-quote");
  const reserveDoneBtn = document.getElementById("reserve-done-btn");

  const CHARITY_THANKS = {
    "台灣猛禽研究會":
      "「謝謝您與『台灣猛禽研究會』同行。因為這份溫柔的支持，草鴞與夜行性貓頭鷹得以在台灣的草澤與山林間安心棲息、展翅翱翔。願這盞 Owl Light 在每個夜裡，也像山林守護者般靜靜陪伴著您。」",
    "荒野保護協會":
      "「謝謝您將這份森光心意託付給『荒野保護協會』。守護一片荒野，就是替無數昆蟲、古樹與夜間生靈保留回家的路。願當燭光點亮時，那股純粹的自然氣息也溫柔滋養您的日常。」",
    "中華民國野鳥學會":
      "「謝謝您攜手『中華民國野鳥學會』守護飛羽家園。每一份對野鳥與棲地的善意，都是送給天空最美的禮物。願 Owl Light 伴隨您度過每個寧靜片刻，也祝福山林裡永遠迴盪著清澈鳥鳴。」",
  };

  const getSelectedCharity = () => {
    const checked = reserveForm?.querySelector('input[name="charity"]:checked');
    return checked ? checked.value : "台灣猛禽研究會";
  };

  const updateCheckoutSummary = () => {
    if (!reserveEdition || !reserveQty) return;
    const selectedOpt = reserveEdition.options[reserveEdition.selectedIndex];
    const unitPrice = Number(selectedOpt?.dataset.price || 1280);
    const qty = Number(reserveQty.value || 1);
    const total = unitPrice * qty;
    const donation = Math.round(total * 0.05);
    const charity = getSelectedCharity();

    if (summaryTotal) summaryTotal.textContent = `NT$ ${total.toLocaleString()}`;
    if (summaryDonateAmt) summaryDonateAmt.textContent = `NT$ ${donation.toLocaleString()}`;
    if (summaryCharity) summaryCharity.textContent = charity;
  };

  reserveEdition?.addEventListener("change", updateCheckoutSummary);
  reserveQty?.addEventListener("change", updateCheckoutSummary);
  reserveForm?.querySelectorAll('input[name="charity"]').forEach((radio) => {
    radio.addEventListener("change", updateCheckoutSummary);
  });

  const openReserve = (scentName) => {
    if (reserveForm) reserveForm.hidden = false;
    if (reserveSuccess) reserveSuccess.hidden = true;
    if (reserveDialog) reserveDialog.scrollTop = 0;
    if (reserveEdition && scentName) {
      const match = Array.from(reserveEdition.options).find((o) => o.value === scentName);
      if (match) reserveEdition.value = scentName;
    }
    updateCheckoutSummary();
    reserveModal?.classList.add("is-open");
    reserveModal?.setAttribute("aria-hidden", "false");
  };

  const closeReserve = () => {
    reserveModal?.classList.remove("is-open");
    reserveModal?.setAttribute("aria-hidden", "true");
  };

  document.querySelectorAll(".reserve-trigger").forEach((btn) => {
    btn.addEventListener("click", () => {
      const chosenScent = btn.getAttribute("data-scent") || spotlightCheckoutBtn?.dataset.scent;
      openReserve(chosenScent);
    });
  });

  reserveClose?.addEventListener("click", closeReserve);
  reserveDoneBtn?.addEventListener("click", closeReserve);
  reserveModal?.addEventListener("click", (e) => {
    if (e.target === reserveModal) closeReserve();
  });

  reserveForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    const who = reserveName?.value.trim() || "森友";
    const chosen = reserveEdition?.value || "霧曉苔徑 Misty Moss Trail";
    const qty = Number(reserveQty?.value || 1);
    const selectedOpt = reserveEdition?.options[reserveEdition.selectedIndex];
    const total = Number(selectedOpt?.dataset.price || 1280) * qty;
    const donation = Math.round(total * 0.05);
    const contact = reserveContact?.value.trim() || "";
    const charity = getSelectedCharity();

    reserveForm.hidden = true;
    if (reserveSuccess) reserveSuccess.hidden = false;
    if (reserveDialog) reserveDialog.scrollTop = 0;
    if (reserveSuccessMsg) {
      reserveSuccessMsg.textContent =
        `${who} 您好，已完成「${chosen} × ${qty} 顆」（總計 NT$ ${total.toLocaleString()}）的收藏結帳！我們已同步提撥 NT$ ${donation.toLocaleString()} 捐贈予「${charity}」，後續出貨與捐款收據資訊將寄送至 ${contact}。`;
    }
    if (reserveThanksQuote) {
      reserveThanksQuote.textContent = CHARITY_THANKS[charity] || CHARITY_THANKS["台灣猛禽研究會"];
    }
    reserveForm.reset();
    updateCheckoutSummary();
  });

  // Escape key closes active modals
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeLightbox();
      closeReserve();
    }
  });
});
