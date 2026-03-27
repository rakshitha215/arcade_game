import Phaser from "phaser";

export default class LeaderboardScene extends Phaser.Scene {
  constructor() {
    super("LeaderboardScene");
  }

  create() {
    this.cameras.main.setBackgroundColor("#020617");

    // Title
    this.add.text(300, 50, "🏆 Leaderboard", {
      fontSize: "32px",
      color: "#38bdf8"
    });

    // Placeholder content
    this.add.text(250, 150, "Top Players (Coming Soon)", {
      fontSize: "22px",
      color: "#ffffff"
    });

    this.add.text(250, 220, "1. Player1 - 1000", { color: "#ffffff" });
    this.add.text(250, 260, "2. Player2 - 800", { color: "#ffffff" });
    this.add.text(250, 300, "3. Player3 - 600", { color: "#ffffff" });

    // Back button
    const back = this.add.text(350, 500, "⬅ Back", {
      fontSize: "20px",
      backgroundColor: "#38bdf8",
      color: "#000",
      padding: { x: 10, y: 5 }
    }).setInteractive();

    back.on("pointerdown", () => {
      this.scene.start("MenuScene");
    });
  }
}