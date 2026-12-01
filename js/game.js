const Game = {
    level: null,
    state: "idle",
    cameraX: 0,
    lastTime: 0,

    startLevel(id) {
        this.level = LEVELS.find((l) => l.id === id);
        this.state = "playing";
        this.cameraX = 0;
        Player.reset();
        this.hideOverlays();
        this.bindButtons();

        document.getElementById("hud-level-name").textContent = this.level.name;
        document.getElementById("hud-player-name").textContent = App.playerName;
        this.lastTime = performance.now();
        requestAnimationFrame((t) => this.loop(t));
    },

    bindButtons() {
        Input.onPause = () => (this.state === "playing" ? this.pause() : this.resume());
        document.getElementById("btn-pause").onclick = () => this.pause();
        document.getElementById("btn-resume").onclick = () => this.resume();
        document.getElementById("btn-restart-pause").onclick = () => this.startLevel(this.level.id);
        document.getElementById("btn-retry").onclick = () => this.startLevel(this.level.id);
        document.getElementById("btn-replay-win").onclick = () => this.startLevel(this.level.id);
        document.getElementById("btn-next-level").onclick = () => this.startLevel(this.level.id + 1);

        const quit = () => {
            this.state = "idle";
            this.hideOverlays();
            App.renderLevels();
            App.showScreen("screen-levels");
        };
        document.getElementById("btn-quit-pause").onclick = quit;
        document.getElementById("btn-quit-win").onclick = quit;
        document.getElementById("btn-quit-lose").onclick = quit;
    },

    hideOverlays() {
        ["overlay-pause", "overlay-win", "overlay-lose"].forEach((id) =>
            document.getElementById(id).classList.add("hidden")
        );
    },

    pause() {
        if (this.state !== "playing") return;
        this.state = "paused";
        document.getElementById("overlay-pause").classList.remove("hidden");
    },

    resume() {
        if (this.state !== "paused") return;
        this.state = "playing";
        this.hideOverlays();
        this.lastTime = performance.now();
        requestAnimationFrame((t) => this.loop(t));
    },

    loop(time) {
        if (this.state !== "playing") return;
        const dt = Math.min((time - this.lastTime) / 1000, 0.05);
        this.lastTime = time;

        Player.update(dt, this.level.platforms);
        this.cameraX = Math.max(0, Player.x - 250);

        const hitSpike = this.level.spikes.some(
            (s) => Player.x < s.x + s.w - 4 && Player.x + Player.width > s.x + 4 &&
                Player.y < s.y + s.h - 4 && Player.y + Player.height > s.y + 4
        );

        if (Player.y > 560 || hitSpike) {
            this.state = "lost";
            AudioManager.play("crash");
            AudioManager.play("lose");
            document.getElementById("overlay-lose").classList.remove("hidden");
            return;
        }

        if (Player.x + Player.width >= this.level.goalX) {
            this.state = "won";
            AudioManager.play("win");
            App.unlockNextLevel(this.level.id);
            document.getElementById("btn-next-level").style.display = this.level.id < 5 ? "inline-block" : "none";
            document.getElementById("overlay-win").classList.remove("hidden");
            return;
        }

        Renderer.draw(this.level, Player, this.cameraX);
        requestAnimationFrame((t) => this.loop(t));
    }
};