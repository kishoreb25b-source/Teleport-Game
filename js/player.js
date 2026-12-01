const Player = {
    x: 80,
    y: 350,
    width: 34,
    height: 34,
    vx: 0,
    vy: 0,
    facing: 1,
    onGround: false,

    dashTimer: 0,
    dashCooldown: 0,
    teleportWindow: 0,

    reset() {
        this.x = 80;
        this.y = 350;
        this.vx = 0;
        this.vy = 0;
        this.facing = 1;
        this.onGround = false;
        this.dashTimer = 0;
        this.dashCooldown = 0;
        this.teleportWindow = 0;
    },

    update(dt, platforms) {
        const moveSpeed = 280;
        const jumpForce = -540;
        const gravity = 1450;

        if (this.dashCooldown > 0) this.dashCooldown -= dt;
        if (this.teleportWindow > 0) this.teleportWindow -= dt;

        // Horizontal movement (unless currently dashing)
        if (this.dashTimer > 0) {
            this.dashTimer -= dt;
            this.vx = this.facing * 720;
        } else {
            this.vx = 0;
            if (Input.left) {
                this.vx = -moveSpeed;
                this.facing = -1;
            }
            if (Input.right) {
                this.vx = moveSpeed;
                this.facing = 1;
            }
        }

        // Jump
        if (Input.jump && this.onGround) {
            this.vy = jumpForce;
            this.onGround = false;
            AudioManager.play("jump");
        }

        // Dash (Shift)
        if (Input.dash && this.dashCooldown <= 0 && this.dashTimer <= 0) {
            this.dashTimer = 0.16;
            this.dashCooldown = 0.6;
            this.teleportWindow = 0.35; // E can be pressed right after dashing
            AudioManager.play("dash");
        }

        // Teleport (E - only immediately after dashing)
        if (Input.teleport && this.teleportWindow > 0) {
            this.x += this.facing * 130;
            this.teleportWindow = 0;
            AudioManager.play("teleport");
        }

        // Apply gravity
        this.vy += gravity * dt;

        // Move X then Y, checking platform collisions
        this.x += this.vx * dt;
        if (this.x < 0) this.x = 0;

        this.y += this.vy * dt;
        this.onGround = false;

        for (const p of platforms) {
            if (
                this.x < p.x + p.w &&
                this.x + this.width > p.x &&
                this.y < p.y + p.h &&
                this.y + this.height > p.y
            ) {
                // Landing on top of a platform
                if (this.vy > 0 && this.y + this.height - this.vy * dt <= p.y + 10) {
                    this.y = p.y - this.height;
                    this.vy = 0;
                    this.onGround = true;
                }
            }
        }
    }
};