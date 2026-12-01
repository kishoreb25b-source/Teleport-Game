const App = {
    playerName: "",
    unlockedLevel: 1,

    showScreen(id) {
        document.querySelectorAll(".screen").forEach((s) => s.classList.remove("active"));
        document.getElementById(id).classList.add("active");
    },

    init() {
        Input.init();
        AudioManager.init();

        const nameForm = document.getElementById("name-form");
        const nameInput = document.getElementById("player-name-input");
        const displayName = document.getElementById("display-player-name");
        const soundBtn = document.getElementById("btn-sound-toggle");

        if (this.playerName) {
            nameInput.value = this.playerName;
        }

        nameForm.addEventListener("submit", (e) => {
            e.preventDefault();
            this.playerName = nameInput.value.trim() || "Player";
            localStorage.setItem("td_name", this.playerName);
            displayName.textContent = this.playerName;
            AudioManager.startMusic();
            this.showScreen("screen-dashboard");
        });

        document.getElementById("btn-start-game").addEventListener("click", () => {
            this.renderLevels();
            this.showScreen("screen-levels");
        });

        soundBtn.addEventListener("click", () => {
            const on = AudioManager.toggle();
            soundBtn.textContent = on ? "SOUND: ON" : "SOUND: OFF";
        });

        document.getElementById("btn-back-dashboard").addEventListener("click", () => {
            this.showScreen("screen-dashboard");
        });
    },

    renderLevels() {
        const grid = document.getElementById("level-grid");
        grid.innerHTML = "";

        const difficulties = ["Easy", "Easy-Medium", "Medium", "Medium-Hard", "Hard"];

        for (let i = 1; i <= 5; i++) {
            const btn = document.createElement("button");
            const locked = i > this.unlockedLevel;
            btn.className = "level-btn" + (locked ? " locked" : "");
            btn.disabled = locked;
            btn.innerHTML = `Level ${i}<br><small>${difficulties[i - 1]}</small>`;

            if (!locked) {
                btn.addEventListener("click", () => {
                    this.showScreen("screen-game");
                    if (typeof Game !== "undefined") {
                        Game.startLevel(i);
                    }
                });
            }
            grid.appendChild(btn);
        }
    },

    unlockNextLevel(currentLevel) {
        if (currentLevel >= this.unlockedLevel && currentLevel < 5) {
            this.unlockedLevel = currentLevel + 1;
            localStorage.setItem("td_unlocked", this.unlockedLevel);
        }
    }
};

window.addEventListener("DOMContentLoaded", () => App.init());