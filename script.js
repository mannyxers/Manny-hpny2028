/* =====================================================================
   Manny xers — HPNY 2028 Interactive Card Maker & Wish Wall
   ===================================================================== */

const FIRESTORE_COLLECTION = "mannyxers_hpny2028_wishes";
const firebaseConfig = {
  apiKey: "AIzaSyBvVDHO2PvFJXY9JMPB1YQ40kNc2IBXFt0",
  authDomain: "mannyxers-hpny2028.firebaseapp.com",
  projectId: "mannyxers-hpny2028",
  storageBucket: "mannyxers-hpny2028.firebasestorage.app",
  messagingSenderId: "379012027568",
  appId: "1:379012027568:web:8a356d9ae9a19a5511d775",
  measurementId: "G-10S9FCJSC5"
};

const isFirebaseConfigured =
  Boolean(firebaseConfig.apiKey) &&
  Boolean(firebaseConfig.projectId) &&
  !firebaseConfig.apiKey.startsWith("YOUR_") &&
  !firebaseConfig.projectId.startsWith("YOUR_");

let firestoreDb = null;
if (isFirebaseConfigured && window.firebase && typeof window.firebase.initializeApp === "function") {
  try {
    if (!window.firebase.apps.length) {
      window.firebase.initializeApp(firebaseConfig);
    }
    firestoreDb = window.firebase.firestore();
  } catch (err) {
    console.warn("ไม่สามารถเชื่อมต่อ Firebase ได้ จะสลับใช้ localStorage แทน:", err);
  }
}

const STORAGE_KEY = "mannyxers_hpny2028_wishes_v1";
const REACTED_KEY = "mannyxers_hpny2028_reacted_v1";

/* =====================================================================
   Helper: Toast Notification
   ===================================================================== */
const toastEl = document.getElementById("toast");
const toastTextEl = document.getElementById("toastText");
let toastTimer = null;

function showToast(message, durationMs = 2000) {
  if (!toastEl || !toastTextEl) return;
  toastTextEl.textContent = message;
  toastEl.classList.add("is-visible");
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => {
    toastEl.classList.remove("is-visible");
  }, durationMs);
}

/* =====================================================================
   Top-Right Copy Link Button
   ===================================================================== */
const copyLinkBtn = document.getElementById("copyLinkBtn");
let copyBtnTimer = null;

function fallbackCopy(text) {
  const ta = document.createElement("textarea");
  ta.value = text;
  ta.setAttribute("readonly", "");
  ta.style.position = "fixed";
  ta.style.top = "-9999px";
  document.body.appendChild(ta);
  ta.select();
  ta.setSelectionRange(0, text.length);
  let ok = false;
  try { ok = document.execCommand("copy"); } catch { ok = false; }
  document.body.removeChild(ta);
  return ok;
}

if (copyLinkBtn) {
  copyLinkBtn.addEventListener("click", async () => {
    const url = window.location.href;
    let copied = false;
    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(url);
        copied = true;
      } catch { copied = false; }
    }
    if (!copied) copied = fallbackCopy(url);
    if (copied) {
      showToast("คัดลอกลิงก์แล้ว!", 2000);
      copyLinkBtn.classList.add("is-copied");
      window.clearTimeout(copyBtnTimer);
      copyBtnTimer = window.setTimeout(() => copyLinkBtn.classList.remove("is-copied"), 2000);
    }
  });
}

/* =====================================================================
   Confetti / Fireworks Engine (Canvas — โทนน้ำเงิน/ฟ้า/เงิน)
   ===================================================================== */
const confettiCanvas = document.getElementById("confettiCanvas");
const confettiCtx = confettiCanvas ? confettiCanvas.getContext("2d") : null;
let confettiParticles = [];
let confettiRaf = null;

function resizeConfetti() {
  if (!confettiCanvas) return;
  confettiCanvas.width = window.innerWidth;
  confettiCanvas.height = window.innerHeight;
}
window.addEventListener("resize", resizeConfetti);
resizeConfetti();

function launchConfetti(originX = window.innerWidth / 2, originY = window.innerHeight * 0.32, count = 95) {
  if (!confettiCtx) return;
  const colors = ["#2563EB", "#38BDF8", "#93C5FD", "#DBEAFE", "#1D4ED8", "#7DD3FC", "#E0F2FE"];
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 3 + Math.random() * 8;
    confettiParticles.push({
      x: originX,
      y: originY,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - (3 + Math.random() * 4),
      size: 6 + Math.random() * 6,
      color: colors[Math.floor(Math.random() * colors.length)],
      rotation: Math.random() * 360,
      vr: (Math.random() - 0.5) * 14,
      gravity: 0.16 + Math.random() * 0.08,
      alpha: 1,
      shape: Math.random() > 0.35 ? "rect" : "circle"
    });
  }
  if (!confettiRaf) animateConfetti();
}

function animateConfetti() {
  if (!confettiCtx) return;
  confettiCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);

  confettiParticles = confettiParticles.filter((p) => {
    p.x += p.vx;
    p.y += p.vy;
    p.vy += p.gravity;
    p.vx *= 0.99;
    p.rotation += p.vr;
    p.alpha -= 0.0085;
    if (p.alpha <= 0 || p.y > confettiCanvas.height + 30) return false;

    confettiCtx.save();
    confettiCtx.globalAlpha = p.alpha;
    confettiCtx.translate(p.x, p.y);
    confettiCtx.rotate((p.rotation * Math.PI) / 180);
    confettiCtx.fillStyle = p.color;
    if (p.shape === "rect") {
      confettiCtx.fillRect(-p.size / 2, -p.size * 0.35, p.size, p.size * 0.7);
    } else {
      confettiCtx.beginPath();
      confettiCtx.arc(0, 0, p.size * 0.4, 0, Math.PI * 2);
      confettiCtx.fill();
    }
    confettiCtx.restore();
    return true;
  });

  if (confettiParticles.length > 0) {
    confettiRaf = window.requestAnimationFrame(animateConfetti);
  } else {
    confettiRaf = null;
  }
}

/* =====================================================================
   Part 1A: Countdown to January 1, 2028 00:00 (Asia/Bangkok UTC+7)
   ===================================================================== */
const cdDays = document.getElementById("cdDays");
const cdHours = document.getElementById("cdHours");
const cdMinutes = document.getElementById("cdMinutes");
const cdSeconds = document.getElementById("cdSeconds");
const countdownLabel = document.getElementById("countdownLabel");
const countdownGrid = document.getElementById("countdownGrid");
const birthdayBanner = document.getElementById("birthdayBanner");

function updateCountdown() {
  const nowMs = Date.now();
  const targetMs = Date.parse("2028-01-01T00:00:00+07:00");
  const diffMs = targetMs - nowMs;

  if (diffMs <= 0) {
    if (countdownGrid) countdownGrid.hidden = true;
    if (countdownLabel) countdownLabel.textContent = "เข้าสู่ปีใหม่ 2028 แล้ว! 🎆";
    if (birthdayBanner) birthdayBanner.hidden = false;
    return;
  }

  if (countdownGrid) countdownGrid.hidden = false;
  if (birthdayBanner) birthdayBanner.hidden = true;

  const totalSec = Math.floor(diffMs / 1000);
  const days = Math.floor(totalSec / 86400);
  const hours = Math.floor((totalSec % 86400) / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;

  if (cdDays) cdDays.textContent = String(days).padStart(2, "0");
  if (cdHours) cdHours.textContent = String(hours).padStart(2, "0");
  if (cdMinutes) cdMinutes.textContent = String(mins).padStart(2, "0");
  if (cdSeconds) cdSeconds.textContent = String(secs).padStart(2, "0");
}

updateCountdown();
window.setInterval(updateCountdown, 1000);

/* =====================================================================
   Part 1B: Fireworks Button
   ===================================================================== */
const fireworkBtn = document.getElementById("fireworkBtn");
const fireworkStage = document.getElementById("fireworkStage");
const cakeHint = document.getElementById("cakeHint");

if (fireworkBtn) {
  fireworkBtn.addEventListener("click", () => {
    const rect = fireworkStage ? fireworkStage.getBoundingClientRect() : {
      left: window.innerWidth / 2,
      top: window.innerHeight * 0.3,
      width: 0,
      height: 0
    };
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;

    launchConfetti(cx, cy, 115);
    window.setTimeout(() => launchConfetti(cx - 120, cy - 20, 50), 200);
    window.setTimeout(() => launchConfetti(cx + 120, cy - 20, 50), 340);

    if (cakeHint) cakeHint.textContent = "Happy New Year 2028 ให้ Manny xers ปังๆ ทั้งปี! 💙";
    showToast("จุดพลุ HPNY 2028 แล้ว! 🎆💙");
  });
}

/* =====================================================================
   Part 1C: Walking / Clickable Dog & Cat
   ===================================================================== */
const duckWalker = document.getElementById("duckWalker");
const duckBtn = document.getElementById("duckBtn");
const duckSpeech = document.getElementById("duckSpeech");
const duckMessages = [
  "โฮ่ง! เมี้ยว! HPNY 2028 💙",
  "ขอให้ Manny xers ปังๆ ทั้งปี!",
  "ทีมสีน้ำเงินรายงานตัว 🐶🐱",
  "สตรีมสนุก คนดูรักเยอะๆ น้า ✨",
  "ส่งหัวใจฟ้าให้รัวๆ 💙"
];
let duckSpeechTimer = null;

if (duckWalker) {
  window.setInterval(() => {
    const style = window.getComputedStyle(duckWalker);
    const mat = new DOMMatrixReadOnly(style.transform);
    duckWalker.classList.toggle("is-facing-left", mat.a < 0);
  }, 180);
}

if (duckBtn && duckSpeech) {
  duckBtn.addEventListener("click", () => {
    const msg = duckMessages[Math.floor(Math.random() * duckMessages.length)];
    duckSpeech.textContent = msg;
    duckSpeech.classList.add("is-open");

    duckBtn.classList.remove("is-bouncing");
    void duckBtn.offsetWidth;
    duckBtn.classList.add("is-bouncing");

    if (duckWalker) duckWalker.classList.add("is-paused");
    window.clearTimeout(duckSpeechTimer);
    duckSpeechTimer = window.setTimeout(() => {
      duckSpeech.classList.remove("is-open");
      if (duckWalker) duckWalker.classList.remove("is-paused");
    }, 2400);
  });
}

/* =====================================================================
   Part 2: Card Decorator Studio (Live Preview + Drag & Drop Stickers)
   ===================================================================== */
const cardPreview = document.getElementById("cardPreview");
const previewMessage = document.getElementById("previewMessage");
const previewSender = document.getElementById("previewSender");
const senderInput = document.getElementById("senderInput");
const messageInput = document.getElementById("messageInput");
const charCount = document.getElementById("charCount");
const stickerLayer = document.getElementById("stickerLayer");
const rotateStickerBtn = document.getElementById("rotateStickerBtn");
const deleteStickerBtn = document.getElementById("deleteStickerBtn");
const clearStickersBtn = document.getElementById("clearStickersBtn");
const submitCardBtn = document.getElementById("submitCardBtn");
const downloadCardBtn = document.getElementById("downloadCardBtn");

const editorState = {
  paper: "blue",
  washi: "blue",
  font: "mali",
  color: "#14284B",
  align: "center",
  size: "md",
  stickers: [
    { id: "st-init-1", type: "image", src: "IMG_1469.JPG", label: "Manny xers", x: 16, y: 78, rot: -8 },
    { id: "st-init-2", type: "emoji", emoji: "🐶", x: 15, y: 18, rot: -10 },
    { id: "st-init-3", type: "emoji", emoji: "🐱", x: 85, y: 82, rot: 12 },
    { id: "st-init-4", type: "emoji", emoji: "💙", x: 84, y: 20, rot: 8 }
  ]
};
let selectedStickerId = null;

function applyEditorStyleClasses() {
  if (!cardPreview) return;
  cardPreview.className = [
    "wish-card",
    "card-editor",
    `paper-${editorState.paper}`,
    `washi-${editorState.washi}`,
    `font-${editorState.font}`,
    `align-${editorState.align}`,
    `size-${editorState.size}`
  ].join(" ");

  if (previewMessage) previewMessage.style.color = editorState.color;
  if (previewSender && previewSender.parentElement) {
    previewSender.parentElement.style.color = editorState.color;
  }
}

function updateTextPreview() {
  const msg = messageInput ? messageInput.value : "";
  const sender = senderInput ? senderInput.value.trim() : "";
  if (previewMessage) {
    previewMessage.textContent = msg.trim() ? msg : "พิมพ์คำอวยพรปีใหม่ 2028 ให้ Manny xers ตรงนี้ได้เลย...";
  }
  if (previewSender) {
    previewSender.textContent = sender || "ไม่ระบุชื่อ";
  }
  if (charCount) {
    charCount.textContent = String(msg.length);
  }
}

function updateStickerActionButtons() {
  const hasSelected = Boolean(selectedStickerId && editorState.stickers.some((s) => s.id === selectedStickerId));
  if (rotateStickerBtn) rotateStickerBtn.disabled = !hasSelected;
  if (deleteStickerBtn) deleteStickerBtn.disabled = !hasSelected;
  if (clearStickersBtn) clearStickersBtn.disabled = editorState.stickers.length === 0;
}

function createStickerNode(s) {
  const el = document.createElement("span");
  const isImage = s.type === "image" || Boolean(s.src);
  el.className = "placed-sticker" + (isImage ? " is-image" : "");
  el.style.left = `${s.x ?? 50}%`;
  el.style.top = `${s.y ?? 50}%`;
  el.style.setProperty("--rot", `${s.rot || 0}deg`);

  if (isImage) {
    const img = document.createElement("img");
    img.src = s.src || "IMG_1469.JPG";
    img.alt = s.label || "Manny xers sticker";
    img.draggable = false;
    el.appendChild(img);
  } else {
    el.textContent = s.emoji || "💙";
  }
  return el;
}

function renderEditorStickers() {
  if (!stickerLayer) return;
  stickerLayer.innerHTML = "";

  editorState.stickers.forEach((st) => {
    const el = createStickerNode(st);
    if (st.id === selectedStickerId) el.classList.add("is-selected");
    el.dataset.id = st.id;
    el.setAttribute("role", "button");
    el.setAttribute("aria-label", `สติ๊กเกอร์ ${st.label || st.emoji || "รูป"} ลากเพื่อย้ายตำแหน่ง`);

    attachStickerDrag(el, st);
    stickerLayer.appendChild(el);
  });

  updateStickerActionButtons();
}

function attachStickerDrag(el, st) {
  let dragging = false;

  el.addEventListener("pointerdown", (e) => {
    e.stopPropagation();
    selectedStickerId = st.id;
    renderEditorStickers();
    dragging = true;
    const liveEl = stickerLayer.querySelector(`[data-id="${st.id}"]`);
    if (liveEl && liveEl.setPointerCapture) {
      liveEl.setPointerCapture(e.pointerId);
    }

    const onMove = (ev) => {
      if (!dragging || !cardPreview) return;
      const rect = cardPreview.getBoundingClientRect();
      const xPct = ((ev.clientX - rect.left) / rect.width) * 100;
      const yPct = ((ev.clientY - rect.top) / rect.height) * 100;
      st.x = Math.min(93, Math.max(7, Math.round(xPct * 10) / 10));
      st.y = Math.min(92, Math.max(10, Math.round(yPct * 10) / 10));
      const target = stickerLayer.querySelector(`[data-id="${st.id}"]`);
      if (target) {
        target.style.left = `${st.x}%`;
        target.style.top = `${st.y}%`;
      }
    };

    const onUp = () => {
      dragging = false;
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
    };

    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
  });
}

if (cardPreview) {
  cardPreview.addEventListener("pointerdown", () => {
    if (selectedStickerId) {
      selectedStickerId = null;
      renderEditorStickers();
    }
  });
}

function bindOptionGroup(containerId, attr, stateKey) {
  const group = document.getElementById(containerId);
  if (!group) return;
  group.addEventListener("click", (e) => {
    const btn = e.target.closest("button");
    if (!btn || !btn.dataset[attr]) return;
    group.querySelectorAll("button").forEach((b) => b.classList.remove("is-active"));
    btn.classList.add("is-active");
    editorState[stateKey] = btn.dataset[attr];
    applyEditorStyleClasses();
  });
}

bindOptionGroup("paperOptions", "paper", "paper");
bindOptionGroup("washiOptions", "washi", "washi");
bindOptionGroup("fontOptions", "font", "font");
bindOptionGroup("colorOptions", "color", "color");
bindOptionGroup("alignOptions", "align", "align");
bindOptionGroup("sizeOptions", "size", "size");

if (senderInput) senderInput.addEventListener("input", updateTextPreview);
if (messageInput) messageInput.addEventListener("input", updateTextPreview);

const stickerTray = document.getElementById("stickerTray");
if (stickerTray) {
  stickerTray.addEventListener("click", (e) => {
    const btn = e.target.closest(".sticker-stamp");
    if (!btn) return;
    if (editorState.stickers.length >= 16) {
      showToast("แปะสติ๊กเกอร์ครบ 16 ชิ้นแล้วน้า ✨");
      return;
    }
    const id = `st-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const isImg = Boolean(btn.dataset.img);
    const newSticker = isImg
      ? {
          id,
          type: "image",
          src: btn.dataset.img,
          label: btn.dataset.label || "Manny xers",
          x: Math.round(25 + Math.random() * 50),
          y: Math.round(30 + Math.random() * 45),
          rot: Math.round(-12 + Math.random() * 24)
        }
      : {
          id,
          type: "emoji",
          emoji: btn.dataset.emoji,
          x: Math.round(28 + Math.random() * 44),
          y: Math.round(26 + Math.random() * 46),
          rot: Math.round(-18 + Math.random() * 36)
        };
    editorState.stickers.push(newSticker);
    selectedStickerId = id;
    renderEditorStickers();
  });
}

if (rotateStickerBtn) {
  rotateStickerBtn.addEventListener("click", () => {
    const st = editorState.stickers.find((s) => s.id === selectedStickerId);
    if (!st) return;
    st.rot = ((st.rot + 25 + 180) % 360) - 180;
    renderEditorStickers();
  });
}

if (deleteStickerBtn) {
  deleteStickerBtn.addEventListener("click", () => {
    if (!selectedStickerId) return;
    editorState.stickers = editorState.stickers.filter((s) => s.id !== selectedStickerId);
    selectedStickerId = null;
    renderEditorStickers();
  });
}

if (clearStickersBtn) {
  clearStickersBtn.addEventListener("click", () => {
    editorState.stickers = [];
    selectedStickerId = null;
    renderEditorStickers();
  });
}

if (downloadCardBtn && cardPreview) {
  downloadCardBtn.addEventListener("click", async () => {
    if (typeof window.html2canvas !== "function") {
      showToast("โหลดเครื่องมือสร้างรูปไม่สำเร็จ กรุณาลองใหม่อีกครั้ง");
      return;
    }
    downloadCardBtn.disabled = true;
    const prevText = downloadCardBtn.textContent;
    downloadCardBtn.textContent = "กำลังสร้างรูป...";
    cardPreview.classList.add("is-exporting");

    try {
      const canvas = await window.html2canvas(cardPreview, {
        scale: 2,
        backgroundColor: null,
        useCORS: true,
        logging: false
      });
      const link = document.createElement("a");
      link.download = "mannyxers-hpny2028-wish.png";
      link.href = canvas.toDataURL("image/png");
      link.click();
      showToast("ดาวน์โหลดการ์ดเป็นรูป PNG แล้ว! 📸", 2200);
    } catch (err) {
      console.error(err);
      showToast("เกิดข้อผิดพลาดระหว่างสร้างรูป กรุณาลองใหม่");
    } finally {
      cardPreview.classList.remove("is-exporting");
      downloadCardBtn.disabled = false;
      downloadCardBtn.textContent = prevText;
    }
  });
}

/* =====================================================================
   Part 3: Wish Wall Data Layer (Firestore Ready + localStorage Fallback)
   ===================================================================== */
const storageBadge = document.getElementById("storageBadge");
const wishBoard = document.getElementById("wishBoard");
const wishCount = document.getElementById("wishCount");

if (storageBadge) {
  storageBadge.textContent = firestoreDb
    ? "🟢 ออนไลน์ Realtime (ทุกคนเห็นการ์ดร่วมกัน)"
    : "โหมดทดลองในเครื่อง (รอใส่ firebaseConfig)";
}

const SAMPLE_WISHES = [
  {
    id: "sample-1",
    sender: "พี่แชท",
    message: "HPNY 2028 นะ Manny xers! ขอให้ปีนี้มีแต่เรื่องดีๆ ปังๆ ยิ้มเยอะๆ 💙🐶🐱",
    paper: "gingham",
    washi: "cobalt",
    font: "mali",
    color: "#14284B",
    align: "center",
    size: "md",
    stickers: [
      { type: "emoji", emoji: "🐶", x: 15, y: 18, rot: -12 },
      { type: "emoji", emoji: "💙", x: 85, y: 20, rot: 14 },
      { type: "emoji", emoji: "🐱", x: 84, y: 82, rot: 8 }
    ],
    reactions: { heart: 16, dog: 11, cat: 13 },
    createdAt: Date.now() - 1000 * 60 * 60 * 12,
    tilt: -1.4
  },
  {
    id: "sample-2",
    sender: "แอดมิน",
    message: "สวัสดีปีใหม่ 2028 ดูแลสุขภาพด้วยนะ อย่าลืมพักผ่อน พวกเราซัพพอร์ตเสมอ 🎆✨",
    paper: "notebook",
    washi: "blue",
    font: "itim",
    color: "#1D4ED8",
    align: "left",
    size: "md",
    stickers: [
      { type: "emoji", emoji: "🎆", x: 85, y: 20, rot: 10 },
      { type: "emoji", emoji: "💙", x: 82, y: 82, rot: -8 }
    ],
    reactions: { heart: 20, dog: 8, cat: 9 },
    createdAt: Date.now() - 1000 * 60 * 60 * 5,
    tilt: 1.5
  }
];

function getLocalReactedMap() {
  try { return JSON.parse(localStorage.getItem(REACTED_KEY) || "{}"); }
  catch { return {}; }
}

function saveLocalReactedMap(map) {
  try { localStorage.setItem(REACTED_KEY, JSON.stringify(map)); } catch {}
}

function loadLocalWishes() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(SAMPLE_WISHES));
      return SAMPLE_WISHES.slice();
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length ? parsed : SAMPLE_WISHES.slice();
  } catch {
    return SAMPLE_WISHES.slice();
  }
}

function saveLocalWishes(list) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(list)); } catch {}
}

let wishes = [];

function toMillis(value) {
  if (!value) return 0;
  if (typeof value === "number") return Number.isFinite(value) ? value : 0;
  if (typeof value.toMillis === "function") return value.toMillis();
  if (typeof value.seconds === "number") return value.seconds * 1000;
  const parsed = Date.parse(String(value));
  return Number.isFinite(parsed) ? parsed : 0;
}

function fetchWishes() {
  if (firestoreDb) {
    firestoreDb
      .collection(FIRESTORE_COLLECTION)
      .onSnapshot(
        (snap) => {
          if (snap.empty) {
            wishes = SAMPLE_WISHES.slice();
          } else {
            wishes = snap.docs
              .map((doc) => ({ ...doc.data(), id: doc.id }))
              .sort((a, b) => toMillis(b.createdAt) - toMillis(a.createdAt));
          }
          renderWishWall();
        },
        (err) => {
          console.warn("ดึงข้อมูล Firestore แบบ Realtime ไม่สำเร็จ ใช้ localStorage แทน:", err);
          if (storageBadge) storageBadge.textContent = "เชื่อมต่อออนไลน์ขัดข้อง (ใช้ข้อมูลในเครื่อง)";
          wishes = loadLocalWishes();
          renderWishWall();
        }
      );
    return;
  }
  wishes = loadLocalWishes();
  renderWishWall();
}

function formatThaiDate(value) {
  const ms = toMillis(value);
  if (!ms) return "";
  try {
    return new Intl.DateTimeFormat("th-TH", {
      day: "numeric",
      month: "short",
      hour: "2-digit",
      minute: "2-digit"
    }).format(new Date(ms));
  } catch {
    return "";
  }
}

function renderWishWall() {
  if (!wishBoard) return;
  if (wishCount) wishCount.textContent = String(wishes.length);
  const reactedMap = getLocalReactedMap();
  wishBoard.innerHTML = "";

  const reactionDefs = [
    { key: "heart", emoji: "💙" },
    { key: "dog", emoji: "🐶" },
    { key: "cat", emoji: "🐱" }
  ];

  wishes.forEach((wish) => {
    const item = document.createElement("article");
    item.className = "wall-item";
    const wishId = String(wish.id || "");
    const tilt = typeof wish.tilt === "number" ? wish.tilt : ((wishId.length % 5) - 2) * 0.9;
    item.style.setProperty("--tilt", `${tilt}deg`);

    const card = document.createElement("div");
    card.className = [
      "wish-card",
      "wall-card",
      `paper-${wish.paper || "blue"}`,
      `washi-${wish.washi || "blue"}`,
      `font-${wish.font || "mali"}`,
      `align-${wish.align || "center"}`,
      `size-${wish.size || "md"}`
    ].join(" ");

    const washi = document.createElement("div");
    washi.className = "washi-tape";
    card.appendChild(washi);

    const inner = document.createElement("div");
    inner.className = "card-inner";
    const mini = document.createElement("div");
    mini.className = "card-header-mini";
    mini.textContent = "🎆 HPNY 2028";
    const msg = document.createElement("div");
    msg.className = "card-message";
    msg.style.color = wish.color || "#14284B";
    msg.textContent = wish.message || "";
    const from = document.createElement("div");
    from.className = "card-from";
    from.style.color = wish.color || "#14284B";
    from.textContent = `— จาก ${wish.sender || "ไม่ระบุชื่อ"}`;
    inner.append(mini, msg, from);
    card.appendChild(inner);

    const layer = document.createElement("div");
    layer.className = "sticker-layer";
    const stickers = Array.isArray(wish.stickers) ? wish.stickers : [];
    stickers.forEach((s) => {
      if (!s || (!s.emoji && !s.src)) return;
      layer.appendChild(createStickerNode(s));
    });
    card.appendChild(layer);

    const bar = document.createElement("div");
    bar.className = "reaction-bar";
    const rGroup = document.createElement("div");
    rGroup.className = "reaction-group";

    reactionDefs.forEach((def) => {
      const rKey = `${wish.id}:${def.key}`;
      const isReacted = Boolean(reactedMap[rKey]);
      const count = (wish.reactions && wish.reactions[def.key]) || 0;

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "react-btn" + (isReacted ? " is-reacted" : "");
      btn.textContent = `${def.emoji} ${count}`;
      btn.setAttribute("aria-label", `ส่งรีแอคชัน ${def.emoji}`);
      btn.addEventListener("click", () => handleReaction(wish.id, def.key));
      rGroup.appendChild(btn);
    });

    const dateEl = document.createElement("span");
    dateEl.className = "wish-date";
    dateEl.textContent = wish.createdAt ? formatThaiDate(wish.createdAt) : "";

    bar.append(rGroup, dateEl);
    item.append(card, bar);
    wishBoard.appendChild(item);
  });
}

async function handleReaction(wishId, key) {
  const wish = wishes.find((w) => w.id === wishId);
  if (!wish) return;
  if (!wish.reactions) wish.reactions = { heart: 0, dog: 0, cat: 0 };

  const map = getLocalReactedMap();
  const rKey = `${wishId}:${key}`;
  const delta = map[rKey] ? -1 : 1;

  if (map[rKey]) delete map[rKey];
  else map[rKey] = true;
  saveLocalReactedMap(map);

  wish.reactions[key] = Math.max(0, (wish.reactions[key] || 0) + delta);
  renderWishWall();

  if (firestoreDb) {
    if (!wishId.startsWith("sample-")) {
      try {
        await firestoreDb
          .collection(FIRESTORE_COLLECTION)
          .doc(wishId)
          .update({
            [`reactions.${key}`]: window.firebase.firestore.FieldValue.increment(delta)
          });
      } catch (err) {
        console.warn("อัปเดตรีแอคชันบน Firestore ไม่สำเร็จ:", err);
      }
    }
  } else {
    saveLocalWishes(wishes);
  }
}

if (submitCardBtn) {
  submitCardBtn.addEventListener("click", async () => {
    const rawMsg = messageInput ? messageInput.value.trim() : "";
    if (!rawMsg) {
      showToast("เขียนคำอวยพรปีใหม่ 2028 ก่อนส่งน้า 💙");
      if (messageInput) messageInput.focus();
      return;
    }

    const newWish = {
      sender: (senderInput && senderInput.value.trim()) || "พี่แชทไม่ระบุชื่อ",
      message: rawMsg,
      paper: editorState.paper,
      washi: editorState.washi,
      font: editorState.font,
      color: editorState.color,
      align: editorState.align,
      size: editorState.size,
      stickers: editorState.stickers.map(({ type, emoji, src, label, x, y, rot }) => ({
        type: type || (src ? "image" : "emoji"),
        ...(src ? { src, label: label || "Manny xers" } : { emoji }),
        x,
        y,
        rot
      })),
      reactions: { heart: 1, dog: 0, cat: 0 },
      createdAt: Date.now(),
      tilt: Number((-2 + Math.random() * 4).toFixed(2))
    };

    submitCardBtn.disabled = true;

    if (firestoreDb) {
      try {
        await firestoreDb.collection(FIRESTORE_COLLECTION).add(newWish);
      } catch (err) {
        console.warn("บันทึก Firestore ไม่สำเร็จ จะเก็บใน localStorage แทน:", err);
        const localWish = { id: `wish-${Date.now()}`, ...newWish };
        wishes = [localWish, ...wishes];
        saveLocalWishes(wishes);
        renderWishWall();
      }
    } else {
      const localWish = { id: `wish-${Date.now()}`, ...newWish };
      wishes = [localWish, ...wishes];
      saveLocalWishes(wishes);
      renderWishWall();
    }

    launchConfetti(window.innerWidth / 2, window.innerHeight * 0.45, 80);
    showToast("ส่งการ์ดขึ้นบอร์ดเรียบร้อยแล้ว! 💙🎆", 2400);

    if (messageInput) messageInput.value = "";
    editorState.stickers = [];
    selectedStickerId = null;
    updateTextPreview();
    renderEditorStickers();

    submitCardBtn.disabled = false;
    const wall = document.getElementById("wishWall");
    if (wall) wall.scrollIntoView({ behavior: "smooth", block: "start" });
  });
}

applyEditorStyleClasses();
updateTextPreview();
renderEditorStickers();
fetchWishes();
