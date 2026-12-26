
const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];

const games = {
  memory: "Memory des images",
  quiz: "Quiz de culture générale",
  sudoku: "Mini Sudoku",
  words: "Mots mélangés",
  number: "Nombre mystère",
  riddle: "Les petites énigmes"
};

let stats = JSON.parse(localStorage.getItem("beauxJoursStats") || '{"played":0,"points":0,"best":0}');
let favorites = JSON.parse(localStorage.getItem("beauxJoursFavorites") || "[]");
let activeGame = null;

function saveData() {
  localStorage.setItem("beauxJoursStats", JSON.stringify(stats));
  localStorage.setItem("beauxJoursFavorites", JSON.stringify(favorites));
}

function updateStats() {
  $("#gamesPlayed").textContent = stats.played;
  $("#totalPoints").textContent = stats.points;
  $("#bestScore").textContent = stats.best;
  $("#favoritesCount").textContent = favorites.length;

  $$("[data-favorite]").forEach(button => {
    const selected = favorites.includes(button.dataset.favorite);
    button.classList.toggle("selected", selected);
    button.textContent = selected ? "♥" : "♡";
  });
}

function award(points) {
  stats.played++;
  stats.points += points;
  stats.best = Math.max(stats.best, points);
  saveData();
  updateStats();
}

function showGame(name) {
  activeGame = name;
  $("#playArea").classList.remove("hidden");
  $("#playTitle").textContent = games[name];
  $("#gameContent").innerHTML = "";
  $("#playArea").scrollIntoView({ behavior: "smooth", block: "start" });

  const renderers = {
    memory: startMemory,
    quiz: startQuiz,
    sudoku: startSudoku,
    words: startWords,
    number: startNumber,
    riddle: startRiddle
  };

  renderers[name]();
}

function panel(title, description = "") {
  const container = document.createElement("div");
  container.className = "game-panel";

  const heading = document.createElement("h3");
  heading.textContent = title;
  container.appendChild(heading);

  if (description) {
    const paragraph = document.createElement("p");
    paragraph.textContent = description;
    container.appendChild(paragraph);
  }

  $("#gameContent").appendChild(container);
  return container;
}

function button(parent, text, callback) {
  const element = document.createElement("button");
  element.className = "game-button";
  element.textContent = text;
  element.addEventListener("click", callback);
  parent.appendChild(element);
  return element;
}

function feedback(parent, text = "") {
  let element = parent.querySelector(".feedback");

  if (!element) {
    element = document.createElement("div");
    element.className = "feedback";
    parent.appendChild(element);
  }

  element.textContent = text;
}

function input(parent, placeholder) {
  const element = document.createElement("input");
  element.className = "game-input";
  element.placeholder = placeholder;
  element.autocomplete = "off";
  parent.appendChild(element);
  return element;
}

/* MEMORY */

function startMemory() {
  const panelElement = panel("Retrouvez les paires !",
    "Retournez deux cartes et essayez de retrouver les images identiques.");

  const symbols = ["🌷", "🍎", "🐦", "☀️", "🎵", "🌻", "📚", "🍀"];
  const cards = [...symbols, ...symbols].sort(() => Math.random() - 0.5);

  const grid = document.createElement("div");
  grid.className = "memory-grid";
  panelElement.appendChild(grid);

  let first = null;
  let locked = false;
  let matches = 0;
  let moves = 0;

  const status = document.createElement("p");
  status.textContent = "Paires trouvées : 0 / 8";
  panelElement.appendChild(status);

  cards.forEach((symbol, index) => {
    const card = document.createElement("button");
    card.className = "memory-card";
    card.textContent = "?";
    card.setAttribute("aria-label", "Carte cachée");

    card.addEventListener("click", () => {
      if (locked || card.classList.contains("matched") ||
          card.classList.contains("revealed")) return;

      card.textContent = symbol;
      card.classList.add("revealed");
      card.setAttribute("aria-label", symbol);

      if (!first) {
        first = { card, symbol };
        return;
      }

      moves++;

      if (first.symbol === symbol) {
        first.card.classList.add("matched");
        card.classList.add("matched");
        first = null;
        matches++;
        status.textContent = `Paires trouvées : ${matches} / 8`;

        if (matches === 8) {
          feedback(panelElement, `Bravo ! Toutes les paires trouvées en ${moves} coups !`);
          award(10);
          button(panelElement, "Rejouer", startMemory);
        }
      } else {
        locked = true;
        const previous = first.card;
        first = null;

        setTimeout(() => {
          previous.textContent = "?";
          card.textContent = "?";
          previous.classList.remove("revealed");
          card.classList.remove("revealed");
          previous.setAttribute("aria-label", "Carte cachée");
          card.setAttribute("aria-label", "Carte cachée");
          locked = false;
        }, 850);
      }
    });

    grid.appendChild(card);
  });
}

/* QUIZ */

const quizQuestions = [
  { q: "Quelle est la capitale de l'Italie ?", a: ["Rome", "Madrid", "Lisbonne"], correct: 0 },
  { q: "Combien de jours compte une année bissextile ?", a: ["364", "365", "366"], correct: 2 },
  { q: "Quel animal est le symbole de la sagesse ?", a: ["Le hibou", "Le renard", "Le cheval"], correct: 0 },
  { q: "Quelle planète est surnommée la planète rouge ?", a: ["Vénus", "Mars", "Jupiter"], correct: 1 },
  { q: "Quel peintre a réalisé La Joconde ?", a: ["Monet", "Picasso", "Léonard de Vinci"], correct: 2 },
  { q: "Combien y a-t-il de côtés dans un hexagone ?", a: ["Six", "Sept", "Huit"], correct: 0 }
];

function startQuiz() {
  const questions = [...quizQuestions].sort(() => Math.random() - 0.5);
  const p = panel("Prêt pour le quiz ?", "Répondez à six questions de culture générale.");
  let index = 0;
  let score = 0;

  function next() {
    p.innerHTML = "";

    if (index >= questions.length) {
      p.innerHTML = `<h3>Quiz terminé !</h3><p>Votre résultat : ${score} bonnes réponses sur 6.</p>`;
      feedback(p, score >= 4 ? "Excellent travail !" : "Merci d'avoir participé !");
      award(score * 10);
      button(p, "Recommencer", startQuiz);
      return;
    }

    const question = questions[index];
    const title = document.createElement("h3");
    title.textContent = `Question ${index + 1} / 6`;
    p.appendChild(title);

    const text = document.createElement("p");
    text.textContent = question.q;
    p.appendChild(text);

    question.a.forEach((answer, answerIndex) => {
      button(p, answer, () => {
        if (answerIndex === question.correct) {
          score++;
          feedback(p, "Bonne réponse ! Bravo !");
        } else {
          feedback(p, `La bonne réponse était : ${question.a[question.correct]}.`);
        }

        index++;
        button(p, "Question suivante →", next);
      });
    });
  }

  next();
}

/* SUDOKU 4 X 4 */

const sudokuPuzzle = [
  [1, 0, 0, 4],
  [0, 4, 1, 0],
  [2, 0, 4, 0],
  [0, 3, 0, 1]
];

const sudokuSolution = [
  [1, 2, 3, 4],
  [3, 4, 1, 2],
  [2, 1, 4, 3],
  [4, 3, 2, 1]
];

function startSudoku() {
  const p = panel("Complétez la grille",
    "Chaque ligne et chaque colonne doit contenir les chiffres de 1 à 4 sans répétition.");

  const grid = document.createElement("div");
  grid.className = "sudoku-grid";

  const cells = [];

  sudokuPuzzle.forEach((row, r) => {
    row.forEach((value, c) => {
      const cell = document.createElement("input");
      cell.className = "sudoku-cell";
      cell.maxLength = 1;
      cell.inputMode = "numeric";

      if (value !== 0) {
        cell.value = value;
        cell.disabled = true;
        cell.classList.add("fixed");
      }

      cells.push({ cell, r, c });
      grid.appendChild(cell);
    });
  });

  p.appendChild(grid);

  button(p, "Vérifier ma grille", () => {
    const correct = cells.every(({ cell, r, c }) =>
      Number(cell.value) === sudokuSolution[r][c]
    );

    if (correct) {
      feedback(p, "Bravo ! Votre grille est correcte !");
      award(20);
    } else {
      feedback(p, "Il reste quelques erreurs. Continuez tranquillement !");
    }
  });

  button(p, "Recommencer", startSudoku);
}

/* MOTS MÉLANGÉS */

const wordsList = [
  { word: "JARDIN", hint: "Un endroit où poussent les fleurs." },
  { word: "SOLEIL", hint: "Il brille dans le ciel." },
  { word: "MUSIQUE", hint: "On l'écoute avec plaisir." },
  { word: "LIVRE", hint: "On le lit." },
  { word: "FAMILLE", hint: "Les personnes qui nous sont proches." },
  { word: "FLEUR", hint: "Elle pousse dans un jardin." }
];

function shuffleWord(word) {
  return word.split("").sort(() => Math.random() - 0.5).join("");
}

function startWords() {
  const item = wordsList[Math.floor(Math.random() * wordsList.length)];
  let scrambled = shuffleWord(item.word);

  while (scrambled === item.word) {
    scrambled = shuffleWord(item.word);
  }

  const p = panel("Quel est ce mot ?", item.hint);

  const display = document.createElement("h3");
  display.textContent = scrambled.split("").join(" · ");
  p.appendChild(display);

  const answer = input(p, "Votre réponse");

  button(p, "Vérifier", () => {
    if (answer.value.trim().toUpperCase() === item.word) {
      feedback(p, "Bravo ! Vous avez trouvé le mot !");
      award(10);
    } else {
      feedback(p, "Ce n'est pas encore ça. Essayez encore !");
    }
  });

  button(p, "Nouveau mot", startWords);
}

/* NOMBRE MYSTÈRE */

function startNumber() {
  const secret = Math.floor(Math.random() * 50) + 1;
  let attempts = 0;
  let finished = false;

  const p = panel("Trouvez le nombre secret",
    "Je pense à un nombre entre 1 et 50. À vous de le découvrir !");

  const answer = input(p, "Votre nombre");
  answer.type = "number";
  answer.min = 1;
  answer.max = 50;

  const hint = document.createElement("p");
  p.appendChild(hint);

  button(p, "Proposer", () => {
    if (finished) return;

    const value = Number(answer.value);

    if (!Number.isInteger(value) || value < 1 || value > 50) {
      feedback(p, "Choisissez un nombre entre 1 et 50.");
      return;
    }

    attempts++;

    if (value === secret) {
      finished = true;
      hint.textContent = `Trouvé en ${attempts} essai(s) !`;
      feedback(p, "Félicitations, vous avez trouvé !");
      award(15);
    } else if (value < secret) {
      hint.textContent = "Le nombre secret est plus grand.";
    } else {
      hint.textContent = "Le nombre secret est plus petit.";
    }

    answer.value = "";
    answer.focus();
  });

  answer.addEventListener("keydown", event => {
    if (event.key === "Enter") {
      p.querySelector(".game-button").click();
    }
  });
}

/* ÉNIGMES */

const riddles = [
  { q: "Je peux être cassé sans être touché. Qui suis-je ?", a: ["Une promesse"] },
  { q: "Plus je sèche, plus je deviens mouillée. Qui suis-je ?", a: ["Une serviette"] },
  { q: "J'ai des dents mais je ne mange pas. Qui suis-je ?", a: ["Un peigne"] },
  { q: "Je monte et je descends sans bouger. Qui suis-je ?", a: ["Un escalier"] },
  { q: "Je fais le tour du monde en restant dans un coin. Qui suis-je ?", a: ["Un timbre"] }
];

function startRiddle() {
  const item = riddles[Math.floor(Math.random() * riddles.length)];
  const p = panel("Une petite énigme", item.q);
  const answer = input(p, "Votre réponse");

  button(p, "Valider", () => {
    if (answer.value.trim().toLowerCase() === item.a[0].toLowerCase()) {
      feedback(p, "Exactement ! Très bien joué !");
      award(15);
    } else {
      feedback(p, "Pas tout à fait. La réponse est : " + item.a[0] + ".");
    }
  });

  button(p, "Nouvelle énigme", startRiddle);
}

/* FAVORIS */

$$("[data-favorite]").forEach(buttonElement => {
  buttonElement.addEventListener("click", () => {
    const name = buttonElement.dataset.favorite;

    if (favorites.includes(name)) {
      favorites = favorites.filter(item => item !== name);
    } else {
      favorites.push(name);
    }

    saveData();
    updateStats();
  });
});

/* OUVERTURE DES JEUX */

$$("[data-open]").forEach(buttonElement => {
  buttonElement.addEventListener("click", () => {
    showGame(buttonElement.dataset.open);
  });
});

$("#closeGame").addEventListener("click", () => {
  $("#playArea").classList.add("hidden");
  activeGame = null;
});

/* FILTRES */

$$(".filter-button").forEach(buttonElement => {
  buttonElement.addEventListener("click", () => {
    $$(".filter-button").forEach(item => item.classList.remove("active"));
    buttonElement.classList.add("active");

    const filter = buttonElement.dataset.filter;

    $$(".catalog-card").forEach(card => {
      card.classList.toggle(
        "hidden",
        filter !== "all" && card.dataset.category !== filter
      );
    });
  });
});

/* CITATIONS */

const quotes = [
  "Le bonheur se trouve souvent dans les petites choses.",
  "Chaque jour apporte une nouvelle occasion de sourire.",
  "La curiosité est le début de toutes les découvertes.",
  "Il n'est jamais trop tard pour apprendre.",
  "Un esprit curieux reste toujours jeune.",
  "Les plus beaux souvenirs sont ceux que l'on partage.",
  "Le plaisir de jouer n'a pas d'âge."
];

$("#newQuote").addEventListener("click", () => {
  const current = $("#dailyQuote").textContent;
  let quote;

  do {
    quote = quotes[Math.floor(Math.random() * quotes.length)];
  } while (quote === current);

  $("#dailyQuote").textContent = quote;
});

/* DÉFIS */

const challenges = [
  ["Le défi de la mémoire", "Essayez de retenir cinq objets autour de vous, puis récitez-les sans regarder."],
  ["Le défi culturel", "Apprenez aujourd'hui un fait intéressant sur un pays que vous ne connaissez pas."],
  ["Le défi créatif", "Inventez une petite histoire en utilisant trois mots au hasard."],
  ["Le défi musical", "Écoutez une chanson que vous aimez et essayez de retrouver son interprète."],
  ["Le défi des mots", "Trouvez dix mots qui commencent par la lettre M."],
  ["Le défi observation", "Observez votre environnement et trouvez cinq détails que vous n'aviez jamais remarqués."]
];

$("#newChallenge").addEventListener("click", () => {
  const challenge = challenges[Math.floor(Math.random() * challenges.length)];
  $("#challengeTitle").textContent = challenge[0];
  $("#challengeText").textContent = challenge[1];
});

/* ACCESSIBILITÉ */

$("#fontButton").addEventListener("click", () => {
  document.body.classList.toggle("large-text");
});

/* INITIALISATION */

updateStats();
