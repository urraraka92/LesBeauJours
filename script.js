
/* =========================================
   LES BEAUX JOURS - JAVASCRIPT 3.0
========================================= */


/* =========================================
   1. SAUVEGARDE ET STATISTIQUES
========================================= */

const STORAGE_KEY = "lesBeauxJours_v3";

const defaultData = {
    games: 0,
    points: 0,
    bestQuiz: 0,
    favorites: [],
    completedChallenges: []
};

function loadData() {
    try {
        const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));

        if (!saved || typeof saved !== "object") {
            return { ...defaultData };
        }

        return {
            ...defaultData,
            ...saved,
            favorites: Array.isArray(saved.favorites)
                ? saved.favorites
                : [],
            completedChallenges: Array.isArray(saved.completedChallenges)
                ? saved.completedChallenges
                : []
        };

    } catch (error) {
        return { ...defaultData };
    }
}

let userData = loadData();

function saveData() {
    try {
        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(userData)
        );
    } catch (error) {
        console.warn("La sauvegarde locale est indisponible.");
    }
}

function updateDashboard() {

    document.getElementById("gamesPlayed").textContent =
        userData.games;

    document.getElementById("totalPoints").textContent =
        userData.points;

    document.getElementById("bestScore").textContent =
        userData.bestQuiz;

    document.getElementById("favoritesCount").textContent =
        userData.favorites.length;

    document.querySelectorAll("[data-favorite]").forEach(button => {

        const id = button.dataset.favorite;

        const active = userData.favorites.includes(id);

        button.classList.toggle("active", active);
        button.textContent = active ? "♥" : "♡";
        button.setAttribute(
            "aria-pressed",
            String(active)
        );

    });

}

function rewardGame(points) {

    userData.games++;
    userData.points += points;

    saveData();
    updateDashboard();

}

function recordQuizScore(score) {

    if (score > userData.bestQuiz) {
        userData.bestQuiz = score;
    }

    saveData();
    updateDashboard();

}


/* =========================================
   2. ACCESSIBILITÉ
========================================= */

document.getElementById("fontButton")
    .addEventListener("click", function() {

        document.body.classList.toggle("large-text");

        this.textContent =
            document.body.classList.contains("large-text")
                ? "A- Texte normal"
                : "A+ Texte";

    });


/* =========================================
   3. FAVORIS
========================================= */

document.querySelectorAll("[data-favorite]").forEach(button => {

    button.addEventListener("click", () => {

        const id = button.dataset.favorite;

        if (userData.favorites.includes(id)) {

            userData.favorites =
                userData.favorites.filter(item => item !== id);

        } else {

            userData.favorites.push(id);

        }

        saveData();
        updateDashboard();

    });

});


/* =========================================
   4. FILTRES DES JEUX
========================================= */

document.querySelectorAll(".filter-button").forEach(button => {

    button.addEventListener("click", () => {

        document.querySelectorAll(".filter-button")
            .forEach(item => item.classList.remove("active"));

        button.classList.add("active");

        const filter = button.dataset.filter;

        document.querySelectorAll(".catalog-card")
            .forEach(card => {

                const matches =
                    filter === "all" ||
                    card.dataset.category === filter;

                card.classList.toggle(
                    "filtered-out",
                    !matches
                );

            });

    });

});


/* =========================================
   5. CITATIONS
========================================= */

const quotes = [
    "Le bonheur se trouve souvent dans les petites choses.",
    "Chaque jour apporte une nouvelle occasion de sourire.",
    "Il n'y a pas d'âge pour découvrir de nouvelles passions.",
    "La vie est une collection de beaux souvenirs.",
    "Le plaisir d'apprendre ne connaît aucune limite.",
    "Un petit bonheur partagé devient un grand bonheur.",
    "La curiosité est une merveilleuse compagne.",
    "Le soleil brille aussi dans les petits moments.",
    "Chaque saison possède sa propre beauté.",
    "Il est toujours temps de commencer quelque chose de nouveau."
];

document.getElementById("newQuote").addEventListener("click", () => {

    const quote = quotes[
        Math.floor(Math.random() * quotes.length)
    ];

    document.getElementById("dailyQuote").textContent = quote;

});


/* =========================================
   6. GESTION DES JEUX
========================================= */

const playArea = document.getElementById("playArea");
const gameContent = document.getElementById("gameContent");
const playTitle = document.getElementById("playTitle");

let activeGame = null;

function openGame(name) {

    activeGame = name;

    playArea.hidden = false;

    const games = {
        memory: ["Le jeu des paires", startMemory],
        quiz: ["Le grand quiz", startQuiz],
        sudoku: ["Le Sudoku", startSudoku],
        words: ["Les mots mélangés", startWords],
        number: ["Le nombre mystère", startNumber],
        riddle: ["Les énigmes", startRiddle]
    };

    const game = games[name];

    if (!game) return;

    playTitle.textContent = game[0];

    gameContent.innerHTML = "";

    game[1]();

    playArea.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });

}

document.querySelectorAll("[data-open]").forEach(button => {

    button.addEventListener("click", () => {
        openGame(button.dataset.open);
    });

});

document.getElementById("closeGame").addEventListener("click", () => {

    activeGame = null;
    playArea.hidden = true;

    document.getElementById("jeux").scrollIntoView({
        behavior: "smooth"
    });

});


function createPanel(title, description) {

    gameContent.innerHTML = `
        <div class="game-panel">
            <h3>${title}</h3>
            <p>${description}</p>
            <div id="gameBody"></div>
            <p id="gameMessage" class="game-message"
               aria-live="polite"></p>
        </div>
    `;

}

function message(text) {

    const element = document.getElementById("gameMessage");

    if (element) {
        element.textContent = text;
    }

}

function createButton(text, callback, className = "primary-button") {

    const button = document.createElement("button");

    button.textContent = text;
    button.className = className;

    button.addEventListener("click", callback);

    return button;

}


/* =========================================
   7. JEU DE MÉMOIRE
========================================= */

const memorySymbols = [
    "🌷", "🌷",
    "🍎", "🍎",
    "🌞", "🌞",
    "🎵", "🎵",
    "🐦", "🐦",
    "🍀", "🍀"
];

let memoryFirst = null;
let memorySecond = null;
let memoryLocked = false;
let memoryPairs = 0;
let memoryAttempts = 0;
let memoryFinished = false;
let memoryTimeout = null;

function startMemory() {

    if (memoryTimeout) {
        clearTimeout(memoryTimeout);
        memoryTimeout = null;
    }

    memoryFirst = null;
    memorySecond = null;
    memoryLocked = false;
    memoryPairs = 0;
    memoryAttempts = 0;
    memoryFinished = false;

    createPanel(
        "Retrouvez les paires !",
        "Retournez les cartes deux par deux pour découvrir les images identiques."
    );

    const body = document.getElementById("gameBody");

    const stats = document.createElement("p");

    stats.id = "memoryStats";
    stats.textContent = "Paires trouvées : 0 / 6";

    const grid = document.createElement("div");

    grid.className = "memory-grid";
    grid.id = "memoryGrid";

    const symbols = [...memorySymbols];

    for (let i = symbols.length - 1; i > 0; i--) {

        const j = Math.floor(Math.random() * (i + 1));

        [symbols[i], symbols[j]] =
            [symbols[j], symbols[i]];

    }

    symbols.forEach(symbol => {

        const tile = document.createElement("button");

        tile.className = "memory-tile";
        tile.textContent = "?";
        tile.dataset.symbol = symbol;
        tile.setAttribute("aria-label", "Carte cachée");

        tile.addEventListener("click", () => flipMemory(tile));

        grid.appendChild(tile);

    });

    body.append(stats, grid);

    const actions = document.createElement("div");

    actions.className = "game-actions";

    actions.appendChild(
        createButton("Recommencer", startMemory, "outline-button")
    );

    body.appendChild(actions);

}

function flipMemory(tile) {

    if (
        memoryLocked ||
        tile.classList.contains("revealed") ||
        tile.classList.contains("matched") ||
        memoryFinished
    ) {
        return;
    }

    tile.textContent = tile.dataset.symbol;
    tile.classList.add("revealed");
    tile.setAttribute("aria-label", tile.dataset.symbol);

    if (!memoryFirst) {

        memoryFirst = tile;
        return;

    }

    memorySecond = tile;
    memoryLocked = true;
    memoryAttempts++;

    if (
        memoryFirst.dataset.symbol ===
        memorySecond.dataset.symbol
    ) {

        memoryFirst.classList.add("matched");
        memorySecond.classList.add("matched");

        memoryFirst.classList.remove("revealed");
        memorySecond.classList.remove("revealed");

        memoryPairs++;

        memoryFirst = null;
        memorySecond = null;
        memoryLocked = false;

        updateMemory();

        if (memoryPairs === 6) {

            memoryFinished = true;

            rewardGame(15);

            message(
                "Magnifique ! Toutes les paires sont retrouvées en " +
                memoryAttempts + " essais. Vous gagnez 15 étoiles ! ⭐"
            );

        }

    } else {

        memoryTimeout = setTimeout(() => {

            if (activeGame !== "memory") return;

            memoryFirst.textContent = "?";
            memorySecond.textContent = "?";

            memoryFirst.classList.remove("revealed");
            memorySecond.classList.remove("revealed");

            memoryFirst.setAttribute("aria-label", "Carte cachée");
            memorySecond.setAttribute("aria-label", "Carte cachée");

            memoryFirst = null;
            memorySecond = null;

            memoryLocked = false;
            memoryTimeout = null;

        }, 1000);

    }

    updateMemory();

}

function updateMemory() {

    const stats = document.getElementById("memoryStats");

    if (stats) {
        stats.textContent =
            "Paires trouvées : " + memoryPairs +
            " / 6 — Essais : " + memoryAttempts;
    }

}


/* =========================================
   8. GRAND QUIZ
========================================= */

const quizQuestions = [

    {
        question: "Quelle est la capitale de l'Italie ?",
        answers: ["Madrid", "Rome", "Lisbonne", "Athènes"],
        correct: 1
    },

    {
        question: "Combien de jours compte une année normale ?",
        answers: ["300", "360", "365", "366"],
        correct: 2
    },

    {
        question: "Quel peintre a réalisé La Joconde ?",
        answers: ["Monet", "Van Gogh", "Picasso", "Léonard de Vinci"],
        correct: 3
    },

    {
        question: "Quelle planète est surnommée la planète rouge ?",
        answers: ["Mars", "Vénus", "Jupiter", "Saturne"],
        correct: 0
    },

    {
        question: "Quelle est la capitale du Japon ?",
        answers: ["Pékin", "Tokyo", "Séoul", "Bangkok"],
        correct: 1
    },

    {
        question: "Combien de côtés possède un hexagone ?",
        answers: ["Quatre", "Cinq", "Six", "Huit"],
        correct: 2
    },

    {
        question: "Quel océan est le plus vaste ?",
        answers: ["Atlantique", "Indien", "Arctique", "Pacifique"],
        correct: 3
    },

    {
        question: "Quel instrument possède des touches noires et blanches ?",
        answers: ["Piano", "Violon", "Flûte", "Guitare"],
        correct: 0
    },

    {
        question: "Dans quel pays se trouve la ville de Florence ?",
        answers: ["Espagne", "Italie", "France", "Portugal"],
        correct: 1
    },

    {
        question: "Quel est le symbole chimique de l'eau ?",
        answers: ["CO2", "O2", "H2O", "NaCl"],
        correct: 2
    },

    {
        question: "Combien de minutes compte une heure ?",
        answers: ["30", "45", "50", "60"],
        correct: 3
    },

    {
        question: "Quel animal est le plus grand mammifère marin ?",
        answers: ["La baleine bleue", "Le dauphin", "L'orque", "Le phoque"],
        correct: 0
    }

];

let quizIndex = 0;
let quizScore = 0;
let quizQuestionsRound = [];

function startQuiz() {

    quizIndex = 0;
    quizScore = 0;

    quizQuestionsRound = [...quizQuestions]
        .sort(() => Math.random() - .5)
        .slice(0, 8);

    showQuizQuestion();

}

function showQuizQuestion() {

    const q = quizQuestionsRound[quizIndex];

    if (!q) return;

    createPanel(
        "Question " + (quizIndex + 1) + " sur " +
        quizQuestionsRound.length,
        "Prenez votre temps. Il n'y a pas de chronomètre !"
    );

    const body = document.getElementById("gameBody");

    const question = document.createElement("h3");
    question.textContent = q.question;

    const options = document.createElement("div");
    options.className = "quiz-options";

    q.answers.forEach((answer, index) => {

        const button = document.createElement("button");

        button.className = "quiz-option";
        button.textContent = answer;

        button.addEventListener("click", () => {

            const buttons = options.querySelectorAll("button");

            buttons.forEach(b => b.disabled = true);

            if (index === q.correct) {

                quizScore++;

                button.classList.add("correct");

                message("Bravo ! C'est la bonne réponse ! 🌟");

            } else {

                button.classList.add("wrong");

                buttons[q.correct].classList.add("correct");

                message(
                    "La bonne réponse était : " +
                    q.answers[q.correct]
                );

            }

            const next = createButton(
                quizIndex === quizQuestionsRound.length - 1
                    ? "Voir mon résultat"
                    : "Question suivante →",
                nextQuizQuestion
            );

            body.appendChild(next);

        });

        options.appendChild(button);

    });

    body.append(question, options);

}

function nextQuizQuestion() {

    quizIndex++;

    if (quizIndex >= quizQuestionsRound.length) {

        finishQuiz();
        return;

    }

    showQuizQuestion();

}

function finishQuiz() {

    const total = quizQuestionsRound.length;

    recordQuizScore(quizScore);

    const earned = quizScore * 2;

    createPanel(
        "Votre résultat !",
        "Merci d'avoir participé à ce quiz."
    );

    const body = document.getElementById("gameBody");

    const score = document.createElement("div");
    score.className = "number-box";
    score.textContent = quizScore + " / " + total;

    const detail = document.createElement("p");
    detail.textContent =
        "Vous avez obtenu " + earned +
        " étoiles. " +
        (quizScore === total
            ? "Un sans-faute, félicitations !"
            : "Chaque question est une nouvelle occasion d'apprendre.");

    body.append(score, detail);

    body.appendChild(
        createButton("Rejouer au quiz", startQuiz)
    );

    rewardGame(earned);

}


/* =========================================
   9. SUDOKU
========================================= */

const sudokuPuzzle = [
    [5,3,0,0,7,0,0,0,0],
    [6,0,0,1,9,5,0,0,0],
    [0,9,8,0,0,0,0,6,0],
    [8,0,0,0,6,0,0,0,3],
    [4,0,0,8,0,3,0,0,1],
    [7,0,0,0,2,0,0,0,6],
    [0,6,0,0,0,0,2,8,0],
    [0,0,0,4,1,9,0,0,5],
    [0,0,0,0,8,0,0,7,9]
];

const sudokuSolution = [
    [5,3,4,6,7,8,9,1,2],
    [6,7,2,1,9,5,3,4,8],
    [1,9,8,3,4,2,5,6,7],
    [8,5,9,7,6,1,4,2,3],
    [4,2,6,8,5,3,7,9,1],
    [7,1,3,9,2,4,8,5,6],
    [9,6,1,5,3,7,2,8,4],
    [2,8,7,4,1,9,6,3,5],
    [3,4,5,2,8,6,1,7,9]
];

let sudokuFinished = false;

function startSudoku() {

    sudokuFinished = false;

    createPanel(
        "Votre grille de Sudoku",
        "Complétez les cases vides. Chaque chiffre de 1 à 9 doit apparaître une seule fois par ligne, colonne et carré."
    );

    const body = document.getElementById("gameBody");

    const board = document.createElement("div");
    board.className = "sudoku-board";

    for (let row = 0; row < 9; row++) {

        for (let col = 0; col < 9; col++) {

            const cell = document.createElement("input");

            cell.className = "sudoku-cell";
            cell.inputMode = "numeric";
            cell.maxLength = 1;

            const value = sudokuPuzzle[row][col];

            cell.value = value || "";
            cell.dataset.row = row;
            cell.dataset.col = col;

            if (value) {
                cell.disabled = true;
            }

            cell.addEventListener("input", () => {

                cell.value = cell.value.replace(/[^1-9]/g, "");

                if (cell.value.length > 1) {
                    cell.value = cell.value.slice(-1);
                }

            });

            board.appendChild(cell);

        }

    }

    body.appendChild(board);

    const actions = document.createElement("div");
    actions.className = "game-actions";

    actions.appendChild(
        createButton("Vérifier ma grille", checkSudoku)
    );

    actions.appendChild(
        createButton(
            "Nouvelle grille",
            startSudoku,
            "outline-button"
        )
    );

    body.appendChild(actions);

}

function checkSudoku() {

    if (sudokuFinished) return;

    const cells = document.querySelectorAll(".sudoku-cell");

    let empty = false;
    let incorrect = false;

    cells.forEach(cell => {

        const row = Number(cell.dataset.row);
        const col = Number(cell.dataset.col);

        if (!cell.value) {
            empty = true;
            return;
        }

        if (Number(cell.value) !== sudokuSolution[row][col]) {
            incorrect = true;
        }

    });

    if (empty) {
        message("Il reste des cases à compléter. Prenez votre temps !");
        return;
    }

    if (incorrect) {
        message("Certaines cases sont incorrectes. Vous pouvez les corriger !");
        return;
    }

    sudokuFinished = true;

    rewardGame(20);

    message("Magnifique ! Votre Sudoku est parfaitement terminé. +20 étoiles ! ⭐");

}


/* =========================================
   10. MOTS MÉLANGÉS
========================================= */

const wordList = [
    { word: "JARDIN", hint: "Un endroit où poussent les fleurs." },
    { word: "SOLEIL", hint: "Il illumine nos journées." },
    { word: "BONHEUR", hint: "Un sentiment agréable." },
    { word: "FAMILLE", hint: "Les personnes qui nous sont chères." },
    { word: "VOYAGE", hint: "Une occasion de découvrir le monde." },
    { word: "MUSIQUE", hint: "On peut l'écouter et la jouer." },
    { word: "LECTURE", hint: "Une activité qui permet de découvrir des histoires." },
    { word: "FLEUR", hint: "Elle pousse dans les jardins." },
    { word: "OISEAU", hint: "Un animal qui possède des ailes." },
    { word: "PRINTEMPS", hint: "Une saison qui suit l'hiver." },
    { word: "SOURIRE", hint: "Une expression du visage." },
    { word: "CUISINE", hint: "Un endroit où l'on prépare des repas." }
];

let currentWord = null;
let wordsFinished = false;

function shuffleLetters(word) {

    let letters = word.split("");

    for (let i = letters.length - 1; i > 0; i--) {

        const j = Math.floor(Math.random() * (i + 1));

        [letters[i], letters[j]] =
            [letters[j], letters[i]];

    }

    if (letters.join("") === word) {
        letters.reverse();
    }

    return letters.join(" ");

}

function startWords() {

    wordsFinished = false;

    const available = wordList.filter(
        item => item !== currentWord
    );

    currentWord = available[
        Math.floor(Math.random() * available.length)
    ];

    createPanel(
        "Retrouvez le mot mystère",
        "Remettez les lettres dans le bon ordre."
    );

    const body = document.getElementById("gameBody");

    const display = document.createElement("div");
    display.className = "word-display";
    display.textContent = shuffleLetters(currentWord.word);

    const hint = document.createElement("p");
    hint.textContent = "Indice : " + currentWord.hint;

    const input = document.createElement("input");
    input.className = "game-input";
    input.placeholder = "Écrivez votre réponse...";
    input.autocomplete = "off";
    input.setAttribute("aria-label", "Votre réponse");

    const check = createButton("Vérifier ma réponse", checkWord);

    input.addEventListener("keydown", event => {

        if (event.key === "Enter") {
            check.click();
        }

    });

    const next = createButton(
        "Autre mot",
        startWords,
        "outline-button"
    );

    body.append(display, hint, input, check, next);

}

function checkWord() {

    if (wordsFinished) return;

    const input = document.querySelector(".game-input");

    const answer = input.value
        .trim()
        .toUpperCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "");

    if (!answer) {
        message("Écrivez un mot avant de vérifier.");
        return;
    }

    if (answer === currentWord.word) {

        wordsFinished = true;

        rewardGame(5);

        message("Bravo ! Vous avez trouvé : " +
            currentWord.word + ". +5 étoiles !");

    } else {

        message("Ce n'est pas encore ça. Essayez encore !");

    }

}


/* =========================================
   11. NOMBRE MYSTÈRE
========================================= */

let secretNumber = 0;
let numberAttempts = 0;
let numberFinished = false;

function startNumber() {

    secretNumber = Math.floor(Math.random() * 50) + 1;
    numberAttempts = 0;
    numberFinished = false;

    createPanel(
        "Devinez le nombre !",
        "Un nombre entre 1 et 50 a été choisi. Je vous donnerai des indices pour vous aider."
    );

    const body = document.getElementById("gameBody");

    const display = document.createElement("div");
    display.className = "number-box";
    display.textContent = "?";

    const input = document.createElement("input");
    input.className = "game-input";
    input.type = "number";
    input.min = "1";
    input.max = "50";
    input.placeholder = "Votre nombre entre 1 et 50";

    const button = createButton("Vérifier", checkNumber);

    input.addEventListener("keydown", event => {

        if (event.key === "Enter") button.click();

    });

    body.append(display, input, button);

}

function checkNumber() {

    if (numberFinished) return;

    const input = document.querySelector(".game-input");

    const guess = Number(input.value);

    if (!Number.isInteger(guess) || guess < 1 || guess > 50) {
        message("Choisissez un nombre entier entre 1 et 50.");
        return;
    }

    numberAttempts++;

    if (guess === secretNumber) {

        numberFinished = true;

        rewardGame(10);

        document.querySelector(".number-box").textContent =
            secretNumber;

        message(
            "Bravo ! Vous avez trouvé en " +
            numberAttempts + " essais ! +10 étoiles !"
        );

    } else if (guess < secretNumber) {

        message("Le nombre mystère est plus grand. Essayez encore !");

    } else {

        message("Le nombre mystère est plus petit. Essayez encore !");

    }

}


/* =========================================
   12. ÉNIGMES
========================================= */

const riddles = [
    {
        question: "Je possède des aiguilles mais je ne pique pas. Qui suis-je ?",
        answer: "horloge",
        explanation: "Une horloge possède des aiguilles pour indiquer l'heure."
    },
    {
        question: "Plus on m'enlève, plus je deviens grand. Qui suis-je ?",
        answer: "trou",
        explanation: "Un trou grandit quand on enlève de la matière."
    },
    {
        question: "Je monte et je descends sans jamais bouger. Qui suis-je ?",
        answer: "escalier",
        explanation: "L'escalier reste à sa place, même quand on le monte ou le descend."
    },
    {
        question: "J'ai des pages mais je ne suis pas un arbre. Qui suis-je ?",
        answer: "livre",
        explanation: "Un livre contient des pages."
    },
    {
        question: "Je suis plein de trous mais je retiens l'eau. Qui suis-je ?",
        answer: "éponge",
        explanation: "L'éponge absorbe l'eau malgré ses petits trous."
    },
    {
        question: "Je peux être cassé sans être touché. Qui suis-je ?",
        answer: "promesse",
        explanation: "Une promesse peut être rompue."
    }
];

let currentRiddle = null;
let riddleFinished = false;

function startRiddle() {

    riddleFinished = false;

    currentRiddle = riddles[
        Math.floor(Math.random() * riddles.length)
    ];

    createPanel(
        "Une petite énigme",
        "Réfléchissez tranquillement et trouvez la réponse."
    );

    const body = document.getElementById("gameBody");

    const box = document.createElement("div");
    box.className = "riddle-box";
    box.textContent = currentRiddle.question;

    const input = document.createElement("input");
    input.className = "game-input";
    input.placeholder = "Votre réponse...";

    const check = createButton("Valider", checkRiddle);

    const next = createButton(
        "Nouvelle énigme",
        startRiddle,
        "outline-button"
    );

    input.addEventListener("keydown", event => {

        if (event.key === "Enter") check.click();

    });

    body.append(box, input, check, next);

}

function normalizeAnswer(value) {

    return value
        .toLowerCase()
        .trim()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "");

}

function checkRiddle() {

    if (riddleFinished) return;

    const input = document.querySelector(".game-input");

    if (!input.value.trim()) {
        message("Écrivez votre réponse.");
        return;
    }

    if (
        normalizeAnswer(input.value) ===
        normalizeAnswer(currentRiddle.answer)
    ) {

        riddleFinished = true;

        rewardGame(8);

        message(
            "Bravo ! " + currentRiddle.explanation +
            " +8 étoiles !"
        );

    } else {

        message("Bonne réflexion ! Ce n'est pas la bonne réponse. Réessayez.");

    }

}


/* =========================================
   13. DÉFIS DU JOUR
========================================= */

const challenges = [
    {
        title: "Un souvenir heureux",
        text: "Écrivez trois souvenirs qui vous donnent le sourire."
    },
    {
        title: "Une découverte",
        text: "Découvrez un pays que vous ne connaissez pas encore."
    },
    {
        title: "Un peu de musique",
        text: "Écoutez une chanson que vous aimez et racontez son histoire."
    },
    {
        title: "La nature",
        text: "Observez une plante ou un arbre et découvrez son nom."
    },
    {
        title: "La créativité",
        text: "Dessinez une fleur, un paysage ou un objet qui vous plaît."
    },
    {
        title: "Une recette",
        text: "Retrouvez une recette familiale et notez ses ingrédients."
    },
    {
        title: "La curiosité",
        text: "Apprenez trois mots dans une langue étrangère."
    },
    {
        title: "Un petit mot",
        text: "Écrivez un message gentil à une personne qui compte pour vous."
    },
    {
        title: "Une œuvre d'art",
        text: "Découvrez un tableau célèbre et apprenez qui l'a peint."
    },
    {
        title: "Le voyage imaginaire",
        text: "Choisissez une destination et découvrez ses traditions."
    }
];

let lastChallenge = -1;

function newChallenge() {

    let index;

    do {
        index = Math.floor(Math.random() * challenges.length);
    } while (index === lastChallenge && challenges.length > 1);

    lastChallenge = index;

    document.getElementById("challengeTitle").textContent =
        challenges[index].title;

    document.getElementById("challengeText").textContent =
        challenges[index].text;

}

document.getElementById("newChallenge")
    .addEventListener("click", newChallenge);


/* =========================================
   14. INITIALISATION
========================================= */

updateDashboard();

newChallenge();

console.log("🌷 Les Beaux Jours 3.0 est prêt !");
