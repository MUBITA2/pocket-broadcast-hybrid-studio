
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
    const previewVideo = previewScreen.querySelector("video");

    if (!previewVideo || !previewVideo.srcObject) {
      message.textContent = "Select a connected camera first.";
      return;
    }

    const programVideo = document.createElement("video");
    programVideo.autoplay = true;
    programVideo.playsInline = true;
    programVideo.muted = true;
    programVideo.srcObject = previewVideo.srcObject;
    programVideo.style.width = "100%";
    programVideo.style.height = "100%";
    programVideo.style.objectFit = "contain";

    programScreen.innerHTML = "";
    programScreen.appendChild(programVideo);

    message.textContent = "Camera 01 is now LIVE on Program.";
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
    const previewScreen = document.querySelector(".preview-screen");

    if (
      !video ||
      !message ||
      !startButton ||
      !stopButton ||
      !status ||
      !previewScreen
    ) {
      console.error("Camera controls or Preview monitor could not be found.");
      return;
    }

    let cameraStream = null;

    startButton.addEventListener("click", async () => {
      try {
        if (cameraStream) {
          return;
        }

        cameraStream = await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: false
        });

        video.srcObject = cameraStream;

        const previewVideo = document.createElement("video");
        previewVideo.autoplay = true;
        previewVideo.playsInline = true;
        previewVideo.muted = true;
        previewVideo.srcObject = cameraStream;
        previewVideo.style.width = "100%";
        previewVideo.style.height = "100%";
        previewVideo.style.objectFit = "contain";

        previewScreen.innerHTML = "";
        previewScreen.appendChild(previewVideo);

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
      previewScreen.innerHTML = "Select a source to preview.";

      message.textContent = "Camera is stopped.";
      status.textContent = "DISCONNECTED";
    });
  },

  

    


    
  
};

document.addEventListener("DOMContentLoaded", () => {
  PocketBroadcast.initialize();
});
