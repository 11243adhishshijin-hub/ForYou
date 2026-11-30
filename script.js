/* =====================================================
   ✏️  EDIT THIS PART — make it yours!
   ===================================================== */
const CONFIG = {
  herName: "Samvedya",     // <- her name
  hisName: "Adhish",    // <- your name

  // Slow intro lines (each one shows, then fades). Keep them playful, not heavy.
  introLines: [
    "hi {her} 🌸",
    "um… I made you a little something",
    "don't leave yet, okay? 🥺",
    "just give me a second…",
    "almost there…",
  ],
  introDelay: 2800, // ms each line stays on screen

  letterTitle: "Dear {her} 💌",

  // Each paragraph fades in one after another
  letterParagraphs: [
    "I've been trying to find the right way to say this, and every normal way felt too scary… so I built a website instead 😅",
    "You make my days brighter without even trying. Your smile, your laugh, the way you are, I notice all of it.",
    "Somewhere along the way, I realized I like you. Like, a lot. 🥹",
    "And I know what the replay is going to be, but just in case, if u do reject, just know that we still are friends.",
  ],
  paragraphDelay: 2600, // ms between paragraphs

  question: "Do you like me too? 🥺",

  yesTitle: "Yaaay!! 🎉",
  yesText: "If you like me too, please text me this emoji: 💗 and I'll know 🥹",
};
/* ===================================================== */

const $ = (id) => document.getElementById(id);
const fill = (s) => s.replace("{her}", CONFIG.herName).replace("{him}", CONFIG.hisName);
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

function show(sceneId) {
  document.querySelectorAll(".scene").forEach((s) => s.classList.remove("active"));
  $(sceneId).classList.add("active");
}

/* ---------- floating hearts background ---------- */
const FLOATS = ["💗", "🌸", "✨", "💕", "🌷", "🤍"];
function spawnFloat() {
  const el = document.createElement("span");
  el.className = "float";
  el.textContent = FLOATS[Math.floor(Math.random() * FLOATS.length)];
  el.style.left = Math.random() * 100 + "vw";
  el.style.fontSize = 14 + Math.random() * 22 + "px";
  el.style.animationDuration = 8 + Math.random() * 8 + "s";
  $("bg").appendChild(el);
  setTimeout(() => el.remove(), 17000);
}
setInterval(spawnFloat, 700);

/* ---------- scene 1: intro ---------- */
async function playIntro() {
  const line = $("intro-line");
  for (const text of CONFIG.introLines) {
    line.classList.remove("fade");
    line.textContent = fill(text);
    await wait(CONFIG.introDelay);
    line.classList.add("fade");
    await wait(600);
  }
  show("scene-envelope");
}

/* ---------- scene 2 -> 3: open envelope ---------- */
$("envelope").addEventListener("click", async () => {
  show("scene-letter");
  chime();
  $("letter-title").textContent = fill(CONFIG.letterTitle);

  const body = $("letter-body");
  for (const para of CONFIG.letterParagraphs) {
    const p = document.createElement("p");
    p.textContent = fill(para);
    body.appendChild(p);
    await wait(CONFIG.paragraphDelay);
  }

  $("signature").textContent = "— " + CONFIG.hisName;
  $("signature").classList.add("show");
  await wait(1500);

  $("question-text").textContent = fill(CONFIG.question);
  $("question").classList.add("show");
});

/* ---------- the "No" button runs away (cute, not mean) ---------- */
const noBtn = $("no");
const noTexts = ["No 🥺", "Are you sure? 🥹", "Pleaseee 🥺", "Think again 💭", "Pretty please? 🌸"];
let noCount = 0;

function dodge() {
  noCount++;
  noBtn.textContent = noTexts[Math.min(noCount, noTexts.length - 1)];
  noBtn.style.position = "fixed";
  const x = Math.random() * (window.innerWidth - 140);
  const y = Math.random() * (window.innerHeight - 60);
  noBtn.style.left = Math.max(10, x) + "px";
  noBtn.style.top = Math.max(10, y) + "px";
  // yes button grows a little each time
  $("yes").style.transform = `scale(${1 + Math.min(noCount, 5) * 0.12})`;
}
noBtn.addEventListener("mouseenter", dodge);
noBtn.addEventListener("click", (e) => { e.preventDefault(); dodge(); });
noBtn.addEventListener("touchstart", (e) => { e.preventDefault(); dodge(); });

/* ---------- yes! ---------- */
$("yes").addEventListener("click", () => {
  noBtn.style.display = "none";
  show("scene-yes");
  chime(true);
  $("yes-title").textContent = fill(CONFIG.yesTitle);
  $("yes-text").textContent = fill(CONFIG.yesText);

  const stuff = ["💖", "🎉", "🌸", "✨", "💕", "🥳"];
  for (let i = 0; i < 60; i++) {
    setTimeout(() => {
      const c = document.createElement("span");
      c.className = "confetti";
      c.textContent = stuff[Math.floor(Math.random() * stuff.length)];
      c.style.left = Math.random() * 100 + "vw";
      c.style.animationDuration = 2.5 + Math.random() * 3 + "s";
      document.body.appendChild(c);
      setTimeout(() => c.remove(), 6000);
    }, i * 80);
  }
});

/* =====================================================
   🎵 Background music (made with code, no files needed)
   A soft music-box lullaby that loops forever.
   ===================================================== */
let ctx, master, musicOn = true, nextTime = 0, step = 0;
const STEP = 0.6; // seconds per note — raise for slower, lower for faster
const MUSIC_VOL = 0.45;

// C-major pentatonic melody (null = rest)
const N = { C5: 523.25, D5: 587.33, E5: 659.25, G5: 783.99, A5: 880, C6: 1046.5 };
const MELODY = [
  N.E5, N.G5, N.A5, N.G5, N.E5, N.D5, N.C5, null,
  N.D5, N.E5, N.G5, N.E5, N.D5, N.C5, N.D5, null,
  N.E5, N.G5, N.A5, N.C6, N.A5, N.G5, N.E5, null,
  N.G5, N.E5, N.D5, N.E5, N.C5, null, null, null,
];
// soft pad chords, one every 8 steps (C, Am, F, C)
const CHORDS = [
  [261.63, 329.63, 392.0],
  [220.0, 261.63, 329.63],
  [174.61, 220.0, 261.63],
  [261.63, 329.63, 392.0],
];

function tone(freq, t, dur, vol, type = "sine") {
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  o.frequency.value = freq;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(master);
  o.start(t);
  o.stop(t + dur + 0.05);
}

function scheduleStep(i, t) {
  const note = MELODY[i % MELODY.length];
  if (note) {
    tone(note, t, 1.4, 0.16, "triangle");
    tone(note * 2, t, 0.6, 0.03, "sine"); // sparkle
  }
  if (i % 8 === 0) {
    CHORDS[(i / 8) % CHORDS.length].forEach((f) => tone(f / 2, t, STEP * 8, 0.05, "sine"));
  }
}

function scheduler() {
  while (nextTime < ctx.currentTime + 0.3) {
    scheduleStep(step, nextTime);
    nextTime += STEP;
    step++;
  }
}

function startMusic() {
  ctx = new (window.AudioContext || window.webkitAudioContext)();
  master = ctx.createGain();
  master.gain.value = MUSIC_VOL;

  // little echo to make it dreamy
  const delay = ctx.createDelay();
  delay.delayTime.value = 0.38;
  const fb = ctx.createGain();
  fb.gain.value = 0.35;
  delay.connect(fb).connect(delay);
  master.connect(delay);
  delay.connect(ctx.destination);
  master.connect(ctx.destination);

  nextTime = ctx.currentTime + 0.1;
  setInterval(scheduler, 100);
}

// happy chime for special moments
function chime(big = false) {
  if (!ctx) return;
  const notes = big ? [N.C5, N.E5, N.G5, N.C6, N.E5 * 2] : [N.G5, N.C6];
  notes.forEach((f, i) => tone(f, ctx.currentTime + i * 0.12, 1.2, 0.2, "triangle"));
}

$("mute").addEventListener("click", () => {
  musicOn = !musicOn;
  master.gain.setTargetAtTime(musicOn ? MUSIC_VOL : 0, ctx.currentTime, 0.1);
  $("mute").textContent = musicOn ? "🔊" : "🔇";
});

/* ---------- start (the tap also unlocks sound) ---------- */
$("start").addEventListener("click", () => {
  startMusic();
  $("mute").classList.add("show");
  show("scene-intro");
  playIntro();
});