const progressBar = document.getElementById("progressBar");
const glow = document.querySelector(".cursor-glow");
const menuToggle = document.getElementById("menuToggle");
const mobileMenu = document.getElementById("mobileMenu");
const soundToggle = document.getElementById("soundToggle");
const soundHint = document.getElementById("soundHint");
const header = document.querySelector(".site-header");

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Scroll progress + compact glass header
function updateProgress() {
  const scrollable = document.documentElement.scrollHeight - window.innerHeight;
  const progress = scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0;
  if (progressBar) progressBar.style.width = `${progress}%`;
  if (header) header.classList.toggle("scrolled", window.scrollY > 24);
}
window.addEventListener("scroll", updateProgress, { passive: true });
updateProgress();

// Soft cursor light on devices with a fine pointer
if (glow && window.matchMedia("(pointer: fine)").matches && !reducedMotion) {
  let pointerFrame = 0;
  window.addEventListener("pointermove", (event) => {
    if (pointerFrame) cancelAnimationFrame(pointerFrame);
    pointerFrame = requestAnimationFrame(() => {
      glow.style.left = `${event.clientX}px`;
      glow.style.top = `${event.clientY}px`;
    });
  }, { passive: true });
}

// Reveal elements as they enter the viewport
const revealItems = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window && !reducedMotion) {
  const observer = new IntersectionObserver((entries, obs) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -35px 0px" });
  revealItems.forEach((item, index) => {
    item.style.transitionDelay = `${Math.min(index % 5, 4) * 65}ms`;
    observer.observe(item);
  });
} else {
  revealItems.forEach((item) => item.classList.add("is-visible"));
}

// Mobile navigation
function closeMenu() {
  if (!mobileMenu || !menuToggle) return;
  mobileMenu.classList.remove("open");
  mobileMenu.setAttribute("aria-hidden", "true");
  menuToggle.setAttribute("aria-expanded", "false");
  document.body.style.overflow = "";
}
if (menuToggle && mobileMenu) {
  menuToggle.addEventListener("click", () => {
    const isOpen = mobileMenu.classList.toggle("open");
    mobileMenu.setAttribute("aria-hidden", String(!isOpen));
    menuToggle.setAttribute("aria-expanded", String(isOpen));
    document.body.style.overflow = isOpen ? "hidden" : "";
  });
  mobileMenu.querySelectorAll("a").forEach((link) => link.addEventListener("click", closeMenu));
}
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closeMenu();
});

// Lightweight synthesized interface sounds. No external audio files required.
let soundEnabled = true;
let audioContext = null;
let lastSoundAt = 0;

function getAudioContext() {
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) return null;
  if (!audioContext) audioContext = new AudioContextClass();
  if (audioContext.state === "suspended") audioContext.resume();
  return audioContext;
}

function playInterfaceSound(kind = "tap") {
  if (!soundEnabled) return;
  const now = performance.now();
  if (now - lastSoundAt < 65) return;
  lastSoundAt = now;

  const ctx = getAudioContext();
  if (!ctx) return;

  const presets = {
    tap: { frequency: 620, end: 880, duration: 0.075, volume: 0.035 },
    open: { frequency: 440, end: 760, duration: 0.13, volume: 0.04 },
    toggle: { frequency: 520, end: 690, duration: 0.09, volume: 0.035 }
  };
  const preset = presets[kind] || presets.tap;
  const oscillator = ctx.createOscillator();
  const gain = ctx.createGain();
  const start = ctx.currentTime;

  oscillator.type = "sine";
  oscillator.frequency.setValueAtTime(preset.frequency, start);
  oscillator.frequency.exponentialRampToValueAtTime(preset.end, start + preset.duration);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(preset.volume, start + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + preset.duration);

  oscillator.connect(gain);
  gain.connect(ctx.destination);
  oscillator.start(start);
  oscillator.stop(start + preset.duration + 0.015);
}

function updateSoundControl() {
  if (!soundToggle) return;
  soundToggle.setAttribute("aria-pressed", String(soundEnabled));
  soundToggle.setAttribute("aria-label", soundEnabled ? "サウンドをミュート" : "サウンドをオン");
  const label = soundToggle.querySelector(".sound-label");
  if (label) label.textContent = soundEnabled ? "SOUND ON" : "SOUND OFF";
  const icon = soundToggle.querySelector(".sound-icon");
  if (icon) icon.textContent = soundEnabled ? "♫" : "♪";
  if (soundHint) {
    soundHint.innerHTML = `INTERFACE SOUND <span>${soundEnabled ? "ON" : "OFF"}</span>`;
    soundHint.classList.add("show");
    window.clearTimeout(soundHint.hideTimer);
    soundHint.hideTimer = window.setTimeout(() => soundHint.classList.remove("show"), 1900);
  }
}

if (soundToggle) {
  soundToggle.addEventListener("click", () => {
    soundEnabled = !soundEnabled;
    updateSoundControl();
    if (soundEnabled) playInterfaceSound("toggle");
  });
}

// Sound is initialized only after a real user gesture, respecting browser autoplay rules.
document.addEventListener("click", (event) => {
  const interactive = event.target.closest("a, button, .interest-card");
  if (!interactive || interactive === soundToggle) return;
  const kind = interactive.classList.contains("menu-toggle") || interactive.classList.contains("header-cta")
    ? "open" : "tap";
  playInterfaceSound(kind);
}, true);

// Small tilt response on desktop cards
if (window.matchMedia("(pointer: fine)").matches && !reducedMotion) {
  document.querySelectorAll(".interest-card").forEach((card) => {
    card.addEventListener("pointermove", (event) => {
      const rect = card.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;
      card.style.transform = `translateY(-10px) perspective(900px) rotateX(${-y * 3}deg) rotateY(${x * 3}deg)`;
    });
    card.addEventListener("pointerleave", () => {
      card.style.transform = "";
    });
  });
}
