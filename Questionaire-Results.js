// Question and Options elements
let questionText = document.getElementById("questionText");
let opt1Btn = document.getElementById("labelA");
let opt2Btn = document.getElementById("labelB");
let opt3Btn = document.getElementById("labelC");
let opt4Btn = document.getElementById("labelD");

//Navigation buttons
let nextBtn = document.getElementById("nextBtn");
let prevBtn = document.getElementById("prevBtn");

// Results card and its buttons
let summary = document.getElementById("summary");
let scoreText = document.getElementById("scoreText");
let questionsBtn = document.getElementById("questionsBtn");
let okayBtn = document.getElementById("okayBtn");
let resultsBtn = document.getElementById("resultsBtn");

// The questions, this will be hand crafted. You don't need to know what happened
let questions = [];

// The topic picked on the Choose Topic page (Arma 3 if the page was opened directly)
let topicFile = sessionStorage.getItem("topicFile") || "Questionaire.json";

// The test screen
let test = document.getElementById("test");
let yourAnswer = JSON.parse(sessionStorage.getItem("yourAnswer")) || [];

// Disable options
let radios = document.querySelectorAll('input[name="options"]');
for (let i = 0; i < radios.length; i++) {
    radios[i].disabled = true;
}

currentQuestion = questions[0];

// Box colour for a question: green if right, dark red if wrong, plain if skipped
function boxClass(index) {
    let saved = yourAnswer[index];
    if (!saved) return "Question-Directive-Button";
    let pickedText = questions[index].options["abcd".indexOf(saved[1])];
    if (pickedText === questions[index].answer) return "Question-Directive-Button-Correct";
    return "Question-Directive-Button-Wrong";
}

// Question setter
function setQuestion(specifiedQuestion) {
    questionText.textContent = specifiedQuestion.question;
    opt1Btn.textContent = specifiedQuestion.options.slice(0, 1);
    opt2Btn.textContent = specifiedQuestion.options.slice(1, 2);
    opt3Btn.textContent = specifiedQuestion.options.slice(2, 3);
    opt4Btn.textContent = specifiedQuestion.options.slice(3, 4);

    let old = document.getElementsByClassName("Question-Directive-Button-Current");
    let picked = document.querySelector('input[name="options"]:checked');
    if (old.length > 0) {
        // "btn12" -> 12 -> slot 11; give the box we are leaving its right or wrong colour
        let oldIndex = parseInt(old[0].id.slice(3)) - 1;
        old[0].className = boxClass(oldIndex);
    }
    
    if (picked) picked.checked = false; // Uncheck the previously selected option
    let saved = yourAnswer[specifiedQuestion.questionNumber - 1];

    // Remove every highlight from all four options first
    let labels = [opt1Btn, opt2Btn, opt3Btn, opt4Btn];
    for (let i = 0; i < labels.length; i++) {
        labels[i].classList.remove("chosen", "chosen-wrong", "correct-answer");
    }

    // The label of the correct option: answer text -> position 0-3 -> "labelA".."labelD"
    let correctIndex = specifiedQuestion.options.indexOf(specifiedQuestion.answer);
    let correctLabel = document.getElementById("label" + "ABCD"[correctIndex]);

    if (saved) {
        // Tick the saved answer
        document.querySelector('input[name="options"][value="' + saved[1] + '"]').checked = true;
        let pickedLabel = document.getElementById("label" + saved[1].toUpperCase());

        if (pickedLabel === correctLabel) {
            pickedLabel.classList.add("chosen");            // right: green
        } else {
            pickedLabel.classList.add("chosen-wrong");      // wrong: red
            correctLabel.classList.add("correct-answer");   // and show the right one in green
        }
    } else {
        // Skipped: still show the right answer
        correctLabel.classList.add("correct-answer");
    }

    // Display of next or previous buttons
    if (specifiedQuestion.questionNumber === questions.length) {
        nextBtn.style.display = "none";
        prevBtn.style.display = "flex";
    } else if (specifiedQuestion.questionNumber === 1) {
        nextBtn.style.display = "flex";
        prevBtn.style.display = "none";
    }else {
        nextBtn.style.display = "flex";
        prevBtn.style.display = "flex";
    }

    document.getElementById("btn" + specifiedQuestion.questionNumber).className = "Question-Directive-Button-Current";
};

// Fill in the score, the box colours and question 1
function loadResults(data) {
    questions = data;

    // Colour every box straight away: right, wrong or skipped
    for (let i = 0; i < questions.length; i++) {
        document.getElementById("btn" + (i + 1)).className = boxClass(i);
    }

    // Count the correct answers and show the score
    let score = 0;
    for (let i = 0; i < questions.length; i++) {
        let saved = yourAnswer[i];
        if (!saved) continue;   // skipped question
        let pickedText = questions[i].options["abcd".indexOf(saved[1])];
        if (pickedText === questions[i].answer) score++;
    }
    scoreText.textContent = "You got " + score + " out of " + questions.length;

    currentQuestion = questions[0];
    setQuestion(currentQuestion);
}

// Use the questions exactly as the Test Screen shuffled them, so each saved letter
// points at the option that was really picked. Only load the file if they are missing.
let shuffledQuestions = JSON.parse(sessionStorage.getItem("questions"));
if (shuffledQuestions) {
    loadResults(shuffledQuestions);
} else {
    fetch(topicFile)
        .then(response => response.json())
        .then(loadResults)
        .catch(error => {
            questionText.textContent = "Could not load questions: " + error;
        });
}

function startQuiz() {
    currentQuestion = questions[0];
    overallTimer = 30 * questions.length;
    setQuestion(currentQuestion);
}
    
// The navigation
let navigation = [];
for (let i = 1; i <= 40; i++) {
    
    navigation.push(document.getElementById("btn" + i.toString()));
};

function randomQuestion() {
    return Math.floor(Math.random() * questions.length);
};

// Clicking a numbered box jumps to that question
for (let i = 0; i < navigation.length; i++) {
    navigation[i].addEventListener("click", function() {
        if (!questions[i]) return;   // questions not loaded yet

        currentQuestion = questions[i];
        setQuestion(currentQuestion);
    });
};

nextBtn.addEventListener("click", function() {
    if (currentQuestion.questionNumber < questions.length) {
        currentQuestion = questions[currentQuestion.questionNumber];
        setQuestion(currentQuestion);
    }
});

prevBtn.addEventListener("click", function() {
    if (currentQuestion.questionNumber > 1) {
        currentQuestion = questions[currentQuestion.questionNumber-2];
        setQuestion(currentQuestion);
    }
});

// Switch between the results card and the question review
function showResults() {
    test.style.display = "none";
    summary.style.display = "flex";
}

function showQuestions() {
    summary.style.display = "none";
    test.style.display = "flex";
}

questionsBtn.addEventListener("click", showQuestions);
resultsBtn.addEventListener("click", showResults);

// Okay goes back to choosing a topic
okayBtn.addEventListener("click", function() {
    window.location.href = "Questionaire-Choose-Topic.html";
});