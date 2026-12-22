
"use strict";

// POCKET BROADCAST HYBRID STUDIO
// Stage 2: Studio interface interactions

const PocketBroadcast = {
  version: "1.0",

  initialize() {
    console.log("Pocket Broadcast Hybrid Studio initialized.");

    this.setupNavigation();
    this.setupSwitcher();
    this.setupCamera();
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
  },
    // CAMERA 01 SYSTEM
  setupCamera() {
    const video = document.getElementById("camera-preview");
    const message = document.getElementById("camera-message");
    const startButton = document.getElementById("start-camera");
    const stopButton = document.getElementById("stop-camera");
    const status = document.getElementById("camera-1-status");
    

    if (!video || !message || !startButton || !stopButton || !status) {
      console.error("Camera controls could not be found.");
      return;
    }

    let cameraStream = null;
    

    startButton.addEventListener("click", async () => {
      try {
        cameraStream = await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: false
        });

        video.srcObject = cameraStream;
        message.textContent = "Camera 01 is connected.";
        status.textContent = "CONNECTED";
      } catch (error) {
        message.textContent = "Camera access failed. Please check permission.";
        status.textContent = "ERROR";
        console.error(error);
      }
    });

    stopButton.addEventListener("click", () => {
      if (cameraStream) {
        cameraStream.getTracks().forEach(track => track.stop());
        cameraStream = null;
      }

      video.srcObject = null;
      message.textContent = "Camera is stopped.";
      status.textContent = "DISCONNECTED";
    });
  }
};

document.addEventListener("DOMContentLoaded", () => {
  PocketBroadcast.initialize();
});
