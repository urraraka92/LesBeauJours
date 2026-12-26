
/* ==========================
   CITATIONS DU JOUR
========================== */

const quotes = [
    "Le bonheur n'est pas une destination, c'est une façon de voyager.",
    "Il n'y a pas d'âge pour apprendre et découvrir.",
    "Chaque jour est une nouvelle page de notre histoire.",
    "Les petits plaisirs font les grandes journées.",
    "La vie est faite de beaux moments qu'il faut savoir apprécier.",
    "Le sourire est un rayon de soleil qui ne coûte rien.",
    "Il n'est jamais trop tard pour réaliser un rêve.",
    "Le plus beau voyage est celui que l'on fait avec curiosité."
];

const dailyQuote = document.getElementById("dailyQuote");

document.getElementById("newQuote").addEventListener("click", () => {
    const random = Math.floor(Math.random() * quotes.length);
    dailyQuote.textContent = quotes[random];
});


/* ==========================
   AGRANDIR LE TEXTE
========================== */

document.getElementById("fontButton").addEventListener("click", function () {

    document.body.classList.toggle("large-text");

    this.textContent = document.body.classList.contains("large-text")
        ? "A- Texte normal"
        : "A+ Agrandir le texte";

});


/* ==========================
   QUIZ CULTURE GÉNÉRALE
========================== */

const questions = [
    {
        question: "Quelle est la capitale de l'Italie ?",
        answers: ["Madrid", "Rome", "Lisbonne"],
        correct: 1
    },
    {
        question: "Combien de jours compte une année normale ?",
        answers: ["365", "300", "400"],
        correct: 0
    },
    {
        question: "Quel animal est connu pour sa lenteur ?",
        answers: ["Le guépard", "Le lièvre", "La tortue"],
        correct: 2
    },
    {
        question: "Quelle est la couleur obtenue avec du bleu et du jaune ?",
        answers: ["Vert", "Rouge", "Orange"],
        correct: 0
    },
    {
        question: "Dans quel pays se trouve la ville de Tokyo ?",
        answers: ["Chine", "Japon", "Inde"],
        correct: 1
    },
    {
        question: "Combien de côtés possède un hexagone ?",
        answers: ["Six", "Huit", "Quatre"],
        correct: 0
    },
    {
        question: "Quel est le plus grand océan du monde ?",
        answers: ["Atlantique", "Indien", "Pacifique"],
        correct: 2
    },
    {
        question: "Quel instrument possède des touches noires et blanches ?",
        answers: ["Piano", "Guitare", "Violon"],
        correct: 0
    }
];

let currentQuestion = 0;
let quizScore = 0;

function showQuestion() {

    const q = questions[currentQuestion];

    document.getElementById("quizQuestion").textContent = q.question;

    const container = document.getElementById("quizAnswers");

    container.innerHTML = "";

    q.answers.forEach((answer, index) => {

        const button = document.createElement("button");

        button.className = "answer";
        button.textContent = answer;

        button.addEventListener("click", () => checkAnswer(index));

        container.appendChild(button);

    });

    document.getElementById("quizResult").textContent = "";

}

function checkAnswer(index) {

    const q = questions[currentQuestion];

    const buttons = document.querySelectorAll(".answer");

    buttons.forEach(button => button.disabled = true);

    if (index === q.correct) {

        quizScore++;

        buttons[index].classList.add("correct");

        document.getElementById("quizResult").textContent =
            "Bravo ! Excellente réponse ! 🌟";

    } else {

        buttons[index].classList.add("wrong");
        buttons[q.correct].classList.add("correct");

        document.getElementById("quizResult").textContent =
            "Ce n'est pas grave ! La bonne réponse était : " +
            q.answers[q.correct];

    }

}

document.getElementById("nextQuiz").addEventListener("click", () => {

    currentQuestion++;

    if (currentQuestion >= questions.length) {

        document.getElementById("quizQuestion").textContent =
            "Quiz terminé ! Votre score : " +
            quizScore + " / " + questions.length;

        document.getElementById("quizAnswers").innerHTML = "";

        document.getElementById("quizResult").textContent =
            "Félicitations pour votre participation ! 🎉";

        document.getElementById("nextQuiz").textContent =
            "Recommencer le quiz";

        currentQuestion = -1;

        return;

    }

    if (currentQuestion === -1) {
        quizScore = 0;
        currentQuestion = 0;
        document.getElementById("nextQuiz").textContent =
            "Question suivante →";
    }

    showQuestion();

});


/* ==========================
   JEU DE MÉMOIRE
========================== */

const memorySymbols = [
    "🌸", "🌸",
    "🍎", "🍎",
    "🌞", "🌞",
    "🎵", "🎵"
];

let firstCard = null;
let secondCard = null;
let locked = false;
let matchedPairs = 0;
let memoryMoves = 0;

function startMemory() {

    const board = document.getElementById("memoryBoard");

    board.innerHTML = "";

    firstCard = null;
    secondCard = null;
    locked = false;
    matchedPairs = 0;
    memoryMoves = 0;

    const shuffled = [...memorySymbols].sort(
        () => Math.random() - 0.5
    );

    shuffled.forEach(symbol => {

        const card = document.createElement("button");

        card.className = "memory-card";
        card.textContent = "?";
        card.dataset.symbol = symbol;
        card.setAttribute("aria-label", "Carte cachée");

        card.addEventListener("click", () => flipCard(card));

        board.appendChild(card);

    });

    updateMemoryResult();

}

function flipCard(card) {

    if (
        locked ||
        card.classList.contains("revealed") ||
        card.classList.contains("matched")
    ) {
        return;
    }

    card.textContent = card.dataset.symbol;
    card.classList.add("revealed");
    card.setAttribute("aria-label", card.dataset.symbol);

    if (!firstCard) {

        firstCard = card;
        return;

    }

    secondCard = card;
    locked = true;
    memoryMoves++;

    if (firstCard.dataset.symbol === secondCard.dataset.symbol) {

        firstCard.classList.add("matched");
        secondCard.classList.add("matched");

        firstCard.classList.remove("revealed");
        secondCard.classList.remove("revealed");

        firstCard = null;
        secondCard = null;
        locked = false;

        matchedPairs++;

        updateMemoryResult();

        if (matchedPairs === 4) {

            document.getElementById("memoryResult").textContent =
                "Bravo ! Toutes les paires sont retrouvées en " +
                memoryMoves + " essais ! 🎉";

        }

    } else {

        setTimeout(() => {

            firstCard.textContent = "?";
            secondCard.textContent = "?";

            firstCard.classList.remove("revealed");
            secondCard.classList.remove("revealed");

            firstCard = null;
            secondCard = null;

            locked = false;

        }, 900);

    }

    updateMemoryResult();

}

function updateMemoryResult() {

    document.getElementById("memoryResult").textContent =
        "Paires trouvées : " + matchedPairs + " / 4";

}

document.getElementById("resetMemory").addEventListener("click", startMemory);


/* ==========================
   MOT MYSTÈRE
========================== */

const words = [
    { word: "JARDIN", hint: "Un endroit où poussent les fleurs." },
    { word: "SOLEIL", hint: "Il illumine nos journées." },
    { word: "FAMILLE", hint: "Les personnes qui nous sont chères." },
    { word: "MUSIQUE", hint: "On peut l'écouter ou la jouer." },
    { word: "BONHEUR", hint: "Un sentiment très agréable." },
    { word: "VOYAGE", hint: "Une belle occasion de découvrir le monde." },
    { word: "CUISINE", hint: "Un endroit où l'on prépare de bons repas." }
];

let currentWord = null;

function shuffleWord(word) {

    let letters = word.split("");

    for (let i = letters.length - 1; i > 0; i--) {

        const j = Math.floor(Math.random() * (i + 1));

        [letters[i], letters[j]] = [letters[j], letters[i]];

    }

    if (letters.join("") === word && word.length > 1) {
        [letters[0], letters[1]] = [letters[1], letters[0]];
    }

    return letters.join(" ");

}

function newWord() {

    const available = words.filter(w => w !== currentWord);

    currentWord = available[
        Math.floor(Math.random() * available.length)
    ];

    document.getElementById("scrambledWord").textContent =
        shuffleWord(currentWord.word);

    document.getElementById("wordInput").value = "";

    document.getElementById("wordResult").textContent =
        "Indice : " + currentWord.hint;

}

document.getElementById("checkWord").addEventListener("click", () => {

    const answer = document.getElementById("wordInput")
        .value.trim().toUpperCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "");

    if (!answer) {

        document.getElementById("wordResult").textContent =
            "Écrivez votre réponse avant de vérifier.";

        return;

    }

    if (answer === currentWord.word) {

        document.getElementById("wordResult").textContent =
            "Bravo ! Vous avez trouvé le bon mot ! 🌟";

    } else {

        document.getElementById("wordResult").textContent =
            "Essayez encore, vous allez y arriver !";

    }

});

document.getElementById("wordInput").addEventListener("keydown", event => {

    if (event.key === "Enter") {
        document.getElementById("checkWord").click();
    }

});

document.getElementById("nextWord").addEventListener("click", newWord);


/* ==========================
   DÉCOUVERTES
========================== */

const topics = {

    jardin: {
        title: "🌻 Le plaisir du jardinage",
        text: "Le jardinage est une belle occasion de découvrir les saisons, de prendre soin des plantes et d'observer la nature. Vous pouvez commencer par cultiver quelques herbes aromatiques, planter des fleurs ou simplement observer les oiseaux de votre jardin."
    },

    lecture: {
        title: "📚 Le plaisir de lire",
        text: "Un bon livre permet de voyager, de découvrir des personnages et de vivre de nouvelles aventures. Roman historique, policier, récit de voyage ou poésie : il existe une lecture pour chaque envie."
    },

    cuisine: {
        title: "🍰 Les plaisirs gourmands",
        text: "La cuisine est aussi un plaisir de partage. Pourquoi ne pas essayer une nouvelle recette, retrouver un plat de votre enfance ou transmettre une recette familiale ?"
    }

};

const modal = document.getElementById("discoveryModal");

document.querySelectorAll(".read-button").forEach(button => {

    button.addEventListener("click", () => {

        const topic = topics[button.dataset.topic];

        document.getElementById("modalTitle").textContent = topic.title;

        document.getElementById("modalText").textContent = topic.text;

        modal.hidden = false;

    });

});

document.getElementById("closeModal").addEventListener("click", () => {

    modal.hidden = true;

});

modal.addEventListener("click", event => {

    if (event.target === modal) {
        modal.hidden = true;
    }

});

document.addEventListener("keydown", event => {

    if (event.key === "Escape") {
        modal.hidden = true;
    }

});


/* ==========================
   BOÎTE À IDÉES
========================== */

const ideas = [

    {
        title: "Un souvenir heureux",
        text: "Écrivez trois souvenirs heureux de votre enfance."
    },

    {
        title: "Un peu de musique",
        text: "Écoutez une chanson que vous aimez et racontez pourquoi elle vous plaît."
    },

    {
        title: "Une lettre personnelle",
        text: "Écrivez quelques mots gentils à une personne qui compte pour vous."
    },

    {
        title: "Un voyage imaginaire",
        text: "Choisissez un pays que vous aimeriez visiter et découvrez sa culture."
    },

    {
        title: "Un moment de créativité",
        text: "Dessinez une fleur, un paysage ou un objet qui vous rappelle un beau souvenir."
    },

    {
        title: "Une recette familiale",
        text: "Notez une recette que vous aimez et qui vous rappelle de bons moments."
    },

    {
        title: "Le plaisir de découvrir",
        text: "Apprenez aujourd'hui trois mots dans une langue étrangère."
    },

    {
        title: "Une petite promenade",
        text: "Observez les détails autour de vous : les arbres, les oiseaux et les couleurs."
    },

    {
        title: "Un défi culturel",
        text: "Découvrez une œuvre d'art que vous ne connaissiez pas."
    }

];

document.getElementById("newIdea").addEventListener("click", () => {

    const random = Math.floor(Math.random() * ideas.length);

    document.getElementById("ideaTitle").textContent =
        ideas[random].title;

    document.getElementById("ideaText").textContent =
        ideas[random].text;

});


/* ==========================
   INITIALISATION
========================== */

showQuestion();
startMemory();
newWord();

console.log("🌷 Bienvenue sur Les Beaux Jours !");
