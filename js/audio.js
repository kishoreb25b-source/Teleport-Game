const AudioManager = {
    soundOn: true,
    music: null,
    sfx: {},

    init() {
        this.music = new Audio("assets/audio/music.wav");
        this.music.loop = true;
        this.music.volume = 0.4;

        const names = ["jump", "dash", "teleport", "crash", "win", "lose"];
        names.forEach((name) => {
            this.sfx[name] = new Audio(`assets/audio/${name}.wav`);
            this.sfx[name].volume = 0.6;
        });
    },

    toggle() {
        this.soundOn = !this.soundOn;
        if (!this.soundOn && this.music) {
            this.music.pause();
        } else if (this.soundOn && this.music) {
            this.music.play().catch(() => { });
        }
        return this.soundOn;
    },

    startMusic() {
        if (this.soundOn && this.music) {
            this.music.play().catch(() => { });
        }
    },

    play(name) {
        if (!this.soundOn || !this.sfx[name]) return;
        this.sfx[name].currentTime = 0;
        this.sfx[name].play().catch(() => { });
    }
};