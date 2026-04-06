class TypingTest {
    constructor() {
        this.words = [];
        this.currentWordIndex = 0;
        this.currentCharIndex = 0;
        this.timeRemaining = 60;
        this.isRunning = false;
        this.isFinished = false;
        this.correctKeystrokes = 0;
        this.totalKeystrokes = 0;
        this.correctWords = 0;
        this.incorrectWords = 0;
        this.incorrectLetters = new Set();
        this.timerInterval = null;
        this.startTime = null;

        this.timeDisplay = document.getElementById('time');
        this.wpmDisplay = document.getElementById('wpm');
        this.accuracyDisplay = document.getElementById('accuracy');
        this.textDisplay = document.getElementById('text-display');
        this.restartBtn = document.getElementById('restart-btn');
        this.resultsPanel = document.getElementById('results-panel');
        this.focusPrompt = document.getElementById('focus-prompt');
        this.body = document.body;

        this.restartBtn.addEventListener('click', () => this.restart());
        this.focusPrompt.addEventListener('click', () => this.focusInput());

        document.addEventListener('keydown', (e) => this.handleKeyDown(e));
        document.addEventListener('click', (e) => {
            if (this.isRunning && !e.target.closest('.btn') && !e.target.closest('#focus-prompt')) {
                this.focusInput();
            }
        });
    }

    async init() {
        const response = await fetch('/?handler=Words');
        const data = await response.json();
        this.words = data.words;
        this.renderText();
    }

    renderText() {
        this.textDisplay.innerHTML = '';
        
        this.words.forEach((word, wordIndex) => {
            const wordSpan = document.createElement('span');
            wordSpan.className = 'word';
            wordSpan.dataset.index = wordIndex;

            if (wordIndex < this.currentWordIndex) {
                wordSpan.classList.add('completed');
            }
            if (wordIndex === this.currentWordIndex) {
                wordSpan.classList.add('current');
            }

            word.split('').forEach((char, charIndex) => {
                const letterSpan = document.createElement('span');
                letterSpan.className = 'letter';
                letterSpan.dataset.wordIndex = wordIndex;
                letterSpan.dataset.charIndex = charIndex;
                letterSpan.textContent = char;

                if (wordIndex < this.currentWordIndex) {
                    letterSpan.classList.add('correct');
                } else if (wordIndex === this.currentWordIndex) {
                    if (charIndex < this.currentCharIndex) {
                        letterSpan.classList.add('correct');
                    } else if (charIndex === this.currentCharIndex) {
                        letterSpan.classList.add('current');
                    } else {
                        letterSpan.classList.add('pending');
                    }
                } else {
                    letterSpan.classList.add('pending');
                }

                wordSpan.appendChild(letterSpan);
            });

            this.textDisplay.appendChild(wordSpan);
        });

        this.scrollCurrentWordIntoView();
    }

    scrollCurrentWordIntoView() {
        const currentWord = this.textDisplay.querySelector('.word.current');
        if (currentWord) {
            currentWord.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
    }

    focusInput() {
        this.focusPrompt.classList.add('hidden');
        this.body.classList.add('typing-active');
    }

    start() {
        if (this.isRunning) return;

        this.isRunning = true;
        this.startTime = Date.now();
        this.focusPrompt.classList.add('hidden');
        this.body.classList.add('typing-active');
        
        this.timerInterval = setInterval(() => {
            this.timeRemaining--;
            this.updateTimeDisplay();
            
            if (this.timeRemaining <= 0) {
                this.finish();
            }
        }, 1000);
    }

    updateTimeDisplay() {
        const minutes = Math.floor(this.timeRemaining / 60);
        const seconds = this.timeRemaining % 60;
        this.timeDisplay.textContent = `${minutes}:${seconds.toString().padStart(2, '0')}`;
    }

    handleKeyDown(e) {
        if (e.key === 'Shift' || e.key === 'Control' || e.key === 'Alt' || e.key === 'Meta') {
            return;
        }

        if (!this.isRunning && !this.isFinished) {
            this.start();
        }

        if (this.isFinished) return;

        if (e.key === ' ') {
            e.preventDefault();
            if (this.currentCharIndex > 0) {
                this.moveToNextWord();
            }
            return;
        }

        if (e.key === 'Backspace') {
            e.preventDefault();
            if (this.currentCharIndex > 0) {
                this.currentCharIndex--;
                const letterKey = `${this.currentWordIndex}-${this.currentCharIndex}`;
                this.incorrectLetters.delete(letterKey);
                this.updateCurrentWordDisplay();
            }
            return;
        }

        if (e.key.length === 1) {
            e.preventDefault();
            this.processKeyPress(e.key);
        }
    }

    processKeyPress(char) {
        this.totalKeystrokes++;
        
        const currentWord = this.words[this.currentWordIndex];
        const expectedChar = currentWord[this.currentCharIndex];

        if (char === expectedChar) {
            this.correctKeystrokes++;
            this.markLetter(this.currentWordIndex, this.currentCharIndex, 'correct');
        } else {
            this.incorrectLetters.add(`${this.currentWordIndex}-${this.currentCharIndex}`);
            this.markLetter(this.currentWordIndex, this.currentCharIndex, 'incorrect');
        }

        this.currentCharIndex++;

        if (this.currentCharIndex >= currentWord.length) {
            if (this.currentCharIndex === currentWord.length) {
                this.correctWords++;
            }
            this.moveToNextWord();
        } else {
            this.updateCurrentWordDisplay();
        }

        this.updateStats();
    }

    markLetter(wordIndex, charIndex, status) {
        const letter = this.textDisplay.querySelector(
            `.letter[data-word-index="${wordIndex}"][data-char-index="${charIndex}"]`
        );
        if (letter) {
            letter.classList.remove('current', 'pending', 'correct', 'incorrect');
            letter.classList.add(status);
        }
    }

    updateCurrentWordDisplay() {
        const wordSpan = this.textDisplay.querySelector(`.word[data-index="${this.currentWordIndex}"]`);
        if (!wordSpan) return;

        const letters = wordSpan.querySelectorAll('.letter');
        letters.forEach((letter, index) => {
            const letterKey = `${this.currentWordIndex}-${index}`;
            const isIncorrect = this.incorrectLetters.has(letterKey);
            
            letter.classList.remove('current', 'pending', 'correct', 'incorrect');
            
            if (isIncorrect) {
                letter.classList.add('incorrect');
            } else if (index < this.currentCharIndex) {
                letter.classList.add('correct');
            } else if (index === this.currentCharIndex) {
                letter.classList.add('current');
            } else {
                letter.classList.add('pending');
            }
        });

        this.scrollCurrentWordIntoView();
    }

    moveToNextWord() {
        const currentWordSpan = this.textDisplay.querySelector(`.word[data-index="${this.currentWordIndex}"]`);
        if (currentWordSpan) {
            currentWordSpan.classList.remove('current');
            currentWordSpan.classList.add('completed');
        }

        this.currentWordIndex++;
        this.currentCharIndex = 0;

        if (this.currentWordIndex >= this.words.length) {
            this.finish();
            return;
        }

        const nextWordSpan = this.textDisplay.querySelector(`.word[data-index="${this.currentWordIndex}"]`);
        if (nextWordSpan) {
            nextWordSpan.classList.add('current', 'animate-in');
        }

        this.updateCurrentWordDisplay();
        this.scrollCurrentWordIntoView();
    }

    updateStats() {
        const elapsedMinutes = (Date.now() - this.startTime) / 60000;
        const wpm = elapsedMinutes > 0 ? Math.round((this.correctKeystrokes / 5) / elapsedMinutes) : 0;
        const accuracy = this.totalKeystrokes > 0 
            ? Math.round((this.correctKeystrokes / this.totalKeystrokes) * 1000) / 10 
            : 100;

        this.wpmDisplay.textContent = wpm;
        this.accuracyDisplay.textContent = accuracy + '%';
    }

    finish() {
        this.isRunning = false;
        this.isFinished = true;
        clearInterval(this.timerInterval);

        const elapsedMinutes = (Date.now() - this.startTime) / 60000;
        const wpm = elapsedMinutes > 0 ? Math.round((this.correctKeystrokes / 5) / elapsedMinutes) : 0;
        const accuracy = this.totalKeystrokes > 0 
            ? Math.round((this.correctKeystrokes / this.totalKeystrokes) * 1000) / 10 
            : 100;

        this.incorrectWords = this.currentWordIndex - this.correctWords + 
            (this.currentCharIndex < this.words[this.currentWordIndex]?.length ? 1 : 0);
        this.incorrectWords = Math.max(0, this.incorrectWords);

        document.getElementById('result-wpm').textContent = wpm;
        document.getElementById('result-accuracy').textContent = accuracy + '%';
        document.getElementById('result-correct').textContent = this.correctWords;
        document.getElementById('result-incorrect').textContent = this.incorrectWords;

        this.resultsPanel.classList.add('visible');
    }

    restart() {
        clearInterval(this.timerInterval);
        
        this.currentWordIndex = 0;
        this.currentCharIndex = 0;
        this.timeRemaining = 60;
        this.isRunning = false;
        this.isFinished = false;
        this.correctKeystrokes = 0;
        this.totalKeystrokes = 0;
        this.correctWords = 0;
        this.incorrectWords = 0;
        this.incorrectLetters = new Set();
        this.startTime = null;

        this.updateTimeDisplay();
        this.wpmDisplay.textContent = '0';
        this.accuracyDisplay.textContent = '100%';
        this.resultsPanel.classList.remove('visible');
        this.body.classList.remove('typing-active');
        this.focusPrompt.classList.remove('hidden');

        this.init();
    }
}

document.addEventListener('DOMContentLoaded', () => {
    const test = new TypingTest();
    test.init();
});
