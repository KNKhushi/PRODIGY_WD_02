let startTime = 0;
let elapsedTime = 0;
let timerInterval;
let isRunning = false;
let laps = [];

const display = document.getElementById('display');
const startBtn = document.getElementById('start');
const pauseBtn = document.getElementById('pause');
const resetBtn = document.getElementById('reset');
const lapBtn = document.getElementById('lap');
const lapsDiv = document.getElementById('laps');
const themeToggle = document.getElementById('theme-toggle');
const stopwatch = document.querySelector('.stopwatch');

let audioContext;

function initAudio() {
    audioContext = new (window.AudioContext || window.webkitAudioContext)();
}

function playBeep() {
    if (!audioContext) initAudio();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    oscillator.frequency.setValueAtTime(800, audioContext.currentTime);
    gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.2);
    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.2);
}

function saveLaps() {
    localStorage.setItem('stopwatchLaps', JSON.stringify(laps));
}

function loadLaps() {
    const saved = localStorage.getItem('stopwatchLaps');
    if (saved) {
        laps = JSON.parse(saved);
        laps.forEach((lapTime, index) => {
            const hours = Math.floor(lapTime / 3600000);
            const minutes = Math.floor((lapTime % 3600000) / 60000);
            const seconds = Math.floor((lapTime % 60000) / 1000);
            const milliseconds = lapTime % 1000;
            const lapStr = `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}.${milliseconds.toString().padStart(3, '0')}`;
            const lapDiv = document.createElement('div');
            lapDiv.className = 'lap';
            lapDiv.textContent = `Lap ${index + 1}: ${lapStr}`;
            lapsDiv.appendChild(lapDiv);
        });
    }
}

function toggleTheme() {
    document.body.classList.toggle('dark');
    const isDark = document.body.classList.contains('dark');
    themeToggle.textContent = isDark ? '☀️' : '🌙';
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
}

function loadTheme() {
    const theme = localStorage.getItem('theme');
    if (theme === 'dark') {
        document.body.classList.add('dark');
        themeToggle.textContent = '☀️';
    } else {
        themeToggle.textContent = '🌙';
    }
}

function updateDisplay() {
    const time = elapsedTime;
    const hours = Math.floor(time / 3600000);
    const minutes = Math.floor((time % 3600000) / 60000);
    const seconds = Math.floor((time % 60000) / 1000);
    const milliseconds = time % 1000;

    display.textContent = `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}.${milliseconds.toString().padStart(3, '0')}`;
}

function setRunningState(state) {
    stopwatch.classList.toggle('running', state);
}

function start() {
    if (!isRunning) {
        startTime = Date.now() - elapsedTime;
        timerInterval = setInterval(() => {
            elapsedTime = Date.now() - startTime;
            updateDisplay();
        }, 10);
        isRunning = true;
        setRunningState(true);
    }
}

function pause() {
    if (isRunning) {
        clearInterval(timerInterval);
        isRunning = false;
        setRunningState(false);
    }
}

function reset() {
    clearInterval(timerInterval);
    elapsedTime = 0;
    isRunning = false;
    setRunningState(false);
    laps = [];
    updateDisplay();
    lapsDiv.innerHTML = '';
    saveLaps();
}

function lap() {
    if (isRunning) {
        laps.push(elapsedTime);
        const lapTime = elapsedTime;
        const hours = Math.floor(lapTime / 3600000);
        const minutes = Math.floor((lapTime % 3600000) / 60000);
        const seconds = Math.floor((lapTime % 60000) / 1000);
        const milliseconds = lapTime % 1000;
        const lapStr = `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}.${milliseconds.toString().padStart(3, '0')}`;
        const lapDiv = document.createElement('div');
        lapDiv.className = 'lap';
        lapDiv.textContent = `Lap ${laps.length}: ${lapStr}`;
        lapsDiv.appendChild(lapDiv);
        playBeep();
        saveLaps();
    }
}

startBtn.addEventListener('click', start);
pauseBtn.addEventListener('click', pause);
resetBtn.addEventListener('click', reset);
lapBtn.addEventListener('click', lap);
themeToggle.addEventListener('click', toggleTheme);

document.addEventListener('keydown', (e) => {
    if (e.code === 'Space') {
        e.preventDefault();
        if (isRunning) {
            pause();
        } else {
            start();
        }
    } else if (e.key === 'r' || e.key === 'R') {
        reset();
    } else if (e.key === 'l' || e.key === 'L') {
        lap();
    }
});

loadTheme();
loadLaps();
updateDisplay();
