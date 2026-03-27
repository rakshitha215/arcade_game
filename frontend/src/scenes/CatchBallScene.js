import Phaser from "phaser";

export default class CatchBallScene extends Phaser.Scene {
  constructor() {
    super("CatchBallScene");
  }

  create() {
    this.cameras.main.setBackgroundColor("#020617");

    // Score
    this.score = 0;
    this.scoreText = this.add.text(20, 20, "Score: 0", {
      fontSize: "20px",
      color: "#ffffff"
    });

    // ✅ CREATE BASKET TEXTURE
    if (!this.textures.exists("basket")) {
      const g = this.add.graphics();
      g.fillStyle(0x38bdf8, 1);
      g.fillRect(0, 0, 120, 20);
      g.generateTexture("basket", 120, 20);
      g.destroy();
    }

    // ✅ PLAYER
    this.player = this.physics.add.image(400, 550, "basket");
    this.player.setImmovable(true);
    this.player.body.allowGravity = false;

    // ✅ CREATE BALL TEXTURE
    if (!this.textures.exists("ball")) {
      const g = this.add.graphics();
      g.fillStyle(0xfacc15, 1);
      g.fillCircle(15, 15, 15);
      g.generateTexture("ball", 30, 30);
      g.destroy();
    }

    // ✅ BALL
    this.ball = this.physics.add.image(400, 50, "ball");
    this.ball.setVelocityY(200);

    // Controls
    this.cursors = this.input.keyboard.createCursorKeys();

    // Collision
    this.physics.add.overlap(this.player, this.ball, this.catchBall, null, this);

    this.gameOver = false;
  }

  // ✅ SEND SCORE FUNCTION
  async sendScore() {
    const username = localStorage.getItem("username");

    try {
      await fetch("http://127.0.0.1:8000/api/users/score/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          username: username,
          game: "catch",
          score: this.score
        })
      });
    } catch (err) {
      console.error("Score send failed", err);
    }
  }

  update() {
    if (this.gameOver) return;

    if (this.cursors.left.isDown) {
      this.player.x -= 8;
    } else if (this.cursors.right.isDown) {
      this.player.x += 8;
    }

    this.player.x = Phaser.Math.Clamp(this.player.x, 60, 840);

    // ❌ MISS → GAME OVER
    if (this.ball.y > 600) {
      this.endGame();
    }
  }

  catchBall() {
    this.score++;
    this.scoreText.setText("Score: " + this.score);

    this.ball.setPosition(Phaser.Math.Between(50, 850), 50);
    this.ball.setVelocityY(200 + this.score * 10);
  }

  endGame() {
    this.gameOver = true;

    // ✅ SEND SCORE HERE
    this.sendScore();

    this.add.text(300, 300, "GAME OVER", {
      fontSize: "40px",
      color: "#ef4444"
    });

    const restart = this.add.text(350, 400, "Restart", {
      fontSize: "24px",
      backgroundColor: "#38bdf8",
      color: "#000",
      padding: { x: 10, y: 5 }
    }).setInteractive();

    restart.on("pointerdown", () => {
      this.scene.restart();
    });
  }
}
