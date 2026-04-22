const GAME_DURATION = 60;
const RECORD_KEY = "calculo-yermista-record";

const screens = {
  lobby: document.getElementById("lobby-screen"),
  game: document.getElementById("game-screen"),
  end: document.getElementById("end-screen"),
};

const modeButtons = document.querySelectorAll(".mode-button[data-mode]");
const answerForm = document.getElementById("answer-form");
const answerInput = document.getElementById("answer-input");
const retryButton = document.getElementById("retry-button");
const backButton = document.getElementById("back-button");

const problemEl = document.getElementById("problem");
const feedbackEl = document.getElementById("feedback");
const scoreEl = document.getElementById("score");
const gameRecordEl = document.getElementById("game-record");
const lobbyRecordEl = document.getElementById("lobby-record");
const finalScoreEl = document.getElementById("final-score");
const finalRecordEl = document.getElementById("final-record");
const timerBarEl = document.getElementById("timer-bar");
const timeLabelEl = document.getElementById("time-label");

let currentMode = "sum";
let currentAnswer = 0;
let score = 0;
let timeLeft = GAME_DURATION;
let timerId = null;
let isGameRunning = false;

function getRecord() {
  return Number(localStorage.getItem(RECORD_KEY) || 0);
}

function setRecord(value) {
  localStorage.setItem(RECORD_KEY, String(value));
}

function updateRecordDisplays() {
  const record = getRecord();
  lobbyRecordEl.textContent = record;
  gameRecordEl.textContent = record;
  finalRecordEl.textContent = record;
}

function showScreen(name) {
  Object.entries(screens).forEach(([screenName, screenEl]) => {
    screenEl.classList.toggle("active", screenName === name);
  });
}

function randomIntFromOneToTen() {
  return Math.floor(Math.random() * 10) + 1;
}

function generateProblem() {
  let first = randomIntFromOneToTen();
  let second = randomIntFromOneToTen();

  if (currentMode === "subtract" && second > first) {
    [first, second] = [second, first];
  }

  currentAnswer = currentMode === "sum" ? first + second : first - second;
  problemEl.textContent = `${first} ${currentMode === "sum" ? "+" : "-"} ${second}`;
  problemEl.classList.remove("correct", "incorrect");
}

function updateScore() {
  scoreEl.textContent = score;
}

function updateTimerUI() {
  const percentage = Math.max((timeLeft / GAME_DURATION) * 100, 0);
  timerBarEl.style.width = `${percentage}%`;
  timeLabelEl.textContent = `${timeLeft} s`;
}

function resetFeedback() {
  feedbackEl.textContent = "Resuelve lo más rápido que puedas";
}

function startGame(mode) {
  currentMode = mode;
  score = 0;
  timeLeft = GAME_DURATION;
  isGameRunning = true;
  updateScore();
  updateRecordDisplays();
  updateTimerUI();
  resetFeedback();
  showScreen("game");
  generateProblem();
  answerInput.value = "";
  answerInput.focus();

  clearInterval(timerId);
  timerId = setInterval(() => {
    timeLeft -= 1;
    updateTimerUI();

    if (timeLeft <= 0) {
      endGame();
    }
  }, 1000);
}

function endGame() {
  if (!isGameRunning) {
    return;
  }

  isGameRunning = false;
  clearInterval(timerId);

  const record = getRecord();
  if (score > record) {
    setRecord(score);
  }

  updateRecordDisplays();
  finalScoreEl.textContent = score;
  finalRecordEl.textContent = getRecord();
  showScreen("end");
}

function markAnswer(isCorrect) {
  problemEl.classList.remove("correct", "incorrect");
  void problemEl.offsetWidth;
  problemEl.classList.add(isCorrect ? "correct" : "incorrect");
  feedbackEl.textContent = isCorrect ? "Correcto" : `Incorrecto. Era ${currentAnswer}`;
}

modeButtons.forEach((button) => {
  button.addEventListener("click", () => {
    startGame(button.dataset.mode);
  });
});

answerForm.addEventListener("submit", (event) => {
  event.preventDefault();

  if (!isGameRunning) {
    return;
  }

  const userAnswer = Number(answerInput.value);
  const isCorrect = userAnswer === currentAnswer;

  if (isCorrect) {
    score += 1;
    updateScore();
  }

  markAnswer(isCorrect);
  answerInput.value = "";

  window.setTimeout(() => {
    if (!isGameRunning) {
      return;
    }

    generateProblem();
    resetFeedback();
    answerInput.focus();
  }, 450);
});

retryButton.addEventListener("click", () => {
  startGame(currentMode);
});

backButton.addEventListener("click", () => {
  clearInterval(timerId);
  isGameRunning = false;
  updateRecordDisplays();
  showScreen("lobby");
});

updateRecordDisplays();
showScreen("lobby");
