
document.addEventListener('DOMContentLoaded', () => {
    const quizSection = document.getElementById('quizSection');
    const resultsSection = document.getElementById('resultsSection');
    const questionBox = document.getElementById('questionBox');
    const optionsBox = document.getElementById('optionsBox');
    const feedbackBox = document.getElementById('feedbackBox');
    const progress = document.getElementById('progress');
    const prevBtn = document.getElementById('prevBtn');
    const nextBtn = document.getElementById('nextBtn');
    const restartBtn = document.getElementById('restartBtn');
    const scoreBox = document.getElementById('scoreBox');
    const detailedResults = document.getElementById('detailedResults');
    const quizTitle = document.getElementById('quizTitle');

    let currentQuestions = [];
    let currentQuestionIndex = 0;
    let userAnswers = [];
    let day = 1;

    // Ստանալ URL պարամետրերը
    const urlParams = new URLSearchParams(window.location.search);
    day = parseInt(urlParams.get('day')) || 1;

    // Բեռնել հարցերը
    loadQuestions();

    async function loadQuestions() {
        try {
            const response = await fetch(`/quizzes/day${day}.json`);
            if (!response.ok) throw new Error('Հարցերը չեն գտնվել');
            
            currentQuestions = await response.json();
            quizTitle.textContent = `Linux Քվիզ - Օր ${day}`;
            startQuiz();
        } catch (error) {
            questionBox.textContent = 'Հարցերը չեն գտնվել։ Խնդրում ենք ստուգել օրը։';
            console.error('Error loading questions:', error);
        }
    }

    function startQuiz() {
        userAnswers = new Array(currentQuestions.length).fill(null);
        currentQuestionIndex = 0;
        showQuestion();
    }

    function showQuestion() {
        const question = currentQuestions[currentQuestionIndex];
        progress.textContent = `Հարց ${currentQuestionIndex + 1} / ${currentQuestions.length}`;
        questionBox.textContent = question.question;
        
        optionsBox.innerHTML = '';
        feedbackBox.style.display = 'none';
        
        question.options.forEach((option, index) => {
            const button = document.createElement('button');
            button.textContent = option;
            button.onclick = () => checkAnswer(index);
            
            // Եթե արդեն պատասխանված է, ցույց տալ վիճակը
            if (userAnswers[currentQuestionIndex] !== null) {
                if (index === question.correctAnswer) {
                    button.style.background = '#d4edda';
                    button.style.borderColor = '#28a745';
                    button.style.color = '#155724';
                } else if (index === userAnswers[currentQuestionIndex] && index !== question.correctAnswer) {
                    button.style.background = '#f8d7da';
                    button.style.borderColor = '#dc3545';
                    button.style.color = '#721c24';
                }
            }
            
            optionsBox.appendChild(button);
        });

        // Կառավարման կոճակներ
        prevBtn.style.display = currentQuestionIndex > 0 ? 'inline-block' : 'none';
        nextBtn.textContent = currentQuestionIndex === currentQuestions.length - 1 ? 'Ավարտել' : 'Հաջորդ';
    }

    function checkAnswer(selectedIndex) {
        const question = currentQuestions[currentQuestionIndex];
        userAnswers[currentQuestionIndex] = selectedIndex;
        
        if (selectedIndex === question.correctAnswer) {
            feedbackBox.textContent = 'Ճիշտ պատասխան ✅';
            feedbackBox.className = 'feedback correct';
        } else {
            feedbackBox.textContent = 'Սխալ պատասխան ❌';
            feedbackBox.className = 'feedback incorrect';
        }
        feedbackBox.style.display = 'block';
        
        // Կրկին ցույց տալ հարցը՝ ընդգծելով պատասխանները
        showQuestion();
    }

    prevBtn.onclick = () => {
        if (currentQuestionIndex > 0) {
            currentQuestionIndex--;
            showQuestion();
        }
    };

    nextBtn.onclick = () => {
        if (currentQuestionIndex < currentQuestions.length - 1) {
            currentQuestionIndex++;
            showQuestion();
        } else {
            showResults();
        }
    };

    function showResults() {
        let correctCount = 0;
        const resultsHTML = [];

        currentQuestions.forEach((question, index) => {
            const isCorrect = userAnswers[index] === question.correctAnswer;
            if (isCorrect) correctCount++;

            resultsHTML.push(`
                <div class="result-item ${isCorrect ? 'result-correct' : 'result-incorrect'}">
                    <p><strong>Հարց ${index + 1}:</strong> ${question.question}</p>
                    <p>Ձեր պատասխանը: ${question.options[userAnswers[index]]} ${isCorrect ? '✅' : '❌'}</p>
                    ${!isCorrect ? `<p>Ճիշտ պատասխանը: ${question.options[question.correctAnswer]}</p>` : ''}
                </div>
            `);
        });

        const score = (correctCount / currentQuestions.length) * 100;
        
        quizSection.style.display = 'none';
        resultsSection.style.display = 'block';
        
        scoreBox.innerHTML = `
            <h3>Ձեր գնահատականը՝ ${score.toFixed(1)}%</h3>
            <p>Ճիշտ պատասխաններ՝ ${correctCount} / ${currentQuestions.length}</p>
        `;

        detailedResults.innerHTML = resultsHTML.join('');
    }

    restartBtn.onclick = () => {
        resultsSection.style.display = 'none';
        quizSection.style.display = 'block';
        startQuiz();
    };
});