const startBtn = document.getElementById("startBtn");
const stopBtn = document.getElementById("stopBtn");
const timerDisplay = document.getElementById("timer");

let startTime, timerInterval;

function updateTimer() {
	const elapsed = Math.floor((Date.now() - startTime) / 1000);
	const minutes = String(Math.floor(elapsed / 60)).padStart(2, "0");
	const seconds = String(elapsed % 60).padStart(2, "0");
	timerDisplay.textContent = `${minutes}:${seconds}`;
}

startBtn.addEventListener("click", () => {
	chrome.runtime.sendMessage({ action: "start-recording" });
	startTime = Date.now();
	timerInterval = setInterval(updateTimer, 1000);
	startBtn.disabled = true;
	stopBtn.disabled = false;
});

stopBtn.addEventListener("click", () => {
	chrome.runtime.sendMessage({ action: "stop-recording" });
	clearInterval(timerInterval);
	startBtn.disabled = false;
	stopBtn.disabled = true;
});
