
"use strict";

// POCKET BROADCAST HYBRID STUDIO
// Stage 2: Studio interface interactions

const PocketBroadcast = {
  version: "1.0",

  initialize() {
    this.setupNavigation();
    this.setupSwitcher();
    this.setupCamera();
    this.setupCamera02();
    this.setupCamera03();
    this.setupCamera04();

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
        !programScreen || !previewScreen) return;

    let switching = false;

    const isValidSource = source => {
      if (!source) return false;

      if (source.tagName === "VIDEO") {
        return Boolean(
          source.srcObject?.active ||
          source.getAttribute("src")
        );
      }

      if (source.tagName === "IMG") {
        return Boolean(source.getAttribute("src"));
      }

      return false;
    };

    const switchSource = (animated = false) => {
      if (switching) return;

      const previewSource = previewScreen.querySelector("video, img");

      if (!isValidSource(previewSource)) {
        message.textContent = "Select a source first.";
        return;
      }

      switching = true;

      const performTake = () => {
        if (!previewSource.isConnected ||
            !isValidSource(previewSource)) {
          programScreen.style.opacity = "1";
          message.textContent = "Source stopped. Select again.";
          switching = false;
          return;
        }

        const programSource = programScreen.querySelector("video, img");

        if (programSource) {
          programScreen.replaceChildren(previewSource);
          previewScreen.replaceChildren(programSource);

          message.textContent = "Sources swapped successfully.";
        } else {
          programScreen.replaceChildren(previewSource);
          previewScreen.textContent = "Select a source to preview.";

          message.textContent = "Source is LIVE on Program.";
        }

        programScreen.style.opacity = "1";
        switching = false;
      };

      if (animated) {
        message.textContent = "Transition in progress...";
        programScreen.style.transition = "opacity 0.5s ease";
        programScreen.style.opacity = "0";

        setTimeout(performTake, 500);
      } else {
        performTake();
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
        !stopButton || !status || !previewScreen) return;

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

      previewScreen.replaceChildren(previewVideo);

      message.textContent = facingMode === "environment"
        ? "Rear camera connected."
        : "Front camera connected.";

      status.textContent = "CONNECTED";
    }

    startButton.addEventListener("click", async () => {
      if (cameraStream) return;

      startButton.disabled = true;

      try {
        await startCamera();
      } catch (error) {
        message.textContent = `Camera 01: ${error.name} — ${error.message}`;
        status.textContent = "ERROR";
      } finally {
        startButton.disabled = false;
      }
    });

    switchButton.addEventListener("click", async () => {
      if (!cameraStream) {
        message.textContent = "Start the camera first.";
        return;
      }

      switchButton.disabled = true;

      try {
        cameraStream.getTracks().forEach(track => track.stop());
        cameraStream = null;
        video.srcObject = null;
        status.textContent = "DISCONNECTED";

        facingMode = facingMode === "environment" ? "user" : "environment";

        await startCamera();
      } catch (error) {
        message.textContent = `Could not switch: ${error.name} — ${error.message}`;
        status.textContent = "ERROR";
      } finally {
        switchButton.disabled = false;
      }
    });

    stopButton.addEventListener("click", () => {
      if (cameraStream) {
        cameraStream.getTracks().forEach(track => track.stop());
        cameraStream = null;
      }

      video.srcObject = null;

      for (const screen of [previewScreen,
        document.querySelector(".program-screen")]) {
        const output = screen?.querySelector("video");

        if (output?.srcObject) {
          screen.textContent = "Select a source to preview.";
        }
      }

      message.textContent = "Camera is stopped.";
      status.textContent = "DISCONNECTED";
      facingMode = "environment";
    });
  },

  // CAMERA 02: VIDEO FILE SOURCE
  setupCamera02() {
    this.setupVideoFileSource(2);
  },

  // CAMERA 03: VIDEO FILE SOURCE
  setupCamera03() {
    this.setupVideoFileSource(3);
  },

  // SHARED VIDEO FILE SOURCE SYSTEM
  setupVideoFileSource(number) {
    const video = document.getElementById(`camera-${number}-preview`);
    const fileInput = document.getElementById(`video-file-${number}`);
    const startButton = document.getElementById(`start-camera-${number}`);
    const stopButton = document.getElementById(`stop-camera-${number}`);
    const previewButton = document.getElementById(`preview-camera-${number}`);
    const message = document.getElementById(`camera-${number}-message`);
    const status = document.getElementById(`camera-${number}-status`);
    const previewScreen = document.querySelector(".preview-screen");
    const programScreen = document.querySelector(".program-screen");

    if (!video || !fileInput || !startButton || !stopButton ||
        !previewButton || !message || !status ||
        !previewScreen || !programScreen) return;

    let videoUrl = null;

    // LOAD VIDEO
    startButton.addEventListener("click", async () => {
      const file = fileInput.files[0];

      if (!file) {
        message.textContent = "Choose a video file first.";
        return;
      }

      if (videoUrl) {
        URL.revokeObjectURL(videoUrl);
      }

      videoUrl = URL.createObjectURL(file);

      video.src = videoUrl;
      video.loop = true;
      video.muted = true;

      try {
        await video.play();

        status.textContent = "LOADED";
        message.textContent = `Loaded: ${file.name}`;
      } catch (error) {
        status.textContent = "ERROR";
        message.textContent = `Video error: ${error.message}`;
      }
    });

    // SEND VIDEO TO PREVIEW
    previewButton.addEventListener("click", () => {
      if (!videoUrl || video.readyState < 2) {
        message.textContent = "Load a playable video first.";
        return;
      }

      const previewVideo = document.createElement("video");

      previewVideo.src = videoUrl;
      previewVideo.autoplay = true;
      previewVideo.playsInline = true;
      previewVideo.muted = true;
      previewVideo.loop = true;
      previewVideo.style.width = "100%";
      previewVideo.style.height = "100%";
      previewVideo.style.objectFit = "contain";

      previewScreen.replaceChildren(previewVideo);

      previewVideo.play().catch(console.error);

      message.textContent = `Camera ${number} video is now in Preview.`;
    });

    // STOP VIDEO
    stopButton.addEventListener("click", () => {
      if (videoUrl) {
        for (const screen of [previewScreen, programScreen]) {
          const output = screen.querySelector("video");

          if (output?.getAttribute("src") === videoUrl) {
            output.pause();
            output.removeAttribute("src");
            output.load();
            screen.textContent = "Video stopped.";
          }
        }

        URL.revokeObjectURL(videoUrl);
        videoUrl = null;
      }

      video.pause();
      video.removeAttribute("src");
      video.load();

      fileInput.value = "";

      message.textContent = "Select a video to load.";
      status.textContent = "DISCONNECTED";
    });
  },

  // CAMERA 04: IMAGE / GRAPHICS SOURCE
  setupCamera04() {
    const image = document.getElementById("camera-4-preview");
    const fileInput = document.getElementById("image-file-4");
    const startButton = document.getElementById("start-camera-4");
    const previewButton = document.getElementById("preview-camera-4");
    const stopButton = document.getElementById("stop-camera-4");
    const message = document.getElementById("camera-4-message");
    const status = document.getElementById("camera-4-status");
    const previewScreen = document.querySelector(".preview-screen");
    const programScreen = document.querySelector(".program-screen");

    if (!image || !fileInput || !startButton || !previewButton ||
        !stopButton || !message || !status ||
        !previewScreen || !programScreen) return;

    let imageUrl = null;

    // LOAD IMAGE
    startButton.addEventListener("click", () => {
      const file = fileInput.files[0];

      if (!file) {
        message.textContent = "Choose an image file first.";
        return;
      }

      if (imageUrl) {
        URL.revokeObjectURL(imageUrl);
      }

      imageUrl = URL.createObjectURL(file);

      image.src = imageUrl;
      image.style.display = "block";

      status.textContent = "LOADED";
      message.textContent = `Loaded: ${file.name}`;
    });

    // SEND IMAGE TO PREVIEW
    previewButton.addEventListener("click", () => {
      if (!imageUrl || !image.complete || image.naturalWidth === 0) {
        message.textContent = "Load a valid image first.";
        return;
      }

      const previewImage = document.createElement("img");

      previewImage.src = imageUrl;
      previewImage.alt = "Camera 04 graphics output";
      previewImage.style.width = "100%";
      previewImage.style.height = "100%";
      previewImage.style.objectFit = "contain";

      previewScreen.replaceChildren(previewImage);

      message.textContent = "Camera 04 image is now in Preview.";
    });

    // STOP IMAGE
    stopButton.addEventListener("click", () => {
      if (imageUrl) {
        for (const screen of [previewScreen, programScreen]) {
          const output = screen.querySelector("img");

          if (output?.getAttribute("src") === imageUrl) {
            output.removeAttribute("src");
            screen.textContent = "Image stopped.";
          }
        }

        URL.revokeObjectURL(imageUrl);
        imageUrl = null;
      }

      image.removeAttribute("src");
      image.style.display = "none";
      fileInput.value = "";

      message.textContent = "Select an image to load.";
      status.textContent = "DISCONNECTED";
    });
  }
};

// START STUDIO
document.addEventListener("DOMContentLoaded", () => {
  PocketBroadcast.initialize();
});
