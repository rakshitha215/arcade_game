import Phaser from "phaser";
import LoginScene from "./scenes/LoginScene";
import MenuScene from "./scenes/MenuScene";
import CatchBallScene from "./scenes/CatchBallScene";
import BalloonScene from "./scenes/BalloonScene";
import TicTacToeScene from "./scenes/TicTacToeScene"; 
import LeaderboardScene from "./scenes/LeaderboardScene";
const config = {
  type: Phaser.AUTO,
  width: 900,
  height: 600,
  parent: "game-container",   // ✅ IMPORTANT
  backgroundColor: "#0f172a",

  dom: {
    createContainer: true     // ✅ REQUIRED
  },

  scene: [LoginScene, MenuScene,CatchBallScene,BalloonScene,TicTacToeScene,LeaderboardScene],
  physics: {
    default: "arcade",   // ✅ REQUIRED
    arcade: {
      debug: false
    }
  }
};

new Phaser.Game(config);