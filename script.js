const daysEl = document.getElementById("days");
const hoursEl = document.getElementById("hours");
const minutesEl = document.getElementById("minutes");
const secondsEl = document.getElementById("seconds");
const noteEl = document.getElementById("note");
const countdownEl = document.getElementById("countdown");
const storyEl = document.getElementById("story");
const steps = [...document.querySelectorAll("#steps i")];
const scenes = [...document.querySelectorAll(".scene")];

const MONTH = 11;
const DAY = 29;
const HOLD_MS = 1700;

let storyStarted = false;
let timerId = 0;
let holdTimer = 0;
let holdDone = false;

function pad(value) {
  return String(value).padStart(2, "0");
}

function birthdayWindow(year) {
  return {
    start: new Date(year, MONTH, DAY, 0, 0, 0, 0),
    end: new Date(year, MONTH, DAY + 1, 0, 0, 0, 0),
  };
}

function renderCountdown(target) {
  const diff = Math.max(0, target.getTime() - Date.now());
  const totalSeconds = Math.floor(diff / 1000);
  daysEl.textContent = pad(Math.floor(totalSeconds / 86400));
  hoursEl.textContent = pad(Math.floor((totalSeconds % 86400) / 3600));
  minutesEl.textContent = pad(Math.floor((totalSeconds % 3600) / 60));
  secondsEl.textContent = pad(totalSeconds % 60);
}

function showScene(name) {
  scenes.forEach((scene, index) => {
    const active = scene.dataset.scene === name;
    scene.hidden = !active;
    scene.classList.toggle("is-active", active);
    steps[index].classList.toggle("on", active);
  });
}

function spawnHeart(x, y) {
  const heart = document.createElement("span");
  heart.className = "burst";
  heart.style.left = `${x - 7}px`;
  heart.style.top = `${y - 7}px`;
  document.getElementById("bursts").appendChild(heart);
  heart.addEventListener("animationend", () => heart.remove());
  setTimeout(() => heart.remove(), 1000);
}

function beginStory() {
  if (storyStarted) return;
  storyStarted = true;
  clearInterval(timerId);
  document.body.classList.add("birthday");
  countdownEl.hidden = true;
  storyEl.hidden = false;
  showScene("hello");
}

function tick() {
  if (storyStarted) return;
  const now = new Date();
  const year = now.getFullYear();
  const thisYear = birthdayWindow(year);

  if (now >= thisYear.start && now < thisYear.end) {
    beginStory();
    return;
  }

  noteEl.textContent = "Counting every moment until your birthday.";
  const target = now < thisYear.start ? thisYear.start : birthdayWindow(year + 1).start;
  renderCountdown(target);
}

document.getElementById("open-story").addEventListener("click", (event) => {
  spawnHeart(event.clientX, event.clientY);
  showScene("letter");
});

document.getElementById("envelope").addEventListener("click", () => {
  const envelope = document.getElementById("envelope");
  const letter = document.getElementById("letter");
  if (envelope.classList.contains("open")) return;
  envelope.classList.add("open");
  envelope.setAttribute("aria-expanded", "true");
  setTimeout(() => {
    envelope.hidden = true;
    letter.hidden = false;
    document.getElementById("to-notes").hidden = false;
  }, 450);
});

document.getElementById("to-notes").addEventListener("click", () => showScene("notes"));

const noteButtons = [...document.querySelectorAll("#notes button")];
const revealed = document.getElementById("revealed");

noteButtons.forEach((button) => {
  button.addEventListener("click", () => {
    button.classList.add("open");
    revealed.textContent = button.dataset.line;
    const finished = noteButtons.every((item) => item.classList.contains("open"));
    document.getElementById("to-final").hidden = !finished;
  });
});

document.getElementById("to-final").addEventListener("click", () => showScene("final"));

const hold = document.getElementById("hold");
const loveLine = document.getElementById("love-line");

function finishHold() {
  if (holdDone) return;
  holdDone = true;
  hold.classList.remove("filling");
  loveLine.hidden = false;
  document.getElementById("hint").textContent = "Tap anywhere and leave another heart.";
  for (let i = 0; i < 8; i += 1) {
    spawnHeart(window.innerWidth / 2 + (i - 4) * 28, window.innerHeight / 2);
  }
}

function startHold(event) {
  if (holdDone) return;
  event.preventDefault();
  hold.classList.add("filling");
  clearTimeout(holdTimer);
  holdTimer = setTimeout(finishHold, HOLD_MS);
}

function cancelHold() {
  if (holdDone) return;
  hold.classList.remove("filling");
  clearTimeout(holdTimer);
}

hold.addEventListener("pointerdown", startHold);
hold.addEventListener("pointerup", cancelHold);
hold.addEventListener("pointerleave", cancelHold);
hold.addEventListener("pointercancel", cancelHold);
hold.addEventListener("contextmenu", (event) => event.preventDefault());

storyEl.addEventListener("pointerdown", (event) => {
  if (event.target.closest("button")) return;
  spawnHeart(event.clientX, event.clientY);
});

if (new URLSearchParams(location.search).get("preview") === "1") {
  beginStory();
} else {
  tick();
  timerId = setInterval(tick, 1000);
}
