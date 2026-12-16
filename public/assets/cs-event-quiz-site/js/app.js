(function () {
  "use strict";

  var DATA = window.CS_EVENT_DATA;
  var app = document.getElementById("app");
  var STORE_KEY = "cs_event_quiz_scores_v1";
  var terminalTimer = null;
  var toastTimer = null;
  var currentPlayer = null;
  var currentEvent = null;
  var pythonRunner = null;

  var TERMINAL_COMMANDS = [
    "$ ssh admin@codingserver.local",
    "Connecting to server...",
    "$ whoami",
    "root",
    "$ ls -la /challenges/",
    "drwxr-xr-x  5 root  root   4096 escape_room/",
    "drwxr-xr-x  5 root  root   4096 trivia/",
    "drwxr-xr-x  5 root  root   4096 decryption/",
    "$ cat /challenges/flag.txt",
    "[REDACTED]",
    "$ python3 solver.py",
    "Running exploit...",
    "$ nmap -sV localhost",
    "PORT     STATE SERVICE",
    "5000/tcp open  http",
    "8080/tcp open  http-proxy",
    "$ sqlmap -u 'http://localhost:5000'",
    "Testing SQL injection...",
    "$ hashcat --help",
    "$ aircrack-ng monitor.cap",
    "$ tcpdump -i eth0 -w capture.pcap",
    "$ metasploit start",
    "$ hydra -l admin -p password ftp://localhost",
    "$ john --wordlist=rockyou.txt hashes.txt",
    "$ find / -name '*.sql' 2>/dev/null",
    "$ grep -r 'password' . --include='*.py'",
    "$ sudo apt install python3-pip",
    "$ pip install requests beautifulsoup4",
    "$ python3 -c 'import os; print(os.urandom(32))'",
    "$ curl -X POST http://localhost:8080/api",
    "$ wget https://github.com/repo/file.zip",
    "$ chmod 777 script.sh",
    "$ ./script.sh",
    "[+] Exploit successful!",
    "[+] Shell established",
    "[!] Access denied",
    "[!] Connection timeout",
    "[*] Initializing payload...",
    "[*] Payload sent successfully"
  ];

  function gameInfo() {
    var triviaMax = DATA.trivia.reduce(function (sum, q) {
      return sum + (DATA.pointsMap[q.difficulty] || 0);
    }, 0);

    return {
      escape_room: {
        key: "escape_room",
        dataKey: "escapeRoom",
        title: "ESCAPE ROOM",
        headerIcon: "⚡",
        shortTitle: "Escape Room",
        description: "Solve 5 progressively complex challenges\nString parsing • Sorting • Data analysis\nGrid operations • Protocol validation",
        scoreKey: "escape_room_score",
        completedKey: "escape_room_completed",
        progressKey: "escape_room_progress",
        codeKey: "escape_room_code",
        maxPoints: DATA.escapeRoom.reduce(function (sum, c) { return sum + c.points; }, 0),
        cardColor: "#00d9ff"
      },
      trivia: {
        key: "trivia",
        title: "TRIVIA",
        shortTitle: "Trivia",
        description: "Test your CS knowledge across domains\nAlgorithms • Data Structures\nOOP • Design Patterns • Security",
        scoreKey: "trivia_score",
        completedKey: "trivia_completed",
        progressKey: "trivia_progress",
        maxPoints: triviaMax,
        cardColor: "#ff006e"
      },
      decryption: {
        key: "decryption",
        dataKey: "decryption",
        title: "ALGORITHMIC\nCREATION",
        headerIcon: "⚡",
        shortTitle: "Decryption",
        description: "Master ciphers and string algorithms\nAtbash & Caesar ciphers • LCP detection\nPalindrome checking • Base conversion",
        scoreKey: "decryption_score",
        completedKey: "decryption_completed",
        progressKey: "decryption_progress",
        codeKey: "decryption_code",
        maxPoints: DATA.decryption.reduce(function (sum, c) { return sum + c.points; }, 0),
        cardColor: "#1e90ff"
      }
    };
  }

  function totalMaxPoints() {
    var info = gameInfo();
    return info.escape_room.maxPoints + info.trivia.maxPoints + info.decryption.maxPoints;
  }

  function defaultData() {
    return { events: [], leaderboard: [], player_stats: {} };
  }

  function cleanDataShape(parsed) {
    if (!parsed || !Array.isArray(parsed.events)) return defaultData();
    if (!Array.isArray(parsed.leaderboard)) parsed.leaderboard = [];
    if (!parsed.player_stats) parsed.player_stats = {};
    parsed.events.forEach(migrateEvent);
    return parsed;
  }

  function compactScoreData(data) {
    return {
      events: (data.events || []).map(function (evt) {
        return {
          player_name: evt.player_name,
          timestamp: evt.timestamp,
          escape_room_score: evt.escape_room_score || 0,
          escape_room_completed: !!evt.escape_room_completed,
          escape_room_progress: evt.escape_room_progress || { current_challenge: 0, answered: [] },
          trivia_score: evt.trivia_score || 0,
          trivia_completed: !!evt.trivia_completed,
          trivia_progress: evt.trivia_progress || { current_question: 0, answered: [] },
          trivia_answers: evt.trivia_answers || {},
          decryption_score: evt.decryption_score || 0,
          decryption_completed: !!evt.decryption_completed,
          decryption_progress: evt.decryption_progress || { current_challenge: 0, answered: [] },
          total_score: evt.total_score || 0,
          completed: !!evt.completed
        };
      }),
      leaderboard: data.leaderboard || [],
      player_stats: data.player_stats || {}
    };
  }

  function readCookie(name) {
    var prefix = encodeURIComponent(name) + "=";
    var parts = document.cookie ? document.cookie.split("; ") : [];
    for (var i = 0; i < parts.length; i += 1) {
      if (parts[i].indexOf(prefix) === 0) return decodeURIComponent(parts[i].slice(prefix.length));
    }
    return null;
  }

  function writeCookie(name, value) {
    try {
      document.cookie = encodeURIComponent(name) + "=" + encodeURIComponent(value) + "; Max-Age=31536000; Path=/; SameSite=Lax";
    } catch (err) {
      // Some file:// browser sessions do not allow cookies. localStorage remains the primary save system.
    }
  }

  function loadData() {
    try {
      var raw = localStorage.getItem(STORE_KEY);
      if (raw) return cleanDataShape(JSON.parse(raw));
    } catch (err) {
      // Fall through to cookie backup.
    }

    try {
      var cookieRaw = readCookie(STORE_KEY);
      if (cookieRaw) return cleanDataShape(JSON.parse(cookieRaw));
    } catch (err2) {
      // Ignore bad cookie data.
    }

    return defaultData();
  }

  function saveData(data) {
    var raw = JSON.stringify(data);
    try {
      localStorage.setItem(STORE_KEY, raw);
    } catch (err) {
      showToast("Browser storage is limited in this session. Scores are being backed up to cookies when possible.", "bad");
    }

    try {
      writeCookie(STORE_KEY, JSON.stringify(compactScoreData(data)));
    } catch (err2) {
      // Cookie backup can exceed browser cookie size limits. This does not affect localStorage saves.
    }
  }

  function normalizeName(name) {
    return String(name || "").trim().toLowerCase();
  }

  function newEvent(playerName) {
    return {
      player_name: normalizeName(playerName),
      timestamp: new Date().toISOString(),
      escape_room_score: 0,
      escape_room_completed: false,
      escape_room_progress: { current_challenge: 0, answered: [] },
      escape_room_code: {},
      trivia_score: 0,
      trivia_completed: false,
      trivia_progress: { current_question: 0, answered: [] },
      trivia_answers: {},
      decryption_score: 0,
      decryption_completed: false,
      decryption_progress: { current_challenge: 0, answered: [] },
      decryption_code: {},
      total_score: 0,
      completed: false
    };
  }

  function startEvent(playerName) {
    var data = loadData();
    var normalized = normalizeName(playerName);
    var existing = data.events.filter(function (evt) {
      return normalizeName(evt.player_name) === normalized && !evt.completed;
    }).pop();

    if (existing) {
      migrateEvent(existing);
      saveData(data);
      currentPlayer = normalized;
      currentEvent = existing;
      return existing;
    }

    var evt = newEvent(normalized);
    data.events.push(evt);
    saveData(data);
    currentPlayer = normalized;
    currentEvent = evt;
    return evt;
  }

  function migrateEvent(evt) {
    if (!evt.escape_room_progress) evt.escape_room_progress = { current_challenge: 0, answered: [] };
    if (!evt.trivia_progress) evt.trivia_progress = { current_question: 0, answered: [] };
    if (!evt.decryption_progress) evt.decryption_progress = { current_challenge: 0, answered: [] };
    if (!evt.escape_room_code) evt.escape_room_code = {};
    if (!evt.decryption_code) evt.decryption_code = {};
    if (!evt.trivia_answers) evt.trivia_answers = {};
    if (typeof evt.escape_room_score !== "number") evt.escape_room_score = 0;
    if (typeof evt.trivia_score !== "number") evt.trivia_score = 0;
    if (typeof evt.decryption_score !== "number") evt.decryption_score = 0;
    updateTotalScore(evt);
  }

  function saveCurrentEvent() {
    if (!currentEvent || !currentPlayer) return;
    var data = loadData();
    var normalized = normalizeName(currentPlayer);
    var idx = data.events.findIndex(function (evt) {
      return normalizeName(evt.player_name) === normalized && evt.timestamp === currentEvent.timestamp;
    });
    if (idx === -1) {
      idx = data.events.findIndex(function (evt) {
        return normalizeName(evt.player_name) === normalized && !evt.completed;
      });
    }
    updateTotalScore(currentEvent);
    if (idx >= 0) data.events[idx] = currentEvent;
    else data.events.push(currentEvent);
    updateLeaderboard(data);
    saveData(data);
  }

  function updateTotalScore(evt) {
    evt.total_score = (evt.escape_room_score || 0) + (evt.trivia_score || 0) + (evt.decryption_score || 0);
  }

  function updateLeaderboard(data) {
    var completed = data.events.filter(function (evt) { return evt.completed; }).slice();
    completed.sort(function (a, b) { return (b.total_score || 0) - (a.total_score || 0); });
    data.leaderboard = completed.map(function (evt, idx) {
      return {
        rank: idx + 1,
        player_name: evt.player_name,
        total_score: evt.total_score || 0,
        escape_room: evt.escape_room_score || 0,
        trivia: evt.trivia_score || 0,
        decryption: evt.decryption_score || 0,
        timestamp: evt.timestamp
      };
    });
  }

  function clearScreen() {
    if (terminalTimer) {
      clearInterval(terminalTimer);
      terminalTimer = null;
    }
    app.innerHTML = "";
  }

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = text;
    return node;
  }

  function append(parent) {
    for (var i = 1; i < arguments.length; i += 1) {
      if (arguments[i]) parent.appendChild(arguments[i]);
    }
    return parent;
  }

  function button(text, className, onClick) {
    var btn = el("button", "btn " + (className || ""), text);
    btn.type = "button";
    btn.addEventListener("click", onClick);
    return btn;
  }

  function showToast(message, type) {
    var existing = document.querySelector(".toast");
    if (existing) existing.remove();
    if (toastTimer) clearTimeout(toastTimer);
    var toast = el("div", "toast " + (type || ""), message);
    document.body.appendChild(toast);
    toastTimer = setTimeout(function () {
      toast.remove();
    }, 3600);
  }

  function renderStart() {
    clearScreen();
    currentEvent = null;
    currentPlayer = null;

    var screen = el("main", "screen login-screen");

    var ascii = "╔════════════════════════════════════════════╗\n" +
      "║   CS EVENT QUIZ - 2026                    ║\n" +
      "║   Escape Room • Trivia • Algorithmic      ║\n" +
      "╚════════════════════════════════════════════╝";
    var asciiCard = append(el("section", "panel ascii-card"), el("pre", "ascii-title", ascii));

    var loginCard = el("section", "panel login-card");
    var h1 = el("h1", null, "Welcome to the CS Coding Event!");
    var label = el("label", null, "Enter your name to begin:");
    label.setAttribute("for", "player-name");
    var input = el("input", "name-input");
    input.id = "player-name";
    input.type = "text";
    input.autocomplete = "name";
    input.placeholder = "name";
    var start = button("▶ START EVENT ▶", "pink", function () {
      var name = input.value.trim();
      if (!name) {
        showToast("Please enter your name.", "bad");
        input.focus();
        return;
      }
      startEvent(name);
      renderMenu();
    });
    input.addEventListener("keydown", function (evt) {
      if (evt.key === "Enter") start.click();
    });
    append(loginCard, h1, label, input, append(el("div", "btn-row center"), start));

    var term = makeTerminal(15);
    append(screen, asciiCard, loginCard, term.wrap);
    app.appendChild(screen);
    input.focus();
    startTerminal(term.pre, 15);
  }

  function makeTerminal(maxLines) {
    var wrap = el("section", "terminal");
    var pre = el("pre", null, "");
    pre.dataset.maxLines = String(maxLines || 12);
    wrap.appendChild(pre);
    return { wrap: wrap, pre: pre };
  }

  function startTerminal(pre, maxLines) {
    var lines = [];
    function tick() {
      var cmd = TERMINAL_COMMANDS[Math.floor(Math.random() * TERMINAL_COMMANDS.length)];
      lines.push(cmd);
      while (lines.length > maxLines) lines.shift();
      pre.textContent = lines.join("\n");
    }
    tick();
    terminalTimer = setInterval(tick, 800);
  }

  function renderMenu() {
    clearScreen();
    if (!currentEvent || !currentPlayer) return renderStart();
    migrateEvent(currentEvent);
    saveCurrentEvent();

    var info = gameInfo();
    var screen = el("main", "screen menu-screen");
    var header = el("section", "panel menu-header");
    append(header,
      el("h1", null, "Welcome, " + currentPlayer + "!"),
      el("div", "score-strip", "Total: " + currentEvent.total_score + "  :  ER: " + currentEvent.escape_room_score + "  :  Trivia: " + currentEvent.trivia_score + "  :  Decrypt: " + currentEvent.decryption_score)
    );

    var grid = el("section", "game-grid");
    append(grid,
      makeGameCard(info.escape_room, function () { renderCodeGame("escape_room"); }),
      makeGameCard(info.trivia, renderTrivia),
      makeGameCard(info.decryption, function () { renderCodeGame("decryption"); })
    );

    var status = "Complete all challenges to finish the event!";
    if (currentEvent.escape_room_completed) status += "\n✓ Escape Room (" + currentEvent.escape_room_score + " pts)";
    if (currentEvent.trivia_completed) status += "\n✓ Trivia (" + currentEvent.trivia_score + " pts)";
    if (currentEvent.decryption_completed) status += "\n✓ Decryption (" + currentEvent.decryption_score + " pts)";

    var statusPanel = el("section", "panel status-panel", status);
    var term = makeTerminal(12);

    var actions = el("section", "btn-row menu-actions");
    if (currentEvent.escape_room_completed && currentEvent.trivia_completed && currentEvent.decryption_completed) {
      actions.appendChild(button("✓ FINISH EVENT & VIEW RESULTS", "green", finishEvent));
    }
    actions.appendChild(button("EXIT", "red", renderStart));

    append(screen, header, grid, statusPanel, term.wrap, actions);
    app.appendChild(screen);
    startTerminal(term.pre, 12);
  }

  function makeGameCard(info, onPlay) {
    var progressCount;
    if (info.key === "trivia") {
      progressCount = (currentEvent.trivia_progress.answered || []).length + "/" + DATA.trivia.length + " done";
    } else {
      var arr = DATA[info.dataKey];
      progressCount = (currentEvent[info.progressKey].answered || []).length + "/" + arr.length + " done";
    }

    var card = el("article", "game-card");
    card.style.setProperty("--card-color", info.cardColor);
    append(card,
      el("h2", null, info.title),
      el("p", "card-desc", info.description),
      el("div", "card-points", "Max Points: " + info.maxPoints),
      el("div"),
      el("div", "card-status" + (currentEvent[info.completedKey] ? " done" : ""), currentEvent[info.completedKey] ? "✓ COMPLETED" : progressCount)
    );

    if (currentEvent[info.completedKey]) {
      var done = button("✓ COMPLETED", "green", function () {});
      done.disabled = true;
      card.appendChild(done);
    } else {
      card.appendChild(button("▶ PLAY NOW ▶", "", onPlay));
    }

    return card;
  }

  function finishEvent() {
    if (!currentEvent) return;
    currentEvent.completed = true;
    updateTotalScore(currentEvent);
    saveCurrentEvent();
    renderEventResults();
  }

  function renderEventResults() {
    clearScreen();
    var max = totalMaxPoints();
    var text = "╔════════════════════════════════════════════════════╗\n" +
      "║                                                    ║\n" +
      "║         🎉 EVENT COMPLETED! 🎉                    ║\n" +
      "║                                                    ║\n" +
      padLine("║    Player: " + currentPlayer, 53) + "║\n" +
      "║                                                    ║\n" +
      padLine("║    Escape Room:    " + padScore(currentEvent.escape_room_score) + " / " + gameInfo().escape_room.maxPoints + " pts", 53) + "║\n" +
      padLine("║    Trivia:         " + padScore(currentEvent.trivia_score) + " / " + gameInfo().trivia.maxPoints + " pts", 53) + "║\n" +
      padLine("║    Decryption:     " + padScore(currentEvent.decryption_score) + " / " + gameInfo().decryption.maxPoints + " pts", 53) + "║\n" +
      "║                                                    ║\n" +
      "║    ═══════════════════════════════════════        ║\n" +
      padLine("║    TOTAL SCORE:    " + padScore(currentEvent.total_score) + " / " + max + " pts", 53) + "║\n" +
      "║    ═══════════════════════════════════════        ║\n" +
      "║                                                    ║\n" +
      "║         Congratulations!                          ║\n" +
      "║         Your score has been saved!                ║\n" +
      "║                                                    ║\n" +
      "╚════════════════════════════════════════════════════╝";

    var screen = el("main", "screen results-screen");
    var card = el("section", "panel results-card");
    append(card,
      el("h1", "results-title", "EVENT COMPLETED"),
      el("pre", "results-ascii", text),
      append(el("div", "btn-row center"),
        button("📊 VIEW LEADERBOARD", "blue", renderLeaderboard),
        button("▶ NEW EVENT", "green", renderStart),
        button("MENU", "dark", renderMenu)
      )
    );
    screen.appendChild(card);
    app.appendChild(screen);
  }

  function padScore(num) {
    var s = String(num || 0);
    while (s.length < 3) s = " " + s;
    return s;
  }

  function padLine(line, width) {
    var out = line;
    while (out.length < width) out += " ";
    return out;
  }

  function renderLeaderboard() {
    clearScreen();
    var data = loadData();
    updateLeaderboard(data);
    saveData(data);

    var screen = el("main", "screen results-screen");
    var card = el("section", "panel results-card");
    append(card, el("h1", "results-title", "LEADERBOARD"));

    if (!data.leaderboard.length) {
      card.appendChild(el("p", null, "No completed events yet."));
    } else {
      var table = el("table", "leaderboard-table");
      var thead = el("thead");
      var headRow = el("tr");
      ["Rank", "Player", "Total", "Escape Room", "Trivia", "Decryption", "Date"].forEach(function (h) {
        headRow.appendChild(el("th", null, h));
      });
      thead.appendChild(headRow);
      table.appendChild(thead);
      var tbody = el("tbody");
      data.leaderboard.slice(0, 10).forEach(function (entry) {
        var row = el("tr");
        [entry.rank, entry.player_name, entry.total_score, entry.escape_room, entry.trivia, entry.decryption, formatDate(entry.timestamp)].forEach(function (cell) {
          row.appendChild(el("td", null, String(cell)));
        });
        tbody.appendChild(row);
      });
      table.appendChild(tbody);
      card.appendChild(table);
    }

    append(card,
      append(el("div", "btn-row center"),
        button("DOWNLOAD CSV", "orange", downloadLeaderboardCSV),
        button("BACK TO MENU", "dark", function () {
          if (currentEvent && !currentEvent.completed) renderMenu();
          else renderStart();
        })
      )
    );
    screen.appendChild(card);
    app.appendChild(screen);
  }

  function formatDate(timestamp) {
    try {
      return new Date(timestamp).toLocaleString();
    } catch (err) {
      return timestamp || "";
    }
  }

  function downloadLeaderboardCSV() {
    var data = loadData();
    updateLeaderboard(data);
    var rows = [["Rank", "Player Name", "Total Score", "Escape Room", "Trivia", "Decryption", "Date"]];
    data.leaderboard.forEach(function (entry) {
      rows.push([entry.rank, entry.player_name, entry.total_score, entry.escape_room, entry.trivia, entry.decryption, entry.timestamp]);
    });
    var csv = rows.map(function (row) {
      return row.map(csvCell).join(",");
    }).join("\n");
    var blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url;
    a.download = "cs-event-quiz-scores.csv";
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  function csvCell(value) {
    var str = String(value === undefined || value === null ? "" : value);
    if (/[",\n]/.test(str)) return '"' + str.replace(/"/g, '""') + '"';
    return str;
  }

  function renderTrivia() {
    clearScreen();
    if (!currentEvent) return renderStart();
    migrateEvent(currentEvent);

    var answered = currentEvent.trivia_progress.answered || [];
    var current = currentEvent.trivia_progress.current_question || 0;
    if (current >= DATA.trivia.length) {
      showTriviaResults();
      return;
    }

    var q = DATA.trivia[current];
    var screen = el("main", "screen trivia-screen");
    var header = el("section", "panel trivia-header");
    append(header, el("h1", null, "TRIVIA CHALLENGE"), el("div", "score-strip", "Score: " + currentEvent.trivia_score));

    var progressShell = el("section", "progress-shell");
    var bar = el("div", "progress-bar");
    bar.style.width = (((current + 1) / DATA.trivia.length) * 100) + "%";
    progressShell.appendChild(bar);

    var card = el("section", "panel question-card");
    append(card,
      el("h2", "question-text", "Q" + (current + 1) + ": " + q.question),
      el("div", "question-meta", "Category: " + q.category + " | Difficulty: " + q.difficulty)
    );
    var list = el("div", "answer-list");
    var selected = null;
    var savedAnswer = currentEvent.trivia_answers[String(current)];
    var alreadyAnswered = answered.indexOf(current) !== -1;

    q.options.forEach(function (opt, idx) {
      var ans = el("button", "answer-btn", String.fromCharCode(65 + idx) + ": " + opt);
      ans.type = "button";
      if (alreadyAnswered) {
        ans.disabled = true;
        if (idx === q.correct_answer) ans.classList.add("correct");
        if (savedAnswer === idx && idx !== q.correct_answer) ans.classList.add("wrong");
      }
      ans.addEventListener("click", function () {
        if (alreadyAnswered) return;
        selected = idx;
        Array.prototype.forEach.call(list.children, function (child) { child.classList.remove("selected"); });
        ans.classList.add("selected");
        status.textContent = "Selected: " + String.fromCharCode(65 + idx);
        status.className = "status-text ok";
      });
      list.appendChild(ans);
    });
    card.appendChild(list);

    var nav = el("section", "panel trivia-nav");
    var leftBtns = el("div", "btn-row");
    var status = el("div", alreadyAnswered ? "status-text warn" : "status-text", alreadyAnswered ? "Already answered - use NEXT to continue" : "Select an answer");

    append(leftBtns,
      button("BACK TO MENU", "red", function () {
        saveTriviaProgress(current, answered, currentEvent.trivia_score);
        renderMenu();
      }),
      button("◀ PREVIOUS", "purple", function () {
        if (current > 0) {
          currentEvent.trivia_progress.current_question = current - 1;
          saveCurrentEvent();
          renderTrivia();
        } else {
          status.textContent = "You're on the first question!";
          status.className = "status-text";
        }
      })
    );

    var submit = button("SUBMIT", "green", function () {
      if (answered.indexOf(current) !== -1) {
        status.textContent = "Cannot re-answer. Already submitted.";
        status.className = "status-text bad";
        return;
      }
      if (selected === null) {
        status.textContent = "Please select an answer!";
        status.className = "status-text bad";
        return;
      }
      answered.push(current);
      currentEvent.trivia_answers[String(current)] = selected;
      if (selected === q.correct_answer) {
        var pts = DATA.pointsMap[q.difficulty] || 0;
        currentEvent.trivia_score += pts;
        status.textContent = "✓ Correct! +" + pts + " points";
        status.className = "status-text ok";
      } else {
        status.textContent = "✗ Wrong answer - Question marked as done";
        status.className = "status-text bad";
      }
      saveTriviaProgress(current, answered, currentEvent.trivia_score);
      renderTrivia();
    });
    if (alreadyAnswered) submit.disabled = true;

    append(leftBtns, submit, button("NEXT ▶", "blue", function () {
      if ((currentEvent.trivia_progress.answered || []).indexOf(current) === -1) {
        status.textContent = "You must answer this question first!";
        status.className = "status-text bad";
        return;
      }
      currentEvent.trivia_progress.current_question = current + 1;
      saveCurrentEvent();
      if (current + 1 >= DATA.trivia.length) showTriviaResults();
      else renderTrivia();
    }));

    append(nav, leftBtns, status);
    append(screen, header, progressShell, card, nav);
    app.appendChild(screen);
  }

  function saveTriviaProgress(currentQuestion, answered, score) {
    currentEvent.trivia_progress = { current_question: currentQuestion, answered: uniqueNumbers(answered) };
    currentEvent.trivia_score = score;
    if (currentEvent.trivia_progress.answered.length >= DATA.trivia.length) currentEvent.trivia_completed = true;
    updateTotalScore(currentEvent);
    saveCurrentEvent();
  }

  function showTriviaResults() {
    clearScreen();
    currentEvent.trivia_completed = true;
    currentEvent.trivia_progress.current_question = DATA.trivia.length;
    saveCurrentEvent();

    var max = gameInfo().trivia.maxPoints;
    var percentage = max ? Math.round((currentEvent.trivia_score / max) * 100) : 0;
    var text = "╔════════════════════════════════════════╗\n" +
      "║                                        ║\n" +
      "║      TRIVIA CHALLENGE COMPLETE!       ║\n" +
      "║                                        ║\n" +
      padLine("║         Final Score: " + currentEvent.trivia_score + "/" + max, 41) + "║\n" +
      padLine("║         Accuracy: " + percentage + "%", 41) + "║\n" +
      padLine("║         Questions: " + DATA.trivia.length, 41) + "║\n" +
      "║                                        ║\n" +
      "╚════════════════════════════════════════╝\n\n" +
      "Congratulations on completing the trivia challenge!";

    var screen = el("main", "screen results-screen");
    var card = el("section", "panel results-card");
    append(card,
      el("h1", "results-title", "TRIVIA COMPLETE"),
      el("pre", "results-ascii", text),
      append(el("div", "btn-row center"), button("BACK TO MENU", "pink", renderMenu))
    );
    screen.appendChild(card);
    app.appendChild(screen);
  }

  function uniqueNumbers(arr) {
    var out = [];
    arr.forEach(function (n) {
      if (out.indexOf(n) === -1) out.push(n);
    });
    return out.sort(function (a, b) { return a - b; });
  }

  function renderCodeGame(mode) {
    clearScreen();
    if (!currentEvent) return renderStart();
    migrateEvent(currentEvent);

    var info = gameInfo()[mode];
    var challenges = DATA[info.dataKey];
    var progress = currentEvent[info.progressKey] || { current_challenge: 0, answered: [] };
    var answered = progress.answered || [];
    var idx = typeof progress.current_challenge === "number" ? progress.current_challenge : 0;

    while (idx < challenges.length && answered.indexOf(idx) !== -1) idx += 1;
    if (idx >= challenges.length) {
      currentEvent[info.completedKey] = true;
      currentEvent[info.progressKey] = { current_challenge: challenges.length, answered: uniqueNumbers(answered) };
      saveCurrentEvent();
      showCodeGameComplete(info);
      return;
    }

    currentEvent[info.progressKey].current_challenge = idx;
    saveCurrentEvent();
    var challenge = challenges[idx];
    var savedCode = currentEvent[info.codeKey] && currentEvent[info.codeKey]["q" + (idx + 1)];

    var screen = el("main", "screen challenge-screen");
    var banner = el("section", "panel challenge-banner");
    append(banner,
      el("h1", "challenge-title", info.headerIcon + " " + challenge.title + " " + info.headerIcon),
      el("div", "challenge-score", (mode === "escape_room" ? "Room " : "Challenge ") + (idx + 1) + "/" + challenges.length + " | Points: " + challenge.points + " | Total: " + currentEvent[info.scoreKey])
    );

    var layout = el("section", "challenge-layout");
    var side = el("aside", "panel side-panel");
    append(side,
      el("h2", "section-label", "‘‘ STORY"),
      el("pre", "text-box", challenge.story),
      el("h2", "section-label", "‘‘ OBJECTIVE"),
      el("pre", "text-box objective", challenge.description)
    );

    var editorPanel = el("section", "panel editor-panel");
    var editorLabel = el("h2", "section-label", "‘‘ CODE EDITOR");
    var editorShell = el("div", "editor-shell");
    var lineNums = el("pre", "line-numbers", "1");
    var textArea = el("textarea", "code-area");
    textArea.spellcheck = false;
    textArea.value = savedCode || challenge.starter_code;
    append(editorShell, lineNums, textArea);

    var outputLabel = el("h2", "section-label", "‘‘ OUTPUT");
    var output = el("pre", "output-box", "Ready");
    var buttons = el("div", "btn-row");
    var submit = button("▶ SUBMIT", "green", function () {
      submitCode(mode, idx, textArea, output, submit);
    });
    append(buttons,
      submit,
      button("RESET", "purple", function () {
        textArea.value = challenge.starter_code;
        saveCode(mode, idx, textArea.value);
        updateLineNumbers(textArea, lineNums);
        output.textContent = "Ready";
      }),
      button("GIVE UP", "orange", function () {
        if (!confirm("Save your code and move on?\n• Your code will be reviewed for any discrepancies\n• 0 points awarded\n• Can't return")) return;
        saveCode(mode, idx, textArea.value);
        markCodeChallengeAnswered(mode, idx, 0, false);
        renderCodeGame(mode);
      }),
      button("◀ MENU", "red menu-btn", function () {
        saveCode(mode, idx, textArea.value);
        saveCurrentEvent();
        renderMenu();
      })
    );
    buttons.classList.add("challenge-controls");
    var note = el("div", "editor-note", protectedLineNote(challenge));
    append(editorPanel, editorLabel, editorShell, outputLabel, output, buttons, note);
    append(layout, side, editorPanel);
    append(screen, banner, layout);
    app.appendChild(screen);

    installEditorBehavior(textArea, lineNums, challenge, function () {
      saveCode(mode, idx, textArea.value);
    });
  }

  function protectedLineNote(challenge) {
    var top = effectiveProtectedLines(challenge);
    if (!top) return "No locked starter lines for this challenge.";
    return "Locked starter lines: 1-" + top + ". Work around them. Do not remove or edit them.";
  }

  function splitLines(value) {
    return String(value || "").replace(/\r\n/g, "\n").replace(/\r/g, "\n").split("\n");
  }

  function protectedStarterLines(challenge) {
    var top = effectiveProtectedLines(challenge);
    if (!top) return [];
    return splitLines(challenge.starter_code).slice(0, top);
  }

  function protectedRegionIsIntact(code, challenge) {
    var locked = protectedStarterLines(challenge);
    if (!locked.length) return true;
    var lines = splitLines(code);
    if (lines.length < locked.length) return false;
    for (var i = 0; i < locked.length; i += 1) {
      if (lines[i] !== locked[i]) return false;
    }
    return true;
  }

  function hasExactMarker(output, marker) {
    return String(output || "").split(/\r?\n/).some(function (line) {
      return line.trim() === marker;
    });
  }

  function effectiveProtectedLines(challenge) {
    var top = challenge.protected_lines || 0;
    if (!top) return 0;
    var starter = String(challenge.starter_code || "");
    var trimmed = starter.endsWith("\n") ? starter.slice(0, -1) : starter;
    var realStarterLines = trimmed ? trimmed.split("\n").length : 1;
    if (top > realStarterLines) return realStarterLines;
    return top;
  }

  function saveCode(mode, idx, code) {
    var info = gameInfo()[mode];
    if (!currentEvent[info.codeKey]) currentEvent[info.codeKey] = {};
    currentEvent[info.codeKey]["q" + (idx + 1)] = code;
    saveCurrentEvent();
  }

  function submitCode(mode, idx, textArea, output, submitBtn) {
    var info = gameInfo()[mode];
    var challenge = DATA[info.dataKey][idx];

    if (!protectedRegionIsIntact(textArea.value, challenge)) {
      output.textContent = "Protected starter code was changed or removed. Press RESET, then solve around the locked lines.";
      showToast("Locked starter lines were modified.", "bad");
      return;
    }

    saveCode(mode, idx, textArea.value);

    if (!pythonRunner) pythonRunner = new PythonRunner(DATA.pythonEngine.cdnScript, DATA.pythonEngine.indexUrl);
    var token = makeToken();
    var successMarker = "SUCCESS_" + token;
    var fullCode = textArea.value + "\n\nSECRET_TOKEN = '" + token.replace(/\\/g, "\\\\").replace(/'/g, "\\'") + "'\n" + challenge.test_code;

    submitBtn.disabled = true;
    output.textContent = pythonRunner.ready ? "Running tests..." : "Loading browser Python engine...";

    pythonRunner.init(function (message) {
      output.textContent = message;
    }).then(function () {
      output.textContent = "Running tests...";
      return pythonRunner.run(fullCode, 5000);
    }).then(function (result) {
      var combined = "";
      if (result.stdout) combined += result.stdout.trim();
      if (result.stderr) combined += (combined ? "\n" : "") + result.stderr.trim();
      if (result.error) combined += (combined ? "\n" : "") + result.error.trim();
      output.textContent = combined || "No output.";

      if (!result.error && hasExactMarker(combined, successMarker) && combined.indexOf("[FAIL]") === -1) {
        markCodeChallengeAnswered(mode, idx, challenge.points, true);
        showToast("Challenge " + (idx + 1) + " complete. +" + challenge.points + " points", "good");
        setTimeout(function () { renderCodeGame(mode); }, 900);
      } else {
        showToast("Tests failed.", "bad");
      }
    }).catch(function (err) {
      output.textContent = err && err.message ? err.message : String(err);
      showToast("Execution failed.", "bad");
    }).finally(function () {
      submitBtn.disabled = false;
    });
  }

  function markCodeChallengeAnswered(mode, idx, points, solved) {
    var info = gameInfo()[mode];
    var progress = currentEvent[info.progressKey];
    var answered = progress.answered || [];
    if (answered.indexOf(idx) === -1) answered.push(idx);
    progress.answered = uniqueNumbers(answered);
    progress.current_challenge = idx + 1;
    if (solved) currentEvent[info.scoreKey] += points;
    if (progress.answered.length >= DATA[info.dataKey].length) currentEvent[info.completedKey] = true;
    updateTotalScore(currentEvent);
    saveCurrentEvent();
  }

  function showCodeGameComplete(info) {
    clearScreen();
    var screen = el("main", "screen results-screen");
    var card = el("section", "panel results-card");
    append(card,
      el("h1", "results-title", info.shortTitle.toUpperCase() + " COMPLETE"),
      el("p", null, "All challenges completed."),
      el("p", "score-strip", "Score: " + currentEvent[info.scoreKey] + " / " + info.maxPoints),
      append(el("div", "btn-row center"), button("BACK TO MENU", "pink", renderMenu))
    );
    screen.appendChild(card);
    app.appendChild(screen);
  }

  function makeToken() {
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    return "token_" + Math.random().toString(36).slice(2) + Date.now().toString(36);
  }

  function updateLineNumbers(textArea, lineNums) {
    var count = Math.max(1, textArea.value.split("\n").length);
    var nums = [];
    for (var i = 1; i <= count; i += 1) nums.push(String(i));
    lineNums.textContent = nums.join("\n");
    lineNums.scrollTop = textArea.scrollTop;
  }

  function installEditorBehavior(textArea, lineNums, challenge, onSave) {
    var saveTimer = null;
    updateLineNumbers(textArea, lineNums);

    function scheduleSave() {
      updateLineNumbers(textArea, lineNums);
      if (saveTimer) clearTimeout(saveTimer);
      saveTimer = setTimeout(onSave, 250);
    }

    textArea.addEventListener("scroll", function () {
      lineNums.scrollTop = textArea.scrollTop;
    });

    textArea.addEventListener("paste", function (evt) {
      if (selectionTouchesProtected(textArea, challenge)) {
        evt.preventDefault();
        showToast("Locked starter lines cannot be pasted over.", "bad");
      }
    });

    textArea.addEventListener("drop", function (evt) {
      if (selectionTouchesProtected(textArea, challenge)) {
        evt.preventDefault();
        showToast("Locked starter lines cannot be changed.", "bad");
      }
    });

    textArea.addEventListener("beforeinput", function (evt) {
      if (selectionTouchesProtected(textArea, challenge)) evt.preventDefault();
    });

    textArea.addEventListener("keydown", function (evt) {
      if (evt.key === "Tab") {
        evt.preventDefault();
        if (selectionTouchesProtected(textArea, challenge)) return;
        insertAtSelection(textArea, "    ");
        scheduleSave();
        return;
      }

      if (evt.key === "Backspace" || evt.key === "Delete") {
        if (selectionTouchesProtected(textArea, challenge) || backspaceWouldTouchProtected(textArea, challenge, evt.key)) {
          evt.preventDefault();
          return;
        }
      }

      if (evt.key === "Enter") {
        if (selectionTouchesProtected(textArea, challenge)) {
          evt.preventDefault();
          return;
        }
        var line = currentLine(textArea);
        if (/\:\s*$/.test(line)) {
          evt.preventDefault();
          var indent = (line.match(/^\s*/) || [""])[0] + "    ";
          insertAtSelection(textArea, "\n" + indent);
          scheduleSave();
        }
      }
    });

    textArea.addEventListener("input", scheduleSave);
  }

  function insertAtSelection(textArea, text) {
    var start = textArea.selectionStart;
    var end = textArea.selectionEnd;
    textArea.value = textArea.value.slice(0, start) + text + textArea.value.slice(end);
    textArea.selectionStart = textArea.selectionEnd = start + text.length;
  }

  function currentLine(textArea) {
    var start = textArea.selectionStart;
    var before = textArea.value.slice(0, start);
    var lineStart = before.lastIndexOf("\n") + 1;
    var lineEnd = textArea.value.indexOf("\n", start);
    if (lineEnd === -1) lineEnd = textArea.value.length;
    return textArea.value.slice(lineStart, lineEnd);
  }

  function lineAndColumn(value, offset) {
    var before = value.slice(0, offset);
    var lines = before.split("\n");
    return { line: lines.length, column: lines[lines.length - 1].length };
  }

  function selectionTouchesProtected(textArea, challenge) {
    var protectedLines = effectiveProtectedLines(challenge);
    var endingLines = challenge.ending_lines || Infinity;
    if (protectedLines <= 0 && endingLines === Infinity) return false;
    var value = textArea.value;
    var start = textArea.selectionStart;
    var end = Math.max(textArea.selectionEnd, start);
    var startPos = lineAndColumn(value, start);
    var endOffset = end;
    if (endOffset > start && value[endOffset - 1] === "\n") endOffset -= 1;
    var endPos = lineAndColumn(value, endOffset);
    for (var line = startPos.line; line <= endPos.line; line += 1) {
      if (line <= protectedLines || line >= endingLines) return true;
    }
    return false;
  }

  function backspaceWouldTouchProtected(textArea, challenge, key) {
    var protectedLines = effectiveProtectedLines(challenge);
    if (protectedLines <= 0) return false;
    if (textArea.selectionStart !== textArea.selectionEnd) return false;
    var pos = lineAndColumn(textArea.value, textArea.selectionStart);
    if (key === "Backspace" && pos.line === protectedLines + 1 && pos.column === 0) return true;
    if (key === "Delete" && pos.line <= protectedLines) return true;
    return false;
  }

  function PythonRunner(cdnScript, indexUrl) {
    this.cdnScript = cdnScript;
    this.indexUrl = indexUrl;
    this.worker = null;
    this.workerUrl = null;
    this.ready = false;
    this.readyPromise = null;
    this.callbacks = {};
    this.counter = 1;
  }

  PythonRunner.prototype.source = function () {
    return "var pyodidePromise = null;\n" +
      "function ensurePyodide(){\n" +
      "  if(!pyodidePromise){\n" +
      "    importScripts(" + JSON.stringify(this.cdnScript) + ");\n" +
      "    pyodidePromise = loadPyodide({ indexURL: " + JSON.stringify(this.indexUrl) + " });\n" +
      "  }\n" +
      "  return pyodidePromise;\n" +
      "}\n" +
      "self.onmessage = async function(event){\n" +
      "  var data = event.data || {};\n" +
      "  var id = data.id;\n" +
      "  try {\n" +
      "    if(data.type === 'init'){\n" +
      "      self.postMessage({ id: id, status: 'Loading Pyodide files...' });\n" +
      "      await ensurePyodide();\n" +
      "      self.postMessage({ id: id, ready: true });\n" +
      "      return;\n" +
      "    }\n" +
      "    if(data.type === 'run'){\n" +
      "      var pyodide = await ensurePyodide();\n" +
      "      var stdout = '';\n" +
      "      var stderr = '';\n" +
      "      pyodide.setStdout({ batched: function(s){ stdout += s + '\\n'; } });\n" +
      "      pyodide.setStderr({ batched: function(s){ stderr += s + '\\n'; } });\n" +
      "      try {\n" +
      "        await pyodide.runPythonAsync(data.code);\n" +
      "        self.postMessage({ id: id, stdout: stdout, stderr: stderr, error: null });\n" +
      "      } catch (err) {\n" +
      "        self.postMessage({ id: id, stdout: stdout, stderr: stderr, error: String(err && err.message ? err.message : err) });\n" +
      "      }\n" +
      "      return;\n" +
      "    }\n" +
      "  } catch (err) {\n" +
      "    self.postMessage({ id: id, error: String(err && err.message ? err.message : err) });\n" +
      "  }\n" +
      "};\n";
  };

  PythonRunner.prototype.createWorker = function () {
    this.terminate(false);
    var blob = new Blob([this.source()], { type: "application/javascript" });
    this.workerUrl = URL.createObjectURL(blob);
    this.worker = new Worker(this.workerUrl);
    var self = this;
    this.worker.onmessage = function (event) {
      var data = event.data || {};
      var cb = self.callbacks[data.id];
      if (!cb) return;
      if (data.status && cb.status) cb.status(data.status);
      if (data.ready) {
        delete self.callbacks[data.id];
        self.ready = true;
        cb.resolve(data);
      } else if (Object.prototype.hasOwnProperty.call(data, "stdout") || data.error) {
        delete self.callbacks[data.id];
        cb.resolve(data);
      }
    };
    this.worker.onerror = function (err) {
      var callbacks = self.callbacks;
      self.callbacks = {};
      Object.keys(callbacks).forEach(function (id) {
        callbacks[id].reject(new Error(err.message || "Python worker error"));
      });
      self.terminate(true);
    };
  };

  PythonRunner.prototype.init = function (status) {
    if (this.ready) return Promise.resolve();
    if (this.readyPromise) return this.readyPromise;
    this.createWorker();
    var self = this;
    this.readyPromise = new Promise(function (resolve, reject) {
      var id = self.counter++;
      self.callbacks[id] = { resolve: resolve, reject: reject, status: status };
      self.worker.postMessage({ type: "init", id: id });
      setTimeout(function () {
        if (!self.ready) {
          delete self.callbacks[id];
          self.terminate(true);
          reject(new Error("Python engine could not load. Check your internet connection and reopen the page."));
        }
      }, 90000);
    });
    return this.readyPromise;
  };

  PythonRunner.prototype.run = function (code, timeoutMs) {
    var self = this;
    if (!this.ready) {
      return this.init().then(function () { return self.run(code, timeoutMs); });
    }
    return new Promise(function (resolve, reject) {
      var id = self.counter++;
      var done = false;
      var timer = setTimeout(function () {
        if (done) return;
        done = true;
        delete self.callbacks[id];
        self.terminate(true);
        reject(new Error("⏱️ TIMEOUT - Check for infinite loops!"));
      }, timeoutMs || 5000);

      self.callbacks[id] = {
        resolve: function (result) {
          if (done) return;
          done = true;
          clearTimeout(timer);
          resolve(result);
        },
        reject: function (err) {
          if (done) return;
          done = true;
          clearTimeout(timer);
          reject(err);
        }
      };
      self.worker.postMessage({ type: "run", id: id, code: code });
    });
  };

  PythonRunner.prototype.terminate = function (resetReady) {
    if (this.worker) {
      try { this.worker.terminate(); } catch (err) {}
      this.worker = null;
    }
    if (this.workerUrl) {
      try { URL.revokeObjectURL(this.workerUrl); } catch (err) {}
      this.workerUrl = null;
    }
    this.callbacks = {};
    if (resetReady !== false) {
      this.ready = false;
      this.readyPromise = null;
    }
  };

  document.addEventListener("DOMContentLoaded", renderStart);
})();
