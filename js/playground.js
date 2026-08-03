/* ============================================================
   Playground — terminal emulator + Snake
   Vanilla JS, no dependencies.
   ============================================================ */
(function () {
    'use strict';

    /* ---------- Terminal ---------- */
    var output = document.getElementById('term-output');
    var input = document.getElementById('term-input');
    var history = [];
    var historyIndex = -1;

    var ascii = [
        '  ______     _           _                      ',
        ' |  __ \\   (_)         | |                     ',
        ' | |__) | __ _ _ __  __| |_   _ _ __ ___  _ __ ',
        ' |  ___/ \'__| | \'_ \\/ _` | | | | \'_ ` _ \\| \'_ \\',
        ' | |   | |  | | | | | (_| | |_| | | | | | | |_) |',
        ' |_|   |_|  |_|_| |_|\\__,_|\\__, |_| |_| |_| .__/',
        '                            __/ |          | |    ',
        '                           |___/           |_|    '
    ];

    var helpers = [
        'Available commands:',
        '  help       show this list',
        '  whoami     who is behind this terminal',
        '  about      short intro',
        '  skills     tech stack',
        '  projects   list of projects',
        '  contact    how to reach me',
        '  ls         list files in ~/playground',
        '  date       print current date & time',
        '  echo <t>   repeat after me',
        '  theme      toggle dark / light mode',
        '  snake      start the Snake game',
        '  clear      wipe the screen'
    ];

    function writeLine(text, cls) {
        var line = document.createElement('div');
        line.className = 'term-line ' + (cls || '');
        line.textContent = text;
        output.appendChild(line);
        output.scrollTop = output.scrollHeight;
    }

    function writeLines(lines, cls) {
        for (var i = 0; i < lines.length; i++) {
            writeLine(lines[i], cls);
        }
    }

    function boot() {
        writeLines(ascii, 't-accent');
        writeLine('Welcome to Pratik Devkota\'s playground. Type `help` to begin.', 't-faint');
        writeLine('');
    }

    function cmdHelp() {
        writeLines(helpers, 't-muted');
    }

    function cmdWhoami() {
        writeLines([
            'Pratik Devkota',
            'React Native & Full-Stack Developer',
            'Palungtar, Gorkha, Nepal',
            'pratikdevkota05@gmail.com'
        ], 't-in');
    }

    function cmdAbout() {
        writeLines([
            'Full-stack developer who enjoys building clean,',
            'efficient software — from React Native mobile apps',
            'to PHP / Node.js backends and everything between.'
        ], 't-in');
    }

    function cmdSkills() {
        writeLines([
            '  Languages   JavaScript, PHP, TypeScript, SQL',
            '  Frontend    React Native, React, HTML, CSS',
            '  Backend     Node.js, Express, Laravel',
            '  Database    MySQL, PostgreSQL, MongoDB',
            '  Tools       Git, GitHub, VS Code, Linux'
        ], 't-in');
    }

    function cmdProjects() {
        writeLines([
            '  Vishma E-Learning        ../projects/vishma.html',
            '  Gym Management System    ../projects/gym-management.html',
            '  Sahara Disaster Relief   ../projects/sahara-disaster.html',
            '  Book Store               ../projects/book.html',
            '  Jhandi Burja             ../projects/jhandiBurja.html'
        ], 't-in');
    }

    function cmdContact() {
        writeLines([
            '  Email    pratikdevkota05@gmail.com',
            '  GitHub   https://github.com/Pratik-1-11',
            '  LinkedIn https://www.linkedin.com/in/pratik-devkota-09a559364/'
        ], 't-in');
    }

    function cmdLs() {
        writeLines([
            'drwxr-xr-x  pratik  pratik  4096  .',
            'drwxr-xr-x  pratik  pratik  4096  ..',
            '-rw-r--r--  pratik  pratik   120  README.md',
            '-rw-r--r--  pratik  pratik   880  terminal.js',
            '-rw-r--r--  pratik  pratik  2048  snake.js',
            'drwxr-xr-x  pratik  pratik  4096  games/'
        ], 't-in');
    }

    function cmdDate() {
        writeLine(new Date().toString(), 't-in');
    }

    function cmdEcho(args) {
        writeLine(args.join(' ') || '', 't-in');
    }

    function cmdTheme() {
        var root = document.documentElement;
        var isDark = root.getAttribute('data-theme') !== 'light';
        var key = 'theme';
        try {
            var saved = localStorage.getItem(key);
            isDark = saved ? saved !== 'light' : isDark;
        } catch (e) { /* ignore */ }
        root.setAttribute('data-theme', isDark ? 'light' : 'dark');
        try { localStorage.setItem(key, isDark ? 'light' : 'dark'); } catch (e) { /* ignore */ }
        var toggle = document.querySelector('.theme-toggle i');
        if (toggle) toggle.className = isDark ? 'fas fa-sun' : 'fas fa-moon';
        writeLine('theme switched to ' + (isDark ? 'light' : 'dark') + ' mode.', 't-in');
    }

    function cmdSnake() {
        writeLine('Starting Snake. Press arrow keys / WASD or use the on-screen pad.', 't-green');
        var game = document.getElementById('snake');
        if (game) {
            game.scrollIntoView({ behavior: 'smooth', block: 'start' });
            canvas.focus();
        }
    }

    function handleCommand(raw) {
        var text = (raw || '').trim();
        writeLine(text, 't-cmd');
        if (!text) return;

        var parts = text.split(/\s+/);
        var cmd = parts[0].toLowerCase();
        var args = parts.slice(1);

        switch (cmd) {
            case 'help': cmdHelp(); break;
            case 'whoami': cmdWhoami(); break;
            case 'about': cmdAbout(); break;
            case 'skills': cmdSkills(); break;
            case 'projects': cmdProjects(); break;
            case 'contact': cmdContact(); break;
            case 'ls': cmdLs(); break;
            case 'date': cmdDate(); break;
            case 'echo': cmdEcho(args); break;
            case 'theme': cmdTheme(); break;
            case 'snake': cmdSnake(); break;
            case 'clear':
                output.innerHTML = '';
                break;
            default:
                writeLine('command not found: ' + cmd + ' — type `help` for the list.', 't-muted');
        }
        output.scrollTop = output.scrollHeight;
    }

    function submit() {
        var value = input.value;
        handleCommand(value);
        if (value.trim()) {
            history.unshift(value);
        }
        historyIndex = -1;
        input.value = '';
    }

    input.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') {
            e.preventDefault();
            submit();
        } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            if (history.length) {
                historyIndex = Math.min(historyIndex + 1, history.length - 1);
                input.value = history[historyIndex];
            }
        } else if (e.key === 'ArrowDown') {
            e.preventDefault();
            if (historyIndex > 0) {
                historyIndex--;
                input.value = history[historyIndex];
            } else {
                historyIndex = -1;
                input.value = '';
            }
        }
    });

    document.addEventListener('click', function (e) {
        if (e.target.closest('.game-wrap, .tap-pad, #snake-canvas')) return;
        if (!input.disabled && document.activeElement !== input) {
            input.focus();
        }
    });

    /* ---------- Snake ---------- */
    var canvas = document.getElementById('snake-canvas');
    var ctx = canvas.getContext('2d');
    var COLS = 22;
    var ROWS = 14;
    var CELL = canvas.width / COLS; // 24px
    var scoreEl = document.getElementById('score');
    var highEl = document.getElementById('high-score');
    var statusEl = document.getElementById('game-status');
    var overEl = document.getElementById('game-over');
    var finalEl = document.getElementById('final-score');
    var restartBtn = document.getElementById('restart-btn');
    var HIGH_KEY = 'pg-snake-high';

    var highScore = 0;
    try {
        highScore = parseInt(localStorage.getItem(HIGH_KEY), 10) || 0;
    } catch (e) { /* ignore */ }
    highEl.textContent = highScore;

    var snake, dir, nextDir, food, score, speed, loopId, paused, running;

    function reset() {
        snake = [{ x: 11, y: 7 }, { x: 10, y: 7 }, { x: 9, y: 7 }];
        dir = { x: 1, y: 0 };
        nextDir = { x: 1, y: 0 };
        score = 0;
        speed = 120;
        paused = false;
        running = false;
        scoreEl.textContent = '0';
        statusEl.textContent = 'ready';
        statusEl.classList.add('ok');
        overEl.hidden = true;
        placeFood();
        draw();
    }

    function placeFood() {
        var free = [];
        for (var y = 0; y < ROWS; y++) {
            for (var x = 0; x < COLS; x++) {
                var occupied = snake.some(function (s) { return s.x === x && s.y === y; });
                if (!occupied) free.push({ x: x, y: y });
            }
        }
        if (!free.length) return;
        food = free[Math.floor(Math.random() * free.length)];
    }

    function draw() {
        ctx.fillStyle = getCss('--bg', '#0a0f0d');
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        ctx.strokeStyle = getCss('--border', '#1d2a24');
        ctx.lineWidth = 1;
        for (var i = 1; i < COLS; i++) {
            ctx.beginPath();
            ctx.moveTo(i * CELL, 0);
            ctx.lineTo(i * CELL, canvas.height);
            ctx.stroke();
        }
        for (var j = 1; j < ROWS; j++) {
            ctx.beginPath();
            ctx.moveTo(0, j * CELL);
            ctx.lineTo(canvas.width, j * CELL);
            ctx.stroke();
        }

        snake.forEach(function (s, idx) {
            ctx.fillStyle = idx === 0 ? getCss('--accent-strong', '#22c55e') : getCss('--accent', '#4ade80');
            ctx.fillRect(s.x * CELL + 1, s.y * CELL + 1, CELL - 2, CELL - 2);
        });

        ctx.fillStyle = getCss('--accent-2', '#38bdf8');
        ctx.beginPath();
        ctx.arc(food.x * CELL + CELL / 2, food.y * CELL + CELL / 2, CELL / 2 - 3, 0, Math.PI * 2);
        ctx.fill();
    }

    function getCss(name, fallback) {
        var value = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
        return value || fallback;
    }

    function step() {
        if (!running || paused) return;
        dir = nextDir;

        var head = { x: snake[0].x + dir.x, y: snake[0].y + dir.y };

        if (head.x < 0 || head.x >= COLS || head.y < 0 || head.y >= ROWS ||
            snake.some(function (s) { return s.x === head.x && s.y === head.y; })) {
            return gameOver();
        }

        snake.unshift(head);

        if (head.x === food.x && head.y === food.y) {
            score++;
            scoreEl.textContent = score;
            speed = Math.max(70, speed - 3);
            placeFood();
        } else {
            snake.pop();
        }

        draw();
        clearTimeout(loopId);
        loopId = setTimeout(step, speed);
    }

    function start() {
        reset();
        running = true;
        statusEl.textContent = 'running';
        statusEl.classList.remove('ok');
        overEl.hidden = true;
        clearTimeout(loopId);
        loopId = setTimeout(step, speed);
    }

    function togglePause() {
        if (!running) return;
        paused = !paused;
        statusEl.textContent = paused ? 'paused' : 'running';
        if (!paused) {
            clearTimeout(loopId);
            loopId = setTimeout(step, speed);
        }
    }

    function gameOver() {
        running = false;
        statusEl.textContent = 'game over';
        statusEl.classList.remove('ok');
        finalEl.textContent = score;
        overEl.hidden = false;

        if (score > highScore) {
            highScore = score;
            highEl.textContent = highScore;
            try { localStorage.setItem(HIGH_KEY, String(highScore)); } catch (e) { /* ignore */ }
        }
    }

    function setDir(dx, dy) {
        if (!running) {
            start();
        }
        if (dx === -dir.x && dy === -dir.y) return;
        if (paused) return;
        nextDir = { x: dx, y: dy };
    }

    document.addEventListener('keydown', function (e) {
        if (e.target === input) return;
        var key = e.key.toLowerCase();
        var map = {
            arrowup: [0, -1],
            w: [0, -1],
            arrowdown: [0, 1],
            s: [0, 1],
            arrowleft: [-1, 0],
            a: [-1, 0],
            arrowright: [1, 0],
            d: [1, 0]
        };
        if (key === ' ') {
            e.preventDefault();
            if (!running) {
                start();
                return;
            }
            togglePause();
            return;
        }
        if (map[key]) {
            e.preventDefault();
            setDir(map[key][0], map[key][1]);
        }
    });

    restartBtn.addEventListener('click', function () {
        start();
    });

    document.querySelectorAll('.tap-btn').forEach(function (btn) {
        btn.addEventListener('click', function () {
            var d = btn.getAttribute('data-dir');
            var map = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
            if (map[d]) setDir(map[d][0], map[d][1]);
        });
    });

    /* ---------- Init ---------- */
    boot();
    reset();
    input.focus();
})();
