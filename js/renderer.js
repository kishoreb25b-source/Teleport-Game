const Renderer = {
    canvas: null,
    ctx: null,
    stars: Array.from({ length: 70 }, () => ({
        x: Math.random() * 960,
        y: Math.random() * 540,
        size: Math.random() * 2 + 1,
        speed: Math.random() * 0.4 + 0.15
    })),

    draw(level, player, cameraX) {
        if (!this.canvas) {
            this.canvas = document.getElementById("game-canvas");
            this.ctx = this.canvas.getContext("2d");
        }

        const ctx = this.ctx;
        ctx.clearRect(0, 0, 960, 540);

        // Deep space gradient background
        const bg = ctx.createLinearGradient(0, 0, 0, 540);
        bg.addColorStop(0, "#0b0f2a");
        bg.addColorStop(1, "#161b40");
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, 960, 540);

        // Moving parallax stars
        ctx.fillStyle = "#ffffff";
        for (const st of this.stars) {
            const sx = ((st.x - cameraX * st.speed) % 960 + 960) % 960;
            ctx.fillRect(sx, st.y, st.size, st.size);
        }

        ctx.save();
        ctx.translate(-cameraX, 0);

        // Platforms
        ctx.fillStyle = "#1b1b42";
        ctx.strokeStyle = "#00f0ff";
        ctx.lineWidth = 2;
        for (const p of level.platforms) {
            ctx.fillRect(p.x, p.y, p.w, p.h);
            ctx.strokeRect(p.x, p.y, p.w, p.h);
        }

        // Spikes
        ctx.fillStyle = "#ff2a6d";
        for (const s of level.spikes) {
            ctx.beginPath();
            ctx.moveTo(s.x, s.y + s.h);
            ctx.lineTo(s.x + s.w / 2, s.y);
            ctx.lineTo(s.x + s.w, s.y + s.h);
            ctx.closePath();
            ctx.fill();
        }

        // Goal Portal
        ctx.fillStyle = "#05ffa1";
        ctx.shadowColor = "#05ffa1";
        ctx.shadowBlur = 15;
        ctx.fillRect(level.goalX, 240, 24, 160);
        ctx.shadowBlur = 0;

        // Glowing Player Cube
        ctx.fillStyle = player.teleportWindow > 0 ? "#ffe600" : "#00f0ff";
        ctx.shadowColor = ctx.fillStyle;
        ctx.shadowBlur = 14;
        ctx.fillRect(player.x, player.y, player.width, player.height);
        ctx.shadowBlur = 0;

        ctx.restore();
    }
};