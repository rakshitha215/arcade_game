import Phaser from "phaser";

export default class BalloonScene extends Phaser.Scene {
  constructor() {
    super("BalloonScene");
  }

  init(data) {
    this.level = data.level || 1;
  }

  create() {
    this.cameras.main.setBackgroundColor("#020617");

    // 🔙 BACK BUTTON
    this.createBackButton();

    // GRID
    this.rows = 6;
    this.cols = 6;
    this.size = 80;
    this.startX = 200;
    this.startY = 120;

    // COLORS
    this.colors = [0xff4d4d, 0x4dff88, 0x4db8ff, 0xffd24d];

    this.grid = [];
    this.selected = null;
    this.isProcessing = false;

    // GAME STATE
    this.score = 0;
    this.targetScore = 1000;
    this.moves = 20;

    // UI
    this.scoreText = this.add.text(20, 20, "Score: 0", { fontSize: "20px", color: "#38bdf8" });
    this.targetText = this.add.text(180, 20, "Target: 1000", { fontSize: "20px", color: "#facc15" });
    this.movesText = this.add.text(400, 20, "Moves: 20", { fontSize: "20px", color: "#ef4444" });

    this.createGrid();
  }

  // 🔙 BACK BUTTON
  createBackButton() {
    const back = this.add.text(880, 20, "⬅ Back", {
      fontSize: "16px",
      backgroundColor: "#ef4444",
      color: "#fff",
      padding: { x: 10, y: 5 }
    })
      .setOrigin(1, 0)
      .setInteractive()
      .setDepth(9999);

    back.on("pointerdown", () => {
      this.scene.start("MenuScene");
    });
  }

  // 📤 SEND SCORE
  async sendScore() {
    const username = localStorage.getItem("username");

    try {
      await fetch("http://127.0.0.1:8000/api/users/score/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username,
          game: "balloon",
          score: this.score
        })
      });
    } catch (e) {
      console.log("Score error", e);
    }
  }

  // 🎯 GRID
  createGrid() {
    for (let r = 0; r < this.rows; r++) {
      this.grid[r] = [];
      for (let c = 0; c < this.cols; c++) {
        this.createBalloon(r, c);
      }
    }
  }

  createBalloon(row, col) {
    const color = Phaser.Utils.Array.GetRandom(this.colors);

    const b = this.add.image(
      this.startX + col * this.size,
      this.startY + row * this.size,
      "__WHITE"
    ).setInteractive();

    b.setDisplaySize(65, 65);
    b.setTint(color);

    b.row = row;
    b.col = col;
    b.color = color;

    b.on("pointerdown", () => this.selectBalloon(b));

    this.grid[row][col] = b;
  }

  // 🎮 SELECT + SWAP
  selectBalloon(balloon) {
    if (this.isProcessing) return;

    if (!this.selected) {
      this.selected = balloon;
      balloon.setScale(1.2);
    } else {
      const a = this.selected;
      const b = balloon;

      if (this.isAdjacent(a, b)) {
        this.isProcessing = true;

        this.swap(a, b);
        this.moves--;
        this.movesText.setText("Moves: " + this.moves);

        this.time.delayedCall(200, () => {
          const matches = this.findMatches();

          if (matches.length > 0) {
            this.destroyMatches(matches);
          } else {
            this.swap(a, b);
            this.isProcessing = false;
          }
        });
      }

      a.setScale(1);
      this.selected = null;
    }
  }

  isAdjacent(a, b) {
    return (
      (Math.abs(a.row - b.row) === 1 && a.col === b.col) ||
      (Math.abs(a.col - b.col) === 1 && a.row === b.row)
    );
  }

  swap(a, b) {
    const temp = { row: a.row, col: a.col };

    this.grid[a.row][a.col] = b;
    this.grid[b.row][b.col] = a;

    a.row = b.row;
    a.col = b.col;

    b.row = temp.row;
    b.col = temp.col;

    this.tweens.add({
      targets: [a, b],
      x: t => this.startX + t.col * this.size,
      y: t => this.startY + t.row * this.size,
      duration: 200
    });
  }

  // 🔍 FIND MATCHES
  findMatches() {
    let matches = [];

    // Horizontal
    for (let r = 0; r < this.rows; r++) {
      for (let c = 0; c < this.cols - 2; c++) {
        let a = this.grid[r][c];
        let b = this.grid[r][c + 1];
        let d = this.grid[r][c + 2];

        if (a && b && d && a.color === b.color && b.color === d.color) {
          matches.push(a, b, d);
        }
      }
    }

    // Vertical
    for (let c = 0; c < this.cols; c++) {
      for (let r = 0; r < this.rows - 2; r++) {
        let a = this.grid[r][c];
        let b = this.grid[r + 1][c];
        let d = this.grid[r + 2][c];

        if (a && b && d && a.color === b.color && b.color === d.color) {
          matches.push(a, b, d);
        }
      }
    }

    return [...new Set(matches)];
  }

  // 💥 DESTROY + CASCADE
  destroyMatches(matches) {
    matches.forEach(b => {
      this.grid[b.row][b.col] = null;

      this.tweens.add({
        targets: b,
        scale: 0,
        duration: 200,
        onComplete: () => b.destroy()
      });
    });

    this.score += matches.length * 10;
    this.scoreText.setText("Score: " + this.score);

    this.time.delayedCall(300, () => {
      this.drop();

      this.time.delayedCall(200, () => {
        const again = this.findMatches();

        if (again.length > 0) {
          this.destroyMatches(again);
        } else {
          this.isProcessing = false;
          this.checkGameStatus();
        }
      });
    });
  }

  // ⬇ DROP
  drop() {
    for (let c = 0; c < this.cols; c++) {
      for (let r = this.rows - 1; r >= 0; r--) {
        if (!this.grid[r][c]) {
          for (let k = r - 1; k >= 0; k--) {
            if (this.grid[k][c]) {
              let b = this.grid[k][c];

              this.grid[r][c] = b;
              this.grid[k][c] = null;
              b.row = r;

              this.tweens.add({
                targets: b,
                y: this.startY + r * this.size,
                duration: 200
              });

              break;
            }
          }
        }
      }

      for (let r = 0; r < this.rows; r++) {
        if (!this.grid[r][c]) {
          this.spawn(r, c);
        }
      }
    }
  }

  spawn(row, col) {
    const color = Phaser.Utils.Array.GetRandom(this.colors);

    const b = this.add.image(
      this.startX + col * this.size,
      0,
      "__WHITE"
    ).setInteractive();

    b.setDisplaySize(65, 65);
    b.setTint(color);

    b.row = row;
    b.col = col;
    b.color = color;

    b.on("pointerdown", () => this.selectBalloon(b));

    this.grid[row][col] = b;

    this.tweens.add({
      targets: b,
      y: this.startY + row * this.size,
      duration: 300
    });
  }

  // 🎯 GAME STATUS
  checkGameStatus() {
    if (this.score >= this.targetScore) {
      this.sendScore();
      this.showEndPopup("🎉 CONGRATULATIONS!");
      return;
    }

    if (this.moves <= 0) {
      this.sendScore();
      this.showEndPopup("💀 GAME OVER");
    }
  }

  // 🪟 POPUP
  showEndPopup(message) {
    this.isProcessing = true;

    this.add.rectangle(450, 300, 900, 600, 0x000000, 0.7).setDepth(1000);

    this.add.text(450, 230, message, {
      fontSize: "42px",
      color: "#ffffff"
    }).setOrigin(0.5).setDepth(1001);

    this.add.text(450, 290, "Score: " + this.score, {
      fontSize: "26px",
      color: "#facc15"
    }).setOrigin(0.5).setDepth(1001);

    const restart = this.add.text(450, 360, "🔁 Restart", {
      fontSize: "24px",
      backgroundColor: "#22c55e",
      padding: { x: 15, y: 8 }
    }).setOrigin(0.5).setInteractive().setDepth(1001);

    const menu = this.add.text(450, 430, "🏠 Menu", {
      fontSize: "24px",
      backgroundColor: "#38bdf8",
      padding: { x: 15, y: 8 }
    }).setOrigin(0.5).setInteractive().setDepth(1001);

    restart.on("pointerdown", () => this.scene.restart());
    menu.on("pointerdown", () => this.scene.start("MenuScene"));
  }
}