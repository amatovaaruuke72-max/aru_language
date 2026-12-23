const languages = {
    "Китайский": {
        code: "zh-CN",
        words: [
            ["你好", "Привет", "Nǐ hǎo"],
            ["谢谢", "Спасибо", "Xièxie"],
            ["再见", "До свидания", "Zàijiàn"],
            ["我", "Я", "Wǒ"],
            ["你", "Ты", "Nǐ"],
            ["爱", "Любовь", "Ài"],
            ["水", "Вода", "Shuǐ"],
            ["朋友", "Друг", "Péngyou"],
            ["学校", "Школа", "Xuéxiào"],
            ["中国", "Китай", "Zhōngguó"]
        ]
    },
    "Английский": {
        code: "en-US",
        words: [
            ["Hello", "Привет", "Хеллоу"],
            ["Thank you", "Спасибо", "Сэнк ю"],
            ["Goodbye", "До свидания", "Гудбай"],
            ["Friend", "Друг", "Френд"],
            ["Love", "Любовь", "Лав"],
            ["Water", "Вода", "Уотер"],
            ["School", "Школа", "Скул"],
            ["Book", "Книга", "Бук"],
            ["Beautiful", "Красивый", "Бьютифул"],
            ["Family", "Семья", "Фэмили"]
        ]
    },
    "Корейский": {
        code: "ko-KR",
        words: [
            ["안녕하세요", "Здравствуйте", "Аннёнхасэё"],
            ["감사합니다", "Спасибо", "Камсахамнида"],
            ["사랑", "Любовь", "Саран"],
            ["친구", "Друг", "Чингу"],
            ["물", "Вода", "Муль"],
            ["학교", "Школа", "Хаккё"],
            ["책", "Книга", "Чэк"],
            ["가족", "Семья", "Каджок"],
            ["네", "Да", "Нэ"],
            ["아니요", "Нет", "Анийо"]
        ]
    },
    "Японский": {
        code: "ja-JP",
        words: [
            ["こんにちは", "Привет", "Конничива"],
            ["ありがとう", "Спасибо", "Аригато"],
            ["さようなら", "До свидания", "Саёнара"],
            ["愛", "Любовь", "Ай"],
            ["友達", "Друг", "Томодачи"],
            ["水", "Вода", "Мидзу"],
            ["学校", "Школа", "Гакко"],
            ["本", "Книга", "Хон"],
            ["はい", "Да", "Хай"],
            ["いいえ", "Нет", "Ииэ"]
        ]
    }
};

let currentLanguage = "Китайский";
let currentQuestion = 0;
let correctAnswers = 0;
let testWords = [];

function loadData(key, fallback) {
    try {
        const saved = localStorage.getItem(key);
        return saved ? JSON.parse(saved) : fallback;
    } catch (error) {
        return fallback;
    }
}

let learnedWords = loadData("aru_language_learned", {});
let statistics = loadData("aru_language_statistics", {
    correct: 0,
    total: 0
});

function saveProgress() {
    localStorage.setItem(
        "aru_language_learned",
        JSON.stringify(learnedWords)
    );

    localStorage.setItem(
        "aru_language_statistics",
        JSON.stringify(statistics)
    );
}

function selectLanguage(language) {
    if (!languages[language]) return;

    currentLanguage = language;

    document.querySelectorAll(".language-btn").forEach(button => {
        button.classList.toggle(
            "active",
            button.dataset.language === language
        );
    });

    renderWords();

    const testContainer = document.getElementById("testContainer");
    testContainer.innerHTML = "";

    updateStatistics();
}

function renderWords() {
    const container = document.getElementById("wordsList");

    if (!container) return;

    container.innerHTML = "";

    languages[currentLanguage].words.forEach((word, index) => {
        const key = currentLanguage + "_" + index;
        const learned = learnedWords[key] === true;

        const card = document.createElement("div");
        card.className = "word-card";

        const title = document.createElement("h3");
        title.textContent = word[0];

        const translation = document.createElement("p");
        translation.textContent = word[1];

        const transcription = document.createElement("small");
        transcription.textContent = word[2];

        const soundButton = document.createElement("button");
        soundButton.className = "sound-btn";
        soundButton.textContent = "🔊 Слушать";
        soundButton.addEventListener("click", () => {
            speakWord(word[0]);
        });

        const learnButton = document.createElement("button");
        learnButton.className = "learn-btn";
        learnButton.classList.toggle("learned", learned);
        learnButton.textContent = learned
            ? "✓ Изучено"
            : "Отметить изученным";

        learnButton.addEventListener("click", () => {
            learnedWords[key] = !learnedWords[key];
            saveProgress();
            renderWords();
            updateStatistics();
        });

        card.append(
            title,
            translation,
            transcription,
            soundButton,
            learnButton
        );

        container.appendChild(card);
    });
}

function speakWord(word) {
    if (!("speechSynthesis" in window)) {
        alert("Твой браузер не поддерживает озвучивание.");
        return;
    }

    window.speechSynthesis.cancel();

    const speech = new SpeechSynthesisUtterance(word);
    speech.lang = languages[currentLanguage].code;
    speech.rate = 0.8;
    speech.pitch = 1;

    window.speechSynthesis.speak(speech);
}

function updateStatistics() {
    const learnedCount = Object.values(learnedWords)
        .filter(Boolean).length;

    const totalWords = Object.values(languages)
        .reduce((sum, language) => {
            return sum + language.words.length;
        }, 0);

    const accuracy = statistics.total > 0
        ? Math.round(
            statistics.correct / statistics.total * 100
        )
        : 0;

    document.getElementById("learnedCount").textContent =
        learnedCount;

    document.getElementById("accuracy").textContent =
        accuracy + "%";

    document.getElementById("totalWords").textContent =
        totalWords;
}

// ТЕСТ
function startTest() {
    currentQuestion = 0;
    correctAnswers = 0;

    testWords = [...languages[currentLanguage].words]
        .sort(() => Math.random() - 0.5);

    showQuestion();
}

function showQuestion() {
    const container = document.getElementById("testContainer");

    if (currentQuestion >= testWords.length) {
        container.innerHTML = `
            <h3>🎉 Тест завершён!</h3>
            <p>Твой результат: ${correctAnswers} из ${testWords.length}</p>
            <button class="primary-btn" id="restartTest">
                Пройти ещё раз
            </button>
        `;

        document.getElementById("restartTest")
            .addEventListener("click", startTest);

        return;
    }

    const word = testWords[currentQuestion];

    let options = [word[1]];

    while (options.length < 4) {
        const random = languages[currentLanguage].words[
            Math.floor(
                Math.random() * languages[currentLanguage].words.length
            )
        ][1];

        if (!options.includes(random)) {
            options.push(random);
        }
    }

    options.sort(() => Math.random() - 0.5);

    container.innerHTML = `
        <h3>Вопрос ${currentQuestion + 1} из ${testWords.length}</h3>
        <h2>${word[0]}</h2>
        <p>Выбери правильный перевод:</p>
        <div id="testOptions"></div>
        <p id="testFeedback"></p>
    `;

    const optionsContainer = document.getElementById("testOptions");

    options.forEach(option => {
        const button = document.createElement("button");
        button.className = "test-option";
        button.textContent = option;

        button.addEventListener("click", () => {
            checkAnswer(option, word[1]);
        });

        optionsContainer.appendChild(button);
    });
}

function checkAnswer(answer, correct) {
    const buttons = document.querySelectorAll(".test-option");

    buttons.forEach(button => {
        button.disabled = true;
    });

    const feedback = document.getElementById("testFeedback");

    statistics.total++;

    if (answer === correct) {
        correctAnswers++;
        statistics.correct++;
        feedback.textContent = "✓ Правильно! Молодец!";
    } else {
        feedback.textContent = "✗ Правильный ответ: " + correct;
    }

    saveProgress();
    updateStatistics();

    setTimeout(() => {
        currentQuestion++;
        showQuestion();
    }, 1200);
}

// AI TEACHER — демонстрационный режим
function askAI() {
    const input = document.getElementById("aiInput");
    const chat = document.getElementById("chatMessages");

    const question = input.value.trim();

    if (!question) return;

    const userMessage = document.createElement("p");
    userMessage.className = "user-message";
    userMessage.textContent = "Вы: " + question;

    chat.appendChild(userMessage);

    const text = question.toLowerCase();

    let answer = "Попробуй учить по 5 новых слов каждый день! 💙";

    const responses = [
        {
            keys: ["привет", "hello"],
            answer: "你好 (Nǐ hǎo) — привет на китайском!"
        },
        {
            keys: ["спасибо", "thank"],
            answer: "谢谢 (Xièxie) — спасибо на китайском!"
        },
        {
            keys: ["любовь", "love"],
            answer: "爱 (Ài) — любовь на китайском!"
        },
        {
            keys: ["пока", "до свидания"],
            answer: "再见 (Zàijiàn) — до свидания!"
        },
        {
            keys: ["как дела"],
            answer: "你好吗？(Nǐ hǎo ma?) — Как дела?"
        },
        {
            keys: ["вода"],
            answer: "水 (Shuǐ) — вода на китайском!"
        }
    ];

    for (const item of responses) {
        if (item.keys.some(key => text.includes(key))) {
            answer = item.answer;
            break;
        }
    }

    const aiMessage = document.createElement("p");
    aiMessage.className = "ai-message";
    aiMessage.textContent = "AI Teacher: " + answer;

    chat.appendChild(aiMessage);

    input.value = "";
    chat.scrollTop = chat.scrollHeight;
}

// ЗАПУСК САЙТА
document.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll(".language-btn").forEach(button => {
        button.addEventListener("click", () => {
            selectLanguage(button.dataset.language);
        });
    });

    document.getElementById("startTest")
        .addEventListener("click", startTest);

    document.getElementById("askAI")
        .addEventListener("click", askAI);

    document.getElementById("aiInput")
        .addEventListener("keydown", event => {
            if (event.key === "Enter") {
                askAI();
            }
        });

    renderWords();
    updateStatistics();
});