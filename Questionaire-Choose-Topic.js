// Continue button and the line that shows an error
let continueBtn = document.getElementById("continueBtn");
let topicError = document.getElementById("topicError");

continueBtn.addEventListener("click", function() {
    let picked = document.querySelector('input[name="topic"]:checked');

    // Nothing chosen yet
    if (!picked) {
        topicError.textContent = "Please choose a topic first.";
        return;
    }

    // Remember the chosen topic for the next pages
    sessionStorage.setItem("topicFile", picked.value);          // e.g. "Questionaire.json"
    sessionStorage.setItem("topicName", picked.dataset.name);   // e.g. "Arma 3"

    // A new test starts with no answers and a fresh shuffle
    sessionStorage.removeItem("yourAnswer");
    sessionStorage.removeItem("questions");

    window.location.href = "Questionaire - Test Screen.html";
});

// Clear the error as soon as a topic is picked
let topics = document.querySelectorAll('input[name="topic"]');
for (let i = 0; i < topics.length; i++) {
    topics[i].addEventListener("change", function() {
        topicError.textContent = "";
    });
}
