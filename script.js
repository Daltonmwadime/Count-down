const daysEl = document.getElementById("days");
const hoursEl = document.getElementById("hours");
const minutesEl = document.getElementById("minutes");
const secondsEl = document.getElementById("seconds");
const noteEl = document.getElementById("note");
const wishEl = document.getElementById("wish");

const MONTH = 11;
const DAY = 29;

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
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  daysEl.textContent = pad(days);
  hoursEl.textContent = pad(hours);
  minutesEl.textContent = pad(minutes);
  secondsEl.textContent = pad(seconds);
}

function tick() {
  const now = new Date();
  const year = now.getFullYear();
  const thisYear = birthdayWindow(year);

  if (now >= thisYear.start && now < thisYear.end) {
    document.body.classList.add("birthday");
    noteEl.textContent = "The wait is over.";
    wishEl.hidden = false;
    return;
  }

  document.body.classList.remove("birthday");
  wishEl.hidden = true;
  noteEl.textContent = "Counting every moment until your birthday.";

  const target = now < thisYear.start ? thisYear.start : birthdayWindow(year + 1).start;
  renderCountdown(target);
}

tick();
setInterval(tick, 1000);
