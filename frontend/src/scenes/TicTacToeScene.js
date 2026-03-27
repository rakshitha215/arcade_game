import Phaser from "phaser";

export default class TicTacToeScene extends Phaser.Scene {
  constructor() {
    super("TicTacToeScene");
  }

  create() {
    this.cameras.main.setBackgroundColor("#020617");

    this.board = ["", "", "", "", "", "", "", "", ""];
    this.currentPlayer = "X";
    this.gameOver = false;

    this.cells = [];

    this.statusText = this.add.text(300, 50, "Player X Turn", {
      fontSize: "24px",
      color: "#ffffff"
    });

    this.createBoard();
  }

  // ✅ SEND SCORE
  async sendScore(score) {
    const username = localStorage.getItem("username");

    try {
      await fetch("http://127.0.0.1:8000/api/users/score/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          username: username,
          game: "tictactoe",
          score: score
        })
      });
    } catch (err) {
      console.error("Score send failed", err);
    }
  }

  createBoard() {
    let startX = 300;
    let startY = 150;
    let size = 100;

    for (let i = 0; i < 9; i++) {
      let x = startX + (i % 3) * size;
      let y = startY + Math.floor(i / 3) * size;

      let cell = this.add.rectangle(x, y, 90, 90, 0x1e293b)
        .setStrokeStyle(2, 0x38bdf8)
        .setInteractive();

      let text = this.add.text(x - 15, y - 25, "", {
        fontSize: "40px",
        color: "#ffffff"
      });

      cell.on("pointerdown", () => this.makeMove(i, text));

      this.cells.push({ rect: cell, text: text });
    }
  }

  makeMove(index, textObj) {
    if (this.board[index] !== "" || this.gameOver) return;

    this.board[index] = this.currentPlayer;
    textObj.setText(this.currentPlayer);

    if (this.checkWin()) {
      this.statusText.setText(`🎉 Player ${this.currentPlayer} Wins!`);
      this.gameOver = true;

      // ✅ Winner score
      this.sendScore(100);

      this.showRestart();
      return;
    }

    if (this.board.every(cell => cell !== "")) {
      this.statusText.setText("🤝 Draw!");
      this.gameOver = true;

      // ✅ Draw score
      this.sendScore(50);

      this.showRestart();
      return;
    }

    this.currentPlayer = this.currentPlayer === "X" ? "O" : "X";
    this.statusText.setText(`Player ${this.currentPlayer} Turn`);
  }

  checkWin() {
    const wins = [
      [0,1,2],[3,4,5],[6,7,8],
      [0,3,6],[1,4,7],[2,5,8],
      [0,4,8],[2,4,6]
    ];

    return wins.some(combo => {
      return combo.every(i => this.board[i] === this.currentPlayer);
    });
  }

  showRestart() {
    const restart = this.add.text(350, 500, "Restart", {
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