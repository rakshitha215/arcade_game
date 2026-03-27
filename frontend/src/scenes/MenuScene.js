import Phaser from "phaser";

export default class MenuScene extends Phaser.Scene {
  constructor() {
    super("MenuScene");
  }

  create() {
    const width = this.scale.width;

    // 🔐 Check login
    const isLoggedIn = localStorage.getItem("isLoggedIn");
    if (!isLoggedIn) {
      this.scene.start("LoginScene");
      return;
    }

    // 🌌 Background
    this.cameras.main.setBackgroundColor("#020617");

    // 🎮 Title (centered)
    this.add.text(width / 2, 60, "🎮 Arcade Game Hub", {
      fontSize: "40px",
      color: "#38bdf8",
      fontStyle: "bold"
    }).setOrigin(0.5);

    // 👤 Username
    const username = localStorage.getItem("username");
    this.add.text(30, 20, `👤 ${username}`, {
      fontSize: "16px",
      color: "#ffffff"
    });

    // 🚪 Logout Button
    const logoutBtn = this.add.text(width - 120, 20, "Logout", {
      fontSize: "16px",
      backgroundColor: "#ef4444",
      color: "#ffffff",
      padding: { x: 10, y: 5 }
    }).setInteractive();

    logoutBtn.on("pointerdown", () => {
      localStorage.clear();
      this.scene.start("LoginScene");
    });

    // 🎮 GRID POSITIONING (PERFECT CENTER)
    const centerX = width / 2;
    const startY = 180;
    const gapX = 300;
    const gapY = 180;

    // Row 1
    this.createCard(centerX - gapX / 2, startY, "🎈 Balloon Crush", "BalloonScene");
    this.createCard(centerX + gapX / 2, startY, "🏀 Catch the Ball", "CatchBallScene");

    // Row 2 (centered single card)
    this.createCard(centerX, startY + gapY, "❌ Tic Tac Toe", "TicTacToeScene");

    // 🏆 Leaderboard (perfect bottom center)
    const leaderboardBtn = this.add.text(centerX, 520, "🏆 Leaderboard", {
      fontSize: "22px",
      backgroundColor: "#22c55e",
      color: "#000",
      padding: { x: 20, y: 10 }
    }).setOrigin(0.5).setInteractive();

    this.addHover(leaderboardBtn);

    leaderboardBtn.on("pointerdown", () => {
      this.scene.start("LeaderboardScene");
    });
  }

  // 🎮 CARD DESIGN (PRO LOOK)
  createCard(x, y, title, sceneKey) {
    const card = this.add.rectangle(x, y, 260, 140, 0x1e293b)
      .setStrokeStyle(2, 0x38bdf8)
      .setInteractive();

    const text = this.add.text(x, y, title, {
      fontSize: "20px",
      color: "#ffffff",
      align: "center"
    }).setOrigin(0.5);

    // ✨ Hover Animation
    card.on("pointerover", () => {
      card.setFillStyle(0x334155);

      this.tweens.add({
        targets: card,
        scale: 1.08,
        duration: 200
      });
    });

    card.on("pointerout", () => {
      card.setFillStyle(0x1e293b);

      this.tweens.add({
        targets: card,
        scale: 1,
        duration: 200
      });
    });

    // 🎯 Click
    card.on("pointerdown", () => {
      this.scene.start(sceneKey);
    });
  }

  // ✨ Button hover
  addHover(btn) {
    btn.on("pointerover", () => {
      this.tweens.add({
        targets: btn,
        scale: 1.1,
        duration: 150
      });
    });

    btn.on("pointerout", () => {
      this.tweens.add({
        targets: btn,
        scale: 1,
        duration: 150
      });
    });
  }
}