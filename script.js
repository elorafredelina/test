// --- Global Variables and Constants ---
const NUM_QUESTIONS = 5;
const PAGES = {
    start: 'start-page',
    setup: 'setup-page',
    taker: 'taker-page',
    result: 'result-page'
};
const STORAGE_KEY = 'friendQuizData';

// --- DOM Elements ---
const startPage = document.getElementById(PAGES.start);
const setupPage = document.getElementById(PAGES.setup);
const takerPage = document.getElementById(PAGES.taker);
const resultPage = document.getElementById(PAGES.result);
const startBtn = document.getElementById('start-quiz-btn');
const setupForm = document.getElementById('quiz-setup-form');
const generateLinkBtn = document.getElementById('generate-link-btn');
const submitQuizBtn = document.getElementById('submit-quiz-btn');
const shareLinkInput = document.getElementById('share-link-input');
const shareModal = document.getElementById('share-modal');

let quizData = null;

// --- Utility Functions ---

/**
 * Toggles visibility between the story pages.
 * @param {string} targetPageId - The ID of the page to show.
 */
function navigateTo(targetPageId) {
    [startPage, setupPage, takerPage, resultPage].forEach(page => {
        if (page.id === targetPageId) {
            page.classList.add('active');
            page.classList.remove('hidden');
        } else {
            page.classList.remove('active');
            page.classList.add('hidden');
        }
    });
}

/**
 * Generates the HTML form for the quiz creator (setup).
 */
function generateSetupForm() {
    let html = '';
    html += '<label for="creator-name">Your Name:</label>';
    html += '<input type="text" id="creator-name" required placeholder="e.g., Mia">';

    for (let i = 1; i <= NUM_QUESTIONS; i++) {
        html += `<div class="question-group" data-q-index="${i - 1}">
            <h4>Question ${i}:</h4>
            <input type="text" id="q${i}-text" placeholder="What is my favorite color?" required>
            
            <label>Options (A is the correct answer):</label>
            <input type="text" id="q${i}-optA" placeholder="Correct Answer" required>
            <input type="text" id="q${i}-optB" placeholder="Wrong Answer 1" required>
            <input type="text" id="q${i}-optC" placeholder="Wrong Answer 2" required>
        </div>`;
    }
    setupForm.innerHTML = html;
}

/**
 * Checks if all required inputs in the setup form are filled.
 */
function checkSetupValidity() {
    const inputs = setupForm.querySelectorAll('input[required]');
    let allFilled = true;
    inputs.forEach(input => {
        if (!input.value.trim()) {
            allFilled = false;
        }
    });
    generateLinkBtn.disabled = !allFilled;
}


// --- Logic for Quiz Creator (Setup) ---

/**
 * Collects quiz data from the setup form and saves it to Local Storage.
 */
function saveQuizData() {
    const creatorName = document.getElementById('creator-name').value.trim();
    if (!creatorName) return;

    const data = {
        name: creatorName,
        questions: []
    };

    for (let i = 1; i <= NUM_QUESTIONS; i++) {
        const questionText = document.getElementById(`q${i}-text`).value.trim();
        const optA = document.getElementById(`q${i}-optA`).value.trim();
        const optB = document.getElementById(`q${i}-optB`).value.trim();
        const optC = document.getElementById(`q${i}-optC`).value.trim();
        
        if (questionText && optA && optB && optC) {
            // Shuffle options for the taker
            const options = [
                { text: optA, isCorrect: true },
                { text: optB, isCorrect: false },
                { text: optC, isCorrect: false }
            ];
            
            // Simple Fisher-Yates shuffle
            for (let j = options.length - 1; j > 0; j--) {
                const k = Math.floor(Math.random() * (j + 1));
                [options[j], options[k]] = [options[k], options[j]];
            }
            
            data.questions.push({
                qText: questionText,
                options: options
            });
        }
    }

    if (data.questions.length === NUM_QUESTIONS) {
        // Save the JSON string as a URL-safe base64 string
        const jsonString = JSON.stringify(data);
        const encodedData = btoa(jsonString); 
        localStorage.setItem(STORAGE_KEY, encodedData);
        quizData = data;
        return encodedData;
    }
    return null;
}

/**
 * Opens the share modal with the generated link.
 */
function openShareModal() {
    const encodedData = saveQuizData();
    if (!encodedData) {
        alert("Please fill in all questions before sharing.");
        return;
    }
    
    // Construct the shareable link: current URL + '?quiz=' + encoded data
    const shareLink = `${window.location.origin}${window.location.pathname}?quiz=${encodedData}`;
    shareLinkInput.value = shareLink;
    shareModal.classList.remove('hidden');
}

// --- Logic for Quiz Taker ---

/**
 * Generates the HTML for the quiz taker page based on the loaded data.
 */
function generateTakerQuiz() {
    if (!quizData) return;

    document.getElementById('quiz-creator-name').textContent = `Quiz by ${quizData.name}`;
    const quizTakerContainer = document.getElementById('quiz-taker-questions');
    let html = '';

    quizData.questions.forEach((q, index) => {
        html += `<div class="question-group">
            <h4>${index + 1}. ${q.qText}</h4>`;

        q.options.forEach((opt, optIndex) => {
            const id = `q${index}-opt${optIndex}`;
            html += `<input type="radio" name="question-${index}" id="${id}" value="${opt.isCorrect ? 'true' : 'false'}" required>`;
            html += `<label for="${id}" class="quiz-option">${opt.text}</label>`;
        });
        html += `</div>`;
    });

    quizTakerContainer.innerHTML = html;
}

/**
 * Calculates the friend score and navigates to the result page.
 */
function calculateScore() {
    let score = 0;
    let totalQuestions = quizData.questions.length;

    for (let i = 0; i < totalQuestions; i++) {
        const selectedOption = document.querySelector(`input[name="question-${i}"]:checked`);
        if (selectedOption && selectedOption.value === 'true') {
            score++;
        }
    }

    // Display result
    document.getElementById('final-score').textContent = `${score}/${totalQuestions}`;
    let message = '';
    
    const percentage = (score / totalQuestions) * 100;

    if (percentage === 100) {
        message = `Perfect score! You are truly best friends! 💯`;
    } else if (percentage >= 80) {
        message = `Excellent job! You know them extremely well. 🌟`;
    } else if (percentage >= 50) {
        message = `Good effort! You know the basics, keep hanging out! 😉`;
    } else {
        message = `Oh no! Time to catch up! Ask them about themselves! 😅`;
    }

    document.getElementById('score-message').textContent = message;
    navigateTo(PAGES.result);
}

// --- Event Handlers ---

startBtn.addEventListener('click', () => {
    generateSetupForm();
    navigateTo(PAGES.setup);
});

setupForm.addEventListener('input', checkSetupValidity);

generateLinkBtn.addEventListener('click', openShareModal);

submitQuizBtn.addEventListener('click', calculateScore);

// --- Modal Functions ---
function closeModal() {
    shareModal.classList.add('hidden');
}

function copyLink() {
    shareLinkInput.select();
    document.execCommand('copy');
    alert('Link copied to clipboard! Share it now.');
}

// --- Initialization and URL Handling ---

/**
 * Main function to determine the initial page based on the URL.
 */
function init() {
    const urlParams = new URLSearchParams(window.location.search);
    const encodedQuiz = urlParams.get('quiz');

    if (encodedQuiz) {
        // Mode Quiz Taker
        try {
            // Decode the base64 data back to JSON
            const jsonString = atob(encodedQuiz);
            quizData = JSON.parse(jsonString);
            
            if (quizData && quizData.questions && quizData.questions.length === NUM_QUESTIONS) {
                generateTakerQuiz();
                navigateTo(PAGES.taker);
                return;
            }
        } catch (e) {
            console.error("Invalid quiz data in URL:", e);
            alert("The quiz link is invalid or corrupted.");
            // Fallback to start page
        }
    }
    
    // Default: Mode Quiz Creator / Start Page
    navigateTo(PAGES.start);
}

document.addEventListener('DOMContentLoaded', init);