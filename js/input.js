const Input = {
    left: false,
    right: false,
    jump: false,
    dash: false,
    teleport: false,
    onPause: null,

    init() {
        window.addEventListener("keydown", (e) => {
            if (e.code === "ArrowLeft" || e.code === "KeyA") this.left = true;
            if (e.code === "ArrowRight" || e.code === "KeyD") this.right = true;
            if (e.code === "Space" || e.code === "ArrowUp") {
                e.preventDefault();
                this.jump = true;
            }
            if (e.code === "ShiftLeft" || e.code === "ShiftRight") this.dash = true;
            if (e.code === "KeyE") this.teleport = true;
            if (e.code === "Escape" && this.onPause) this.onPause();
        });

        window.addEventListener("keyup", (e) => {
            if (e.code === "ArrowLeft" || e.code === "KeyA") this.left = false;
            if (e.code === "ArrowRight" || e.code === "KeyD") this.right = false;
            if (e.code === "Space" || e.code === "ArrowUp") this.jump = false;
            if (e.code === "ShiftLeft" || e.code === "ShiftRight") this.dash = false;
            if (e.code === "KeyE") this.teleport = false;
        });
    }
};