import React, { useEffect, useRef, useState } from "react";

// ==========================================
// ⚙️ BOSHLANG'ICH SOZLAMALAR (O'zingizga moslang)
// ==========================================
const DEFAULT_CONFIG = {
  secretDate: "17.09.2009",
  letterText:
    "Yangi olamga xush kelibsan! ✨\n\nTo‘g‘risi, bizning tariximizni biror kishi kuzatganida, ehtimol, serial deb o‘ylardi. Faqat janrini aniqlash qiyin: romantikami, dramami yoki ba’zida komediyami? 😂\n\nBir qarasam, hammasi yaxshi. Keyin jimlik. Keyin yana nimadir. Bloklash, blokdan chiqarish, profil rasmlari, sirli postlar... Telegramning o‘zi ham bizdan charchagandir. 😂\n\nEsingdami, bir paytlar kelajak haqida gaplashganmiz. Qora atirgul, katta rejalar va juda ko‘p xayollar... O‘ylab qarasam, ikkalamiz ham ba’zan o‘zimizni tushunish uchun alohida qo‘llanmaga muhtoj bo‘lganmiz.\n\nLekin, bu sahifa o‘tmishni qayta boshlash uchun yaratilmagan. Bu safar hammasi boshqachadir. Bu eski olamning davomi emas, balki mutlaqo yangi bir olam.\n\nO‘tmishdagi voqealarni yomon xotira deb hisoblamiman. Kulgan paytlarimiz ham, jiddiy suhbatlarimiz ham, tushunmovchiliklarimiz ham o‘ziga yarasha tarix. Ammo hayot faqat ortga qarab yashash uchun berilmagan.\n\nHozir men kod yozaman, o‘qiyman, o‘z ustimda ishlayman. Sen ham o‘z yo‘lingdasan. Har kimning oldida hali yozilmagan sahifalar bor.\n\nShuning uchun bu xat sendan javob talab qilmaydi. Hech qanday va’da, izoh yoki qaror ham kerak emas. Shunchaki, yangi olamni bemalol kezib chiqishingni, ayrim joylarida kulishingni va bu safar hammasini ortiqcha tahlil qilmasligingni istadim. 😂\n\nXullas, xush kelibsan! Bu olamda hamma narsa hali oldinda. Uni qanday kashf etishing esa o‘zingga bog‘liq.\n\nAgar shu joyigacha o‘qigan bo‘lsang, demak, bugun hech bo‘lmaganda bitta sirli postni guvohi bo'lding. 😂\n\nO‘zingni ehtiyot qil. Seni yaxshi ko'raman (har kuni aytolmasamda o'zim qila oladigan narsalar bilan ko'rsatishga harakat qilaman) :)",
  photoDataUrl: "/photo1.jpg",
  photos: ["/photo1.jpg"],
  projectExtraPhotos: ["/photo2.jpg", "/photo3.jpg", "/photo4.jpg", "/photo6.jpg"],
  telegramBotToken: "9098655115:AAE_c9_Qd89FquvDd13-Nrgu3eMEFpALgDA", // Bot Tokeningizni shu qo'shtirnoq ichiga yozing
  telegramChatId: "5830675049", // Chat ID raqamingizni shu qo'shtirnoq ichiga yozing

};

const STORAGE_KEY = "romantic_stardust_config_v4_ddmmyyyy_sha256";

// Rasm elementini xavfsiz yuklash yordamchi funksiyasi
function loadImageElement(src) {
  return new Promise((resolve, reject) => {
    try {
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => resolve(img);
      img.onerror = (err) => reject(err);
      img.src = src;
    } catch (err) {
      reject(err);
    }
  });
}

// Loyihadagi mavjud qo'shimcha rasmlarni aniqlash
async function resolveProjectPhotos(basePhotos) {
  const uniqueList = Array.from(
    new Set(
      (Array.isArray(basePhotos) ? basePhotos : []).filter(
        (item) => typeof item === "string" && item.trim().length > 0
      )
    )
  );

  for (const extraSrc of DEFAULT_CONFIG.projectExtraPhotos) {
    if (uniqueList.includes(extraSrc)) continue;
    try {
      await loadImageElement(extraSrc);
      uniqueList.push(extraSrc);
    } catch {
      // Loyihada bunday qo'shimcha rasm bo'lmasa o'tkazib yuboriladi
    }
  }

  return uniqueList.length > 0 ? uniqueList : ["/photo1.jpg"];
}

// 8 ta rang guruhi (0..7)
const COLOR_BUCKETS = [
  "rgba(255, 209, 102, 0.88)", // 0: Yorqin oltin
  "rgba(255, 229, 153, 0.72)", // 1: Mayin shampan oltin (ichki to'ldirish uchun)
  "rgba(244, 162, 97, 0.78)", // 2: Iliq tillarang soya
  "rgba(255, 143, 163, 0.85)", // 3: Mayin pushti
  "rgba(255, 204, 213, 0.72)", // 4: Och pushti nur
  "rgba(255, 248, 231, 0.92)", // 5: Yulduz oqi (uchqunlar)
  "rgba(255, 77, 109, 0.92)", // 6: Yurakcha muhri (yoqut pushti)
  "rgba(217, 160, 102, 0.65)", // 7: Portret / chuqurlik ohangi
];

// Minimalistik va nafis vizual uslublar
const EMBEDDED_STYLES = `
  * {
    box-sizing: border-box;
    user-select: none;
    -webkit-tap-highlight-color: transparent;
  }

  html,
  body,
  #root {
    margin: 0;
    padding: 0;
    width: 100%;
    height: 100dvh;
    overflow: hidden;
    background: radial-gradient(circle at 50% 45%, #070d1f 0%, #030610 68%, #02040a 100%);
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Inter, sans-serif;
    color: #f1f5f9;
    -webkit-font-smoothing: antialiased;
  }

  .font-serif-romantic {
    font-family: inherit;
  }

  .stardust-canvas {
    position: fixed;
    inset: 0;
    width: 100%;
    height: 100%;
    z-index: 0;
    cursor: pointer;
    display: block;
  }

  .glass-panel {
    background: rgba(9, 15, 32, 0.72);
    backdrop-filter: blur(10px);
    -webkit-backdrop-filter: blur(10px);
    border: 1px solid rgba(226, 232, 240, 0.12);
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.45);
  }

  .top-bar {
    position: fixed;
    top: 16px;
    right: 16px;
    z-index: 30;
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .icon-btn {
    padding: 9px 11px;
    border-radius: 10px;
    color: #cbd5e1;
    cursor: pointer;
    display: flex;
    align-items: center;
    gap: 7px;
    transition: color 0.25s ease, border-color 0.25s ease, background-color 0.25s ease;
  }

  .icon-btn:hover {
    color: #f8fafc;
    border-color: rgba(212, 175, 55, 0.42);
    background: rgba(15, 23, 42, 0.84);
  }

  .icon-btn span {
    font-size: 12px;
    font-weight: 500;
    letter-spacing: 0.02em;
    padding-right: 2px;
  }

  @media (max-width: 639px) {
    .icon-btn span {
      display: none;
    }
  }

  .hint-wrap {
    position: fixed;
    bottom: 36px;
    left: 0;
    right: 0;
    z-index: 10;
    display: flex;
    justify-content: center;
    pointer-events: none;
    padding: 0 16px;
    text-align: center;
    transition: opacity 0.6s ease;
  }

  .hint-wrap.is-hidden {
    opacity: 0;
  }

  .read-letter-btn {
    padding: 10px 22px;
    border-radius: 10px;
    border: 1px solid rgba(212, 175, 55, 0.36);
    background: rgba(9, 15, 32, 0.78);
    color: #f8fafc;
    font-size: 13.5px;
    font-weight: 500;
    letter-spacing: 0.03em;
    cursor: pointer;
    pointer-events: auto;
    display: inline-flex;
    align-items: center;
    gap: 8px;
    box-shadow: 0 6px 20px rgba(0, 0, 0, 0.4);
    transition: border-color 0.25s ease, background-color 0.25s ease, color 0.25s ease;
  }

  .read-letter-btn:hover {
    border-color: rgba(212, 175, 55, 0.75);
    background: rgba(15, 23, 42, 0.9);
    color: #fef3c7;
  }

  .read-letter-btn:active {
    opacity: 0.88;
  }

  .modal-backdrop {
    position: fixed;
    inset: 0;
    z-index: 20;
    display: flex;
    align-items: center;
    justify-content: center;
    background: rgba(2, 5, 14, 0.68);
    backdrop-filter: blur(6px);
    -webkit-backdrop-filter: blur(6px);
    padding: 16px;
    opacity: 1;
    transition: opacity 0.35s ease;
  }

  .modal-backdrop.is-top {
    z-index: 40;
    background: rgba(2, 5, 14, 0.78);
    backdrop-filter: blur(8px);
    -webkit-backdrop-filter: blur(8px);
    overflow-y: auto;
    opacity: 1;
  }

  .settings-box {
    width: 100%;
    max-width: 432px;
    border-radius: 16px;
    padding: 22px;
    position: relative;
    margin: auto;
    text-align: left;
  }

  .close-x-btn {
    position: absolute;
    top: 14px;
    right: 14px;
    color: #94a3b8;
    background: transparent;
    border: none;
    padding: 6px;
    border-radius: 8px;
    cursor: pointer;
    transition: color 0.2s ease, background-color 0.2s ease;
  }

  .close-x-btn:hover {
    color: #f8fafc;
    background: rgba(255, 255, 255, 0.06);
  }

  .submit-grad-btn {
    width: 100%;
    margin-top: 14px;
    padding: 11px 16px;
    border-radius: 10px;
    border: 1px solid rgba(212, 175, 55, 0.55);
    background: #d4af37;
    color: #060a17;
    font-weight: 600;
    font-size: 14px;
    cursor: pointer;
    transition: background-color 0.2s ease, opacity 0.2s ease;
  }

  .submit-grad-btn:hover {
    background: #e2be48;
  }

  .submit-grad-btn:active {
    opacity: 0.9;
  }

  .letter-layer {
    position: fixed;
    inset: 0;
    z-index: 10;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: space-between;
    padding: 58px 14px 16px;
    gap: 10px;
    pointer-events: none;
  }

  .sheet-words-box {
    flex: 1;
    width: 100%;
    max-width: min(92vw, 520px);
    max-height: calc(100dvh - 196px);
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: flex-start;
    text-align: left;
    padding: 20px 22px;
    border-radius: 16px;
    background: transparent;
    border: none;
    box-shadow: none;
    text-shadow: 0 1px 10px rgba(2, 4, 10, 0.96), 0 0 2px rgba(2, 4, 10, 0.95);
    pointer-events: auto;
    overflow: hidden;
    transition: opacity 0.65s ease, transform 0.65s ease;
  }

  @media (max-width: 639px) {
    .letter-layer {
      padding: 54px 10px 12px;
      gap: 8px;
    }

    .sheet-words-box {
      max-width: 95vw;
      max-height: calc(100dvh - 178px);
      padding: 15px 15px;
      border-radius: 14px;
    }
  }

  .sheet-words-box.is-hidden {
    opacity: 0;
    transform: translateY(8px);
    pointer-events: none;
  }

  .letter-scroll-area {
    width: 100%;
    height: 100%;
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }

  .letter-body-text {
    flex: 1;
    font-size: 16px;
    font-weight: 400;
    color: #f8fafc;
    line-height: 1.72;
    letter-spacing: 0.01em;
    white-space: pre-line;
    overflow-y: auto;
    -webkit-overflow-scrolling: touch;
    padding: 2px 6px 14px 4px;
    scrollbar-width: none;
    -ms-overflow-style: none;
  }

  .letter-body-text::-webkit-scrollbar {
    display: none;
    width: 0;
    height: 0;
  }

  @media (max-width: 639px) {
    .letter-body-text {
      font-size: 14.5px;
      line-height: 1.65;
      padding: 2px 4px 12px 2px;
    }
  }

  .bottom-reply-dock {
    width: 100%;
    max-width: min(92vw, 520px);
    border-radius: 14px;
    padding: 10px 14px;
    pointer-events: auto;
    transition: opacity 0.65s ease, transform 0.65s ease;
  }

  @media (max-width: 639px) {
    .bottom-reply-dock {
      max-width: 95vw;
      padding: 9px 11px;
      border-radius: 12px;
    }
  }

  .bottom-reply-dock.is-hidden {
    opacity: 0;
    transform: translateY(8px);
    pointer-events: none;
  }

  .reply-textarea {
    width: 100%;
    padding: 9px 12px;
    border-radius: 10px;
    background: rgba(4, 8, 20, 0.8);
    border: 1px solid rgba(148, 163, 184, 0.2);
    color: #f8fafc;
    font-size: 13.5px;
    line-height: 1.45;
    resize: none;
    outline: none;
    transition: border-color 0.2s ease;
  }

  @media (max-width: 639px) {
    .reply-textarea {
      font-size: 13px;
      padding: 8px 10px;
    }
  }

  .reply-textarea:focus {
    border-color: rgba(212, 175, 55, 0.6);
  }

  .reply-actions {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    margin-top: 8px;
    flex-wrap: wrap;
  }

  .reply-send-btn {
    padding: 8px 14px;
    border-radius: 9px;
    border: 1px solid rgba(148, 163, 184, 0.26);
    background: rgba(15, 23, 42, 0.72);
    color: #e2e8f0;
    font-size: 12.5px;
    font-weight: 500;
    cursor: pointer;
    transition: border-color 0.2s ease, background-color 0.2s ease;
  }

  .reply-send-btn:hover:not(:disabled) {
    border-color: rgba(212, 175, 55, 0.55);
    background: rgba(30, 41, 59, 0.85);
  }

  .reply-send-btn:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  .reply-status-msg {
    font-size: 11.5px;
    margin-top: 6px;
    text-align: left;
  }

  .reply-status-ok {
    color: #a7f3d0;
  }

  .reply-status-err {
    color: #fca5a5;
  }

  .continue-pill-btn {
    padding: 8px 18px;
    border-radius: 9px;
    border: 1px solid rgba(212, 175, 55, 0.6);
    background: #d4af37;
    color: #060a17;
    font-weight: 600;
    font-size: 12.5px;
    cursor: pointer;
    transition: background-color 0.2s ease, opacity 0.2s ease;
    display: inline-flex;
    align-items: center;
    gap: 6px;
  }

  .continue-pill-btn:hover {
    background: #e2be48;
  }

  .continue-pill-btn:active {
    opacity: 0.9;
  }

  .stage4-bar {
    position: fixed;
    bottom: 28px;
    left: 0;
    right: 0;
    z-index: 10;
    display: flex;
    justify-content: center;
    pointer-events: none;
    padding: 0 16px;
    text-align: center;
  }

  .stage4-pill {
    padding: 9px 16px;
    border-radius: 12px;
    border: 1px solid rgba(226, 232, 240, 0.14);
    pointer-events: auto;
    display: flex;
    align-items: center;
    gap: 10px;
    flex-wrap: wrap;
    justify-content: center;
  }

  .replay-btn {
    padding: 6px 12px;
    border-radius: 8px;
    border: 1px solid rgba(212, 175, 55, 0.32);
    background: rgba(15, 23, 42, 0.72);
    color: #f8fafc;
    font-size: 12px;
    font-weight: 500;
    cursor: pointer;
    transition: border-color 0.2s ease, background-color 0.2s ease;
  }

  .replay-btn:hover {
    border-color: rgba(212, 175, 55, 0.65);
    background: rgba(30, 41, 59, 0.85);
  }

  .field-group {
    margin-bottom: 14px;
  }

  .field-label {
    display: block;
    font-size: 11px;
    color: #94a3b8;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    margin-bottom: 6px;
  }

  .field-hint {
    font-size: 11px;
    color: #64748b;
    margin-top: 4px;
  }

  .upload-dropzone {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 100%;
    padding: 11px 14px;
    border-radius: 10px;
    background: rgba(4, 8, 20, 0.75);
    border: 1px dashed rgba(212, 175, 55, 0.35);
    color: #e2e8f0;
    font-size: 13px;
    gap: 8px;
    cursor: pointer;
    transition: border-color 0.2s ease;
  }

  .upload-dropzone:hover {
    border-color: rgba(212, 175, 55, 0.7);
  }

  .photo-chip-list {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    margin-top: 8px;
  }

  .photo-chip {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 4px 10px;
    border-radius: 8px;
    background: rgba(15, 23, 42, 0.85);
    border: 1px solid rgba(212, 175, 55, 0.3);
    color: #e2e8f0;
    font-size: 11.5px;
  }

  .photo-chip button {
    background: transparent;
    border: none;
    color: #94a3b8;
    font-size: 14px;
    line-height: 1;
    cursor: pointer;
    padding: 0;
  }

  .photo-chip button:hover {
    color: #f8fafc;
  }

  .status-banner {
    font-size: 12px;
    color: #d1fae5;
    background: rgba(6, 78, 59, 0.45);
    border: 1px solid rgba(52, 211, 153, 0.28);
    border-radius: 10px;
    padding: 9px;
    text-align: center;
    margin-bottom: 10px;
  }
`;

// Saqlangan sozlamalarni xavfsiz o'qish
function loadSavedConfig() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      const merged = {
        ...DEFAULT_CONFIG,
        ...parsed,
        letterText: DEFAULT_CONFIG.letterText,
        telegramBotToken: DEFAULT_CONFIG.telegramBotToken || parsed.telegramBotToken || "",
        telegramChatId: DEFAULT_CONFIG.telegramChatId || parsed.telegramChatId || "",
      };
      if (!Array.isArray(merged.photos) || merged.photos.length === 0) {
        merged.photos = merged.photoDataUrl ? [merged.photoDataUrl] : ["/photo1.jpg"];
      }
      if (!merged.photoDataUrl) {
        merged.photoDataUrl = merged.photos[0] || "/photo1.jpg";
      }
      return merged;
    }
  } catch (err) {
    console.warn("LocalStorage o'qishda xatolik:", err);
  }
  return { ...DEFAULT_CONFIG, photos: [...DEFAULT_CONFIG.photos] };
}

export default function App() {
  const canvasRef = useRef(null);
  const engineRef = useRef(null);

  const [config, setConfig] = useState(loadSavedConfig);
  const configRef = useRef(config);
  configRef.current = config;

  // Loyihadagi rasmlar ro'yxatini sinxronlash
  useEffect(() => {
    let cancelled = false;
    resolveProjectPhotos(config.photos || [config.photoDataUrl])
      .then((resolved) => {
        if (cancelled) return;
        const currentList = Array.isArray(configRef.current.photos) ? configRef.current.photos : [];
        if (resolved.length !== currentList.length) {
          const updated = {
            ...configRef.current,
            photos: resolved,
            photoDataUrl: configRef.current.photoDataUrl || resolved[0] || "/photo1.jpg",
          };
          setConfig(updated);
          configRef.current = updated;
        }
      })
      .catch((err) => {
        console.warn("Rasmlar ro'yxatini tekshirishda xatolik:", err);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const [stage, setStage] = useState("ENVELOPE"); // 'ENVELOPE' | 'LETTER' | 'PORTRAIT'
  const stageRef = useRef(stage);
  stageRef.current = stage;

  const [hintVisible, setHintVisible] = useState(true);

  const [replyText, setReplyText] = useState("");
  const [replySending, setReplySending] = useState(false);
  const [replyStatus, setReplyStatus] = useState({ type: "", message: "" });
  const [letterCardVisible, setLetterCardVisible] = useState(false);
  const [stage4Visible, setStage4Visible] = useState(false);

  const letterScrollOffsetRef = useRef(0);
  const letterMaxScrollRef = useRef(0);
  const letterTextRef = useRef(null);

  const [activePhotoIndex, setActivePhotoIndex] = useState(0);
  const activePhotoIndexRef = useRef(0);
  activePhotoIndexRef.current = activePhotoIndex;

  // Sozlamalar oynasi holati
  const [settingsModalOpen, setSettingsModalOpen] = useState(false);
  const [draftPhotoName, setDraftPhotoName] = useState("Rasm tanlash (Galereyadan)");
  const [draftPhotoDataUrl, setDraftPhotoDataUrl] = useState(null);
  const [draftPhotos, setDraftPhotos] = useState([]);
  const [settingsSavedMsg, setSettingsSavedMsg] = useState("");

  // Zarrachalar animatsiyasi dvigateli
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: false });
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let isMobile = width < 640;
    let dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.25 : 1.75);

    const pointer = { x: -9999, y: -9999, active: false };

    // Mobil qurilmalarda qotib qolmaslik uchun optimal zarrachalar soni
    const BASE_PARTICLE_COUNT = isMobile ? 24000 : 56000;
    const PORTRAIT_PARTICLE_COUNT = isMobile ? 62000 : 140000;
    const PARTICLE_COUNT = PORTRAIT_PARTICLE_COUNT;
    let activeParticleCount = BASE_PARTICLE_COUNT;
    let targetActiveParticleCount = BASE_PARTICLE_COUNT;
    let lastRampTime = 0;

    const px = new Float32Array(PARTICLE_COUNT);
    const py = new Float32Array(PARTICLE_COUNT);
    const pvx = new Float32Array(PARTICLE_COUNT);
    const pvy = new Float32Array(PARTICLE_COUNT);
    const ptx = new Float32Array(PARTICLE_COUNT);
    const pty = new Float32Array(PARTICLE_COUNT);
    const pEase = new Float32Array(PARTICLE_COUNT);
    const pSize = new Float32Array(PARTICLE_COUNT);
    const pPhase = new Float32Array(PARTICLE_COUNT);
    const pBucket = new Uint8Array(PARTICLE_COUNT);

    const bucketLists = Array.from(
      { length: COLOR_BUCKETS.length },
      () => new Int32Array(PARTICLE_COUNT)
    );
    const bucketCounts = new Int32Array(COLOR_BUCKETS.length);

    let bgStars = [];
    let sheetBounds = { left: 0, right: 0, top: 0, bottom: 0, foldSize: 0, active: false };

    function initBackgroundStars() {
      bgStars = [];
      const starCount = Math.min(isMobile ? 45 : 85, Math.floor((width * height) / 9500));
      for (let i = 0; i < starCount; i++) {
        bgStars.push({
          x: Math.random() * width,
          y: Math.random() * height,
          size: Math.random() * 1.4 + 0.5,
          alpha: Math.random() * 0.7 + 0.2,
          phase: Math.random() * Math.PI * 2,
        });
      }
    }

    function initParticles() {
      const cx = width * 0.5;
      const cy = height * 0.5;
      const maxSpawn = Math.max(width, height);

      for (let i = 0; i < PARTICLE_COUNT; i++) {
        const spawnAngle = Math.random() * Math.PI * 2;
        const spawnDist = maxSpawn * (0.2 + Math.random() * 0.8);

        px[i] = cx + Math.cos(spawnAngle) * spawnDist;
        py[i] = cy + Math.sin(spawnAngle) * spawnDist;

        const swirlSpeed = Math.random() * 6.5 + 2.0;
        pvx[i] = -Math.sin(spawnAngle) * swirlSpeed;
        pvy[i] = Math.cos(spawnAngle) * swirlSpeed;

        ptx[i] = px[i];
        pty[i] = py[i];

        pSize[i] = Math.random() * 0.65 + 0.65;
        pEase[i] = Math.random() * 0.016 + 0.012;
        pPhase[i] = Math.random() * Math.PI * 2;
        pBucket[i] = i % 6;
      }
    }

    function scatterParticles(strength = 18) {
      for (let i = 0; i < activeParticleCount; i++) {
        const angle = Math.random() * Math.PI * 2;
        const force = Math.random() * strength + 4;
        pvx[i] += Math.cos(angle) * force;
        pvy[i] += Math.sin(angle) * force;
      }
    }

    function fillEnvelopeTargets() {
      const envW = Math.min(width * 0.82, 390);
      const envH = envW * 0.64;
      const cx = width * 0.5;
      const cy = height * 0.5 - 20;

      const left = cx - envW * 0.5;
      const right = cx + envW * 0.5;
      const top = cy - envH * 0.5;
      const bottom = cy + envH * 0.5;
      const flapTipY = cy + envH * 0.14;

      const segments = [
        { x1: left, y1: top, x2: right, y2: top },
        { x1: right, y1: top, x2: right, y2: bottom },
        { x1: right, y1: bottom, x2: left, y2: bottom },
        { x1: left, y1: bottom, x2: left, y2: top },
        { x1: left, y1: top, x2: cx, y2: flapTipY },
        { x1: right, y1: top, x2: cx, y2: flapTipY },
        { x1: left, y1: bottom, x2: cx - envW * 0.15, y2: cy + envH * 0.02 },
        { x1: right, y1: bottom, x2: cx + envW * 0.15, y2: cy + envH * 0.02 },
      ];

      const fillLimit = Math.floor(activeParticleCount * 0.56);
      for (let i = 0; i < fillLimit; i++) {
        const rx = left + Math.random() * envW;
        const ry = top + Math.random() * envH;
        ptx[i] = rx;
        pty[i] = ry;

        const relX = Math.abs(rx - cx) / (envW * 0.5);
        const flapBoundY = top + (1 - relX) * (flapTipY - top);
        if (ry < flapBoundY) {
          pBucket[i] = Math.random() > 0.35 ? 1 : 0;
        } else {
          pBucket[i] = Math.random() > 0.45 ? 2 : 4;
        }
      }

      const borderLimit = fillLimit + Math.floor(activeParticleCount * 0.26);
      for (let i = fillLimit; i < borderLimit; i++) {
        const seg = segments[i % segments.length];
        const t = Math.random();
        const spread = (Math.random() - 0.5) * 2.2;
        ptx[i] = seg.x1 + (seg.x2 - seg.x1) * t + spread;
        pty[i] = seg.y1 + (seg.y2 - seg.y1) * t + spread;
        pBucket[i] = Math.random() > 0.25 ? 0 : 5;
      }

      const heartLimit = borderLimit + Math.floor(activeParticleCount * 0.12);
      const heartScale = envW * 0.0086;
      const heartCenterY = cy + envH * 0.12;
      for (let i = borderLimit; i < heartLimit; i++) {
        const t = Math.random() * Math.PI * 2;
        const r = Math.sqrt(Math.random());
        const hx = 16 * Math.pow(Math.sin(t), 3);
        const hy = -(
          13 * Math.cos(t) -
          5 * Math.cos(2 * t) -
          2 * Math.cos(3 * t) -
          Math.cos(4 * t)
        );
        ptx[i] = cx + hx * heartScale * r;
        pty[i] = heartCenterY + hy * heartScale * r;
        pBucket[i] = Math.random() > 0.2 ? 6 : 3;
      }

      for (let i = heartLimit; i < activeParticleCount; i++) {
        const angle = Math.random() * Math.PI * 2;
        const dist = envW * 0.54 + Math.random() * 90;
        ptx[i] = cx + Math.cos(angle) * dist;
        pty[i] = cy + Math.sin(angle) * (dist * 0.74);
        pBucket[i] = i % 6;
      }
    }

    function fillLetterSheetTargets() {
      const mobileNow = width < 640;
      const cx = width * 0.5;
      const top = mobileNow ? 54 : 58;

      const sheetW = mobileNow ? Math.min(width * 0.94, 460) : Math.min(width * 0.9, 530);
      const visibleH = mobileNow ? height - 190 : height - 212;
      const measuredExtra =
        letterTextRef.current && letterTextRef.current.scrollHeight > letterTextRef.current.clientHeight
          ? letterTextRef.current.scrollHeight - letterTextRef.current.clientHeight
          : mobileNow
          ? 290
          : 230;
      const sheetH = Math.max(visibleH + measuredExtra + 36, mobileNow ? 780 : 750);
      const cy = top + sheetH * 0.5;
      const left = cx - sheetW * 0.5;
      const right = cx + sheetW * 0.5;
      const bottom = top + sheetH;
      const foldSize = Math.min(sheetW * 0.1, 42);
      sheetBounds = { left, right, top, bottom, foldSize, active: true };

      const borderSegments = [
        { x1: left, y1: top, x2: right - foldSize, y2: top },
        { x1: right - foldSize, y1: top, x2: right, y2: top + foldSize },
        { x1: right, y1: top + foldSize, x2: right, y2: bottom },
        { x1: right, y1: bottom, x2: left, y2: bottom },
        { x1: left, y1: bottom, x2: left, y2: top },
        { x1: right - foldSize, y1: top, x2: right - foldSize, y2: top + foldSize },
        { x1: right - foldSize, y1: top + foldSize, x2: right, y2: top + foldSize },
      ];

      const fillLimit = Math.floor(activeParticleCount * 0.68);
      for (let i = 0; i < fillLimit; i++) {
        let rx = left + Math.random() * sheetW;
        let ry = top + Math.random() * sheetH;

        if (rx > right - foldSize && ry < top + foldSize) {
          if (rx - (right - foldSize) + (top + foldSize - ry) > foldSize) {
            rx = left + Math.random() * (sheetW - foldSize);
          }
        }

        ptx[i] = rx;
        pty[i] = ry;

        if (rx > right - foldSize && ry < top + foldSize) {
          pBucket[i] = 0;
        } else {
          pBucket[i] = Math.random() > 0.36 ? 1 : 4;
        }
      }

      const borderLimit = fillLimit + Math.floor(activeParticleCount * 0.21);
      for (let i = fillLimit; i < borderLimit; i++) {
        const seg = borderSegments[i % borderSegments.length];
        const t = Math.random();
        const spread = (Math.random() - 0.5) * 2.2;
        ptx[i] = seg.x1 + (seg.x2 - seg.x1) * t + spread;
        pty[i] = seg.y1 + (seg.y2 - seg.y1) * t + spread;
        pBucket[i] = Math.random() > 0.3 ? 0 : 5;
      }

      const heartLimit = borderLimit + Math.floor(activeParticleCount * 0.05);
      for (let i = borderLimit; i < heartLimit; i++) {
        const t = Math.random() * Math.PI * 2;
        const r = Math.sqrt(Math.random());
        const scale = 1.25;
        const hx = 16 * Math.pow(Math.sin(t), 3);
        const hy = -(
          13 * Math.cos(t) -
          5 * Math.cos(2 * t) -
          2 * Math.cos(3 * t) -
          Math.cos(4 * t)
        );
        ptx[i] = cx + hx * scale * r;
        pty[i] = top + 24 + hy * scale * r;
        pBucket[i] = 6;
      }

      for (let i = heartLimit; i < activeParticleCount; i++) {
        const angle = Math.random() * Math.PI * 2;
        ptx[i] = cx + Math.cos(angle) * (sheetW * 0.54 + Math.random() * 45);
        pty[i] = cy + Math.sin(angle) * (sheetH * 0.54 + Math.random() * 45);
        pBucket[i] = i % 6;
      }
    }

    function fillDefaultPortraitTargets() {
      const tempCanvas = document.createElement("canvas");
      const size = 260;
      tempCanvas.width = size;
      tempCanvas.height = size;
      const tCtx = tempCanvas.getContext("2d");
      if (!tCtx) return;

      const grad = tCtx.createRadialGradient(size / 2, size / 2, 20, size / 2, size / 2, 112);
      grad.addColorStop(0, "rgba(255, 229, 153, 1)");
      grad.addColorStop(0.55, "rgba(255, 143, 163, 0.85)");
      grad.addColorStop(1, "rgba(0, 0, 0, 0)");
      tCtx.fillStyle = grad;
      tCtx.beginPath();
      tCtx.arc(size / 2, size / 2, 112, 0, Math.PI * 2);
      tCtx.fill();

      tCtx.fillStyle = "#ffffff";
      tCtx.beginPath();
      tCtx.arc(size * 0.48, size * 0.42, 36, 0, Math.PI * 2);
      tCtx.fill();

      tCtx.beginPath();
      tCtx.moveTo(size * 0.37, size * 0.52);
      tCtx.quadraticCurveTo(size * 0.24, size * 0.78, size * 0.21, size * 0.89);
      tCtx.lineTo(size * 0.79, size * 0.89);
      tCtx.quadraticCurveTo(size * 0.73, size * 0.74, size * 0.56, size * 0.54);
      tCtx.closePath();
      tCtx.fill();

      const data = tCtx.getImageData(0, 0, size, size).data;
      const ptsX = [];
      const ptsY = [];
      const ptsB = [];

      const scale = Math.min(width * 0.78, 360) / size;
      const offX = (width - size * scale) * 0.5;
      const offY = (height - size * scale) * 0.5 - 20;

      for (let y = 0; y < size; y++) {
        for (let x = 0; x < size; x++) {
          const idx = (y * size + x) * 4;
          if (data[idx + 3] > 45) {
            ptsX.push(offX + x * scale);
            ptsY.push(offY + y * scale);
            const bright = data[idx];
            if (bright > 235) ptsB.push(5);
            else if (bright > 190) ptsB.push(0);
            else if (bright > 140) ptsB.push(1);
            else if (bright > 95) ptsB.push(3);
            else if (bright > 55) ptsB.push(2);
            else ptsB.push(7);
          }
        }
      }

      const len = ptsX.length;
      if (!len) return;
      for (let i = 0; i < activeParticleCount; i++) {
        const idx = i % len;
        ptx[i] = ptsX[idx] + (Math.random() - 0.5) * 1.1;
        pty[i] = ptsY[idx] + (Math.random() - 0.5) * 1.1;
        pBucket[i] = ptsB[idx];
      }
    }

    async function fillPortraitTargetsFromImage(imageObj) {
      const offCanvas = document.createElement("canvas");
      const offCtx = offCanvas.getContext("2d");
      if (!offCtx) {
        fillDefaultPortraitTargets();
        return;
      }

      const mobileNow = width < 640;
      const maxDisplayW = Math.min(width * 0.88, 440);
      const maxDisplayH = Math.min(height * 0.76, 520);

      const safeWidth = imageObj.width || 1;
      const safeHeight = imageObj.height || 1;
      const imgRatio = safeWidth / safeHeight;
      let targetW = maxDisplayW;
      let targetH = targetW / imgRatio;

      if (targetH > maxDisplayH) {
        targetH = maxDisplayH;
        targetW = targetH * imgRatio;
      }

      const sampleCapW = mobileNow ? 320 : 540;
      const sampleCapH = mobileNow ? 380 : 640;
      const sampleW = Math.max(
        220,
        Math.min(sampleCapW, Math.floor(targetW * (mobileNow ? 1.25 : 1.8)))
      );
      const sampleH = Math.max(
        240,
        Math.min(sampleCapH, Math.floor(targetH * (mobileNow ? 1.25 : 1.8)))
      );
      offCanvas.width = sampleW;
      offCanvas.height = sampleH;

      offCtx.drawImage(imageObj, 0, 0, sampleW, sampleH);
      const imgData = offCtx.getImageData(0, 0, sampleW, sampleH).data;

      const candX = [];
      const candY = [];
      const candBucket = [];

      const offsetX = (width - targetW) * 0.5;
      const offsetY = (height - targetH) * 0.5 - 15;

      for (let y = 0; y < sampleH; y++) {
        for (let x = 0; x < sampleW; x++) {
          const idx = (y * sampleW + x) * 4;
          const r = imgData[idx];
          const g = imgData[idx + 1];
          const b = imgData[idx + 2];
          const a = imgData[idx + 3];

          if (a < 15) continue;

          const brightness = 0.299 * r + 0.587 * g + 0.114 * b;
          if (brightness > 1) {
            candX.push(offsetX + (x / sampleW) * targetW);
            candY.push(offsetY + (y / sampleH) * targetH);

            const warmScore = r - b;
            const pinkScore = (r + b) * 0.5 - g;
            let bIdx = 1;

            if (brightness > 215) {
              bIdx = 5;
            } else if (brightness > 165) {
              bIdx = warmScore > 20 ? 0 : 1;
            } else if (pinkScore > 28 && brightness > 85) {
              bIdx = brightness > 145 ? 4 : 3;
            } else if (warmScore > 45 && brightness < 125) {
              bIdx = 6;
            } else if (brightness > 110) {
              bIdx = 1;
            } else if (brightness > 62) {
              bIdx = 2;
            } else {
              bIdx = 7;
            }

            candBucket.push(bIdx);
          }
        }
      }

      if (candX.length < 150) {
        fillDefaultPortraitTargets();
        return;
      }

      const mainCount = Math.floor(activeParticleCount * 0.998);
      const len = candX.length;
      const stepFactor = len / mainCount;
      for (let i = 0; i < mainCount; i++) {
        const pick = Math.floor(i * stepFactor) % len;
        const scatterRadius = i >= len ? 0.16 : 0.08;
        ptx[i] = candX[pick] + (Math.random() - 0.5) * scatterRadius;
        pty[i] = candY[pick] + (Math.random() - 0.5) * scatterRadius;
        pBucket[i] = candBucket[pick];
      }

      for (let i = mainCount; i < activeParticleCount; i++) {
        const angle = Math.random() * Math.PI * 2;
        ptx[i] = width * 0.5 + Math.cos(angle) * (targetW * 0.55 + Math.random() * 20);
        pty[i] = height * 0.5 + Math.sin(angle) * (targetH * 0.55 + Math.random() * 20);
        pBucket[i] = 0;
      }
    }

    async function assignTargetsForCurrentStage(shouldScatter = true) {
      const current = stageRef.current;
      const nextCount = current === "PORTRAIT" ? PORTRAIT_PARTICLE_COUNT : BASE_PARTICLE_COUNT;

      if (nextCount > activeParticleCount) {
        const cx = width * 0.5;
        const cy = height * 0.5;
        const maxRadius = Math.max(width, height) * 0.35;
        for (let i = activeParticleCount; i < nextCount; i++) {
          const angle = (i * 2.3999632) % (Math.PI * 2);
          const dist = ((i * 73) % 100) * 0.01 * maxRadius;
          px[i] = cx + Math.cos(angle) * dist;
          py[i] = cy + Math.sin(angle) * dist;
          pvx[i] = (((i * 29) % 100) * 0.01 - 0.5) * 10;
          pvy[i] = (((i * 53) % 100) * 0.01 - 0.5) * 10;
          pPhase[i] = (i * 0.6180339) % (Math.PI * 2);
        }
      }

      targetActiveParticleCount = nextCount;
      if (nextCount <= activeParticleCount) {
        activeParticleCount = nextCount;
      }

      if (shouldScatter) {
        scatterParticles(current === "PORTRAIT" ? 20 : 18);
      }

      if (current === "ENVELOPE") {
        sheetBounds.active = false;
        fillEnvelopeTargets();
      } else if (current === "LETTER") {
        fillLetterSheetTargets();
      } else if (current === "PORTRAIT") {
        sheetBounds.active = false;
        const photoList =
          Array.isArray(configRef.current.photos) && configRef.current.photos.length > 0
            ? configRef.current.photos
            : configRef.current.photoDataUrl
            ? [configRef.current.photoDataUrl]
            : [];
        const safeIndex =
          photoList.length > 0 ? activePhotoIndexRef.current % photoList.length : 0;
        const photoSrc = photoList[safeIndex] || null;

        if (photoSrc) {
          try {
            const img = await loadImageElement(photoSrc);
            await fillPortraitTargetsFromImage(img);
          } catch (err) {
            console.error("Rasmni yuklashda xatolik:", err);
            fillDefaultPortraitTargets();
          }
        } else {
          fillDefaultPortraitTargets();
        }
      }

      const isPortrait = current === "PORTRAIT";
      const isEntrance = current === "ENVELOPE" && !shouldScatter;
      for (let i = 0; i < targetActiveParticleCount; i++) {
        if (isPortrait) {
          pSize[i] = Math.random() * 0.18 + 0.24;
          pEase[i] = Math.random() * 0.038 + 0.032;
        } else {
          pSize[i] = Math.random() * 0.65 + 0.65;
          pEase[i] = isEntrance
            ? Math.random() * 0.015 + 0.011
            : Math.random() * 0.028 + 0.022;
        }
      }
    }

    function resizeCanvas() {
      width = window.innerWidth;
      height = window.innerHeight;
      isMobile = width < 640;
      dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.25 : 1.75);

      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      initBackgroundStars();
      assignTargetsForCurrentStage(false);
    }

    engineRef.current = {
      assignTargets: assignTargetsForCurrentStage,
    };

    width = window.innerWidth;
    height = window.innerHeight;
    isMobile = width < 640;
    dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.25 : 1.75);
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    initBackgroundStars();
    initParticles();
    assignTargetsForCurrentStage(false);

    let rafId = 0;

    function animate() {
      ctx.fillStyle = "rgba(4, 6, 17, 0.38)";
      ctx.fillRect(0, 0, width, height);

      const nowMs = performance.now();
      if (activeParticleCount < targetActiveParticleCount && nowMs - lastRampTime >= 24) {
        lastRampTime = nowMs;
        const rampStep = isMobile ? 9000 : 18000;
        activeParticleCount = Math.min(targetActiveParticleCount, activeParticleCount + rampStep);
      }

      const time = nowMs * 0.002;
      ctx.fillStyle = "rgba(255, 243, 210, 0.55)";
      for (let i = 0; i < bgStars.length; i++) {
        const s = bgStars[i];
        if (Math.sin(time + s.phase) > -0.3) {
          ctx.fillRect(s.x, s.y, s.size, s.size);
        }
      }

      bucketCounts.fill(0);

      const hasPointer = pointer.active;
      const ptrX = pointer.x;
      const ptrY = pointer.y;
      const isLetterStage = stageRef.current === "LETTER" && sheetBounds.active;
      const scrollShiftY = isLetterStage ? letterScrollOffsetRef.current : 0;
      const visibleCutoffY = isLetterStage ? height - 135 : height + 400;

      for (let i = 0; i < activeParticleCount; i++) {
        let x = px[i];
        let y = py[i];
        let vx = pvx[i];
        let vy = pvy[i];

        const targetY = pty[i] - scrollShiftY;

        const dx = ptx[i] - x;
        const dy = targetY - y;
        const ease = pEase[i];

        vx += dx * ease;
        vy += dy * ease;

        if (hasPointer) {
          const pdx = x - ptrX;
          const pdy = y - ptrY;
          const distSq = pdx * pdx + pdy * pdy;
          if (distSq < 7225 && distSq > 1) {
            const dist = Math.sqrt(distSq);
            const force = ((85 - dist) / 85) * 2.1;
            vx += (pdx / dist) * force;
            vy += (pdy / dist) * force;
          }
        }

        vx *= 0.86;
        vy *= 0.86;

        x += vx;
        y += vy;

        px[i] = x;
        py[i] = y;
        pvx[i] = vx;
        pvy[i] = vy;

        if (isLetterStage && y > visibleCutoffY) {
          continue;
        }

        const b = pBucket[i];
        bucketLists[b][bucketCounts[b]++] = i;
      }

      for (let b = 0; b < COLOR_BUCKETS.length; b++) {
        const count = bucketCounts[b];
        if (count === 0) continue;

        ctx.fillStyle = COLOR_BUCKETS[b];
        const list = bucketLists[b];
        const stepStride =
          stageRef.current === "PORTRAIT"
            ? isMobile && count > 24000
              ? 2
              : 1
            : isMobile
            ? count > 9000
              ? 2
              : 1
            : count > 26000
            ? 2
            : 1;

        for (let j = 0; j < count; j += stepStride) {
          const idx = list[j];
          const sz = pSize[idx];
          const phase = pPhase[idx] + time * 1.4;
          const wx = px[idx] + Math.cos(phase) * 0.55;
          const wy = py[idx] + Math.sin(phase) * 0.55;
          ctx.fillRect(wx, wy, sz, sz);
        }
      }

      rafId = requestAnimationFrame(animate);
    }

    rafId = requestAnimationFrame(animate);

    const handleMouseMove = (e) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.active = true;
    };

    const handleTouchStart = (e) => {
      if (e.touches.length > 0) {
        pointer.x = e.touches[0].clientX;
        pointer.y = e.touches[0].clientY;
        pointer.active = true;
      }
    };

    const handleTouchMove = (e) => {
      if (e.touches.length > 0) {
        pointer.x = e.touches[0].clientX;
        pointer.y = e.touches[0].clientY;
        pointer.active = true;
      }
    };

    const handleTouchEnd = () => {
      pointer.active = false;
    };

    window.addEventListener("resize", resizeCanvas);
    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("touchstart", handleTouchStart, { passive: true });
    window.addEventListener("touchmove", handleTouchMove, { passive: true });
    window.addEventListener("touchend", handleTouchEnd);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resizeCanvas);
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("touchstart", handleTouchStart);
      window.removeEventListener("touchmove", handleTouchMove);
      window.removeEventListener("touchend", handleTouchEnd);
    };
  }, []);

  // Konvertdan maktub sahifasiga o'tish
  const handleOpenLetter = () => {
    if (stageRef.current !== "ENVELOPE") return;

    setHintVisible(false);
    setReplyStatus({ type: "", message: "" });
    setLetterCardVisible(false);
    letterScrollOffsetRef.current = 0;
    letterMaxScrollRef.current = 0;

    setStage("LETTER");
    stageRef.current = "LETTER";
    engineRef.current?.assignTargets(true);

    setTimeout(() => {
      setLetterCardVisible(true);
      requestAnimationFrame(() => {
        if (letterTextRef.current) {
          letterMaxScrollRef.current = Math.max(
            0,
            letterTextRef.current.scrollHeight - letterTextRef.current.clientHeight
          );
          engineRef.current?.assignTargets(false);
        }
      });
    }, 450);
  };

  // Maktub matni aylantirilganda chang varoqni ham harakatlantirish
  const handleLetterScroll = (e) => {
    const el = e.currentTarget;
    letterScrollOffsetRef.current = el.scrollTop;
    letterMaxScrollRef.current = Math.max(0, el.scrollHeight - el.clientHeight);
  };

  // Telegram orqali javob yuborish
  const sendReplyToTelegram = async (messageText) => {
    const trimmed = messageText.trim();
    if (!trimmed) return false;

    const token = (configRef.current.telegramBotToken || "").trim();
    const chatId = (configRef.current.telegramChatId || "").trim();

    if (!token || !chatId) {
      setReplyStatus({
        type: "error",
        message: "Telegram Bot Token yoki Chat ID sozlanmagan.",
      });
      return false;
    }

    setReplySending(true);
    setReplyStatus({ type: "", message: "" });

    try {
      const response = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: chatId,
          text: `💌 Yangi olam maktubidan javob:\n\n${trimmed}`,
        }),
      });

      const data = await response.json();
      if (!response.ok || !data.ok) {
        throw new Error(data.description || "Telegram xatosi");
      }

      setReplyStatus({
        type: "success",
        message: "Javobingiz Telegramga yuborildi.",
      });
      setReplyText("");
      return true;
    } catch (err) {
      console.error("Telegram yuborishda xatolik:", err);
      setReplyStatus({
        type: "error",
        message: "Yuborishda xatolik yuz berdi. Token va Chat ID ni tekshiring.",
      });
      return false;
    } finally {
      setReplySending(false);
    }
  };

  const handleReplySubmit = async (e) => {
    e.preventDefault();
    if (!replyText.trim() || replySending) return;
    await sendReplyToTelegram(replyText);
  };

  // Portret (surat) bosqichiga o'tish
  const handleTransformToPhoto = async () => {
    if (replyText.trim()) {
      await sendReplyToTelegram(replyText);
    }

    setLetterCardVisible(false);
    setActivePhotoIndex(0);
    activePhotoIndexRef.current = 0;

    setTimeout(() => {
      setStage("PORTRAIT");
      stageRef.current = "PORTRAIT";
      engineRef.current?.assignTargets(true);

      setTimeout(() => {
        setStage4Visible(true);
      }, 1400);
    }, 500);
  };

  // Keyingi rasmga o'tish
  const handleNextPhoto = () => {
    const photoList =
      Array.isArray(configRef.current.photos) && configRef.current.photos.length > 0
        ? configRef.current.photos
        : configRef.current.photoDataUrl
        ? [configRef.current.photoDataUrl]
        : [];
    if (photoList.length <= 1) return;

    const nextIdx = (activePhotoIndexRef.current + 1) % photoList.length;
    setActivePhotoIndex(nextIdx);
    activePhotoIndexRef.current = nextIdx;
    engineRef.current?.assignTargets(true);
  };

  // Boshlang'ich holatga qaytish
  const resetToStart = () => {
    setStage4Visible(false);
    setLetterCardVisible(false);
    setActivePhotoIndex(0);
    activePhotoIndexRef.current = 0;
    letterScrollOffsetRef.current = 0;
    letterMaxScrollRef.current = 0;
    setReplyStatus({ type: "", message: "" });

    setStage("ENVELOPE");
    stageRef.current = "ENVELOPE";
    engineRef.current?.assignTargets(true);

    setHintVisible(true);
  };

  // Sozlamalar oynasini ochish
  const openSettings = () => {
    const existingPhotos =
      Array.isArray(config.photos) && config.photos.length > 0
        ? config.photos
        : config.photoDataUrl
        ? [config.photoDataUrl]
        : [];
    setDraftPhotos(existingPhotos);
    setDraftPhotoName(
      existingPhotos.length > 0
        ? `${existingPhotos.length} ta rasm tanlangan (Yana qo'shish mumkin)`
        : "Rasm tanlash (Galereyadan)"
    );
    setDraftPhotoDataUrl(config.photoDataUrl);
    setSettingsSavedMsg("");
    setSettingsModalOpen(true);
  };

  // Yangi rasmlarni yuklash va hajmini ixchamlashtirish
  const handlePhotoChange = (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;

    setDraftPhotoName(`${files.length} ta rasm yuklanmoqda...`);
    files.forEach((file) => {
      const reader = new FileReader();
      reader.onload = (event) => {
        const img = new Image();
        img.onload = () => {
          try {
            const resizeCanvas = document.createElement("canvas");
            const maxDim = 450;
            let w = img.width || 1;
            let h = img.height || 1;
            if (w > maxDim || h > maxDim) {
              if (w > h) {
                h = Math.round((h * maxDim) / w);
                w = maxDim;
              } else {
                w = Math.round((w * maxDim) / h);
                h = maxDim;
              }
            }
            resizeCanvas.width = w;
            resizeCanvas.height = h;
            const rCtx = resizeCanvas.getContext("2d");
            if (rCtx) {
              rCtx.drawImage(img, 0, 0, w, h);
              const dataUrl = resizeCanvas.toDataURL("image/jpeg", 0.85);
              setDraftPhotoDataUrl(dataUrl);
              setDraftPhotos((prev) => {
                const updated = [...prev, dataUrl];
                setDraftPhotoName(`${updated.length} ta rasm tayyor (Yana qo'shish mumkin)`);
                return updated;
              });
            }
          } catch (err) {
            console.warn("Rasmni qayta ishlashda xatolik:", err);
          }
        };
        if (typeof event.target?.result === "string") {
          img.src = event.target.result;
        }
      };
      reader.readAsDataURL(file);
    });
    e.target.value = "";
  };

  // Tanlangan rasmni ro'yxatdan olib tashlash
  const handleRemoveDraftPhoto = (idxToRemove) => {
    setDraftPhotos((prev) => {
      const updated = prev.filter((_, idx) => idx !== idxToRemove);
      setDraftPhotoDataUrl(updated[0] || null);
      setDraftPhotoName(
        updated.length > 0
          ? `${updated.length} ta rasm tayyor (Yana qo'shish mumkin)`
          : "Rasm tanlash (Galereyadan)"
      );
      return updated;
    });
  };

  // Sozlamalarni saqlash
  const handleSaveSettings = () => {
    const finalPhotos =
      draftPhotos.length > 0 ? draftPhotos : draftPhotoDataUrl ? [draftPhotoDataUrl] : [];

    const nextConfig = {
      ...config,
      photoDataUrl: finalPhotos[0] || draftPhotoDataUrl || null,
      photos: finalPhotos,
    };

    setConfig(nextConfig);
    configRef.current = nextConfig;

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(nextConfig));
    } catch {
      console.warn("Rasm hajmi sababli localStorage'ga sig'madi, sessiyada saqlandi.");
    }

    setSettingsSavedMsg("Saqlandi.");

    setTimeout(() => {
      setSettingsModalOpen(false);
      resetToStart();
    }, 500);
  };

  const totalPhotosCount =
    Array.isArray(config.photos) && config.photos.length > 0
      ? config.photos.length
      : draftPhotos.length || 0;

  return (
    <div>
      <style>{EMBEDDED_STYLES}</style>

      <canvas ref={canvasRef} className="stardust-canvas" />

      {/* Yuqori o'ng burchakdagi Sozlash tugmasi */}
      <div className="top-bar">
        <button
          type="button"
          onClick={openSettings}
          title="Rasmni sozlash"
          className="glass-panel icon-btn"
        >
          <svg width="19" height="19" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="1.8"
              d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
            />
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="1.8"
              d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
            />
          </svg>
          <span>Sozlash</span>
        </button>
      </div>

      {/* 1-BOSQICH: Maktubni o'qish tugmasi */}
      {stage === "ENVELOPE" && (
        <div className={`hint-wrap ${hintVisible ? "" : "is-hidden"}`}>
          <button
            type="button"
            onClick={handleOpenLetter}
            className="read-letter-btn"
          >
            <span>Maktubni o‘qish</span>
          </button>
        </div>
      )}

      {/* 2-BOSQICH: Maktub matni va pastki javob paneli */}
      {stage === "LETTER" && (
        <div className="letter-layer">
          <div className={`sheet-words-box ${letterCardVisible ? "" : "is-hidden"}`}>
            <div className="letter-scroll-area">
              <div
                ref={letterTextRef}
                className="font-serif-romantic letter-body-text"
                onScroll={handleLetterScroll}
              >
                {config.letterText}
              </div>
            </div>
          </div>

          <div className={`glass-panel bottom-reply-dock ${letterCardVisible ? "" : "is-hidden"}`}>
            <form onSubmit={handleReplySubmit}>
              <textarea
                rows={2}
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                placeholder="Javob yozish ixtiyoriy..."
                className="reply-textarea"
              />
              <div className="reply-actions">
                <button
                  type="submit"
                  disabled={replySending || !replyText.trim()}
                  className="reply-send-btn"
                >
                  {replySending ? "Yuborilmoqda..." : "Javob yuborish"}
                </button>
                <button
                  type="button"
                  onClick={handleTransformToPhoto}
                  className="continue-pill-btn"
                >
                  <span>Davom etish</span>
                  <span>→</span>
                </button>
              </div>
              {replyStatus.message && (
                <div
                  className={`reply-status-msg ${
                    replyStatus.type === "success" ? "reply-status-ok" : "reply-status-err"
                  }`}
                >
                  {replyStatus.message}
                </div>
              )}
            </form>
          </div>
        </div>
      )}

      {/* 3-BOSQICH: Surat shakllangandan keyingi tugmalar */}
      {stage === "PORTRAIT" && stage4Visible && (
        <div className="stage4-bar">
          <div className="glass-panel stage4-pill">
            <span style={{ fontSize: "13px", color: "#e2e8f0", fontWeight: 400 }}>
              Har bir zarracha seni eslatadi
            </span>
            {totalPhotosCount > 1 && (
              <button
                type="button"
                onClick={handleNextPhoto}
                className="replay-btn"
              >
                Keyingi rasm ({activePhotoIndex + 1}/{totalPhotosCount}) →
              </button>
            )}
            <button
              type="button"
              onClick={resetToStart}
              className="replay-btn"
            >
              Qayta ko&apos;rish ↻
            </button>
          </div>
        </div>
      )}

      {/* SOZLAMALAR OYNASI (Faqat rasm kiritish) */}
      {settingsModalOpen && (
        <div
          className="modal-backdrop is-top"
          onClick={() => setSettingsModalOpen(false)}
        >
          <div
            className="glass-panel settings-box"
            onClick={(e) => e.stopPropagation()}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                marginBottom: "18px",
              }}
            >
              <h3
                className="font-serif-romantic"
                style={{ fontSize: "19px", color: "#f8fafc", margin: 0, fontWeight: 600 }}
              >
                Rasmni sozlash
              </h3>
              <button
                type="button"
                onClick={() => setSettingsModalOpen(false)}
                className="close-x-btn"
                aria-label="Yopish"
              >
                <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>

            <div className="field-group">
              <label className="field-label">Portret rasmlari (Chang yig&apos;ilib chizadi)</label>
              <label className="upload-dropzone">
                <svg width="20" height="20" fill="none" stroke="#d4af37" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="1.8"
                    d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                  />
                </svg>
                <span>{draftPhotoName}</span>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  style={{ display: "none" }}
                  onChange={handlePhotoChange}
                />
              </label>

              {draftPhotos.length > 0 && (
                <div className="photo-chip-list">
                  {draftPhotos.map((_, idx) => (
                    <span key={idx} className="photo-chip">
                      <span>Rasm {idx + 1}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveDraftPhoto(idx)}
                        aria-label={`Rasm ${idx + 1} ni o'chirish`}
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
              )}

              <p className="field-hint">
                Yuz qismi yaqinroq va yorug&apos;roq tushgan rasm eng aniq chiziladi.
              </p>
            </div>

            {settingsSavedMsg && <div className="status-banner">{settingsSavedMsg}</div>}

            <div style={{ paddingTop: "6px" }}>
              <button
                type="button"
                onClick={handleSaveSettings}
                className="submit-grad-btn"
              >
                Saqlash
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}