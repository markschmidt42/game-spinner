/* ---------------------------------------------------------------------------
   DATA
--------------------------------------------------------------------------- */
const TOPICS = [
  "A dog", "A cat", "Body parts", "Happy feelings", "Something sad",
  "Automobiles", "School days", "Clowns", "Outer space", "The ocean",
  "Heartbreak", "Falling in love", "Money", "Dancing", "Summertime",
  "Winter / snow", "Food & eating", "A road trip", "Your hometown", "Partying",
  "Fire", "Rain", "The moon", "Ghosts", "Robots",
  "Dinosaurs", "Superheroes", "Royalty (kings & queens)", "A breakup", "Friendship",
  "Family", "Growing up", "Dreams (the sleeping kind)", "Time", "The weekend",
  "Working a job", "My favorite thing to do", "Being lonely", "Freedom", "Revenge",
  "Animals (any)", "Birds", "Snakes", "The devil", "Angels & heaven",
  "Cowboys & the wild west", "Pirates", "The city at night", "Cars going fast", "Trains",
  "Airplanes & flying", "The beach", "Mountains", "A storm", "Sunshine",
  "Colors", "Numbers / counting", "Shoes", "A hat", "Clothes & fashion",
  "Hair", "Eyes", "A smile", "Crying", "Laughing",
  "Telephones / calling someone", "Letters & mail", "A mirror", "A clock", "Keys & doors",
  "Magic & spells", "Witches", "Vampires", "Monsters", "Aliens",
  "The future", "The past / nostalgia", "Childhood", "Old age", "A wedding",
  "A funeral", "Birthdays", "Holidays", "Christmas", "Halloween",
  "Going to war", "Peace", "Protest / fighting the system", "Getting rich", "Being broke",
  "Coffee", "Alcohol / drinking", "Sleep & being tired", "Insomnia / can't sleep", "Hunger",
  "A long-distance relationship", "Cheating / being cheated on", "Jealousy", "Confidence / feeling yourself", "Anxiety / worry",
  "Hope", "Anger", "Boredom", "Adventure", "Getting lost",
  "Coming home", "Saying goodbye", "Strangers", "Best friends", "Enemies",
  "The internet / phones", "Cameras & photos", "A secret", "A lie", "The truth",
  "Flowers", "Trees & forests", "The desert", "A river", "Stars",
  "Lightning", "Diamonds & jewelry", "Gold", "A garden", "Bugs & insects",
  "Fish", "Wolves", "Lions & tigers", "Horses", "Bears"
];

const GENRES = [
  "Rap / Hip-Hop", "Pop", "Rock", "Alternative",
  "Funk", "Country", "Reggae",
  "Heavy Metal", "Blues", "Disco", "EDM / Dance",
  "Soul", "Punk", "Folk", "Latin",
  "K-Pop", "Indie"
];

const DECADES = [
  "the 2020s", "the 2010s", "the 2000s", "the '90s", "the '80s", "the '70s or earlier"
];

/* ---------------------------------------------------------------------------
   SOUND (Web Audio API — no files needed)
--------------------------------------------------------------------------- */
let audioCtx = null;
let soundOn = true;
function ac() {
  if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  if (audioCtx.state === "suspended") audioCtx.resume();
  return audioCtx;
}
function tick() {
  if (!soundOn) return;
  const c = ac();
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = "square";
  o.frequency.value = 1200 + Math.random() * 300;
  g.gain.setValueAtTime(0.06, c.currentTime);
  g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + 0.05);
  o.connect(g).connect(c.destination);
  o.start();
  o.stop(c.currentTime + 0.05);
}
function ding() {
  if (!soundOn) return;
  const c = ac();
  [880, 1320, 1760].forEach((f, i) => {
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = "sine";
    o.frequency.value = f;
    const t = c.currentTime + i * 0.08;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.25, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.5);
    o.connect(g).connect(c.destination);
    o.start(t);
    o.stop(t + 0.5);
  });
}
function fanfare() {
  if (!soundOn) return;
  const c = ac();
  const notes = [523, 659, 784, 1047, 1319];
  notes.forEach((f, i) => {
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = "triangle";
    o.frequency.value = f;
    const t = c.currentTime + i * 0.1;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.3, t + 0.03);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.45);
    o.connect(g).connect(c.destination);
    o.start(t);
    o.stop(t + 0.45);
  });
}

/* ---------------------------------------------------------------------------
   REEL ENGINE
--------------------------------------------------------------------------- */
const ROW_H = 70; // keep in sync with --row-h

function makeReel(stripEl, items) {
  // Build a long strip: many repeats so it can spin a while.
  const REPEATS = 14;
  const seq = [];
  for (let r = 0; r < REPEATS; r++) seq.push(...items);
  stripEl.innerHTML = seq
    .map(t => `<div class="reel-row">${t}</div>`)
    .join("");
  return { stripEl, items, count: items.length, seq };
}

const state = {
  topic: { spinning: false, result: null },
  genre: { spinning: false, result: null },
  decade: { spinning: false, result: null }
};

function spinReel(reel, key, onDone) {
  if (state[key].spinning) return;
  state[key].spinning = true;

  const { stripEl, count } = reel;
  const windowH = stripEl.parentElement.clientHeight;
  const centerOffset = windowH / 2 - ROW_H / 2;

  // pick winner index within the LAST full repeat block so we land deep in the strip
  const winner = Math.floor(Math.random() * count);
  const landBlock = 11; // which repeat block to stop in
  const targetIndex = landBlock * count + winner;
  const finalY = -(targetIndex * ROW_H) + centerOffset;

  const startY = 0;
  const distance = finalY - startY;
  const duration = 3400 + Math.random() * 900;
  const startTime = performance.now();

  let lastTickRow = -1;
  const easeOut = t => 1 - Math.pow(1 - t, 3.2);

  function frame(now) {
    const elapsed = now - startTime;
    const t = Math.min(elapsed / duration, 1);
    const y = startY + distance * easeOut(t);
    stripEl.style.transform = `translateY(${y}px)`;

    const row = Math.round(-y / ROW_H);
    if (row !== lastTickRow) {
      lastTickRow = row;
      tick();
    }

    if (t < 1) {
      requestAnimationFrame(frame);
    } else {
      stripEl.style.transform = `translateY(${finalY}px)`;
      state[key].spinning = false;
      state[key].result = reel.items[winner];
      ding();
      // little bounce
      stripEl.animate(
        [{ transform: `translateY(${finalY + 8}px)` }, { transform: `translateY(${finalY}px)` }],
        { duration: 220, easing: "ease-out" }
      );
      onDone && onDone();
    }
  }
  requestAnimationFrame(frame);
}

/* ---------------------------------------------------------------------------
   WIRE UP
--------------------------------------------------------------------------- */
const topicStrip = document.getElementById("topicStrip");
const genreStrip = document.getElementById("genreStrip");
const decadeStrip = document.getElementById("decadeStrip");
const topicReel = makeReel(topicStrip, TOPICS);
const genreReel = makeReel(genreStrip, GENRES);
const decadeReel = makeReel(decadeStrip, DECADES);

const spinTopicBtn = document.getElementById("spinTopic");
const spinGenreBtn = document.getElementById("spinGenre");
const spinDecadeBtn = document.getElementById("spinDecade");
const spinBothBtn = document.getElementById("spinBoth");
const resetBtn = document.getElementById("reset");
const resultEl = document.getElementById("result");

function anySpinning() {
  return state.topic.spinning || state.genre.spinning || state.decade.spinning;
}

function updateResult() {
  const { topic, genre, decade } = state;
  if (anySpinning()) return;

  // Topic is the real goal; genre & decade are bonus points.
  if (topic.result) {
    const bonuses = [];
    if (genre.result) bonuses.push(`it's <span class="pill genre">${genre.result}</span>`);
    if (decade.result) bonuses.push(`it's from <span class="pill decade">${decade.result}</span>`);

    const bonusLine = bonuses.length
      ? `<div class="bonus-line">✨ Bonus point if ${bonuses.join(" &nbsp;•&nbsp; ")}</div>`
      : "";

    resultEl.innerHTML = `
      <div class="result-card">
        Find a music video about <span class="pill topic">${topic.result}</span>!
        ${bonusLine}
        <div class="result-hint">Topic is the goal — genre &amp; decade are bonus points. First to find a real one wins. 🏆</div>
        <button class="ai-btn" id="aiBtn">🤖 Ask the AI DJ — what would it pick?</button>
      </div>`;
    document.getElementById("aiBtn").addEventListener("click", askAiDj);
    fanfare();
    burstConfetti();
  } else if (genre.result || decade.result) {
    resultEl.innerHTML = `<div class="result-card">Spin the <b>Topic</b> to set your challenge!<div class="result-hint">(Genre &amp; decade are bonus points.)</div></div>`;
  }
}

/* ---------------------------------------------------------------------------
   ASK THE AI DJ — hand the challenge off to Google Gemini
--------------------------------------------------------------------------- */
function buildChallengePrompt() {
  const { topic, genre, decade } = state;
  let p = `You are playing a "find the perfect music video" game. ` +
          `The goal is to find a music video about ${topic.result}.`;
  const bonus = [];
  if (genre.result) bonus.push(`it's ${genre.result}`);
  if (decade.result) bonus.push(`it's from ${decade.result}`);
  if (bonus.length) p += ` Bonus points if ${bonus.join(" and ")}.`;
  p += ` Suggest one specific, real music video — give the artist and song title, ` +
       `a direct YouTube link to the music video, and one sentence on why it nails the challenge.`;
  return p;
}

function askAiDj() {
  const prompt = buildChallengePrompt();
  // Copy too, as a friendly fallback.
  if (navigator.clipboard) {
    navigator.clipboard.writeText(prompt).catch(() => {});
  }
  // Google AI Mode (udm=50) reliably prefills the query.
  const url = "https://www.google.com/search?udm=50&q=" + encodeURIComponent(prompt);
  window.open(url, "_blank", "noopener");
  showToast("🤖 Opening Google AI Mode with your challenge — prompt copied to your clipboard too!");
}

let toastTimer = null;
function showToast(msg) {
  let el = document.getElementById("toast");
  if (!el) {
    el = document.createElement("div");
    el.id = "toast";
    document.body.appendChild(el);
  }
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("show"), 4500);
}

spinTopicBtn.addEventListener("click", () => {
  ac();
  resultEl.innerHTML = "";
  spinReel(topicReel, "topic", updateResult);
});
spinGenreBtn.addEventListener("click", () => {
  ac();
  resultEl.innerHTML = "";
  spinReel(genreReel, "genre", updateResult);
});
spinDecadeBtn.addEventListener("click", () => {
  ac();
  resultEl.innerHTML = "";
  spinReel(decadeReel, "decade", updateResult);
});
spinBothBtn.addEventListener("click", () => {
  ac();
  resultEl.innerHTML = "";
  let done = 0;
  const finish = () => { done++; if (done === 3) updateResult(); };
  spinReel(topicReel, "topic", finish);
  spinReel(genreReel, "genre", finish);
  spinReel(decadeReel, "decade", finish);
});
resetBtn.addEventListener("click", () => {
  state.topic.result = null;
  state.genre.result = null;
  state.decade.result = null;
  resultEl.innerHTML = "";
  topicStrip.style.transform = "translateY(0)";
  genreStrip.style.transform = "translateY(0)";
  decadeStrip.style.transform = "translateY(0)";
});

document.getElementById("soundToggle").addEventListener("click", e => {
  soundOn = !soundOn;
  e.target.textContent = soundOn ? "🔊 Sound: On" : "🔇 Sound: Off";
});

/* ---------------------------------------------------------------------------
   CONFETTI
--------------------------------------------------------------------------- */
const cv = document.getElementById("confetti");
const ctx = cv.getContext("2d");
let pieces = [];
function resize() { cv.width = innerWidth; cv.height = innerHeight; }
resize();
addEventListener("resize", resize);

function burstConfetti() {
  const colors = ["#ff2e88", "#00e5ff", "#ffd23f", "#7c4dff", "#4dff9e"];
  for (let i = 0; i < 160; i++) {
    pieces.push({
      x: Math.random() * cv.width,
      y: -20 - Math.random() * cv.height * 0.3,
      vx: (Math.random() - 0.5) * 6,
      vy: 3 + Math.random() * 5,
      size: 6 + Math.random() * 8,
      color: colors[Math.floor(Math.random() * colors.length)],
      rot: Math.random() * Math.PI,
      vr: (Math.random() - 0.5) * 0.3
    });
  }
  if (!rafRunning) { rafRunning = true; requestAnimationFrame(animateConfetti); }
}
let rafRunning = false;
function animateConfetti() {
  ctx.clearRect(0, 0, cv.width, cv.height);
  pieces.forEach(p => {
    p.x += p.vx; p.y += p.vy; p.vy += 0.12; p.rot += p.vr;
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    ctx.fillStyle = p.color;
    ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
    ctx.restore();
  });
  pieces = pieces.filter(p => p.y < cv.height + 30);
  if (pieces.length) {
    requestAnimationFrame(animateConfetti);
  } else {
    rafRunning = false;
    ctx.clearRect(0, 0, cv.width, cv.height);
  }
}
