here
"use strict";

// POCKET BROADCAST HYBRID STUDIO
// Stage 2: Studio interface interactions

const PocketBroadcast = {
  version: "1.0",

  initialize() {
    console.log("Pocket Broadcast Hybrid Studio initialized.");

    this.setupNavigation();
    this.setupSwitcher();

    console.log("Studio controls are ready.");
  },

  // NAVIGATION SYSTEM
  setupNavigation() {
    const links = document.querySelectorAll(".nav-link");

    links.forEach(link => {
      link.addEventListener("click", () => {
        links.forEach(item => item.classList.remove("active"));
        link.classList.add("active");
      });
    });
  },

  // PRODUCTION SWITCHER
  setupSwitcher() {
    const takeButton = document.getElementById("take-button");
    const transitionButton = document.getElementById("transition-button");
    const message = document.getElementById("switcher-message");
    const programScreen = document.querySelector(".program-screen");
    const previewScreen = document.querySelector(".preview-screen");

    if (
      !takeButton ||
      !transitionButton ||
      !message ||
      !programScreen ||
      !previewScreen
    ) {
      console.error("Switcher controls or monitors could not be found.");
      return;
    }

    takeButton.addEventListener("click", () => {
      const programContent = programScreen.innerHTML;

      programScreen.innerHTML = previewScreen.innerHTML;
      previewScreen.innerHTML = programContent;

      message.textContent = "Preview and Program switched.";
    });

    transitionButton.addEventListener("click", () => {
      message.textContent = "Transition activated.";

      programScreen.style.transition = "opacity 0.5s ease";
      programScreen.style.opacity = "0.4";

      setTimeout(() => {
        programScreen.style.opacity = "1";
      }, 500);
    });
  }
};

document.addEventListener("DOMContentLoaded", () => {
  PocketBroadcast.initialize();
});
