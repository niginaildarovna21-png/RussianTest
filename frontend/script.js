// ============================================
// АДРЕС API-СЕРВЕРА
// ============================================
const API_URL = 'https://russiantest.onrender.com';


// ============================================
// ПРИМЕНЕНИЕ СОХРАНЁННЫХ НАСТРОЕК
// ============================================
(function applySavedSettings() {
    const savedTheme = localStorage.getItem('theme') || 'light';
    const savedCustomColor = localStorage.getItem('customColor') || '';

    document.body.setAttribute('data-theme', savedTheme);

    if (savedCustomColor) {
        document.body.style.setProperty('--accent-color', savedCustomColor);
        document.body.style.setProperty('--text-color', savedCustomColor);
    }

    if (document.querySelector('.settings-card')) {
        const activeTheme = document.querySelector('[data-theme-value="' + savedTheme + '"]');
        if (activeTheme) activeTheme.classList.add('active');
    }
})();


// ============================================
// ПОКАЗ ИМЕНИ
// ============================================
(function showUserName() {
    const userNameEl = document.getElementById('userName');
    const savedName = localStorage.getItem('userName');
    if (userNameEl && savedName) {
        userNameEl.textContent = savedName;
    }
})();


// ============================================
// ПОКАЗ СОХРАНЁННОГО ЦВЕТА В ПРЕВЬЮ
// ============================================
(function showSavedColorPreview() {
    const previewDot = document.getElementById('colorPreviewDot');
    if (!previewDot) return;

    const savedColor = localStorage.getItem('customColor');
    if (savedColor) {
        previewDot.style.background = savedColor;
    }
})();


// ============================================
// ПОДСВЕТКА АКТИВНОЙ СТРАНИЦЫ В ШАПКЕ
// ============================================
(function highlightActivePage() {
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    const navLinks = document.querySelectorAll('.app-header .nav-link');

    navLinks.forEach(function (link) {
        const linkHref = link.getAttribute('href');
        if (linkHref === currentPage) {
            link.classList.add('active');
        }
    });
})();


// ============================================
// ВЫХОД
// ============================================
function logout() {
    localStorage.removeItem('userName');
    localStorage.removeItem('userEmail');
    localStorage.removeItem('userId');
    localStorage.removeItem('userClass');
    localStorage.removeItem('userRole');
    localStorage.removeItem('justLoggedIn');
    window.location.href = 'index.html';
}


// ============================================
// ФОРМА ВХОДА
// ============================================
const loginForm = document.getElementById('loginForm');

if (loginForm) {
    loginForm.addEventListener('submit', async function (event) {
        event.preventDefault();

        const email = document.getElementById('loginName').value.trim().toLowerCase();
        const password = document.getElementById('loginPassword').value.trim();

        if (!email || !email.includes('@')) {
            alert('Введите корректный email');
            return;
        }
        if (!password || password.length < 4) {
            alert('Пароль должен быть минимум 4 символа');
            return;
        }

        try {
            const response = await fetch(API_URL + '/api/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email: email, password: password })
            });

            if (response.ok) {
                const data = await response.json();
                localStorage.setItem('userName', data.user.name);
                localStorage.setItem('userEmail', data.user.email);
                localStorage.setItem('userId', data.user.id);
                localStorage.setItem('userClass', data.user.class_name || '');
                localStorage.setItem('userRole', data.user.role || 'student');
                localStorage.setItem('justLoggedIn', 'true');
                window.location.href = 'main.html';
            } else {
                const error = await response.json();
                alert(error.detail || 'Ошибка входа');
            }
        } catch (error) {
            console.error('Ошибка:', error);
            alert('Не удалось связаться с сервером.');
        }
    });
}


// ============================================
// ФОРМА РЕГИСТРАЦИИ
// ============================================
const registerForm = document.getElementById('registerForm');

if (registerForm) {
    registerForm.addEventListener('submit', async function (event) {
        event.preventDefault();

        const name = document.getElementById('registerName').value.trim();
        const email = document.getElementById('registerEmail').value.trim().toLowerCase();
        const password = document.getElementById('registerPassword').value.trim();
        const className = document.getElementById('registerClass').value;

        if (!name || name.length < 2) {
            alert('Введите имя (минимум 2 символа)');
            return;
        }
        if (!email || !email.includes('@') || !email.includes('.')) {
            alert('Введите корректный email');
            return;
        }
        if (!password || password.length < 4) {
            alert('Пароль должен быть минимум 4 символа');
            return;
        }
        if (!className) {
            alert('Выберите класс');
            return;
        }

        try {
            const response = await fetch(API_URL + '/api/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    name: name,
                    email: email,
                    password: password,
                    class_name: className
                })
            });

            if (response.ok) {
                const data = await response.json();
                localStorage.setItem('userName', data.user.name);
                localStorage.setItem('userEmail', data.user.email);
                localStorage.setItem('userId', data.user.id);
                localStorage.setItem('userClass', data.user.class_name || '');
                localStorage.setItem('userRole', data.user.role || 'student');
                localStorage.setItem('justLoggedIn', 'true');
                window.location.href = 'main.html';
            } else {
                const error = await response.json();
                alert(error.detail || 'Ошибка регистрации');
            }
        } catch (error) {
            console.error('Ошибка:', error);
            alert('Не удалось связаться с сервером.');
        }
    });
}


// ============================================
// ГЛАВНАЯ СТРАНИЦА
// ============================================
const welcomeTitle = document.getElementById('welcomeTitle');

if (welcomeTitle) {
    const userId = localStorage.getItem('userId');
    const savedName = localStorage.getItem('userName');

    if (!savedName) {
        window.location.href = 'index.html';
    } else {
        const justLoggedIn = localStorage.getItem('justLoggedIn');

        if (justLoggedIn === 'true') {
            welcomeTitle.textContent = 'Здравствуйте, ' + savedName + '!';
            localStorage.removeItem('justLoggedIn');
        } else {
            welcomeTitle.textContent = 'Тесты по русскому языку';
        }
    }
}


// ============================================
// СТРАНИЦА ТЕСТА
// ============================================
const selectScreen = document.getElementById('selectScreen');

if (selectScreen) {
    const savedName = localStorage.getItem('userName');
    const userId = localStorage.getItem('userId');

    if (!savedName) {
        window.location.href = 'index.html';
    } else {
        const classSelect = document.getElementById('classSelect');
        const sectionSelect = document.getElementById('sectionSelect');
        const subsectionBox = document.getElementById('subsectionBox');
        const subsectionSelect = document.getElementById('subsectionSelect');
        const startTestBtn = document.getElementById('startTestBtn');
        const testScreen = document.getElementById('testScreen');
        const resultScreen = document.getElementById('resultScreen');
        const questionsContainer = document.getElementById('questionsContainer');
        const testInfo = document.getElementById('testInfo');
        const checkBtn = document.getElementById('checkBtn');
        const cancelBtn = document.getElementById('cancelBtn');
        const pauseBtn = document.getElementById('pauseBtn');
        const resumeBtn = document.getElementById('resumeBtn');
        const pauseOverlay = document.getElementById('pauseOverlay');
        const timerEl = document.getElementById('timer');

        let currentQuestions = [];
        let userAnswers = [];
        let timerInterval = null;
        let startTime = null;
        let isPaused = false;
        let pauseStartTime = null;
        let savedScrollPosition = 0;

        (async function loadClassesAndSections() {
            const userRole = localStorage.getItem('userRole') || 'student';
            const userClass = localStorage.getItem('userClass') || '';

            try {
                const response = await fetch(API_URL + '/api/classes');
                const allClasses = await response.json();

                let classesToShow = allClasses;

                if (userRole !== 'admin' && userClass) {
                    classesToShow = allClasses.filter(function (c) {
                        return c.name === userClass;
                    });
                }

                if (classesToShow.length === 0) {
                    sectionSelect.innerHTML = '<option value="">Нет доступных классов</option>';
                    return;
                }

                const selectedClass = classesToShow[0];
                classSelect.innerHTML = '<option value="' + selectedClass.id + '">' + selectedClass.name + '</option>';
                classSelect.value = selectedClass.id;

                const sectionsResponse = await fetch(API_URL + '/api/classes/' + selectedClass.id + '/sections');
                const sections = await sectionsResponse.json();

                if (sections.length === 0) {
                    sectionSelect.innerHTML = '<option value="">Нет разделов</option>';
                } else {
                    sectionSelect.innerHTML = '<option value="">—</option>' +
                        sections.map(function (s) { return '<option value="' + s.id + '">' + s.name + '</option>'; }).join('');
                    sectionSelect.disabled = false;
                }
            } catch (error) {
                console.error('Ошибка загрузки:', error);
                sectionSelect.innerHTML = '<option value="">Ошибка загрузки</option>';
            }
        })();

        sectionSelect.addEventListener('change', async function () {
            const sectionId = this.value;

            if (!sectionId) {
                startTestBtn.disabled = true;
                subsectionBox.style.display = 'none';
            } else {
                try {
                    const response = await fetch(API_URL + '/api/sections/' + sectionId + '/subsections');
                    const subsections = await response.json();

                    if (subsections.length > 0) {
                        subsectionBox.style.display = 'flex';
                        subsectionSelect.innerHTML = '<option value="">—</option>' +
                            subsections.map(function (s) { return '<option value="' + s.id + '">' + s.name + '</option>'; }).join('');
                        startTestBtn.disabled = true;
                    } else {
                        subsectionBox.style.display = 'none';
                        startTestBtn.disabled = false;
                    }
                } catch (error) {
                    console.error('Ошибка загрузки подразделов:', error);
                    subsectionBox.style.display = 'none';
                    startTestBtn.disabled = false;
                }
            }
        });

        subsectionSelect.addEventListener('change', function () {
            startTestBtn.disabled = !this.value;
        });

        startTestBtn.addEventListener('click', async function () {
            const sectionId = sectionSelect.value;
            const subsectionId = subsectionSelect.value;
            const classText = classSelect.options[classSelect.selectedIndex].text;
            const sectionText = sectionSelect.options[sectionSelect.selectedIndex].text;

            if (!sectionId) return;

            let url = API_URL + '/api/questions?section_id=' + sectionId + '&limit=10';
            if (subsectionId) {
                url += '&subsection_id=' + subsectionId;
            }

            try {
                const response = await fetch(url);
                currentQuestions = await response.json();

                if (currentQuestions.length === 0) {
                    alert('В этом разделе нет вопросов');
                } else {
                    userAnswers = new Array(currentQuestions.length).fill(null);
                    selectScreen.style.display = 'none';
                    testScreen.style.display = 'block';

                    let testInfoText = classText + ' → ' + sectionText;
                    if (subsectionId) {
                        const subsectionText = subsectionSelect.options[subsectionSelect.selectedIndex].text;
                        testInfoText += ' → ' + subsectionText;
                    }
                    testInfo.textContent = testInfoText;

                    renderQuestions(currentQuestions);
                    startTimer();
                }
            } catch (error) {
                console.error(error);
                alert('Не удалось загрузить вопросы');
            }
        });

        function renderQuestions(questions) {
            let html = '';
            questions.forEach(function (q, idx) {
                let optionsHtml = '';
                q.options.forEach(function (opt, optIdx) {
                    optionsHtml += '<div class="option">' +
                        '<input type="radio" name="q' + idx + '" value="' + optIdx + '" id="q' + idx + '_' + optIdx + '">' +
                        '<label for="q' + idx + '_' + optIdx + '">' + (optIdx + 1) + '. ' + opt + '</label>' +
                        '</div>';
                });

                html += '<div class="question-card">' +
                    '<span class="q-num">Вопрос ' + (idx + 1) + '</span>' +
                    '<div class="question-text">' + q.question_text + '</div>' +
                    '<div class="options">' + optionsHtml + '</div>' +
                    '</div>';
            });

            questionsContainer.innerHTML = html;

            document.querySelectorAll('.option input[type="radio"]').forEach(function (radio) {
                radio.addEventListener('change', function () {
                    const qIdx = parseInt(this.name.replace('q', ''));
                    userAnswers[qIdx] = parseInt(this.value);
                });
            });
        }

        function startTimer() {
            startTime = Date.now();
            timerInterval = setInterval(function () {
                if (isPaused) return;
                const elapsed = Math.floor((Date.now() - startTime) / 1000);
                const min = String(Math.floor(elapsed / 60)).padStart(2, '0');
                const sec = String(elapsed % 60).padStart(2, '0');
                timerEl.textContent = min + ':' + sec;
            }, 1000);
        }

        pauseBtn.addEventListener('click', function () {
            if (isPaused) return;

            isPaused = true;
            pauseStartTime = Date.now();
            savedScrollPosition = window.scrollY;

            questionsContainer.style.display = 'none';
            pauseOverlay.style.display = 'block';

            checkBtn.style.display = 'none';
            pauseBtn.style.display = 'none';
            resumeBtn.style.display = 'inline-block';
        });

        resumeBtn.addEventListener('click', function () {
            if (!isPaused) return;

            const pauseDuration = Date.now() - pauseStartTime;
            startTime += pauseDuration;

            isPaused = false;

            questionsContainer.style.display = 'flex';
            pauseOverlay.style.display = 'none';

            checkBtn.style.display = 'inline-block';
            pauseBtn.style.display = 'inline-block';
            resumeBtn.style.display = 'none';

            window.scrollTo({
                top: savedScrollPosition,
                behavior: 'smooth'
            });
        });

        cancelBtn.addEventListener('click', function () {
            if (confirm('Отменить тест?')) {
                if (timerInterval) clearInterval(timerInterval);
                isPaused = false;
                testScreen.style.display = 'none';
                resultScreen.style.display = 'none';
                selectScreen.style.display = 'block';
                timerEl.textContent = '00:00';
                startTestBtn.disabled = true;
                sectionSelect.value = '';
                subsectionSelect.value = '';
                subsectionBox.style.display = 'none';
                questionsContainer.style.display = 'flex';
                pauseOverlay.style.display = 'none';
                checkBtn.style.display = 'inline-block';
                pauseBtn.style.display = 'inline-block';
                resumeBtn.style.display = 'none';
            }
        });

        checkBtn.addEventListener('click', async function () {
            const unanswered = [];
            userAnswers.forEach(function (ans, idx) {
                if (ans === null) unanswered.push(idx + 1);
            });

            if (unanswered.length > 0) {
                alert('Вы не ответили на вопросы: ' + unanswered.join(', '));
                return;
            }

            if (isPaused) {
                const pauseDuration = Date.now() - pauseStartTime;
                startTime += pauseDuration;
                isPaused = false;
            }

            if (timerInterval) clearInterval(timerInterval);

            let correct = 0;
            currentQuestions.forEach(function (q, idx) {
                if (userAnswers[idx] === q.correct_option) correct++;
            });

            const total = currentQuestions.length;
            const percent = Math.round(correct / total * 100);

            let grade = 2, gradeText = 'Неудовлетворительно';
            if (percent >= 80) { grade = 5; gradeText = 'Отлично'; }
            else if (percent >= 60) { grade = 4; gradeText = 'Хорошо'; }
            else if (percent >= 40) { grade = 3; gradeText = 'Удовлетворительно'; }

            const elapsed = Math.floor((Date.now() - startTime) / 1000);
            const min = String(Math.floor(elapsed / 60)).padStart(2, '0');
            const sec = String(elapsed % 60).padStart(2, '0');
            const timeSpent = min + ':' + sec;

            let details = '';
            currentQuestions.forEach(function (q, idx) {
                const userAns = q.options[userAnswers[idx]];
                const correctAns = q.options[q.correct_option];
                if (userAnswers[idx] === q.correct_option) {
                    details += '\n[+] Вопрос ' + (idx + 1) + ': ' + q.question_text + '\n    Ответ: ' + userAns;
                } else {
                    details += '\n[-] Вопрос ' + (idx + 1) + ': ' + q.question_text +
                        '\n    Ваш ответ: ' + userAns +
                        '\n    Правильный ответ: ' + correctAns;
                }
            });

            try {
                await fetch(API_URL + '/api/save_result', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        user_id: parseInt(userId),
                        class_name: classSelect.options[classSelect.selectedIndex].text,
                        section_name: sectionSelect.options[sectionSelect.selectedIndex].text,
                        correct: correct,
                        total: total,
                        percent: percent,
                        grade: grade,
                        grade_text: gradeText,
                        time_spent: timeSpent,
                        details: details
                    })
                });
            } catch (error) {
                console.error('Ошибка сохранения:', error);
            }

            showResultScreen(correct, total, percent, grade, gradeText, timeSpent);
        });

        function showResultScreen(correct, total, percent, grade, gradeText, timeSpent) {
            testScreen.style.display = 'none';
            resultScreen.style.display = 'block';

            const gradeEl = document.getElementById('resultBigGrade');
            gradeEl.textContent = grade;
            gradeEl.className = 'result-big-grade grade-' + grade;

            document.getElementById('resultBigText').textContent = gradeText;
            document.getElementById('resultBigPercent').textContent = percent + '%';
            document.getElementById('resultCorrectCount').textContent = correct + ' из ' + total;
            document.getElementById('resultTime').textContent = timeSpent;

            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    }
}


// ============================================
// СТРАНИЦА РЕЗУЛЬТАТОВ
// ============================================
const resultsContainer = document.getElementById('resultsContainer');

if (resultsContainer) {
    const userId = localStorage.getItem('userId');

    if (!userId) {
        window.location.href = 'index.html';
    } else {
        (async function loadResults() {
            try {
                const response = await fetch(API_URL + '/api/results?user_id=' + userId);
                const results = await response.json();

                if (results.length === 0) {
                    resultsContainer.innerHTML =
                        '<div class="empty-results">' +
                        '<div>Вы ещё не проходили ни одного теста</div>' +
                        '<div style="margin-top: 20px;"><a href="test.html" class="main-btn primary" style="display: inline-block; padding: 15px 30px; text-decoration: none;">Пройти первый тест</a></div>' +
                        '</div>';
                } else {
                    let html = '';
                    results.forEach(function (r, index) {
                        html += '<div class="result-card">' +
                            '<div class="result-card-header">' +
                            '<div class="result-info">' +
                            '<div class="result-title">' + r.class_name + ' → ' + r.section_name + '</div>' +
                            '<div class="result-meta">' +
                            '<span>' + (r.created_at || '') + '</span>' +
                            '<span>' + (r.time_spent || '00:00') + '</span>' +
                            '<span>' + r.correct + ' из ' + r.total + '</span>' +
                            '</div>' +
                            '</div>' +
                            '<div class="result-score">' +
                            '<div class="result-grade grade-' + r.grade + '">' + r.grade + ' / 5</div>' +
                            '<div class="result-percent">' + r.percent + '% · ' + r.grade_text + '</div>' +
                            '</div>' +
                            '<button class="result-toggle-btn" onclick="toggleResultDetails(' + index + ')">Подробнее</button>' +
                            '</div>' +
                            '<div class="result-details-list" id="details-' + index + '">' +
                            parseDetails(r.details) +
                            '</div>' +
                            '</div>';
                    });
                    resultsContainer.innerHTML = html;
                }
            } catch (error) {
                console.error('Ошибка загрузки результатов:', error);
                resultsContainer.innerHTML = '<div class="empty-results">Ошибка загрузки.</div>';
            }
        })();
    }
}


function parseDetails(detailsText) {
    if (!detailsText) return '<div style="color: var(--text-muted); font-size: 13px;">Детали не сохранены</div>';

    const lines = detailsText.split('\n').filter(function (line) { return line.trim(); });
    let html = '';
    let currentQuestion = null;
    let questionIndex = 0;

    lines.forEach(function (line) {
        const trimmed = line.trim();

        if (trimmed.startsWith('[+]') || trimmed.startsWith('[-]')) {
            if (currentQuestion) {
                html += renderQuestion(currentQuestion, questionIndex);
                questionIndex++;
            }

            const isCorrect = trimmed.startsWith('[+]');
            const text = trimmed.replace(/^\[\+\]\s*/, '').replace(/^\[-\]\s*/, '');

            currentQuestion = {
                correct: isCorrect,
                questionText: text,
                userAnswer: null,
                correctAnswer: null
            };
        }
        else if (trimmed.startsWith('Ответ:') && currentQuestion) {
            currentQuestion.userAnswer = trimmed.replace('Ответ:', '').trim();
        }
        else if (trimmed.startsWith('Ваш ответ:') && currentQuestion) {
            currentQuestion.userAnswer = trimmed.replace('Ваш ответ:', '').trim();
        }
        else if (trimmed.startsWith('Правильный ответ:') && currentQuestion) {
            currentQuestion.correctAnswer = trimmed.replace('Правильный ответ:', '').trim();
        }
    });

    if (currentQuestion) {
        html += renderQuestion(currentQuestion, questionIndex);
    }

    return html || '<div style="color: var(--text-muted); font-size: 13px;">Не удалось разобрать детали</div>';
}


function renderQuestion(q, idx) {
    const correctClass = q.correct ? 'correct' : 'wrong';
    const number = idx + 1;

    let html = '<div class="detail-question ' + correctClass + '">';
    html += '<div class="detail-question-circle">' + number + '</div>';
    html += '<div class="detail-question-body">';

    html += '<div class="detail-question-status">' + (q.correct ? 'Верно' : 'Неверно') + '</div>';
    html += '<div class="detail-question-text">' + q.questionText + '</div>';

    if (q.correct) {
        html += '<div class="detail-answer-row">' +
            '<span class="detail-answer-label">Ответ:</span>' +
            '<span class="detail-answer-value correct-answer">' + (q.userAnswer || '') + '</span>' +
            '</div>';
    } else {
        html += '<div class="detail-answer-row">' +
            '<span class="detail-answer-label">Ваш ответ:</span>' +
            '<span class="detail-answer-value wrong-answer">' + (q.userAnswer || '') + '</span>' +
            '</div>';
        html += '<div class="detail-answer-row">' +
            '<span class="detail-answer-label">Правильный:</span>' +
            '<span class="detail-answer-value correct-answer">' + (q.correctAnswer || '') + '</span>' +
            '</div>';
    }

    html += '</div>';
    html += '</div>';
    return html;
}


function toggleResultDetails(index) {
    const detailsEl = document.getElementById('details-' + index);
    const button = event.target;

    if (detailsEl.classList.contains('open')) {
        detailsEl.classList.remove('open');
        button.textContent = 'Подробнее';
    } else {
        detailsEl.classList.add('open');
        button.textContent = 'Свернуть';
    }
}


// ============================================
// СТРАНИЦА ПРОФИЛЯ
// ============================================
const profileName = document.getElementById('profileName');

if (profileName) {
    const savedName = localStorage.getItem('userName');
    const savedEmail = localStorage.getItem('userEmail');
    const userId = localStorage.getItem('userId');

    if (!userId) {
        window.location.href = 'index.html';
    } else {
        profileName.textContent = savedName || 'Пользователь';
        document.getElementById('profileEmail').textContent = savedEmail || '';

        const userRole = localStorage.getItem('userRole') || 'student';
        if (userRole === 'admin') {
            const adminBtn = document.getElementById('adminPanelBtn');
            if (adminBtn) {
                adminBtn.style.display = 'inline-block';
            }
        }

        (async function loadStats() {
            try {
                const response = await fetch(API_URL + '/api/results?user_id=' + userId);
                const results = await response.json();
                const total = results.length;
                document.getElementById('statTotal').textContent = total;

                if (total > 0) {
                    const avgPercent = Math.round(
                        results.reduce(function (sum, r) { return sum + r.percent; }, 0) / total
                    );
                    const avgGrade = (
                        results.reduce(function (sum, r) { return sum + r.grade; }, 0) / total
                    ).toFixed(1);
                    document.getElementById('statAvgPercent').textContent = avgPercent + '%';
                    document.getElementById('statAvgGrade').textContent = avgGrade;
                } else {
                    document.getElementById('statAvgPercent').textContent = '—';
                    document.getElementById('statAvgGrade').textContent = '—';
                }
            } catch (error) {
                console.error('Ошибка загрузки статистики:', error);
            }
        })();
    }
}


// ============================================
// ИЗМЕНЕНИЕ ИМЕНИ
// ============================================
function openChangeNameModal() {
    const modal = document.getElementById('changeNameModal');
    const input = document.getElementById('newNameInput');
    const error = document.getElementById('changeNameError');
    const currentName = localStorage.getItem('userName') || '';

    input.value = currentName;
    error.style.display = 'none';
    modal.style.display = 'flex';
    input.focus();
    input.select();
}

function closeChangeNameModal() {
    document.getElementById('changeNameModal').style.display = 'none';
}

async function saveNewName() {
    const userId = localStorage.getItem('userId');
    const newName = document.getElementById('newNameInput').value.trim();
    const errorEl = document.getElementById('changeNameError');

    if (!newName || newName.length < 2) {
        errorEl.textContent = 'Имя должно быть минимум 2 символа';
        errorEl.style.display = 'block';
        return;
    }

    if (newName.length > 100) {
        errorEl.textContent = 'Имя слишком длинное';
        errorEl.style.display = 'block';
        return;
    }

    try {
        const response = await fetch(API_URL + '/api/update_name', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ user_id: parseInt(userId), new_name: newName })
        });

        if (response.ok) {
            const data = await response.json();
            localStorage.setItem('userName', data.user.name);
            document.getElementById('profileName').textContent = data.user.name;
            document.getElementById('userName').textContent = data.user.name;
            closeChangeNameModal();
            alert('Имя успешно изменено!');
        } else {
            const error = await response.json();
            errorEl.textContent = error.detail || 'Ошибка сохранения';
            errorEl.style.display = 'block';
        }
    } catch (error) {
        console.error('Ошибка:', error);
        errorEl.textContent = 'Не удалось связаться с сервером';
        errorEl.style.display = 'block';
    }
}


// ============================================
// ИЗМЕНЕНИЕ ПАРОЛЯ
// ============================================
function openChangePasswordModal() {
    const modal = document.getElementById('changePasswordModal');
    const currentInput = document.getElementById('currentPasswordInput');
    const newInput = document.getElementById('newPasswordInput');
    const confirmInput = document.getElementById('confirmPasswordInput');
    const error = document.getElementById('changePasswordError');

    currentInput.value = '';
    newInput.value = '';
    confirmInput.value = '';
    error.style.display = 'none';
    modal.style.display = 'flex';
    currentInput.focus();
}

function closeChangePasswordModal() {
    document.getElementById('changePasswordModal').style.display = 'none';
}

async function saveNewPassword() {
    const userId = localStorage.getItem('userId');
    const currentPassword = document.getElementById('currentPasswordInput').value;
    const newPassword = document.getElementById('newPasswordInput').value;
    const confirmPassword = document.getElementById('confirmPasswordInput').value;
    const errorEl = document.getElementById('changePasswordError');

    if (!currentPassword) {
        errorEl.textContent = 'Введите текущий пароль';
        errorEl.style.display = 'block';
        return;
    }

    if (!newPassword || newPassword.length < 4) {
        errorEl.textContent = 'Новый пароль должен быть минимум 4 символа';
        errorEl.style.display = 'block';
        return;
    }

    if (newPassword !== confirmPassword) {
        errorEl.textContent = 'Пароли не совпадают';
        errorEl.style.display = 'block';
        return;
    }

    try {
        const response = await fetch(API_URL + '/api/update_password', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                user_id: parseInt(userId),
                current_password: currentPassword,
                new_password: newPassword
            })
        });

        if (response.ok) {
            closeChangePasswordModal();
            alert('Пароль успешно изменён!');
        } else {
            const error = await response.json();
            errorEl.textContent = error.detail || 'Ошибка сохранения';
            errorEl.style.display = 'block';
        }
    } catch (error) {
        console.error('Ошибка:', error);
        errorEl.textContent = 'Не удалось связаться с сервером';
        errorEl.style.display = 'block';
    }
}


// ============================================
// УЧИТЕЛЬСКАЯ ПАНЕЛЬ
// ============================================
const adminContainer = document.getElementById('adminContainer');

if (adminContainer) {
    const userRole = localStorage.getItem('userRole') || 'student';

    if (userRole !== 'admin') {
        window.location.href = 'main.html';
    } else {
        window.adminAllResults = [];

        (async function loadAdminData() {
            try {
                const response = await fetch(API_URL + '/api/results');
                window.adminAllResults = await response.json();
                renderAdminPanel(window.adminAllResults);
            } catch (error) {
                console.error('Ошибка загрузки:', error);
                adminContainer.innerHTML = '<div class="empty-results">Ошибка загрузки данных</div>';
            }
        })();
    }
}


function renderAdminPanel(allResults) {
    const container = document.getElementById('adminContainer');
    if (!container) return;

    const users = {};
    allResults.forEach(function (r) {
        const key = r.user_email;
        if (!users[key]) {
            users[key] = {
                name: r.user_name,
                email: r.user_email,
                results: []
            };
        }
        users[key].results.push(r);
    });

    const userList = Object.values(users);

    const totalUsers = userList.length;
    const totalResults = allResults.length;
    let avgPercent = 0;

    if (totalResults > 0) {
        const sum = allResults.reduce(function (s, r) { return s + r.percent; }, 0);
        avgPercent = Math.round(sum / totalResults);
    }

    document.getElementById('adminTotalUsers').textContent = totalUsers;
    document.getElementById('adminTotalResults').textContent = totalResults;
    document.getElementById('adminAvgPercent').textContent = avgPercent + '%';

    if (userList.length === 0) {
        container.innerHTML = '<div class="empty-results">Пока никто не проходил тесты</div>';
        return;
    }

    userList.sort(function (a, b) {
        return a.name.localeCompare(b.name);
    });

    let html = '';
    userList.forEach(function (user, idx) {
        const userAvgPercent = Math.round(
            user.results.reduce(function (s, r) { return s + r.percent; }, 0) / user.results.length
        );
        const userAvgGrade = (
            user.results.reduce(function (s, r) { return s + r.grade; }, 0) / user.results.length
        ).toFixed(1);

        const userClass = user.results[0].class_name || '—';

        html += '<div class="admin-user-card">' +
            '<div class="admin-user-header" onclick="toggleAdminUser(' + idx + ')">' +
            '<div class="admin-user-info">' +
            '<div class="admin-user-name">' + user.name + '</div>' +
            '<div class="admin-user-email">' + user.email + '</div>' +
            '<span class="admin-user-class">' + userClass + '</span>' +
            '</div>' +
            '<div class="admin-user-stats">' +
            '<div class="admin-stat-mini">' +
            '<div class="admin-stat-mini-value">' + user.results.length + '</div>' +
            '<div class="admin-stat-mini-label">Тестов</div>' +
            '</div>' +
            '<div class="admin-stat-mini">' +
            '<div class="admin-stat-mini-value">' + userAvgGrade + '</div>' +
            '<div class="admin-stat-mini-label">Ср. оценка</div>' +
            '</div>' +
            '<div class="admin-stat-mini">' +
            '<div class="admin-stat-mini-value">' + userAvgPercent + '%</div>' +
            '<div class="admin-stat-mini-label">Ср. процент</div>' +
            '</div>' +
            '</div>' +
            '</div>' +
            '<div class="admin-user-results" id="admin-user-' + idx + '">';

        user.results.forEach(function (r, rIdx) {
            const resultKey = 'admin-details-' + idx + '-' + rIdx;

            html += '<div class="admin-result-wrapper">' +
                '<div class="admin-result-row" onclick="toggleAdminResult(' + idx + ',' + rIdx + ')">' +
                '<div class="admin-result-section">' +
                r.section_name +
                '<div class="admin-result-date">' + (r.created_at || '') + ' · ' + (r.time_spent || '00:00') + '</div>' +
                '</div>' +
                '<div>' + r.correct + ' из ' + r.total + '</div>' +
                '<div class="admin-result-grade grade-' + r.grade + '">' + r.grade + ' / 5</div>' +
                '<div class="admin-result-arrow">▸</div>' +
                '</div>' +
                '<div class="admin-result-details" id="' + resultKey + '">' +
                parseDetails(r.details) +
                '</div>' +
                '</div>';
        });

        html += '</div>';  // admin-user-results
        html += '</div>';  // admin-user-card
    });

    container.innerHTML = html;
}


// ============================================
// РАСКРЫТИЕ ПОЛЬЗОВАТЕЛЯ / РЕЗУЛЬТАТА В АДМИНКЕ
// ============================================
function toggleAdminUser(idx) {
    const el = document.getElementById('admin-user-' + idx);
    if (el) {
        el.classList.toggle('open');
    }
}

function toggleAdminResult(userIdx, resultIdx) {
    const detailsEl = document.getElementById('admin-details-' + userIdx + '-' + resultIdx);
    const arrowEl = detailsEl ? detailsEl.previousElementSibling.querySelector('.admin-result-arrow') : null;

    if (!detailsEl) return;

    if (detailsEl.classList.contains('open')) {
        detailsEl.classList.remove('open');
        if (arrowEl) arrowEl.textContent = '▸';
    } else {
        detailsEl.classList.add('open');
        if (arrowEl) arrowEl.textContent = '▾';
    }
}


// ============================================
// ФИЛЬТР ПО КЛАССУ
// ============================================
function filterByClass() {
    const select = document.getElementById('adminClassFilter');
    const selected = select ? select.value : 'all';

    if (!window.adminAllResults) return;

    let filtered = window.adminAllResults;
    if (selected !== 'all') {
        filtered = window.adminAllResults.filter(function (r) {
            return r.class_name === selected;
        });
    }

    renderAdminPanel(filtered);
}


// ============================================
// ЭКСПОРТ В EXCEL (С ГРУППИРОВКОЙ ПО КЛАССАМ)
// ============================================
// ============================================
// ЭКСПОРТ В EXCEL (CSV С ГРУППИРОВКОЙ)
// ============================================
// ============================================
// ЭКСПОРТ В EXCEL (КРАСИВАЯ HTML-ТАБЛИЦА)
// ============================================
function downloadExcel() {
    if (!window.adminAllResults || window.adminAllResults.length === 0) {
        alert('Нет данных для выгрузки');
        return;
    }

    // 1. Начинаем формировать HTML-таблицу с рамками и стилями
    let html = '<html><head><meta charset="utf-8"></head><body>';
    html += '<table border="1" cellspacing="0" cellpadding="5" style="font-family: Arial, sans-serif; text-align: center;">';

    // 2. Заголовки колонок
    html += '<tr style="background-color: #f2f2f2; font-weight: bold;">';
    html += '<th>Класс</th><th>Ученик</th><th>Email</th><th>Раздел</th><th>Правильных</th><th>Всего</th><th>Процент</th><th>Оценка</th><th>Время</th><th>Дата</th>';
    html += '</tr>';

    // 3. Строки с данными
    window.adminAllResults.forEach(function (r) {
        html += '<tr>';
        html += '<td>' + (r.class_name || '') + '</td>';
        html += '<td>' + (r.user_name || '') + '</td>';
        html += '<td>' + (r.user_email || '') + '</td>';
        const sectionName = (r.section_name && r.section_name.trim() !== '') ? r.section_name : 'Без раздела';
        html += '<td style="text-align: left;">' + sectionName + '</td>';
        html += '<td>' + r.correct + '</td>';
        html += '<td>' + r.total + '</td>';
        html += '<td>' + r.percent + '%</td>';
        html += '<td>' + r.grade + '</td>';
        html += '<td>' + (r.time_spent || '') + '</td>';
        html += '<td>' + (r.created_at || '') + '</td>';
        html += '</tr>';
    });

    html += '</table></body></html>';

    // 4. Сохраняем как файл Excel (.xls)
    const blob = new Blob(['\uFEFF' + html], { type: 'application/vnd.ms-excel;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'Результаты_тестов_' + new Date().toISOString().slice(0, 10) + '.xls';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}
// ============================================
// НАСТРОЙКИ — ТЕМА
// ============================================
function setTheme(theme) {
    localStorage.setItem('theme', theme);
    document.body.setAttribute('data-theme', theme);

    document.querySelectorAll('[data-theme-value]').forEach(function (btn) {
        btn.classList.toggle('active', btn.getAttribute('data-theme-value') === theme);
    });
}


// ============================================
// НАСТРОЙКИ — ЦВЕТОВОЙ ПИКЕР (iro.js)
// ============================================
let iroPicker = null;
let iroPickerInitialized = false;

function toggleColorPicker() {
    const picker = document.getElementById('customColorPicker');
    if (!picker) return;

    if (picker.style.display === 'none' || !picker.style.display) {
        picker.style.display = 'flex';

        if (!iroPickerInitialized && typeof iro !== 'undefined') {
            const container = document.getElementById('iroPickerContainer');
            const savedColor = localStorage.getItem('customColor') || '#3d8b76';

            iroPicker = new iro.ColorPicker(container, {
                width: 260,
                color: savedColor,
                borderWidth: 1,
                borderColor: '#e0e0e0',
                layout: [
                    { component: iro.ui.Box },
                    { component: iro.ui.Slider, options: { sliderType: 'hue' } }
                ]
            });

            iroPickerInitialized = true;
        }
    } else {
        picker.style.display = 'none';
    }
}

function applyTextColor() {
    if (!iroPicker) return;

    const color = iroPicker.color.hexString;
    localStorage.setItem('customColor', color);

    document.body.style.setProperty('--accent-color', color);
    document.body.style.setProperty('--text-color', color);

    const dot = document.getElementById('colorPreviewDot');
    if (dot) dot.style.background = color;

    const picker = document.getElementById('customColorPicker');
    if (picker) picker.style.display = 'none';
}

function resetTextColor() {
    localStorage.removeItem('customColor');

    document.body.style.removeProperty('--accent-color');
    document.body.style.removeProperty('--text-color');

    const dot = document.getElementById('colorPreviewDot');
    if (dot) dot.style.background = '#3d8b76';

    if (iroPicker) {
        iroPicker.color.hexString = '#3d8b76';
    }
}
