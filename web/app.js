// KingMe quiz engine — plain review loop, no scheduling.
// All questions are multiple choice; options come from options.js (KingMeOptions).
// The monarch dataset is served by the backend (GET /api/monarchs); graded
// answers are synced back (POST /api/reviews). Depends on KingMeOptions.
(function () {
  "use strict";

  var MONTHS = ["January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"];

  var QUESTION_TYPES = ["born", "died", "reignStart", "reignEnd", "house"];
  var FACT_PROBABILITY = 0.5;
  var ROUND_SIZE = 10; // monarchs picked at random per round, one question each

  var els = {
    progress: document.getElementById("progress"),
    difficulty: document.getElementById("difficulty"),
    quizScreen: document.getElementById("quiz-screen"),
    questionText: document.getElementById("question-text"),
    answerArea: document.getElementById("answer-area"),
    checkBtn: document.getElementById("check-btn"),
    nextBtn: document.getElementById("next-btn"),
    feedback: document.getElementById("feedback"),
    fact: document.getElementById("fact"),
    scoreScreen: document.getElementById("score-screen"),
    scoreText: document.getElementById("score-text"),
    missedText: document.getElementById("missed-text"),
    restartBtn: document.getElementById("restart-btn")
  };

  var state = {
    monarchs: [],       // loaded from GET /api/monarchs
    queue: [],          // shuffled monarchs
    index: 0,
    question: null,     // { monarch, type, expected, prompt, answerText, options }
    answered: false,
    correct: 0,
    total: 0,
    missed: [],         // monarch names answered incorrectly
    optionInputs: []    // radio inputs for the current question
  };

  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  function pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function currentMode() {
    return els.difficulty ? els.difficulty.value : "mixed";
  }

  function formatBorn(m) {
    return (m.born.circa ? "c. " : "") + m.born.year;
  }

  function formatDied(m) {
    if (m.died.month == null) return (m.died.circa ? "c. " : "") + m.died.year;
    return m.died.day + " " + MONTHS[m.died.month - 1] + " " + m.died.year;
  }

  function makeQuestion(monarch) {
    var types = QUESTION_TYPES.filter(function (t) {
      if (monarch.living && (t === "died" || t === "reignEnd")) return false;
      return true;
    });
    var type = pick(types);
    var q = { monarch: monarch, type: type };
    if (type === "born") {
      q.prompt = "When was " + monarch.name + " born?";
      q.expected = monarch.born.year;
      q.answerText = formatBorn(monarch);
    } else if (type === "died") {
      q.prompt = "When did " + monarch.name + " die?";
      q.expected = monarch.died.year;
      q.answerText = formatDied(monarch);
    } else if (type === "reignStart") {
      q.prompt = "When did " + monarch.name + "'s reign begin?";
      q.expected = monarch.reign.start;
      q.answerText = String(monarch.reign.start);
    } else if (type === "reignEnd") {
      q.prompt = "When did " + monarch.name + "'s reign end?";
      q.expected = monarch.reign.end;
      q.answerText = String(monarch.reign.end);
    } else {
      q.prompt = "Which royal house did " + monarch.name + " belong to?";
      q.expected = monarch.house;
      q.answerText = monarch.house;
    }
    q.options = KingMeOptions.for(q, state.monarchs, currentMode());
    return q;
  }

  function clearAnswerArea() {
    while (els.answerArea.children.length > 0) {
      els.answerArea.removeChild(els.answerArea.children[0]);
    }
    state.optionInputs = [];
  }

  function renderQuestion() {
    var q = state.question;
    els.progress.textContent = "Monarch " + (state.index + 1) + " of " + state.queue.length;
    els.questionText.textContent = q.prompt;
    els.feedback.textContent = "";
    els.feedback.className = "feedback";
    els.fact.hidden = true;
    els.fact.textContent = "";
    els.checkBtn.hidden = false;
    els.checkBtn.disabled = false;
    els.nextBtn.hidden = true;
    state.answered = false;
    clearAnswerArea();

    q.options.forEach(function (val) {
      var label = document.createElement("label");
      label.className = "option";
      var input = document.createElement("input");
      input.type = "radio";
      input.name = "option";
      input.value = val;
      label.appendChild(input);
      label.appendChild(document.createTextNode(val));
      els.answerArea.appendChild(label);
      state.optionInputs.push(input);
    });
  }

  function readAnswer() {
    for (var i = 0; i < state.optionInputs.length; i++) {
      if (state.optionInputs[i].checked) return state.optionInputs[i].value;
    }
    return null;
  }

  function grade() {
    if (state.answered) return;
    var q = state.question;
    var answer = readAnswer();
    state.answered = true;
    state.total++;
    els.checkBtn.disabled = true;
    els.nextBtn.hidden = false;

    var ok = answer !== null && answer === String(q.expected);
    if (ok) {
      state.correct++;
      els.feedback.textContent = "Correct — " + q.answerText;
      els.feedback.className = "feedback correct";
    } else {
      state.missed.push(q.monarch.name);
      els.feedback.textContent = "Not quite — " + q.monarch.name + ": " + q.answerText;
      els.feedback.className = "feedback incorrect";
    }

    if (Math.random() < FACT_PROBABILITY && q.monarch.facts.length > 0) {
      var facts = q.monarch.facts;
      els.fact.textContent = "Fact: " + facts[Math.floor(Math.random() * facts.length)];
      els.fact.hidden = false;
    }

    syncReview(q, ok);
  }

  // API calls go through apiFetch so the bearer token from /config.js is
  // attached when the server has KINGME_API_TOKEN set (see server/src/main.rs).
  function apiFetch(path, options) {
    options = options || {};
    options.headers = Object.assign({}, options.headers);
    if (window.KINGME_API_TOKEN) {
      options.headers["Authorization"] = "Bearer " + window.KINGME_API_TOKEN;
    }
    return fetch(path, options);
  }

  // Persist the graded answer to the backend (fire-and-forget; the quiz
  // loop never blocks on the network).
  function syncReview(q, ok) {
    apiFetch("/api/reviews", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        monarch_id: q.monarch.id,
        question_type: q.type,
        correct: ok
      })
    }).catch(function (err) {
      console.warn("Failed to sync review:", err);
    });
  }

  function next() {
    if (!state.answered) return;
    state.index++;
    if (state.index >= state.queue.length) {
      showScore();
    } else {
      state.question = makeQuestion(state.queue[state.index]);
      renderQuestion();
    }
  }

  function showScore() {
    els.quizScreen.hidden = true;
    els.scoreScreen.hidden = false;
    els.scoreText.textContent = "You answered " + state.correct + " of " + state.total + " correctly.";
    els.missedText.textContent = state.missed.length === 0
      ? "No monarchs missed this round."
      : "Missed: " + state.missed.join(", ");
  }

  function startRound() {
    state.queue = shuffle(state.monarchs).slice(0, ROUND_SIZE);
    state.index = 0;
    state.correct = 0;
    state.total = 0;
    state.missed = [];
    state.question = makeQuestion(state.queue[0]);
    els.scoreScreen.hidden = true;
    els.quizScreen.hidden = false;
    renderQuestion();
  }

  els.checkBtn.addEventListener("click", grade);
  els.nextBtn.addEventListener("click", next);
  els.restartBtn.addEventListener("click", startRound);
  document.addEventListener("keydown", function (ev) {
    if (ev.key === "Enter" && !els.quizScreen.hidden) {
      if (!state.answered) { grade(); } else { next(); }
    }
  });

  // Debug/testing handle.
  window.KingMe = { state: state, grade: grade, next: next, startRound: startRound, makeQuestion: makeQuestion };

  // Monarchs come from the backend so the web app and the review database
  // share one dataset (seeded from data/monarchs.json).
  apiFetch("/api/monarchs")
    .then(function (res) { return res.json(); })
    .then(function (monarchs) {
      state.monarchs = monarchs;
      startRound();
    })
    .catch(function (err) {
      els.questionText.textContent = "Could not load monarchs from the server. Is kingme-server running?";
      console.error(err);
    });
})();
