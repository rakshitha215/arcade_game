import Phaser from "phaser";

export default class LoginScene extends Phaser.Scene {
  constructor() {
    super("LoginScene");
  }

  create() {
    // Title
    this.add.text(350, 80, "🔐 Login", {
      fontSize: "32px",
      color: "#38bdf8"
    });

    // Username input
    const username = this.createInput(450, 220, "Username");

    // Password input
    const password = this.createInput(450, 300, "Password");
    password.node.type = "password";

    // Login Button
    const btn = this.add.text(380, 400, "Login", {
      fontSize: "20px",
      backgroundColor: "#38bdf8",
      color: "#000",
      padding: { x: 20, y: 10 }
    }).setInteractive();

    // 🔥 LOGIN LOGIC
    btn.on("pointerdown", async () => {
      const user = username.node.value;
      const pass = password.node.value;

      if (!user || !pass) {
        alert("Please enter username and password");
        return;
      }

      try {
        const response = await fetch("http://127.0.0.1:8000/api/users/login/", {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            username: user,
            password: pass
          })
        });

        const data = await response.json();
        if (response.ok && data.status === "success") {
            alert("Login successful ✅");

  // ✅ SAVE LOGIN STATE
            localStorage.setItem("isLoggedIn", "true");
            localStorage.setItem("username", user);

            this.scene.start("MenuScene");
        }
         else {
          alert("Invalid username or password ❌");
        }

      } catch (error) {
        console.error("Error:", error);
        alert("Cannot connect to server ❌");
      }
    });
  }

  createInput(x, y, placeholder) {
    const element = this.add.dom(x, y, "input", {
      width: "250px",
      height: "40px",
      fontSize: "16px",
      padding: "5px"
    });

    element.node.placeholder = placeholder;
    return element;
  }
}