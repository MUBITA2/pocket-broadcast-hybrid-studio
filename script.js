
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
    this.setupCamera02();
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

    if (!takeButton || !transitionButton || !message ||
        !programScreen || !previewScreen) {
      console.error("Switcher controls or monitors could not be found.");
      return;
    }

    let switching = false;

    const switchSource = (animated = false) => {
      if (switching) return;

      const stream = previewScreen.querySelector("video")?.srcObject;

      if (!stream || !stream.active) {
        message.textContent = "Select a connected camera first.";
        return;
      }

      switching = true;

      const activateProgram = () => {
        if (!stream.active) {
          programScreen.style.opacity = "1";
          message.textContent = "Camera disconnected. Select a source.";
          switching = false;
          return;
        }

        const programVideo = document.createElement("video");
        programVideo.autoplay = true;
        programVideo.playsInline = true;
        programVideo.muted = true;
        programVideo.srcObject = stream;
        programVideo.style.width = "100%";
        programVideo.style.height = "100%";
        programVideo.style.objectFit = "contain";

        programScreen.replaceChildren(programVideo);
        programScreen.style.opacity = "1";
        message.textContent = "Source is LIVE on Program.";
        switching = false;
      };

      if (animated) {
        message.textContent = "Transition in progress...";
        programScreen.style.transition = "opacity 0.5s ease";
        programScreen.style.opacity = "0";
        setTimeout(activateProgram, 500);
      } else {
        activateProgram();
      }
    };

    takeButton.addEventListener("click", () => switchSource(false));
    transitionButton.addEventListener("click", () => switchSource(true));
  },
   
  // CAMERA 01 SYSTEM
  setupCamera() {
    const video = document.getElementById("camera-preview");
    const message = document.getElementById("camera-message");
    const startButton = document.getElementById("start-camera");
    const switchButton = document.getElementById("switch-camera");
    const stopButton = document.getElementById("stop-camera");
    const status = document.getElementById("camera-1-status");
    const previewScreen = document.querySelector(".preview-screen");

    if (!video || !message || !startButton || !switchButton ||
        !stopButton || !status || !previewScreen) {
      console.error("Camera controls could not be found.");
      return;
    }

    let cameraStream = null;
    let facingMode = "environment";

    async function startCamera() {
      cameraStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: facingMode } },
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

      message.textContent = facingMode === "environment"
        ? "Rear camera connected."
        : "Front camera connected.";

      status.textContent = "CONNECTED";
    }

    startButton.addEventListener("click", async () => {
      try {
        if (cameraStream) return;
        await startCamera();
      } catch (error) {
        message.textContent = "Camera access failed. Check permission.";
        status.textContent = "ERROR";
        console.error(error);
      }
    });

    switchButton.addEventListener("click", async () => {
      if (!cameraStream) {
        message.textContent = "Start the camera first.";
        return;
      }

      try {
        cameraStream.getTracks().forEach(track => track.stop());
        cameraStream = null;

        facingMode = facingMode === "environment" ? "user" : "environment";

        await startCamera();
      } catch (error) {
        message.textContent = "Could not switch camera. Try again.";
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
            facingMode = "environment";
    });
  },

  // CAMERA 02 SYSTEM
  setupCamera02() {
    const video = document.getElementById("camera-2-preview");
    const startButton = document.getElementById("start-camera-2");
    const stopButton = document.getElementById("stop-camera-2");
    const message = document.getElementById("camera-2-message");
    const previewButton = document.getElementById("preview-camera-2");   
    const previewScreen = document.querySelector(".preview-screen");
    const status = document.getElementById("camera-2-status");

   if (
  !video ||
  !startButton ||
  !stopButton ||
  !message ||
  !status ||
  !previewButton ||
  !previewScreen
) {
   
      console.error("Camera 02 controls could not be found.");
      return;
    }

    let cameraStream = null;

    startButton.addEventListener("click", async () => {
      try {
        if (cameraStream) return;

        const firstStream = document.getElementById("camera-preview").srcObject;

if (!firstStream || !firstStream.active) {
  message.textContent = "Start Camera 01 first.";
  return;
}

const firstId = firstStream.getVideoTracks()[0]?.getSettings().deviceId;

if (!firstId) {
  message.textContent = "Could not identify Camera 01.";
  return;
}

const secondStream = await navigator.mediaDevices.getUserMedia({
  video: { facingMode: { exact: "user" } },
  audio: false
});

const secondId = secondStream.getVideoTracks()[0]?.getSettings().deviceId;

if (!secondId || secondId === firstId) {
  secondStream.getTracks().forEach(track => track.stop());
  message.textContent = "A separate camera could not be confirmed.";
  status.textContent = "ERROR";
  return;
}

cameraStream = secondStream;
        
         
  

        video.srcObject = cameraStream;
        message.textContent = "Camera 02 is connected.";
        status.textContent = "CONNECTED";

      } catch (error) {
        message.textContent = `Camera 02: ${error.name} — ${error.message}`;
        status.textContent = "ERROR";
        console.error(error);
      }
    });
    previewButton.addEventListener("click", () => {
      if (!cameraStream || !cameraStream.active) {
        message.textContent = "Connect Camera 02 before sending it to Preview.";
        return;
      }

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

      message.textContent = "Camera 02 is now in Preview.";
    });
  
    stopButton.addEventListener("click", () => {
      if (cameraStream) {
        cameraStream.getTracks().forEach(track => track.stop());
        cameraStream = null;
      }

      video.srcObject = null;
      message.textContent = "Camera 02 is stopped.";
      status.textContent = "DISCONNECTED";
    });
   
  },
};


document.addEventListener("DOMContentLoaded", () => {
  PocketBroadcast.initialize();
});
