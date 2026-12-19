const demoUsername = "qa-reviewer";
const demoAccessCode = "QA-ACCESS-7429";
const entryForm = document.querySelector("#entry-form");
const gate = document.querySelector("#gate");
const reviewConsole = document.querySelector("#review-console");
const birthdayApp = document.querySelector("#birthday-app");
const entryMessage = document.querySelector("#entry-message");
const accessButton = entryForm.querySelector("button[type='submit']");
const openReviewReportButton = document.querySelector("#open-review-report");
const surpriseLoader = document.querySelector("#surprise-loader");

entryForm.addEventListener("submit", event => {
  event.preventDefault();
  if (accessButton.disabled) return;
  const username = document.querySelector("#player-id").value.trim().toLowerCase();
  const code = document.querySelector("#party-code").value.trim().toUpperCase();

  if (username !== demoUsername || code !== demoAccessCode) {
    entryMessage.textContent = "ไม่สามารถยืนยันสิทธิ์ได้ กรุณาตรวจสอบ User ID และ Password แล้วลองอีกครั้ง";
    entryForm.classList.remove("is-loading");
    return;
  }

  entryMessage.textContent = "กำลังตรวจสอบสิทธิ์...";
  accessButton.disabled = true;
  accessButton.classList.add("is-loading");
  accessButton.innerHTML = "กำลังตรวจสอบสิทธิ์... <span class='loading-spinner' aria-hidden='true'></span>";
  window.setTimeout(() => {
    gate.hidden = true;
    reviewConsole.hidden = false;
    window.scrollTo(0, 0);
  }, 850);
});

openReviewReportButton.addEventListener("click", () => {
  if (openReviewReportButton.disabled) return;
  openReviewReportButton.disabled = true;
  openReviewReportButton.innerHTML = "กำลังจัดเตรียมรายงาน... <span class='loading-spinner' aria-hidden='true'></span>";
  window.setTimeout(() => {
    reviewConsole.hidden = true;
    birthdayApp.hidden = false;
    surpriseLoader.hidden = false;
    document.body.classList.remove("locked");
    window.scrollTo(0, 0);
    backgroundSong.play().catch(() => {
      backgroundSong.muted = true;
      gameSoundsEnabled = false;
      bgmToggle.title = "แตะปุ่มเสียงเพื่อเริ่มเพลงพื้นหลัง";
      syncBgmButton();
    });
    window.requestAnimationFrame(() => surpriseLoader.classList.add("is-active"));
    window.setTimeout(() => {
      surpriseLoader.classList.add("is-done");
      window.setTimeout(() => {
        surpriseLoader.hidden = true;
        surpriseLoader.classList.remove("is-active", "is-done");
        burstConfetti(55);
      }, 380);
    }, 1450);
  }, 520);
});

const revealItems = document.querySelectorAll(".proof, .agent-section, .album-section, .wish-section, .stat-card, .agent-card, .gallery-card");
let revealObserver;
if ("IntersectionObserver" in window) {
  revealItems.forEach(item => item.classList.add("reveal-item"));
  revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08 });
  revealItems.forEach(item => revealObserver.observe(item));
} else {
  revealItems.forEach(item => item.classList.add("is-visible"));
}

const wishes = [
  "ขอให้ร้านโปรดมีโต๊ะว่าง กูนั่งเมาท์เป็นเพื่อนระหว่างมึงเอนจอยมื้ออร่อย",
  "ขอให้ข้าวโพดหวานทุกฝัก มึงเคี้ยวสบาย ๆ ไม่มีใครเร่งนะจ๊ะ",
  "ขอให้ทุกแผนที่มึงคิดรอบคอบ พามึงไปเจอแต่เรื่องดี ๆ นะ",
  "ขอให้มึงได้เลือกแต่สิ่งที่ชอบสุดใจ ตัดสิ่งที่ไม่ใช่ออกได้อย่างสวยสับ",
  "ขอให้ปีนี้มีเรื่องดี ๆ ให้มึงกรี๊ดทุกวัน ส่วนเรื่องเมาท์ กูพร้อมฟังเสมอ"
];
let previousWish = -1;
const bgmToggle = document.querySelector("#bgm-toggle");
const bgmToggleLabel = document.querySelector("#bgm-toggle-label");
let gameSoundsEnabled = false;
let tacticalAudioContext;
const backgroundSong = document.querySelector("#background-song");
backgroundSong.volume = 0.12;
backgroundSong.muted = false;
const tacticalCues = {
  enable: [523, 784],
  select: [440, 554],
  confirm: [659, 880, 1046],
  cancel: [330, 247],
  victory: [523, 659, 784]
};
async function playTacticalCue(cueName) {
  if (!gameSoundsEnabled) return false;
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) return false;
  try {
    tacticalAudioContext ??= new AudioContextClass();
    if (tacticalAudioContext.state === "suspended") await tacticalAudioContext.resume();
    const startAt = tacticalAudioContext.currentTime;
    tacticalCues[cueName].forEach((frequency, index) => {
      const noteStart = startAt + index * 0.075;
      const oscillator = tacticalAudioContext.createOscillator();
      const gain = tacticalAudioContext.createGain();
      oscillator.type = index % 2 ? "triangle" : "sine";
      oscillator.frequency.setValueAtTime(frequency, noteStart);
      gain.gain.setValueAtTime(0.0001, noteStart);
      gain.gain.exponentialRampToValueAtTime(0.014, noteStart + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, noteStart + 0.11);
      oscillator.connect(gain).connect(tacticalAudioContext.destination);
      oscillator.start(noteStart);
      oscillator.stop(noteStart + 0.12);
    });
    return true;
  } catch {
    return false;
  }
}
function syncBgmButton() {
  const isSoundOn = !backgroundSong.muted && !backgroundSong.paused;
  bgmToggle.setAttribute("aria-pressed", String(isSoundOn));
  bgmToggleLabel.textContent = isSoundOn ? "ปิดเสียงเพลง" : "เปิดเสียงเพลง";
  bgmToggle.classList.toggle("is-playing", !backgroundSong.paused && isSoundOn);
}
backgroundSong.addEventListener("play", syncBgmButton);
backgroundSong.addEventListener("pause", syncBgmButton);
bgmToggle.addEventListener("click", async () => {
  const isCurrentlyPlayingWithSound = !backgroundSong.muted && !backgroundSong.paused;
  if (isCurrentlyPlayingWithSound) {
    backgroundSong.muted = true;
    gameSoundsEnabled = false;
    syncBgmButton();
    return;
  }
  backgroundSong.muted = false;
  gameSoundsEnabled = true;
  try {
    await backgroundSong.play();
    playTacticalCue("enable");
  } catch {
    backgroundSong.muted = true;
    gameSoundsEnabled = false;
    bgmToggle.title = "เล่นเพลงไม่ได้ โปรดตรวจสอบไฟล์ assets/valorant-ost.mp4";
  }
  syncBgmButton();
});
document.querySelector("#wish-button").addEventListener("click", () => {
  let next = Math.floor(Math.random() * wishes.length);
  if (wishes.length > 1 && next === previousWish) next = (next + 1) % wishes.length;
  previousWish = next;
  document.querySelector("#wish-pop").textContent = wishes[next];
  burstConfetti(18);
  playTacticalCue("select");
});

const mediaInput = document.querySelector("#media-input");
document.querySelectorAll(".add-media").forEach(button => button.addEventListener("click", () => mediaInput.click()));
const birthdayVideo = document.querySelector("#birthday-video");
const videoPlayButton = document.querySelector("#video-play-button");
videoPlayButton.addEventListener("click", async () => {
  try {
    if (birthdayVideo.paused) await birthdayVideo.play();
    else birthdayVideo.pause();
  } catch {
    videoPlayButton.textContent = "เปิดคลิปไม่สำเร็จ";
  }
});
birthdayVideo.addEventListener("play", () => {
  birthdayVideo.parentElement.classList.add("is-playing");
  videoPlayButton.setAttribute("aria-pressed", "true");
});
for (const eventName of ["pause", "ended"]) {
  birthdayVideo.addEventListener(eventName, () => {
    birthdayVideo.parentElement.classList.remove("is-playing");
    videoPlayButton.setAttribute("aria-pressed", "false");
  });
}
function addMediaCard(file) {
  const isVideo = file.type.startsWith("video/");
  const isImage = file.type.startsWith("image/");
  if (!isVideo && !isImage) return;
  const card = document.createElement("article");
  card.className = "gallery-card user-media";
  const mediaArea = document.createElement("div");
  mediaArea.className = isVideo ? "video-wrap" : "gallery-image";
  const media = document.createElement(isVideo ? "video" : "img");
  const objectUrl = URL.createObjectURL(file);
  media.src = objectUrl;
  if (isVideo) {
    media.controls = true;
    media.playsInline = true;
    media.preload = "metadata";
    media.setAttribute("aria-label", file.name);
  } else {
    media.alt = file.name;
    media.loading = "lazy";
  }
  mediaArea.append(media);
  const label = document.createElement("span");
  label.className = "image-label";
  label.textContent = isVideo ? "NEW FOOTAGE" : "NEW EVIDENCE";
  mediaArea.append(label);
  const caption = document.createElement("div");
  caption.className = "gallery-caption";
  const filename = document.createElement("span");
  filename.textContent = file.name;
  const mark = document.createElement("b");
  mark.textContent = isVideo ? "PLAY" : "NEW";
  caption.append(filename, mark);
  card.append(mediaArea, caption);
  if (isImage) {
    card.tabIndex = 0;
    card.setAttribute("role", "button");
    card.setAttribute("aria-label", `เปิดรูป ${file.name}`);
    card.addEventListener("click", () => openLightbox(objectUrl, false, file.name));
    card.addEventListener("keydown", event => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        openLightbox(objectUrl, false, file.name);
      }
    });
  }
  document.querySelector("#gallery-drop").before(card);
}
mediaInput.addEventListener("change", event => {
  [...event.target.files].forEach(addMediaCard);
  event.target.value = "";
});

const coverInput = document.querySelector("#cover-input");
document.querySelector("#change-cover-button").addEventListener("click", () => coverInput.click());
coverInput.addEventListener("change", event => {
  const file = event.target.files?.[0];
  if (!file || !file.type.startsWith("image/")) return;
  const objectUrl = URL.createObjectURL(file);
  document.querySelector("#hero-photo").src = objectUrl;
  document.querySelector(".hero-photo").dataset.photo = objectUrl;
  event.target.value = "";
});

const gallery = document.querySelector("#gallery-grid");
gallery.addEventListener("dragover", event => {
  event.preventDefault();
  gallery.classList.add("is-dragging");
});
gallery.addEventListener("dragleave", event => {
  if (!gallery.contains(event.relatedTarget)) gallery.classList.remove("is-dragging");
});
gallery.addEventListener("drop", event => {
  event.preventDefault();
  gallery.classList.remove("is-dragging");
  [...(event.dataTransfer?.files || [])].forEach(addMediaCard);
});

const lightbox = document.querySelector("#lightbox");
const lightboxContent = document.querySelector("#lightbox-content");
function openLightbox(src, video = false, label = "") {
  lightboxContent.replaceChildren();
  const media = document.createElement(video ? "video" : "img");
  media.src = src;
  if (video) {
    media.controls = true;
    media.autoplay = true;
    media.playsInline = true;
  } else {
    media.alt = label;
  }
  lightboxContent.append(media);
  lightbox.hidden = false;
  document.body.style.overflow = "hidden";
  lightbox.querySelector(".lightbox-close").focus();
}
function closeLightbox() {
  const activeVideo = lightboxContent.querySelector("video");
  if (activeVideo) activeVideo.pause();
  lightbox.hidden = true;
  lightboxContent.replaceChildren();
  document.body.style.overflow = "";
}
document.querySelectorAll("[data-photo]").forEach(card => {
  const open = () => openLightbox(card.dataset.photo, false, card.querySelector("img")?.alt || "รูปเพื่อน");
  card.addEventListener("click", open);
  card.addEventListener("keydown", event => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      open();
    }
  });
});
lightbox.querySelector(".lightbox-close").addEventListener("click", closeLightbox);
lightbox.addEventListener("click", event => { if (event.target === lightbox) closeLightbox(); });
document.addEventListener("keydown", event => { if (event.key === "Escape" && !lightbox.hidden) closeLightbox(); });

const blowButton = document.querySelector("#blow-button");
const flame = document.querySelector("#flame");
const cakeMessage = document.querySelector("#cake-message");
let candleBlown = false;
blowButton.addEventListener("click", () => {
  candleBlown = !candleBlown;
  flame.hidden = candleBlown;
  cakeMessage.textContent = candleBlown ? "พรรับทราบแล้วนะมึง ขอให้ปีนี้มีแต่ด่านเลิศ ๆ" : "อธิษฐานได้เลยนะแม่ วันนี้กูยอมให้มึงขอทุกอย่าง";
  if (candleBlown) {
    burstConfetti(70);
    playTacticalCue("victory");
  }
});

const belchButton = document.querySelector("#belch-button");
const belchAudio = new Audio("assets/เรอ.m4a");
belchAudio.preload = "none";
belchAudio.volume = 0.38;
belchButton.setAttribute("aria-label", "เล่นเสียงเรอของตัง");
belchButton.addEventListener("click", async () => {
  try {
    belchAudio.currentTime = 0;
    await belchAudio.play();
    belchButton.classList.add("sound-played");
  } catch {
    belchButton.textContent = "เปิดเสียงไม่สำเร็จ";
  }
});
belchAudio.addEventListener("ended", () => belchButton.classList.remove("sound-played"));

function burstConfetti(count) {
  const layer = document.querySelector("#confetti-layer");
  const colors = ["#ef4f37", "#ffd857", "#ffb8ca", "#b8d7f7", "#c8e68a"];
  for (let i = 0; i < count; i++) {
    const piece = document.createElement("span");
    piece.className = "confetti-piece";
    piece.style.left = `${Math.random() * 100}%`;
    piece.style.background = colors[Math.floor(Math.random() * colors.length)];
    piece.style.setProperty("--drift", `${Math.random() * 180 - 90}px`);
    piece.style.animationDelay = `${Math.random() * .35}s`;
    piece.style.animationDuration = `${1.8 + Math.random() * 1.8}s`;
    if (Math.random() > .5) piece.style.borderRadius = "50%";
    layer.append(piece);
    window.setTimeout(() => piece.remove(), 4300);
  }
}
