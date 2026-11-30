// Question and Options elements
let questionText = document.getElementById("questionText");
let opt1Btn = document.getElementById("labelA");
let opt2Btn = document.getElementById("labelB");
let opt3Btn = document.getElementById("labelC");
let opt4Btn = document.getElementById("labelD");

//Navigation buttons
let nextBtn = document.getElementById("nextBtn");
let prevBtn = document.getElementById("prevBtn");
let submitBtn = document.getElementById("submitBtn");

// Array of each question
let yourAnswer = [];

// The questions, this will be hand crafted. You don't need to know what happened
let questions = [];

// The topic picked on the Choose Topic page (Arma 3 if the page was opened directly)
let topicFile = sessionStorage.getItem("topicFile") || "Questionaire.json";
let topicName = sessionStorage.getItem("topicName") || "Arma 3";
document.title = "Questionaire - " + topicName;

countdown = setInterval(function() {
        overallTimer--;
        timer.textContent = String(Math.floor(overallTimer / 60)).padStart(2, "0") + ":" + String(overallTimer % 60).padStart(2, "0");

        if (overallTimer <= 0) {
            alert("Time's up! The test will now be submitted.");
            submit();
        }
}, 1000);

// Put a list in random order (Fisher-Yates shuffle)
function shuffle(list) {
    for (let i = list.length - 1; i > 0; i--) {
        let j = Math.floor(Math.random() * (i + 1));   // a random position from 0 to i
        [list[i], list[j]] = [list[j], list[i]];        // swap the two items
    }
}

fetch(topicFile)
    .then(response => response.json())   // turn the file text into an array
    .then(data => {
        questions = data;

        // Mix up the four options of every question once, at the start of the test
        for (let i = 0; i < questions.length; i++) {
            shuffle(questions[i].options);
        }

        // Mix up the order of the questions too, then number them 1, 2, 3... in the new order
        // (Next, Previous and the saved answers all go by questionNumber)
        shuffle(questions);
        for (let i = 0; i < questions.length; i++) {
            questions[i].questionNumber = i + 1;
        }

        startQuiz();
    })
    .catch(error => {
        questionText.textContent = "Could not load questions: " + error;
    });

function startQuiz() {
    currentQuestion = questions[0];
    overallTimer = 30 * questions.length;
    setQuestion(currentQuestion);
}

currentQuestion = questions[0];

// Timer
let timer = document.getElementById("timer");

// Overall timer
let overallTimer = 30 * questions.length;
if (overallTimer < 30) {overallTimer = 30;}
timer.textContent = "20:00";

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
        if(picked) old[0].className = "Question-Directive-Button-Answered"; // Change the old button's class to "Answered"
        else {
            old[0].className = "Question-Directive-Button"; // Change back to unanswered
        } 
    }
    
    if (picked) picked.checked = false; // Uncheck the previously selected option
    let saved = yourAnswer[specifiedQuestion.questionNumber - 1];
    if (saved) {
        document.querySelector('input[name="options"][value="' + saved[1] + '"]').checked = true;
    }

    document.getElementById("btn" + specifiedQuestion.questionNumber).className = "Question-Directive-Button-Current";
};

function answer(str) {
    if (str != undefined) yourAnswer[currentQuestion.questionNumber - 1] = [currentQuestion.questionNumber, str];
};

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

        let picked = document.querySelector('input[name="options"]:checked');
        if (picked) answer(picked.value);   // save the current answer before leaving

        currentQuestion = questions[i];
        setQuestion(currentQuestion);

        nextBtn.style.display = "flex";     // in case you jumped away from Q40
        submitBtn.style.display = "none";
    });
}

nextBtn.addEventListener("click", function() {
    let picked = document.querySelector('input[name="options"]:checked');
    if(picked) answer (picked.value);

    if (currentQuestion.questionNumber < questions.length) {
        currentQuestion = questions[currentQuestion.questionNumber];
        setQuestion(currentQuestion);
    } else {
        // Submit for grading
        nextBtn.style.display = "none";
        submitBtn.style.display = "flex";
    }
});

prevBtn.addEventListener("click", function() {
    let picked = document.querySelector('input[name="options"]:checked');
    if(picked) answer (picked.value);

    if (questions[currentQuestion.questionNumber-2] !== null) {
        currentQuestion = questions[currentQuestion.questionNumber-2];
        setQuestion(currentQuestion);


        // Bring back next button regardless
        nextBtn.style.display = "flex";
        submitBtn.style.display = "none";
    }
});

submitBtn.addEventListener("click", function() {
    
    if ((yourAnswer.length + 1) >= questions.length) {
        if (overallTimer > 0) {
            let confirmation = confirm("Are you sure you want to submit? You still have time left.");
            if (confirmation) {
                submit();
            }
        }
    } else {
        if (overallTimer > 0) {
            let confirmation = confirm(`Are you sure you want to submit? You still have time and questions left. ${questions.length - yourAnswer.length} questions left!`);
            if (confirmation) {
                submit();
            }
        }
    }
}); 

function submit() {
    // answer(document.querySelector('input[name="options"]:checked').value);
    // let [num, letter] = yourAnswer[i];
    // let q = questions[num - 1];
    // if (q.options["abcd".indexOf(letter)] === q.answer) score++;
    // clearInterval(countdown); // Stop the timer

    // AI nonsense, I can understand nothing from here
    clearInterval(countdown); // stop the timer FIRST

    let picked = document.querySelector('input[name="options"]:checked');
    if (picked) answer(picked.value);

    let score = 0;
    for (let i = 0; i < yourAnswer.length; i++) {
        if (!yourAnswer[i]) continue;   // skipped question
        let [num, letter] = yourAnswer[i];
        let q = questions[num - 1];
        if (q.options["abcd".indexOf(letter)] === q.answer) score++;
    }

    questionText.textContent = "Finished! You scored " + score + " / " + questions.length;
    nextBtn.disabled = true;
    submitBtn.disabled = true;
    
    sessionStorage.setItem("yourAnswer", JSON.stringify(yourAnswer));
    sessionStorage.setItem("questions", JSON.stringify(questions));   // the shuffled order, so the letters still match
    window.location.href = "Questionaire - Results.html";
};
