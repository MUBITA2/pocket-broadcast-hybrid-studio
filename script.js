
"use strict";

// POCKET BROADCAST HYBRID STUDIO
// Stage 2: Studio interface interactions

const PocketBroadcast = {
  version: "1.0",

     initialize() {
    this.setupNavigation();
    this.setupSwitcher();
    this.setupMultiview();
    this.setupScenePresets();
    this.setupPictureInPicture();
    this.setupCamera();
    this.setupCamera02();
    this.setupCamera03();
    this.setupCamera04();
    this.setupAudioMixer();
    this.setupMicrophone();
    this.setupRecording();
    this.setupBroadcast();
    this.setupChannelManager();
    this.setupNewsGraphics();
    this.setupNewsCountdown();
    this.setupTalkShow();
    this.setupContactAndPlayback();
     this.setupProgramGraphics();
    this.setupGreenScreen();
        console.log("Studio controls are ready.");
  },

  // NAVIGATION SYSTEM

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
    const dissolveButton = document.getElementById("dissolve-button");
    

    const durationInput = document.getElementById("transition-duration");
    const message = document.getElementById("switcher-message");
    const programScreen = document.querySelector(".program-screen");
    const previewScreen = document.querySelector(".preview-screen");

    if (!takeButton || !transitionButton || !dissolveButton ||
        !durationInput || !message || !programScreen || !previewScreen) return;

    let switching = false;

    const isValidSource = source => {
      if (!source) return false;
      if (source.tagName === "VIDEO") {
        return Boolean(source.srcObject?.active || source.getAttribute("src"));
      }
      return source.tagName === "IMG" && Boolean(source.getAttribute("src"));
    };

    const getDuration = () => {
      const value = durationInput.valueAsNumber;
      const seconds = Number.isFinite(value)
        ? Math.min(5, Math.max(0.1, value))
        : 0.5;
      durationInput.value = seconds.toFixed(1);
      return Math.round(seconds * 1000);
    };

    const switchSource = (mode = "take") => {
      if (switching) return;

      const next = previewScreen.querySelector("video, img");
      const current = programScreen.querySelector("video, img");

      if (!isValidSource(next)) {
        message.textContent = "Select a source first.";
        return;
      }

      const duration = mode === "take" ? 0 : getDuration();
      switching = true;

      const finish = () => {
        if (!next.isConnected || !isValidSource(next)) {
          programScreen.style.opacity = "1";
          message.textContent = "Source stopped. Select again.";
          switching = false;
          return;
        }

        programScreen.replaceChildren(next);
        if (current && isValidSource(current)) {
          previewScreen.replaceChildren(current);
        } else {
          previewScreen.textContent = "Select a source to preview.";
        }

        programScreen.style.opacity = "1";
        message.textContent = mode === "dissolve" && current
          ? "Dissolve complete."
          : current ? "Sources swapped successfully." : "Source is LIVE on Program.";
        switching = false;
      };

      if (mode === "dissolve" && current) {
        message.textContent = "Dissolve in progress...";
        const oldStyle = next.style.cssText;
        const oldPosition = programScreen.style.position;
        programScreen.style.position = "relative";

        Object.assign(next.style, {
          position: "absolute",
          inset: "0",
          width: "100%",
          height: "100%",
          objectFit: "contain",
          zIndex: "2",
          opacity: "0",
          transition: `opacity ${duration}ms ease`
        });

        programScreen.appendChild(next);
        void next.offsetWidth;
        next.style.opacity = "1";

        setTimeout(() => {
          next.style.cssText = oldStyle;
          programScreen.style.position = oldPosition;
          finish();
        }, duration);
      } else if (mode === "transition") {
        message.textContent = "Transition in progress...";
        programScreen.style.transition = `opacity ${duration}ms ease`;
        programScreen.style.opacity = "0";
        setTimeout(finish, duration);
      } else {
        finish();
      }
    };

    takeButton.addEventListener("click", () => switchSource("take"));
    transitionButton.addEventListener("click", () => switchSource("transition"));
    dissolveButton.addEventListener("click", () => switchSource("dissolve"));
        const intervalInput = document.getElementById("auto-swap-interval");
    const startAuto = document.getElementById("start-auto-swap");
    const stopAuto = document.getElementById("stop-auto-swap");

    let autoTimer = null;

    if (intervalInput && startAuto && stopAuto) {
      startAuto.addEventListener("click", () => {
        if (autoTimer !== null) return;

        const next = previewScreen.querySelector("video, img");
        const current = programScreen.querySelector("video, img");

        if (!isValidSource(next) || !isValidSource(current)) {
          message.textContent = "Load a source in both monitors first.";
          return;
        }

        const value = intervalInput.valueAsNumber;
        const seconds = Number.isFinite(value)
          ? Math.min(60, Math.max(1, Math.round(value)))
          : 3;

        intervalInput.value = seconds;
        autoTimer = setInterval(() => {
          const next = previewScreen.querySelector("video, img");
          const current = programScreen.querySelector("video, img");

          if (!isValidSource(next) || !isValidSource(current)) {
            clearInterval(autoTimer);
            autoTimer = null;
            message.textContent = "Auto Swap stopped: source missing.";
            return;
          }

          switchSource("take");
          message.textContent = `Auto Swap active: every ${seconds}s.`;
        }, seconds * 1000);

        message.textContent = `Auto Swap active: every ${seconds}s.`;
      });

      stopAuto.addEventListener("click", () => {
        clearInterval(autoTimer);
        autoTimer = null;
        message.textContent = "Auto Swap stopped.";
      });
    }
  },
    // MUBITA TV MULTIVIEW MONITOR
  setupMultiview() {
    const sources = [
      {
        id: "multiview-camera-1",
        source: "camera-preview"
      },
      {
        id: "multiview-camera-2",
        source: "camera-2-preview"
      },
      {
        id: "multiview-camera-3",
        source: "camera-3-preview"
      },
      {
        id: "multiview-camera-4",
        source: "camera-4-preview"
      },
      {
        id: "multiview-preview",
        screen: "preview-screen"
      },
      {
        id: "multiview-program",
        screen: "program-screen"
      }
    ];

    const monitors = new Map();
    // MUBITA TV TALLY CONTROL

function getMediaKey(source) {
  if (!source) return null;

  if (source.tagName === "IMG") {
    return source.currentSrc || source.src || null;
  }

  return source.srcObject ||
    source.currentSrc ||
    source.src ||
    null;
}

function setTally(id, status) {
  const indicator = document.getElementById(id);
  if (!indicator) return;

  indicator.textContent = status.toUpperCase();
  indicator.className = "tally-indicator tally-" + status;
}

    function updateMonitor(tile, source) {
      if (!tile) return;

      if (!source) {
        if (monitors.get(tile) !== null) {
          tile.replaceChildren();
          const label = document.createElement("span");
          label.textContent = "NO SIGNAL";
          tile.appendChild(label);
          monitors.set(tile, null);
        }
        return;
      }

      const isImage = source.tagName === "IMG";
      const mediaKey = isImage
        ? source.currentSrc || source.src
        : source.srcObject || source.currentSrc || source.src;

      if (!mediaKey) {
        updateMonitor(tile, null);
        return;
      }

      const previous = monitors.get(tile);

      if (
        previous &&
        previous.element === source &&
        previous.key === mediaKey
      ) {
        return;
      }

      let monitor;

      if (isImage) {
        monitor = document.createElement("img");
        monitor.src = mediaKey;
        monitor.alt = "Multiview source";
      } else {
        monitor = document.createElement("video");

        monitor.autoplay = true;
        monitor.muted = true;
        monitor.playsInline = true;
        monitor.loop = true;

        if (source.srcObject) {
          monitor.srcObject = source.srcObject;
        } else {
          monitor.src = mediaKey;
        }

        monitor.addEventListener("loadedmetadata", () => {
          if (
            Number.isFinite(source.currentTime) &&
            source.currentTime > 0
          ) {
            try {
              monitor.currentTime = source.currentTime;
            } catch (error) {}
          }

          monitor.play().catch(() => {});
        }, { once: true });

        monitor.play().catch(() => {});
      }

      tile.replaceChildren(monitor);

      monitors.set(tile, {
        element: source,
        key: mediaKey
      });
    }

    function refreshMultiview() {
  sources.forEach(item => {
    const tile = document.getElementById(item.id);
    let source = null;

    if (item.screen) {
      const screen = document.querySelector(
        "." + item.screen
      );

      if (screen) {
        source = screen.querySelector("video, img");
      }
    } else {
      source = document.getElementById(item.source);
    }

    if (
      source &&
      source.tagName === "VIDEO" &&
      !source.srcObject &&
      !source.currentSrc &&
      !source.src
    ) {
      source = null;
    }

    if (
      source &&
      source.tagName === "IMG" &&
      !source.src
    ) {
      source = null;
    }

    updateMonitor(tile, source);
  });

  // CHECK PREVIEW AND PROGRAM SOURCES

  const previewScreen = document.querySelector(".preview-screen");
  const programScreen = document.querySelector(".program-screen");

  const previewSource = previewScreen
    ? previewScreen.querySelector("video, img")
    : null;

  const programSource = programScreen
    ? programScreen.querySelector("video, img")
    : null;

  const previewKey = getMediaKey(previewSource);
  const programKey = getMediaKey(programSource);

  // PREVIEW AND PROGRAM TALLY

  setTally(
    "tally-preview",
    previewKey ? "preview" : "standby"
  );

  setTally(
    "tally-program",
    programKey ? "program" : "standby"
  );

  // INDIVIDUAL CAMERA TALLY

  const cameras = [
    ["camera-preview", "tally-camera-1"],
    ["camera-2-preview", "tally-camera-2"],
    ["camera-3-preview", "tally-camera-3"],
    ["camera-4-preview", "tally-camera-4"]
  ];

  cameras.forEach(([sourceId, tallyId]) => {
    const camera = document.getElementById(sourceId);
    const cameraKey = getMediaKey(camera);

    let status = "standby";

    if (cameraKey && cameraKey === programKey) {
      status = "program";
    } else if (cameraKey && cameraKey === previewKey) {
      status = "preview";
    }

    setTally(tallyId, status);
  });
            } // End refreshMultiview()

  refreshMultiview();

  setInterval(refreshMultiview, 1000);

  console.log("MUBITA TV Multiview monitoring initialized.");

}, // End setupMultiview()
// PRODUCTION SCENE PRESETS
setupScenePresets() {
  const nameInput = document.getElementById("scene-preset-name");
  const presetList = document.getElementById("scene-preset-list");
  const saveButton = document.getElementById("save-scene-preset");
  const loadButton = document.getElementById("load-scene-preset");
  const deleteButton = document.getElementById("delete-scene-preset");
  const renameButton = document.getElementById("rename-scene-preset");
  const message = document.getElementById("scene-preset-message");

  if (!nameInput || !presetList || !saveButton ||
      !loadButton || !deleteButton || !message) return;

  const storageKey = "mubitaTVScenePresets";
  const sourceIds = [
    "camera-preview",
    "camera-2-preview",
    "camera-3-preview",
    "camera-4-preview"
  ];

  let presets = {};

  try {
    presets = JSON.parse(localStorage.getItem(storageKey)) || {};
  } catch (error) {
    presets = {};
  }

  const getSourceId = screen => {
    const media = screen?.querySelector("video, img");
    if (!media) return null;

    return sourceIds.find(id => {
      const source = document.getElementById(id);
      if (!source) return false;

      if (source.tagName !== media.tagName) return false;

      if (source.tagName === "VIDEO" && source.srcObject) {
        return source.srcObject === media.srcObject;
      }

      return Boolean(
        source.currentSrc &&
        source.currentSrc === media.currentSrc
      ) || Boolean(
        source.src && source.src === media.src
      );
    }) || null;
  };

  const renderPresets = () => {
    presetList.replaceChildren();

    const names = Object.keys(presets);

    if (!names.length) {
      const option = document.createElement("option");
      option.value = "";
      option.textContent = "No scenes saved";
      presetList.appendChild(option);
      return;
    }

    names.forEach(name => {
      const option = document.createElement("option");
      option.value = name;
      option.textContent = name;
      presetList.appendChild(option);
    });
  };

  const savePresets = () => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(presets));
      return true;
    } catch (error) {
      message.textContent = "Could not save scene presets.";
      return false;
    }
  };

  saveButton.addEventListener("click", () => {
    const name = nameInput.value.trim();
    if (!name) {
      message.textContent = "Enter a scene name first.";
      return;
    }

    const preview = document.querySelector(".preview-screen");
    const program = document.querySelector(".program-screen");

    presets[name] = {
      preview: getSourceId(preview),
      program: getSourceId(program)
    };

    if (!savePresets()) return;

    renderPresets();
    presetList.value = name;
    message.textContent = `Scene "${name}" saved.`;
  });

  loadButton.addEventListener("click", () => {
  const name = presetList.value;
  const scene = presets[name];

  if (!scene) {
    message.textContent = "Select a saved scene first.";
    return;
  }

  const preview = document.querySelector(".preview-screen");
  const program = document.querySelector(".program-screen");

  const getSource = id =>
    id ? document.getElementById(id) : null;

  const isReady = source => {
    if (!source) return false;

    if (source.tagName === "VIDEO") {
      if (source.srcObject) {
        return source.srcObject.getTracks().some(
          track => track.readyState === "live"
        );
      }

      return Boolean(source.currentSrc || source.src) &&
        source.readyState >= 2;
    }

    if (source.tagName === "IMG") {
      return source.complete && source.naturalWidth > 0;
    }

    return false;
  };

  const previewSource = getSource(scene.preview);
  const programSource = getSource(scene.program);

  if (
    (scene.preview && !isReady(previewSource)) ||
    (scene.program && !isReady(programSource))
  ) {
    message.textContent =
      "Reload missing media sources before recalling this scene.";
    return;
  }

  const createOutput = source => {
    if (!source) return null;

    const output = document.createElement(
      source.tagName.toLowerCase()
    );

    if (source.tagName === "VIDEO") {
      output.autoplay = true;
      output.playsInline = true;
      output.loop = source.loop;
      output.muted = source.muted;
      output.volume = source.volume;

      if (source.srcObject) {
        output.srcObject = source.srcObject;
      } else {
        output.src = source.currentSrc || source.src;
        output.currentTime = source.currentTime || 0;
      }

      output.play().catch(() => {});
    } else {
      output.src = source.currentSrc || source.src;
    }

    output.style.width = "100%";
    output.style.height = "100%";
    output.style.objectFit = "contain";

    return output;
  };

  const previewOutput = createOutput(previewSource);
  const programOutput = createOutput(programSource);

  preview.replaceChildren(
    previewOutput ||
    document.createTextNode("Select a source to preview.")
  );

  program.replaceChildren(
    programOutput ||
    document.createTextNode("Nothing is currently on air.")
  );

  message.textContent = `Scene "${name}" recalled.`;
 });
renameButton.addEventListener("click", () => {
  const oldName = presetList.value;
  const newName = nameInput.value.trim();
  const scene = presets[oldName];

  if (!scene) {
    message.textContent = "Select a scene to rename.";
    return;
  }

  if (!newName) {
    message.textContent = "Enter the new scene name.";
    return;
  }

  if (newName === oldName) {
    message.textContent = "The scene already has that name.";
    return;
  }

  if (presets[newName]) {
    message.textContent = "A scene with that name already exists.";
    return;
  }

  presets[newName] = scene;
  delete presets[oldName];

  if (!savePresets()) {
    delete presets[newName];
    presets[oldName] = scene;
    return;
  }

  renderPresets();
  presetList.value = newName;
  nameInput.value = newName;

  message.textContent =
    `Scene renamed to "${newName}".`;
});
deleteButton.addEventListener("click", () => {
  const name = presetList.value;

  if (!name || !presets[name]) {
    message.textContent = "Select a scene to delete.";
    return;
  }

  delete presets[name];

  if (!savePresets()) return;

  renderPresets();
  message.textContent = `Scene "${name}" deleted.`;
});

  renderPresets();
  console.log("MUBITA TV Scene Presets initialized.");
},
// MICROPHONE CHANNEL 01
  setupMicrophone() {
    const start = document.getElementById("start-microphone");
    const mute = document.getElementById("audio-mute-1");
    const volume = document.getElementById("audio-volume-1");
    const status = document.getElementById("microphone-status");
    const levelBar = document.getElementById("microphone-level-bar");
    const levelValue = document.getElementById("microphone-level-value");
    const peakMarker = document.getElementById("microphone-peak-marker");
    const clippingStatus = document.getElementById("microphone-clipping-status");
    const peakValue = document.getElementById("microphone-peak-value");
    
    
  if (!start || !mute || !volume || !status) return;

if (levelBar) levelBar.style.width = "0%";
if (levelValue) levelValue.textContent = "0%";

    let stream = null;
    let context = null;
    let gain = null;
    let muted = true;
    let analyser = null;
    let meterFrame = null;
    let meterData = null;
    let peakLevel = 0;
    let peakHold = 0;
    this.microphoneOutput = null;

    const sync = () => {
      if (gain) {
        gain.gain.value = muted ? 0 : Number(volume.value) / 100;
      }
      mute.textContent = muted ? "Unmute" : "Mute";
      if (stream) {
        status.textContent = muted
          ? "Microphone connected — muted"
          : "Microphone connected — unmuted";
      }
    };
    const resetMeter = () => {
      if (meterFrame !== null) {
        cancelAnimationFrame(meterFrame);
      }

      meterFrame = null;
       peakLevel = 0;
      peakHold = 0;
      if (peakValue) peakValue.textContent = "PEAK: 0%";
     if (clippingStatus) {
      clippingStatus.textContent = "SIGNAL NORMAL";
      clippingStatus.classList.remove("clipping-warning");
    }
     

      if (levelBar) levelBar.style.width = "0%";
      if (levelValue) levelValue.textContent = "0%";
      if (peakMarker) peakMarker.style.left = "0%";
    };

    const updateMeter = () => {
      if (!analyser || !meterData) return;

      analyser.getByteTimeDomainData(meterData);

      let sum = 0;
     let samplePeak = 0;

      for (let i = 0; i < meterData.length; i++) {
      const sample = (meterData[i] - 128) / 128;
      sum += sample * sample;
      samplePeak = Math.max(samplePeak, Math.abs(sample));
      }

      const rms = Math.sqrt(sum / meterData.length);
      const level = Math.min(100, Math.round(rms * 300));
      if (clippingStatus && samplePeak >= 0.98) {
      clippingStatus.textContent = "INPUT OVERLOAD";
      clippingStatus.classList.add("clipping-warning");
} else if (clippingStatus) {
  clippingStatus.textContent = "SIGNAL NORMAL";
  clippingStatus.classList.remove("clipping-warning");
      }

if (level >= peakLevel) {
  peakLevel = level;
  peakHold = 15;
} else if (peakHold > 0) {
  peakHold--;
} else {
  peakLevel = Math.max(level, peakLevel - 1);
}

if (levelBar) levelBar.style.width = level + "%";
if (levelValue) levelValue.textContent = level + "%";
if (peakMarker) peakMarker.style.left = Math.min(97, peakLevel) + "%";
if (peakValue) peakValue.textContent = "PEAK: " + peakLevel + "%";
      meterFrame = requestAnimationFrame(updateMeter);
     };
        start.addEventListener("click", async () => {
        start.disabled = true;

          try {
          if (stream) {
          resetMeter();
          analyser = null;
          meterData = null;

         stream.getTracks().forEach(track => track.stop());
         stream = null;
         if (context) await context.close();
          context = null;
          gain = null;
          this.microphoneOutput = null;
          muted = true;
          start.textContent = "Connect Microphone";
          status.textContent = "Microphone disconnected";
          sync();
          return;
        }

        stream = await navigator.mediaDevices.getUserMedia({
          audio: true,
          video: false
        });

        context = new AudioContext();
        await context.resume();

        const source = context.createMediaStreamSource(stream);
        analyser = context.createAnalyser();
        analyser.fftSize = 256;
        meterData = new Uint8Array(analyser.fftSize);
        source.connect(analyser);
        gain = context.createGain();
        const output = context.createMediaStreamDestination();

        muted = true;
        sync();
        source.connect(gain);
        gain.connect(output);

        this.microphoneOutput = output.stream;
       start.textContent = "Disconnect Microphone";
       sync();
       updateMeter();
       } catch (error) {
       resetMeter();
       analyser = null;
       meterData = null;

       stream?.getTracks().forEach(track => track.stop());
       stream = null;
        if (context && context.state !== "closed") {
          await context.close();
        }
        context = null;
        gain = null;
        this.microphoneOutput = null;
        muted = true;
        start.textContent = "Connect Microphone";
        status.textContent = `Microphone error: ${error.message}`;
        sync();
      } finally {
        start.disabled = false;
      }
    });

      mute.addEventListener("click", () => {
      if (!stream) return;
      muted = !muted;
      sync();
    });

    volume.addEventListener("input", sync);
    
    sync();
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
      video.muted = false;
      video.volume = 1;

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
      previewVideo.muted = video.muted;
      previewVideo.volume = video.volume;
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
  },
     // MUBITA TV NEWS COUNTDOWN
  setupNewsCountdown() {
    const program = document.querySelector(".program-screen");
    if (!program) return;

    const panel = document.createElement("div");
    panel.innerHTML = `
      <h3>News Countdown</h3>
      <button type="button">Start 30s Countdown</button>
      <button type="button">Restart Countdown</button>
      <button type="button">Hide Countdown</button>
      <span>Ready</span>
    `;

    program.insertAdjacentElement("afterend", panel);

    const [start, restart, hide] =
      panel.querySelectorAll("button");
    const status = panel.querySelector("span");

    const canvas = document.createElement("canvas");
    canvas.width = 1280;
    canvas.height = 720;
    canvas.id = "news-countdown-canvas";

    Object.assign(canvas.style, {
      position: "absolute",
      inset: "0",
      width: "100%",
      height: "100%",
      zIndex: "10",
      pointerEvents: "none"
    });

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let started = 0;
    let frame = null;
    let active = false;
    let soundContext = null;
    let soundBus = null;
    let soundMonitor = null;
    let lastSecond = null;
    const soundNotes = new Set();

    const prepareSound = () => {
      if (!soundContext) {
        soundContext = new AudioContext();
        soundBus = soundContext.createGain();
        soundBus.gain.value = 0.35;
        soundMonitor = soundContext.createGain();
        soundBus.connect(soundMonitor);
        soundMonitor.connect(soundContext.destination);

        const output = soundContext.createMediaStreamDestination();
        soundBus.connect(output);
        this.countdownAudioOutput = output.stream;
      }

        const a = lon * Math.PI / 180 + angle;
        const b = lat * Math.PI / 180;
        return {
          x: cx + r * Math.cos(b) * Math.sin(a),
          y: cy - r * Math.sin(b),
          z: Math.cos(b) * Math.cos(a)
        };
      };

      ctx.fillStyle = "#78dcff";
      for (const polygon of continents) {
        const points = polygon.map(p => project(...p));
        if (points.some(p => p.z < 0.05)) continue;
        ctx.beginPath();
        points.forEach((p, i) =>
          i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)
        );
        ctx.closePath();
        ctx.fill();
      }

      ctx.strokeStyle = "rgba(160,225,255,0.45)";
      ctx.lineWidth = 1.5;

      const trace = points => {
        ctx.beginPath();
        let visible = false;
        for (const p of points) {
          if (p.z <= 0) {
            visible = false;
          } else {
            if (visible) ctx.lineTo(p.x, p.y);
            else ctx.moveTo(p.x, p.y);
            visible = true;
          }
        }
        ctx.stroke();
      };

      for (let lat = -60; lat <= 60; lat += 30) {
        const points = [];
        for (let lon = -180; lon <= 180; lon += 3)
          points.push(project(lon, lat));
        trace(points);
      }

      for (let lon = -180; lon < 180; lon += 30) {
        const points = [];
        for (let lat = -90; lat <= 90; lat += 3)
          points.push(project(lon, lat));
        trace(points);
      }

      const shade = ctx.createLinearGradient(cx-r, 0, cx+r, 0);
      shade.addColorStop(0, "transparent");
      shade.addColorStop(1, "rgba(0,0,20,0.7)");
      ctx.fillStyle = shade;
      ctx.fillRect(cx-r, cy-r, r*2, r*2);
      ctx.restore();

      ctx.strokeStyle = "#75d9ff";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
    };

        
  // MUBITA TV PROFESSIONAL NEWS COUNTDOWN
  setupNewsCountdown() {
    const program = document.querySelector(".program-screen");
    if (!program) return;

    const panel = document.createElement("div");
    panel.className = "news-countdown-controls";
    panel.innerHTML = `
      <h3>MUBITA TV NEWS COUNTDOWN</h3>
      <button type="button">Start 30s Countdown</button>
      <button type="button">Restart Countdown</button>
      <button type="button">Hide Countdown</button>
      <label>
        Countdown Volume
        <input type="range" min="0" max="100" value="65">
      </label>
      <span>READY</span>
    `;

    program.insertAdjacentElement("afterend", panel);

    const [start, restart, hide] =
      panel.querySelectorAll("button");
    const volumeControl = panel.querySelector("input");
    const status = panel.querySelector("span");

    const canvas = document.createElement("canvas");
    canvas.id = "news-countdown-canvas";
    canvas.width = 1280;
    canvas.height = 720;

    Object.assign(canvas.style, {
      position: "absolute",
      inset: "0",
      width: "100%",
      height: "100%",
      zIndex: "10",
      pointerEvents: "none"
    });

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let soundContext = null;
    let soundBus = null;
    let soundOutput = null;
    let started = 0;
    let frame = null;
    let liveTimer = null;
    let active = false;
    let lastSecond = null;
    const soundNotes = new Set();

    const prepareSound = async () => {
      const AudioEngine =
        window.AudioContext || window.webkitAudioContext;

      if (!AudioEngine) {
        throw new Error("Audio is not supported by this browser.");
      }

      if (!soundContext) {
        soundContext = new AudioEngine();

        soundBus = soundContext.createGain();
        soundBus.connect(soundContext.destination);

        soundOutput = soundContext.createMediaStreamDestination();
        soundBus.connect(soundOutput);

        this.countdownAudioOutput = soundOutput.stream;
      }

      soundBus.gain.value =
        Number(volumeControl.value) / 100;

      if (soundContext.state !== "running") {
        await soundContext.resume();
      }
    };

    const stopSound = () => {
      soundNotes.forEach(note => {
        try {
          note.stop();
        } catch {}
      });

      soundNotes.clear();
    };

    const tone = (
      frequency,
      duration = 0.2,
      level = 0.2,
      delay = 0
    ) => {
      if (!soundContext || soundContext.state !== "running") {
        return;
      }

      const now = soundContext.currentTime + delay;
      const oscillator = soundContext.createOscillator();
      const gain = soundContext.createGain();

      oscillator.type = "sine";
      oscillator.frequency.setValueAtTime(frequency, now);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(level, now + 0.025);
      gain.gain.exponentialRampToValueAtTime(
        0.001,
        now + duration
      );

      oscillator.connect(gain);
      gain.connect(soundBus);

      soundNotes.add(oscillator);

      oscillator.onended = () => {
        soundNotes.delete(oscillator);
        oscillator.disconnect();
        gain.disconnect();
      };

      oscillator.start(now);
      oscillator.stop(now + duration + 0.05);
    };

    const playCountdownSound = remaining => {
      if (remaining === lastSecond) return;
      lastSecond = remaining;

      if (remaining === 0) {
        // ORIGINAL MUBITA TV OPENING STING
        tone(392, 0.75, 0.28, 0);
        tone(523, 0.85, 0.28, 0.18);
        tone(659, 1.0, 0.30, 0.36);
        tone(784, 1.2, 0.32, 0.58);
        return;
      }

      if (remaining <= 3) {
        const frequencies = {
          3: 660,
          2: 784,
          1: 988
        };

        tone(frequencies[remaining], 0.38, 0.30);
        return;
      }

      if (remaining <= 10) {
        tone(660 + (10 - remaining) * 22, 0.20, 0.24);
        return;
      }

      if (remaining <= 20) {
        tone(440, 0.16, 0.19);
        return;
      }

      tone(330, 0.20, 0.15);
    };

    const drawGlobe = (cx, cy, radius, angle) => {
      ctx.save();

      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.clip();

      const ocean = ctx.createRadialGradient(
        cx - radius * 0.4,
        cy - radius * 0.5,
        5,
        cx,
        cy,
        radius * 1.3
      );

      ocean.addColorStop(0, "#48d5ff");
      ocean.addColorStop(0.55, "#075ca8");
      ocean.addColorStop(1, "#010b28");

      ctx.fillStyle = ocean;
      ctx.fillRect(
        cx - radius,
        cy - radius,
        radius * 2,
        radius * 2
      );

      ctx.strokeStyle = "rgba(160,225,255,0.65)";
      ctx.lineWidth = 1.5;

      // Rotating longitude lines
      for (let i = 0; i < 6; i++) {
        const width = Math.abs(
          Math.sin(angle + i * Math.PI / 6)
        ) * radius;

        ctx.beginPath();
        ctx.ellipse(
          cx, cy, Math.max(2, width), radius,
          0, 0, Math.PI * 2
        );
        ctx.stroke();
      }

      // Latitude lines
      for (let i = -2; i <= 2; i++) {
        const y = cy + i * radius * 0.32;
        const width = Math.sqrt(
          Math.max(0, radius * radius -
          (y - cy) * (y - cy))
        );

        ctx.beginPath();
        ctx.ellipse(
          cx, y, width, radius * 0.13,
          0, 0, Math.PI * 2
        );
        ctx.stroke();
      }

      ctx.restore();

      ctx.strokeStyle = "#75d9ff";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.stroke();
    };

    const drawLiveOpening = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      ctx.fillStyle = "rgba(2,11,34,0.96)";
      ctx.fillRect(0, 0, 1280, 720);

      ctx.fillStyle = "#dc2626";
      ctx.fillRect(32, 32, 180, 58);

      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 30px Arial";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("● LIVE", 122, 62);

      ctx.font = "bold 58px Arial";
      ctx.fillStyle = "#ffffff";
      ctx.fillText("MUBITA TV NEWS", 640, 330);

      ctx.font = "bold 32px Arial";
      ctx.fillStyle = "#55c9ff";
      ctx.fillText("WE ARE LIVE", 640, 410);
    };

    const draw = () => {
      if (!active) return;

      const elapsed =
        (performance.now() - started) / 1000;

      const remaining = Math.max(
        0,
        30 - Math.floor(elapsed)
      );

      playCountdownSound(remaining);

      ctx.clearRect(0, 0, 1280, 720);

      if (remaining === 0) {
        drawLiveOpening();
        status.textContent = "LIVE — Opening sequence";

        active = false;

        liveTimer = setTimeout(() => {
          canvas.remove();
          status.textContent = "LIVE — Program source revealed";
        }, 2500);

        return;
      }

      const background = ctx.createLinearGradient(
        0, 0, 1280, 720
      );

      background.addColorStop(0, "#020b22");
      background.addColorStop(0.5, "#063d79");
      background.addColorStop(1, "#080c24");

      ctx.fillStyle = background;
      ctx.fillRect(0, 0, 1280, 720);

      const sweep = (elapsed * 110) % 1800 - 300;

      ctx.save();
      ctx.translate(sweep, 0);
      ctx.transform(1, 0, -0.55, 1, 0, 0);

      ctx.fillStyle = "rgba(40,170,255,0.12)";
      ctx.fillRect(0, 0, 180, 720);

      ctx.fillStyle = "#dc2626";
      ctx.fillRect(180, 0, 7, 720);
      ctx.restore();

      drawGlobe(640, 230, 135, elapsed * 0.22);

      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 54px Arial";
      ctx.fillText("MUBITA TV NEWS", 640, 420);

      ctx.font = "bold 24px Arial";
      ctx.fillStyle = "#a5ddff";
      ctx.fillText("BROADCAST STARTING IN", 640, 480);

      ctx.fillStyle =
        remaining <= 10 ? "#ff4545" : "#ffffff";

      ctx.font = "bold 88px monospace";
      ctx.fillText(
        "00:" + String(remaining).padStart(2, "0"),
        640,
        555
      );

      ctx.fillStyle = "#142c4b";
      ctx.fillRect(240, 650, 800, 10);

      ctx.fillStyle =
        remaining <= 10 ? "#ef4444" : "#38bdf8";

      ctx.fillRect(
        240,
        650,
        800 * remaining / 30,
        10
      );

      status.textContent =
        "00:" + String(remaining).padStart(2, "0");

      frame = requestAnimationFrame(draw);
    };

    const restore = () => {
      if (active && !program.contains(canvas)) {
        program.appendChild(canvas);
      }
    };

    const begin = async () => {
      cancelAnimationFrame(frame);
      clearTimeout(liveTimer);
      stopSound();

      canvas.remove();

      try {
        await prepareSound();
      } catch (error) {
        status.textContent = "Audio unavailable: " + error.message;
        return;
      }

      lastSecond = null;
      active = true;
      started = performance.now();

      program.style.position = "relative";
      restore();

      status.textContent = "Countdown started";
      draw();
    };

    volumeControl.addEventListener("input", () => {
      if (soundBus) {
        soundBus.gain.value =
          Number(volumeControl.value) / 100;
      }
    });

    start.addEventListener("click", begin);
    restart.addEventListener("click", begin);

    hide.addEventListener("click", () => {
      active = false;
      cancelAnimationFrame(frame);
      clearTimeout(liveTimer);
      stopSound();

      canvas.remove();
      status.textContent = "Countdown hidden";
    });

    new MutationObserver(restore)
      .observe(program, { childList: true });

    console.log("MUBITA TV Professional News Countdown ready.");
  },

  // NEWS BROADCAST GRAPHICS
  setupNewsGraphics() {
    const headlineInput = document.getElementById("news-headline");
    const presenterInput = document.getElementById("news-presenter");
    const tickerInput = document.getElementById("news-ticker");
    const showButton = document.getElementById("show-news-graphics");
    const hideButton = document.getElementById("hide-news-graphics");
    const programScreen = document.querySelector(".program-screen");

    if (!headlineInput || !presenterInput || !tickerInput ||
        !showButton || !hideButton || !programScreen) return;

    let graphicsVisible = false;

    const graphics = document.createElement("div");
    graphics.id = "news-broadcast-overlay";

    Object.assign(graphics.style, {
      position: "absolute",
      left: "0",
      right: "0",
      bottom: "0",
      zIndex: "5",
      color: "white",
      textAlign: "left",
      fontFamily: "Arial, sans-serif",
      pointerEvents: "none"
    });

    
        const headlineBar = document.createElement("div");

    Object.assign(headlineBar.style, {
      background: "linear-gradient(90deg, #063b70, #087eae)",
      padding: "4px 10px",
      borderLeft: "4px solid #ef4444",
      boxSizing: "border-box"
    });

    const headline = document.createElement("div");

    Object.assign(headline.style, {
      fontSize: "clamp(10px, 1.5vw, 16px)",
      fontWeight: "bold",
      lineHeight: "1.15",
      whiteSpace: "nowrap",
      overflow: "hidden",
      textOverflow: "ellipsis"
    });

    const presenter = document.createElement("div");

    Object.assign(presenter.style, {
      fontSize: "9px",
      marginTop: "2px",
      color: "#dbeafe",
      whiteSpace: "nowrap",
      overflow: "hidden",
      textOverflow: "ellipsis"
    });

    headlineBar.append(headline, presenter);

    const tickerBar = document.createElement("div");

    Object.assign(tickerBar.style, {
      display: "flex",
      alignItems: "center",
      overflow: "hidden",
      background: "#111827",
      borderTop: "2px solid #38bdf8",
      height: "24px",
      minHeight: "24px",
      boxSizing: "border-box"
    });

    const tickerLabel = document.createElement("span");
    tickerLabel.textContent = "NEWS";

    Object.assign(tickerLabel.style, {
      background: "#dc2626",
      padding: "4px 9px",
      fontSize: "10px",
      fontWeight: "bold",
      flexShrink: "0",
      height: "100%",
      display: "flex",
      alignItems: "center",
      justifyContent: "center"
    });
const tickerTrack = document.createElement("div");

Object.assign(tickerTrack.style, {
  position: "relative",
  flex: "1",
  height: "100%",
  overflow: "hidden"
});

const tickerText = document.createElement("span");
tickerText.textContent = "Welcome to Mubita TV News.";
    Object.assign(tickerText.style, {
  display: "inline-block",
  whiteSpace: "nowrap",
  fontSize: "11px",
  fontWeight: "bold",
  position: "absolute",
  left: "100%",
  top: "50%",
  transform: "translateY(-50%)",
  animation: "pocketNewsTicker 16s linear infinite"
});

    tickerTrack.appendChild(tickerText);
    tickerBar.append(tickerLabel, tickerTrack);
    graphics.append(headlineBar, tickerBar);

    const animationStyle = document.createElement("style");
animationStyle.textContent = `
  @keyframes pocketNewsTicker {
    from {
      left: 100%;
      transform: translateX(0);
    }
    to {
      left: 0;
      transform: translateX(-100%);
    }
  }
`;
document.head.appendChild(animationStyle);
    document.head.appendChild(animationStyle);

    const updateGraphics = () => {
      headline.textContent =
        headlineInput.value.trim() || "BREAKING NEWS";

      presenter.textContent =
        presenterInput.value.trim()
          ? "PRESENTED BY " + presenterInput.value.trim()
          : "";

      tickerText.textContent =
        tickerInput.value.trim() || "Welcome to Mubita TV News.";
    };

    const observer = new MutationObserver(() => {
      if (graphicsVisible && !programScreen.contains(graphics)) {
        programScreen.appendChild(graphics);
      }
    });

    observer.observe(programScreen, { childList: true });

    showButton.addEventListener("click", () => {
      updateGraphics();
      graphicsVisible = true;

      if (!programScreen.contains(graphics)) {
        programScreen.appendChild(graphics);
      }
    });

    hideButton.addEventListener("click", () => {
      graphicsVisible = false;
      graphics.remove();
    });

    console.log("News broadcast graphics are ready.");
  },
    // TALK SHOW GRAPHICS
  setupTalkShow() {
    const program = document.querySelector(".program-screen");
    if (!program) return;

    const panel = document.createElement("div");
    panel.innerHTML = `
      <h3>Talk Show / Interview</h3>
      <input placeholder="Show title">
      <input placeholder="Host name">
      <input placeholder="Guest name">
      <button type="button">Show Banner</button>
      <button type="button">Hide Banner</button>
      <button type="button">Show LIVE</button>
      <button type="button">Hide LIVE</button>
    `;

    program.insertAdjacentElement("afterend", panel);

    const [title, host, guest] = panel.querySelectorAll("input");
    const [show, hide, showLive, hideLive] =
      panel.querySelectorAll("button");

    const banner = document.createElement("div");
    banner.id = "talk-show-banner";

        Object.assign(banner.style, {
      position: "absolute",
      bottom: "20px",
      left: "0",
      right: "0",
      width: "auto",
      maxWidth: "100%",
      boxSizing: "border-box",
      padding: "2px 8px",
      borderRadius: "0",
      background: "#142b50",
      color: "white",
      borderLeft: "none",
      fontSize: "clamp(10px, 2.4cqw, 15px)",
      lineHeight: "1.1",
      overflowWrap: "anywhere",
      zIndex: "6",
      pointerEvents: "none"
    });

    const live = document.createElement("div");
    live.id = "live-broadcast-indicator";
    live.textContent = "● LIVE";

    Object.assign(live.style, {
      position: "absolute",
      top: "12px",
      left: "12px",
      background: "#dc2626",
      color: "white",
      padding: "4px 8px",
      borderRadius: "4px",
      fontSize: "12px",
      fontWeight: "bold",
      fontFamily: "Arial, sans-serif",
      zIndex: "7",
      pointerEvents: "none"
    });

    let bannerVisible = false;
    let liveVisible = false;

    const restoreGraphics = () => {
      program.style.position = "relative";

      if (bannerVisible && !program.contains(banner)) {
        program.appendChild(banner);
      }

      if (liveVisible && !program.contains(live)) {
        program.appendChild(live);
      }
    };

    show.addEventListener("click", () => {
      const heading = document.createElement("strong");
      heading.textContent = title.value.trim() || "Talk Show";

      const names = document.createElement("div");
      names.textContent = [
        host.value.trim() && `Host: ${host.value.trim()}`,
        guest.value.trim() && `Guest: ${guest.value.trim()}`
      ].filter(Boolean).join(" | ");

      banner.replaceChildren(heading, names);
      bannerVisible = true;
      restoreGraphics();
    });

    hide.addEventListener("click", () => {
      bannerVisible = false;
      banner.remove();
    });

    showLive.addEventListener("click", () => {
      liveVisible = true;
      restoreGraphics();
    });

    hideLive.addEventListener("click", () => {
      liveVisible = false;
      live.remove();
    });

    new MutationObserver(restoreGraphics)
      .observe(program, { childList: true });
  },
    // VIDEO IN PICTURE
  setupPictureInPicture() {
    const program = document.querySelector(".program-screen");
    const preview = document.querySelector(".preview-screen");

    if (!program || !preview) return;

    const controls = document.createElement("div");
    const show = document.createElement("button");
    const hide = document.createElement("button");

    show.type = "button";
    hide.type = "button";
    show.textContent = "Show Video in Picture";
    hide.textContent = "Hide Video in Picture";

    controls.append(show, hide);
    program.insertAdjacentElement("afterend", controls);

    let overlay = null;

    const removeOverlay = () => {
      overlay?.remove();
      overlay = null;
    };

    show.addEventListener("click", () => {
      const source = preview.querySelector("video, img");
      if (!source) {
        alert("Load a second source into Preview first.");
        return;
      }

      removeOverlay();

      overlay = document.createElement("div");
      overlay.id = "program-pip";

      Object.assign(overlay.style, {
        position: "absolute",
        right: "12px",
        bottom: "25%",
        width: "35%",
        aspectRatio: "16 / 9",
        background: "#000",
        border: "2px solid white",
        overflow: "hidden",
        zIndex: "4",
        pointerEvents: "none"
      });

      const media = document.createElement(
        source.tagName === "VIDEO" ? "video" : "img"
      );

      if (media.tagName === "VIDEO") {
        media.autoplay = true;
        media.playsInline = true;
        media.muted = true;
        media.loop = true;

        if (source.srcObject) {
          media.srcObject = source.srcObject;
        } else {
          media.src = source.src;
          media.currentTime = source.currentTime;
        }
      } else {
        media.src = source.src;
      }

      Object.assign(media.style, {
        width: "100%",
        height: "100%",
        objectFit: "contain"
      });

      overlay.appendChild(media);
      program.style.position = "relative";
      program.appendChild(overlay);

      if (media.tagName === "VIDEO") {
        media.play().catch(console.error);
      }
    });

    hide.addEventListener("click", removeOverlay);

    new MutationObserver(() => {
      if (overlay && !program.contains(overlay)) {
        overlay = null;
      }
    }).observe(program, { childList: true });
  },

   // CONTACT LINE AND PLAYBACK
  setupContactAndPlayback() {
    const program = document.querySelector(".program-screen");
    if (!program) return;

    const panel = document.createElement("div");
    panel.innerHTML = `
      <h3>Contact Line & Playback</h3>
      <input type="text" placeholder="Enter contact message">
      <button type="button">Show Contact</button>
      <button type="button">Hide Contact</button>
            <button type="button">Previous</button>
      <button type="button">Play Program</button>
      <button type="button">Pause Program</button>
      <button type="button">Next</button>
    `;

    program.insertAdjacentElement("afterend", panel);

    const input = panel.querySelector("input");
        const [show, hide, previous, play, pause, next] =
      panel.querySelectorAll("button");
const seekBar = document.createElement("div");
seekBar.style.cssText =
  "display:flex;flex-wrap:wrap;align-items:center;gap:8px;";

const rewind = document.createElement("button");
const forward = document.createElement("button");
const seek = document.createElement("input");

rewind.type = forward.type = "button";
rewind.textContent = "−10s";
forward.textContent = "+10s";

seek.type = "range";
seek.min = "0";
seek.max = "100";
seek.value = "0";
seek.style.flex = "1";

panel.appendChild(seekBar);
seekBar.append(rewind, forward, seek);

const getVideo = () => program.querySelector(":scope > video");

const skip = seconds => {
  const video = getVideo();
  if (!video || !Number.isFinite(video.duration)) return;
  video.currentTime = Math.max(
    0, Math.min(video.duration, video.currentTime + seconds)
  );
};

rewind.onclick = () => skip(-10);
forward.onclick = () => skip(10);

seek.oninput = () => {
  const video = getVideo();
  if (video && Number.isFinite(video.duration)) {
    video.currentTime = video.duration * Number(seek.value) / 100;
  }
};

setInterval(() => {
  const video = getVideo();
  const ready = video && !video.srcObject &&
    Number.isFinite(video.duration) && video.duration > 0;

  rewind.disabled = forward.disabled = seek.disabled = !ready;
  if (ready) seek.value = 100 * video.currentTime / video.duration;
}, 250);
    const line = document.createElement("div");
    line.id = "contact-broadcast-line";

    Object.assign(line.style, {
  position: "absolute",
  bottom: "0",
  left: "0",
  right: "0",
  height: "20px",
  overflow: "hidden",
  background: "linear-gradient(90deg, #142b50, #111827)",
  borderTop: "none",
  color: "white",
  font: "bold 14px Arial",
  textShadow: "1px 1px 3px black",
  zIndex: "8",
  pointerEvents: "none"
});
const text = document.createElement("span");

Object.assign(line.style, {
background: "transparent",
  height: "32px",
  display: "flex",
  alignItems: "center",
  boxSizing: "border-box",
  overflow: "hidden"
});

const track = document.createElement("div");

Object.assign(track.style, {
  position: "relative",
  width: "100%",
  height: "100%",
  overflow: "hidden"
});

Object.assign(text.style, {
  position: "absolute",
  display: "block",
  top: "0",
  left: "100%",
  width: "max-content",
  maxWidth: "none",
  whiteSpace: "nowrap",
  lineHeight: "32px",
  fontSize: "14px",
  fontWeight: "bold",
  animation: "contactScroll 16s linear infinite"
});

const style = document.createElement("style");

style.textContent = `
  @keyframes contactScroll {
    from {
      left: 100%;
      transform: translateX(0);
    }
    to {
      left: 0;
      transform: translateX(-100%);
    }
  }
`;

document.head.appendChild(style);

track.appendChild(text);
line.appendChild(track);
        
    let visible = false;

    const restore = () => {
      if (visible && !program.contains(line)) {
        program.appendChild(line);
      }
    };

    show.onclick = () => {
      if (!input.value.trim()) return;
      text.textContent = input.value.trim();
      visible = true;
      program.style.position = "relative";
      restore();
    };

    hide.onclick = () => {
      visible = false;
      line.remove();
    };

    play.onclick = () => {
      program.querySelector(":scope > video")
        ?.play().catch(console.error);
    };

    pause.onclick = () => {
      program.querySelector(":scope > video")?.pause();
    };
    const history = [];
    let index = -1;

    const updateButtons = () => {
      previous.disabled = index <= 0;
      next.disabled = index >= history.length - 1;
    };

    const rememberVideo = () => {
      const video = program.querySelector(":scope > video");
      const src = video?.getAttribute("src");

      if (!src || history[index] === src) return;

      history.splice(index + 1);
      history.push(src);
      index = history.length - 1;
      updateButtons();
    };

    const goToVideo = (target) => {
      if (target < 0 || target >= history.length) return;

      const video = program.querySelector(":scope > video");
      if (!video || video.srcObject) return;

      index = target;
      video.src = history[index];
      video.play().catch(console.error);
      updateButtons();
    };

    previous.onclick = () => goToVideo(index - 1);
    next.onclick = () => goToVideo(index + 1);

    new MutationObserver(rememberVideo)
      .observe(program, { childList: true });

    rememberVideo();
    updateButtons();
    new MutationObserver(restore)
      .observe(program, { childList: true });
  },
  // GENERAL PROGRAM GRAPHICS
setupProgramGraphics() {
  const program = document.querySelector(".program-screen");
  if (!program) return;

  const panel = document.createElement("div");
  panel.innerHTML = `
    <h3>Program Graphics</h3>
    <input placeholder="Program title">
    <button type="button">Show Title</button>
    <button type="button">Hide Title</button>

    <input placeholder="Guest name">
    <input placeholder="Guest role">
    <button type="button">Show Guest</button>
    <button type="button">Hide Guest</button>

    <input placeholder="Coming up next">
    <button type="button">Show Next</button>
    <button type="button">Hide Next</button>
  `;

  program.insertAdjacentElement("afterend", panel);

  const inputs = panel.querySelectorAll("input");
  const buttons = panel.querySelectorAll("button");

    const makeGraphic = (id, bottom) => {
    const el = document.createElement("div");
    el.id = id;

    Object.assign(el.style, {
      position: "absolute",
      left: "0",
      right: "0",
      bottom,
      boxSizing: "border-box",
      background: "linear-gradient(90deg, #111827, #243b55)",
      color: "white",
      borderLeft: "5px solid #38bdf8",
      padding: "6px 12px",
      font: "bold clamp(12px, 3.5cqw, 22px) Arial",
      textAlign: "left",
      overflowWrap: "anywhere",
      zIndex: "7",
      pointerEvents: "none"
    });

    return el;
  };

    const title = makeGraphic("program-title-graphic", "32px");
  const guest = makeGraphic("guest-name-graphic", "64px");
  const next = makeGraphic("coming-next-graphic", "96px");

  Object.assign(title.style, {
    background: "#d9f5ef",
    color: "#102a43",
    borderLeft: "none",
    font: "bold clamp(11px, 3cqw, 20px) Arial",
    lineHeight: "1.15",
    padding: "4px 10px",
    textAlign: "center"
  });

  Object.assign(guest.style, {
    background: "#0069b4",
    borderLeft: "none",
    font: "normal clamp(9px, 2.4cqw, 15px) Arial",
    lineHeight: "1.1",
    padding: "2px 10px"
  });
    const visible = new Set();

  const stackBanners = () => {
        let bottom = 20;

    for (const el of [title, guest, next]) {
      if (!visible.has(el)) continue;

      el.style.bottom = `${bottom}px`;
      bottom += el.offsetHeight;
    }
  };

  const restore = () => {
    visible.forEach(el => {
      if (!program.contains(el)) program.appendChild(el);
    });

    stackBanners();
  };

  const bind = (el, show, hide, getText) => {
    show.onclick = () => {
      const value = getText();
      if (!value) return;
      el.textContent = value;
      program.style.position = "relative";
      visible.add(el);
      restore();
    };

    hide.onclick = () => {
      visible.delete(el);
      el.remove();
      stackBanners();
    };
  };

  bind(title, buttons[0], buttons[1],
    () => inputs[0].value.trim());

  bind(guest, buttons[2], buttons[3], () =>
    inputs[1].value.trim()
      ? inputs[1].value.trim() +
        (inputs[2].value.trim()
          ? " | " + inputs[2].value.trim() : "")
      : ""
  );

  bind(next, buttons[4], buttons[5], () =>
    inputs[3].value.trim()
      ? "COMING UP NEXT • " + inputs[3].value.trim()
      : ""
  );

  new MutationObserver(restore)
    .observe(program, { childList: true });

  const resizeObserver = new ResizeObserver(stackBanners);
  [program, title, guest, next].forEach(el =>
    resizeObserver.observe(el)
  );
},
  // STUDIO RECORDING SYSTEM
  setupRecording() {
    const startButton = document.getElementById("start-recording");
    const stopButton = document.getElementById("stop-recording");
    const status = document.getElementById("recording-status");
    const playback = document.getElementById("recorded-video");
    const download = document.getElementById("download-recording");
    const program = document.querySelector(".program-screen");

    if (!startButton || !stopButton || !status ||
        !playback || !download || !program) return;

    let recorder = null;
    // BROADCAST ENCODER CONFIGURATION
const encoderResolution =
  document.getElementById("broadcast-resolution");

const encoderFrameRate =
  document.getElementById("broadcast-frame-rate");

const encoderVideoBitrate =
  document.getElementById("broadcast-video-bitrate");

const encoderAudioBitrate =
  document.getElementById("broadcast-audio-bitrate");
    let recordingStream = null;
    let recordingUrl = null;
    let animationFrame = null;
    let chunks = [];
    // READ SELECTED BROADCAST ENCODER SETTINGS
const getRecordingEncoderSettings = () => ({
  resolution: encoderResolution?.value || "1920x1080",
  frameRate: Number(encoderFrameRate?.value || 24),
  videoBitrate: Number(encoderVideoBitrate?.value || 6000),
  audioBitrate: Number(encoderAudioBitrate?.value || 192)
});
    const recordingBar = document.createElement("div");
recordingBar.style.cssText =
  "display:flex;flex-wrap:wrap;align-items:center;gap:8px;";

const pauseRecording = document.createElement("button");
pauseRecording.type = "button";
pauseRecording.textContent = "Pause Recording";
pauseRecording.disabled = true;

const timer = document.createElement("span");
timer.textContent = "00:00";

program.insertAdjacentElement("afterend", recordingBar);
recordingBar.append(startButton, pauseRecording, stopButton, timer);

let elapsed = 0;
let startedAt = 0;
let timerId = null;

const updateTimer = () => {
  const ms = elapsed + (startedAt ? performance.now() - startedAt : 0);
  const seconds = Math.floor(ms / 1000);
  timer.textContent =
    String(Math.floor(seconds / 60)).padStart(2, "0") + ":" +
    String(seconds % 60).padStart(2, "0");
};

startButton.addEventListener("click", () => { 
  elapsed = 0;
  startedAt = 0;
  clearInterval(timerId);
  updateTimer();
});

pauseRecording.addEventListener("click", () => {
  if (recorder?.state === "recording") {
    recorder.pause();
    elapsed += performance.now() - startedAt;
    startedAt = 0;
    pauseRecording.textContent = "Resume Recording";
    status.textContent = "Recording paused.";
  } else if (recorder?.state === "paused") {
    recorder.resume();
    startedAt = performance.now();
    pauseRecording.textContent = "Pause Recording";
    status.textContent = "Recording resumed.";
  }
  updateTimer();
});

stopButton.addEventListener("click", () => {
  if (recorder?.state === "paused") {
    recorder.stop();
    status.textContent = "Finishing recording...";
  }
});
        const logo = new Image();
    logo.src = "./Mubita-tv-logo.png";

    startButton.addEventListener("click", async () => {
      const encoderSettings = getRecordingEncoderSettings();

console.log("MUBITA TV Recording Encoder:", encoderSettings);
      const programVideo = program.querySelector(":scope > video");

      if (!programVideo) {
        status.textContent = "No video on Program. Select a video or start a camera first.";
        return;
      }

      if (!window.MediaRecorder || !HTMLCanvasElement.prototype.captureStream) {
        status.textContent = "Canvas recording is not supported by this browser.";
        return;
      }
// WAIT FOR PROGRAM VIDEO TO BECOME READY
let videoReady = false;

for (let attempt = 0; attempt < 60; attempt++) {
  if (
    programVideo.videoWidth > 0 &&
    programVideo.videoHeight > 0 &&
    programVideo.readyState >= 2
  ) {
    videoReady = true;
    break;
  }

  await new Promise(resolve => setTimeout(resolve, 50));
}

if (!videoReady) {
  status.textContent =
    "Program video is not ready. Please wait and try again.";
  return;
}

      try {
        await programVideo.play();
const selectedResolution =
  encoderSettings.resolution || "1920x1080";

const [maxWidth, maxHeight] =
  selectedResolution.split("x").map(Number);

const scale = Math.min(
  1,
  maxWidth / programVideo.videoWidth,
  maxHeight / programVideo.videoHeight
);

canvas.width = Math.round(programVideo.videoWidth * scale);
canvas.height = Math.round(programVideo.videoHeight * scale);

const ctx = canvas.getContext("2d", {
  alpha: false,
  desynchronized: true
});
        
        if (!ctx) {
          throw new Error("Could not create recording canvas.");
        }

        let tickerX = canvas.width;
        let graphicsVisible = false;

        const headlineInput = document.getElementById("news-headline");
        const presenterInput = document.getElementById("news-presenter");
        const tickerInput = document.getElementById("news-ticker");

        const drawFrame = () => {if (this.drawGreenScreenFrame) {
  this.drawGreenScreenFrame(ctx, programVideo, canvas.width, canvas.height);
} else {
  ctx.drawImage(programVideo, 0, 0, canvas.width, canvas.height);
        }
                    const countdown = program.querySelector(
            "#news-countdown-canvas"
          );

          if (countdown) {
            ctx.drawImage(
              countdown, 0, 0, canvas.width, canvas.height
            );
          }
if (logo.complete && logo.naturalWidth > 0 && program.clientWidth > 0) {
  const w = canvas.width;
  const h = canvas.height;
  const padding = 12 * w / program.clientWidth;
  const maxWidth = Math.min(110, Math.max(55, program.clientWidth * 0.18)) * w / program.clientWidth;
  const maxHeight = h * 0.20;
  const scale = Math.min(maxWidth / logo.naturalWidth, maxHeight / logo.naturalHeight);
  const logoWidth = logo.naturalWidth * scale;
  const logoHeight = logo.naturalHeight * scale;

  ctx.save();
  ctx.globalAlpha = 0.5;
  ctx.drawImage(logo, w - padding - logoWidth, padding, logoWidth, logoHeight);
  ctx.restore();
}

const pip = program.querySelector("#program-pip");
const pipMedia = pip?.querySelector("video, img");

if (pip && pipMedia) {
  const p = program.getBoundingClientRect();
  const r = pip.getBoundingClientRect();

  const ready = pipMedia.tagName === "VIDEO"
    ? pipMedia.readyState >= 2
    : pipMedia.complete && pipMedia.naturalWidth > 0;

  if (ready && p.width > 0 && p.height > 0) {
    const sx = canvas.width / p.width;
    const sy = canvas.height / p.height;

    ctx.drawImage(
      pipMedia,
      (r.left - p.left) * sx,
      (r.top - p.top) * sy,
      r.width * sx,
      r.height * sy
    );
  }
}
                    // RECORD TALK SHOW BANNER AND LIVE INDICATOR
          const screenRect = program.getBoundingClientRect();

          if (screenRect.width > 0 && screenRect.height > 0) {
            const sx = canvas.width / screenRect.width;
            const sy = canvas.height / screenRect.height;
             for (const id of [
             "talk-show-banner",
             "live-broadcast-indicator"
              ]) {
              const el = program.querySelector(`#${id}`);
              if (!el) continue;

              const r = el.getBoundingClientRect();
              const style = getComputedStyle(el);
              const x = (r.left - screenRect.left) * sx;
              const y = (r.top - screenRect.top) * sy;
              const w = r.width * sx;
              const h = r.height * sy;

              ctx.save();
              ctx.fillStyle = style.backgroundColor;
              ctx.fillRect(x, y, w, h);

              if (id === "talk-show-banner" || id === "contact-broadcast-line") {
                ctx.fillStyle = "#38bdf8";
                ctx.fillRect(x, y, 4 * sx, h);
              }

              const textNodes = el.children.length
                ? Array.from(el.children)
                : [el];

              for (const node of textNodes) {
                const nr = node.getBoundingClientRect();
                const ns = getComputedStyle(node);
                const tx = (nr.left - screenRect.left) * sx;
                const ty = (nr.top - screenRect.top) * sy;
                const fontSize = parseFloat(ns.fontSize) * sy;

                ctx.fillStyle = ns.color;
                ctx.font = `${ns.fontWeight} ${fontSize}px Arial`;
                ctx.textAlign = id === "contact-broadcast-line" ? "center" : "left";
                ctx.textBaseline = "middle";
                ctx.fillText(
                node.textContent,
                 id === "contact-broadcast-line" ? tx + nr.width * sx / 2 : tx,
                  ty + nr.height * sy / 2,
                     nr.width * sx
                 );
              }

              ctx.restore();
            }
          }
          graphicsVisible = !!document.getElementById("news-broadcast-overlay");

          if (graphicsVisible) {
            const w = canvas.width;
            const h = canvas.height;
            const scale = w / 1280;

            const headline = headlineInput?.value.trim() || "BREAKING NEWS";
            const presenter = presenterInput?.value.trim() || "MUBITA TV NEWS";
            const ticker = tickerInput?.value.trim() || "Welcome to Mubita TV News.";

            const headlineHeight = h * 0.105;
            const tickerHeight = h * 0.065;
            const headlineY = h - headlineHeight - tickerHeight;

            ctx.fillStyle = "#0756b8";
            ctx.fillRect(0, headlineY, w, headlineHeight);

            ctx.fillStyle = "#ffffff";
            ctx.font = `bold ${Math.max(18,  thirty(scale))}px Arial`;
            ctx.textBaseline = "middle";
            ctx.fillText(headline, w * 0.035, headlineY + headlineHeight * 0.43, w * 0.92);

            ctx.font = `bold ${Math.max(12,  eighteen(scale))}px Arial`;
            ctx.fillText("PRESENTED BY " + presenter, w * 0.035, headlineY + headlineHeight * 0.78, w * 0.92);

            ctx.fillStyle = "#111827";
            ctx.fillRect(0, h - tickerHeight, w, tickerHeight);

            ctx.fillStyle = "#e11d48";
            ctx.fillRect(0, h - tickerHeight, w * 0.13, tickerHeight);

            ctx.fillStyle = "#ffffff";
            ctx.font = `bold ${Math.max(14, twenty(scale))}px Arial`;
            ctx.textAlign = "center";
            ctx.fillText("NEWS", w * 0.065, h - tickerHeight / 2);

            ctx.font = `bold ${Math.max(14, twenty(scale))}px Arial`;
            ctx.textAlign = "left";

            const tickerWidth = ctx.measureText(ticker).width;
            ctx.save();
            ctx.beginPath();
            ctx.rect(w * 0.15, h - tickerHeight, w * 0.85, tickerHeight);
            ctx.clip();

            ctx.fillText(ticker, tickerX, h - tickerHeight / 2);

            tickerX -= 4.5 * scale;
            if (tickerX < -tickerWidth) tickerX = w;

            ctx.restore();
          }
          // RECORD GENERAL PROGRAM GRAPHICS
const programRect = program.getBoundingClientRect();

if (programRect.width > 0 && programRect.height > 0) {
  const sx = canvas.width / programRect.width;
  const sy = canvas.height / programRect.height;

  for (const id of [
    "program-title-graphic",
    "guest-name-graphic",
    "coming-next-graphic"
  ]) {
    const el = program.querySelector(`#${id}`);
    if (!el) continue;

    const r = el.getBoundingClientRect();
    const s = getComputedStyle(el);

    const x = (r.left - programRect.left) * sx;
    const y = (r.top - programRect.top) * sy;
    const w = r.width * sx;
    const h = r.height * sy;

    ctx.save();

    const gradient = ctx.createLinearGradient(x, y, x + w, y);
    gradient.addColorStop(0, "#111827");
    gradient.addColorStop(1, "#243b55");
    ctx.fillStyle = gradient;
    ctx.fillRect(x, y, w, h);

    ctx.fillStyle = "#38bdf8";
    ctx.fillRect(x, y, 4 * sx, h);

    ctx.fillStyle = "#ffffff";
    ctx.font = `bold ${parseFloat(s.fontSize) * sy}px Arial`;
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillText(
      el.textContent,
      x + 12 * sx,
      y + h / 2,
      Math.max(1, w - 24 * sx)
    );

    ctx.restore();
  }
}
          // MOVING CONTACT LINE IN RECORDING
const contact = program.querySelector(
  "#contact-broadcast-line"
);
const contactText = contact?.querySelector("span");

if (contact && contactText) {
  const p = program.getBoundingClientRect();
  const r = contact.getBoundingClientRect();
  const t = contactText.getBoundingClientRect();
  const s = getComputedStyle(contactText);

  if (p.width > 0 && p.height > 0) {
    const sx = canvas.width / p.width;
    const sy = canvas.height / p.height;

    const x = (r.left - p.left) * sx;
    const y = (r.top - p.top) * sy;
    const w = r.width * sx;
    const h = r.height * sy;

    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, w, h);
    ctx.clip();


    ctx.font =
      `${s.fontWeight} ${parseFloat(s.fontSize) * sy}px Arial`;
    ctx.fillStyle = "#ffffff";
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.shadowColor = "black";
    ctx.shadowBlur = 3 * sy;

    ctx.fillText(
      contactText.textContent,
      (t.left - p.left) * sx,
      y + h / 2
    );

    ctx.restore();
  }
}
          animationFrame = requestAnimationFrame(drawFrame);
        };

        function thirty(scale) {
          return 30 * scale;
        }

        function eighteen(scale) {
          return 18 * scale;
        }

        function twenty(scale) {
          return 20 * scale;
        }

        drawFrame();

       const recordingFrameRate = Math.min(
     60,
     Math.max(1, encoderSettings.frameRate || 24)
 );

   recordingStream = canvas.captureStream(recordingFrameRate);
        const videoAudio = programVideo.captureStream?.() ||
                           programVideo.mozCaptureStream?.();

        if (videoAudio) {
          videoAudio.getAudioTracks().forEach(track => {
            recordingStream.addTrack(track.clone());
          });
        }

        if (this.microphoneOutput) {
          this.microphoneOutput.getAudioTracks().forEach(track => {
            if (track.readyState === "live") {
              recordingStream.addTrack(track.clone());
            }
          });
        }
        if (this.countdownAudioOutput) {
          this.countdownAudioOutput.getAudioTracks().forEach(track => {
            if (track.readyState === "live") {
              recordingStream.addTrack(track.clone());
            }
          });
        }
        const formats = [
          "video/webm;codecs=vp9,opus",
          "video/webm;codecs=vp8,opus",
          "video/webm"
        ];

        const supportedFormat = formats.find(format =>
          MediaRecorder.isTypeSupported(format)
        );

        const encoderOptions = {
  videoBitsPerSecond: encoderSettings.videoBitrate * 1000,
  audioBitsPerSecond: encoderSettings.audioBitrate * 1000
};

if (supportedFormat) {
  encoderOptions.mimeType = supportedFormat;
}

recorder = new MediaRecorder(recordingStream, encoderOptions);
        console.log("Actual Recording Video Bitrate:",
  recorder.videoBitsPerSecond);

console.log("Actual Recording Audio Bitrate:",
  recorder.audioBitsPerSecond);
        chunks = [];

        recorder.ondataavailable = event => {
          if (event.data && event.data.size > 0) {
            chunks.push(event.data);
          }
        };

        recorder.onstop = () => {
          if (startedAt) elapsed += performance.now() - startedAt;
       startedAt = 0;
       clearInterval(timerId);
       updateTimer();
        pauseRecording.disabled = true;
         pauseRecording.textContent = "Pause Recording";
          cancelAnimationFrame(animationFrame);

          const blob = new Blob(chunks, {
            type: recorder.mimeType || "video/webm"
          });

          if (recordingUrl) URL.revokeObjectURL(recordingUrl);

          recordingUrl = URL.createObjectURL(blob);

          playback.src = recordingUrl;
          download.href = recordingUrl;
          download.download = "pocket-broadcast-recording.webm";
          download.hidden = false;

          status.textContent = "Recording saved. You can now play or download it.";

          recordingStream?.getTracks().forEach(track => track.stop());
          recordingStream = null;

          startButton.disabled = false;
          stopButton.disabled = true;
        };

        recorder.onerror = event => {
          status.textContent = "Recording error: " + event.error.message;
        };

        recorder.start(1000);
        startedAt = performance.now();
        timerId = setInterval(updateTimer, 250);
         pauseRecording.disabled = false;
         pauseRecording.textContent = "Pause Recording";

        startButton.disabled = true;
        stopButton.disabled = false;
        status.textContent = "Recording Program with broadcast graphics...";

      } catch (error) {
        cancelAnimationFrame(animationFrame);

        recordingStream?.getTracks().forEach(track => track.stop());
        recordingStream = null;

        startButton.disabled = false;
        stopButton.disabled = true;

        status.textContent = "Could not start recording: " + error.message;
      }
    });

    stopButton.addEventListener("click", () => {
      if (recorder && recorder.state === "recording") {
        recorder.stop();
        status.textContent = "Finishing recording...";
      }
    });
  },
  // GREEN SCREEN FRAME COMPOSITOR
  drawGreenScreenFrame(ctx, video, width, height) {
    ctx.drawImage(video, 0, 0, width, height);

    if (!this.chromaEnabled || !this.chromaBackground) return;

    const bg = this.chromaBackground;
    if (bg.tagName === "VIDEO" && bg.readyState < 2) return;
    if (bg.tagName === "IMG" && !bg.complete) return;

    const color = document.getElementById("chroma-color")?.value
      || "#00ff00";

    const sensitivity = Number(
      document.getElementById("chroma-sensitivity")?.value ?? 100
    );

    const smoothing = Number(
      document.getElementById("chroma-smoothing")?.value ?? 20
    );

    const r = parseInt(color.slice(1, 3), 16);
    const g = parseInt(color.slice(3, 5), 16);
    const b = parseInt(color.slice(5, 7), 16);

    const frame = ctx.getImageData(0, 0, width, height);
    const pixels = frame.data;

    for (let i = 0; i < pixels.length; i += 4) {
      const distance = Math.hypot(
        pixels[i] - r,
        pixels[i + 1] - g,
        pixels[i + 2] - b
      );

      if (distance <= sensitivity) {
        pixels[i + 3] = 0;
      } else if (distance < sensitivity + smoothing) {
        pixels[i + 3] = Math.round(
          255 * (distance - sensitivity) / smoothing
        );
      }
    }

    if (!this.chromaBuffer) {
      this.chromaBuffer = document.createElement("canvas");
    }

    const buffer = this.chromaBuffer;
    if (buffer.width !== width || buffer.height !== height) {
      buffer.width = width;
      buffer.height = height;
    }

    const bufferCtx = buffer.getContext("2d");
    if (!bufferCtx) return;

    bufferCtx.putImageData(frame, 0, 0);
    ctx.clearRect(0, 0, width, height);
    ctx.drawImage(bg, 0, 0, width, height);
    ctx.drawImage(buffer, 0, 0);
  },
  // GREEN SCREEN CONTROLS
  setupGreenScreen() {
    const program = document.querySelector(".program-screen");
    const file = document.getElementById("chroma-background");
    const enable = document.getElementById("enable-chroma");
    const disable = document.getElementById("disable-chroma");
    const message = document.getElementById("chroma-message");

    if (!program || !file || !enable || !disable || !message) return;

    let background = null;
    let backgroundUrl = null;
    let animation = null;

    const overlay = document.createElement("canvas");
    const ctx = overlay.getContext("2d");
    if (!ctx) return;

    Object.assign(overlay.style, {
      position: "absolute",
      inset: "0",
      width: "100%",
      height: "100%",
      objectFit: "contain",
      background: "black",
      pointerEvents: "none",
      zIndex: "1"
    });

    this.chromaEnabled = false;

    const stop = () => {
      this.chromaEnabled = false;
      cancelAnimationFrame(animation);
      overlay.remove();
    };

    const draw = () => {
      if (!this.chromaEnabled) return;

      const video = program.querySelector(":scope > video");

      if (video && video.readyState >= 2 &&
          video.videoWidth && video.videoHeight) {
        if (overlay.width !== video.videoWidth ||
            overlay.height !== video.videoHeight) {
          overlay.width = video.videoWidth;
          overlay.height = video.videoHeight;
        }

        program.style.position = "relative";
        if (!program.contains(overlay)) program.appendChild(overlay);

        this.drawGreenScreenFrame(
          ctx, video, overlay.width, overlay.height
        );
      } else {
        overlay.remove();
      }

      animation = requestAnimationFrame(draw);
    };

    enable.addEventListener("click", async () => {
      const selected = file.files[0];
      if (!selected) {
        message.textContent = "Choose a background image or video first.";
        return;
      }

      stop();

      if (background?.tagName === "VIDEO") background.pause();
      if (backgroundUrl) URL.revokeObjectURL(backgroundUrl);

      backgroundUrl = URL.createObjectURL(selected);
      const bg = document.createElement(
        selected.type.startsWith("video/") ? "video" : "img"
      );

      try {
        if (bg.tagName === "VIDEO") {
          bg.muted = true;
          bg.loop = true;
          bg.playsInline = true;
        }

        bg.src = backgroundUrl;

        if (bg.tagName === "VIDEO") {
          await bg.play();
        } else {
          await bg.decode();
        }

        background = bg;
        this.chromaBackground = bg;
        this.chromaEnabled = true;
        message.textContent = "Green screen enabled.";
        draw();
      } catch (error) {
        message.textContent = "Background error: " + error.message;
      }
    });

    disable.addEventListener("click", () => {
      stop();
      if (background?.tagName === "VIDEO") background.pause();
      message.textContent = "Green screen disabled.";
    });
  },
  // TELEVISION CHANNEL MANAGER
  setupChannelManager() {
    const nameInput = document.getElementById("channel-name");
    const categoryInput = document.getElementById("channel-category");
    const descriptionInput = document.getElementById("channel-description");
    const createButton = document.getElementById("create-channel");
    const channelList = document.getElementById("channel-list");

    if (!nameInput || !categoryInput || !descriptionInput ||
        !createButton || !channelList) return;

    const storageKey = "pocketBroadcastChannels";

    const loadChannels = () => {
      try {
        const saved = localStorage.getItem(storageKey);
        return saved ? JSON.parse(saved) : [];
      } catch (error) {
        console.error("Could not load channels:", error);
        return [];
      }
    };

    let channels = loadChannels();
    let activeChannelId = "";

try {
  activeChannelId =
    localStorage.getItem("pocketBroadcastActiveChannel") || "";
} catch (error) {
  console.error("Could not load active channel:", error);
}

this.activeChannel =
  channels.find(channel => channel.id === activeChannelId) || null;

    const saveChannels = () => {
      try {
        localStorage.setItem(storageKey, JSON.stringify(channels));
        return true;
      } catch (error) {
        console.error("Could not save channels:", error);
        return false;
      }
    };

    const renderChannels = () => {
      channelList.replaceChildren();

      if (channels.length === 0) {
        const emptyMessage = document.createElement("p");
        emptyMessage.textContent = "No channels created yet.";
        channelList.appendChild(emptyMessage);
        return;
      }

      channels.forEach(channel => {
        const card = document.createElement("div");
        card.className = "channel-card";

        const title = document.createElement("h3");
        title.textContent = channel.name;

        const category = document.createElement("p");
        category.textContent = "Category: " + channel.category;

        const description = document.createElement("p");
        description.textContent =
          channel.description || "No description provided.";
       const createdDate = document.createElement("p");
       createdDate.textContent = channel.createdAt
        ? "Created: " + new Date(channel.createdAt).toLocaleString()
         : "Creation date unavailable.";
        const openButton = document.createElement("button");
        openButton.type = "button";
        openButton.textContent = "OPEN STUDIO";

        openButton.addEventListener("click", () => {
  try {
    localStorage.setItem(
      "pocketBroadcastActiveChannel",
      channel.id
    );

    this.activeChannel = channel;

  } catch (error) {
    console.error("Could not save active channel:", error);
    alert("Could not select this channel. Please try again.");
    return;
  }

  const production = document.getElementById("production");

  if (production) {
    production.scrollIntoView({
      behavior: "smooth",
      block: "start"
    });
  }
});
    
        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.textContent = "DELETE CHANNEL";

        deleteButton.addEventListener("click", () => {
          const confirmed = window.confirm(
            `Delete the channel "${channel.name}"?`
          );

          if (!confirmed) return;

          channels = channels.filter(item => item.id !== channel.id);

          if (saveChannels()) {
            renderChannels();
          } else {
            alert("Could not save the channel changes.");
          }
        });
                const editButton = document.createElement("button");
        editButton.type = "button";
        editButton.textContent = "EDIT CHANNEL";

        editButton.addEventListener("click", () => {
          const newName = prompt("Enter channel name:", channel.name);
          if (newName === null) return;

          const newCategory = prompt(
            "Enter channel category:",
            channel.category
          );
          if (newCategory === null) return;

          const newDescription = prompt(
            "Enter channel description:",
            channel.description
          );
          if (newDescription === null) return;

          if (!newName.trim() || !newCategory.trim()) {
            alert("Channel name and category are required.");
            return;
          }

          const oldChannel = { ...channel };

          channel.name = newName.trim();
          channel.category = newCategory.trim();
          channel.description = newDescription.trim();

          if (saveChannels()) {
            renderChannels();
            alert("Channel updated successfully!");
          } else {
            Object.assign(channel, oldChannel);
            alert("Could not save channel changes.");
          }
        });
        card.append(
  title,
  category,
  description,
  createdDate,
  openButton,
  editButton,
  deleteButton
);
 channelList.appendChild(card);
      });
    };

    createButton.addEventListener("click", () => {
      const name = nameInput.value.trim();
      const category = categoryInput.value;
      const description = descriptionInput.value.trim();

      if (!name) {
        alert("Please enter a channel name.");
        nameInput.focus();
        return;
      }

      if (!category) {
        alert("Please select a channel category.");
        categoryInput.focus();
        return;
      }

      const channel = {
  id: Date.now().toString() + Math.random().toString(16).slice(2),
  name,
  category,
  description,
  createdAt: new Date().toISOString(),

  studioProfile: {
    recording: {
      resolution: "1920x1080",
      frameRate: 24
    },
    audio: {
      masterVolume: 100,
      muted: false
    },
    graphics: {
      enabled: true
    },
    broadcast: {
      status: "OFFLINE"
    }
  }
};

      channels.push(channel);

      if (!saveChannels()) {
        channels.pop();
        alert("Could not save this channel. Please try again.");
        return;
      }

      nameInput.value = "";
      categoryInput.value = "";
      descriptionInput.value = "";

      renderChannels();

      alert("Television channel created successfully!");
    });

    renderChannels();
  },

    // AUDIO MIXER
  setupAudioMixer() {
    const channels = [2, 3].map(number => ({
      video: document.getElementById(`camera-${number}-preview`),
      volume: document.getElementById(`audio-volume-${number}`),
      mute: document.getElementById(`audio-mute-${number}`),
      muted: false
    })).filter(channel =>
      channel.video && channel.volume && channel.mute
    );

    const program = document.querySelector(".program-screen");
    const preview = document.querySelector(".preview-screen");
    // MASTER OUTPUT METER
const masterBar = document.getElementById("master-level-bar");
const masterValue = document.getElementById("master-level-value");
    const masterDbValue = document.getElementById("master-db-value");
const masterPeak = document.getElementById("master-peak-value");
const masterPeakMarker = document.getElementById("master-peak-marker");    
const masterStatus = document.getElementById("master-clipping-status");
    const masterPeakWarning = document.getElementById("master-peak-warning");
// MASTER AUDIO CONTROLS
const masterVolume = document.getElementById("master-volume");
const masterMute = document.getElementById("master-mute");
const masterAudioStatus = document.getElementById("master-audio-status");

let masterMuted = false;
let masterPeakLevel = 0;
let masterPeakWarningUntil = 0;
let masterPeakWarningText = "PEAK SAFE";
let masterMeterFrame = null;
let masterAudioContext = null;
let masterAnalyser = null;
let masterSource = null;
let masterStream = null;
let masterConnectedVideo = null;
// CONNECT MASTER OUTPUT METER
const connectMasterMeter = (video) => {
  if (!video || masterConnectedVideo === video) return;

  if (!video.captureStream) {
    if (masterStatus) {
      masterStatus.textContent = "METER NOT SUPPORTED";
    }
    return;
  }

  try {
    if (masterMeterFrame !== null) {
      cancelAnimationFrame(masterMeterFrame);
      masterMeterFrame = null;
    }

    if (masterSource) masterSource.disconnect();
    if (masterAudioContext) masterAudioContext.close();

    masterStream = video.captureStream();

    const audioTracks = masterStream.getAudioTracks();

    if (!audioTracks.length) {
      if (masterStatus) {
        masterStatus.textContent = "NO AUDIO SIGNAL";
      }
      masterConnectedVideo = video;
      return;
    }

    masterAudioContext = new AudioContext();
    masterAudioContext.resume().catch(error => {
  console.error("Master audio context:", error);
});
    masterAnalyser = masterAudioContext.createAnalyser();
    masterAnalyser.fftSize = 256;

    masterSource =
      masterAudioContext.createMediaStreamSource(masterStream);

    masterSource.connect(masterAnalyser);
    // MASTER LEVEL UPDATE
const meterData = new Uint8Array(masterAnalyser.fftSize);

const updateMasterMeter = () => {
  if (!masterAnalyser) return;

  masterAnalyser.getByteTimeDomainData(meterData);

  let sum = 0;
  let samplePeak = 0;
  for (let i = 0; i < meterData.length; i++) {
    const sample = (meterData[i] - 128) / 128;
    samplePeak = Math.max(samplePeak, Math.abs(sample));
    sum += sample * sample;
  }

  const rms = Math.sqrt(sum / meterData.length);
  const level = Math.min(100, Math.round(rms * 180));
  const dbfs = rms > 0
  ? 20 * Math.log10(rms)
  : -Infinity;
const peakDbfs = samplePeak > 0
  ? 20 * Math.log10(samplePeak)
  : -Infinity;
if (masterDbValue) {
  masterDbValue.textContent =
    Number.isFinite(dbfs)
      ? dbfs.toFixed(1) + " dBFS"
      : "-∞ dBFS";
}

  if (masterBar) masterBar.style.width = level + "%";
  if (masterValue) masterValue.textContent = level + "%";

  masterPeakLevel = Math.max(masterPeakLevel, level);
 if (masterPeakMarker) {
  masterPeakMarker.style.left = masterPeakLevel + "%";
}
  if (masterPeak) {
    masterPeak.textContent = "PEAK: " + masterPeakLevel + "%";
  }

 if (masterStatus) {
  masterStatus.textContent =
    level >= 90 ? "CLIPPING WARNING" : "SIGNAL NORMAL";
}

if (peakDbfs >= -1) {
  masterPeakWarningText = "PEAK CRITICAL";
  masterPeakWarningUntil = Date.now() + 2000;
} else if (peakDbfs >= -3) {
  masterPeakWarningText = "PEAK HIGH";
  masterPeakWarningUntil = Date.now() + 2000;
} else if (Date.now() >= masterPeakWarningUntil) {
  masterPeakWarningText = "PEAK SAFE";
}

if (masterPeakWarning) {
  masterPeakWarning.textContent = masterPeakWarningText;
}
  masterMeterFrame = requestAnimationFrame(updateMasterMeter);
};

updateMasterMeter();
    masterConnectedVideo = video;

  } catch (error) {
    console.error("Master meter connection:", error);

    if (masterStatus) {
      masterStatus.textContent = "METER CONNECTION ERROR";
    }
  }
};
    const syncAudio = () => {
  const output = program?.querySelector("video");

  if (output) {
    connectMasterMeter(output);

    output.volume = masterMuted
      ? 0
      : Number(masterVolume.value) / 100;

    output.muted = false;
  }

  const previewVideo = preview?.querySelector("video");
  if (previewVideo) previewVideo.muted = true;

  channels.forEach(channel => {
    const { video, volume, mute, muted } = channel;

    video.muted = true;
    mute.textContent = muted ? "Unmute" : "Mute";

    if (output && video.getAttribute("src") &&
        output.src === video.src) {

      output.volume = masterMuted
        ? 0
        : (Number(volume.value) / 100) *
          (Number(masterVolume.value) / 100);

      output.muted = muted;

      output.play().catch(error => {
        console.error("Program audio playback:", error);
      });
    }
  });
};
    // MASTER VOLUME AND MUTE CONTROL
 const syncMasterAudio = () => {
  syncAudio();
  masterMute.textContent = masterMuted
    ? "Unmute Master"
    : "Mute Master";

  masterAudioStatus.textContent = masterMuted
    ? "MASTER OUTPUT MUTED"
    : "MASTER OUTPUT ON";
};
masterVolume.addEventListener("input", syncMasterAudio);

masterMute.addEventListener("click", () => {
  masterMuted = !masterMuted;
  syncMasterAudio();
});

    channels.forEach(channel => {
      channel.volume.addEventListener("input", syncAudio);
      channel.mute.addEventListener("click", () => {
        channel.muted = !channel.muted;
        syncAudio();
      });
    });

    for (const screen of [program, preview]) {
      if (screen) {
        new MutationObserver(syncAudio).observe(screen, {
          childList: true
        });
      }
    }
        syncAudio();
    syncMasterAudio();
  },


  // MUBITA TV BROADCAST SYSTEM
  setupBroadcast() {
    const broadcastName =
      document.getElementById("broadcast-name");

    const platform =
      document.getElementById("broadcast-platform");

    const server =
      document.getElementById("broadcast-server");

    const streamKey =
      document.getElementById("broadcast-stream-key");

    const status =
      document.getElementById("broadcast-configuration-status");

    // BROADCAST ENCODER CONTROLS
    const resolution =
      document.getElementById("broadcast-resolution");

    const frameRate =
      document.getElementById("broadcast-frame-rate");

    const videoBitrate =
      document.getElementById("broadcast-video-bitrate");

    const audioBitrate =
      document.getElementById("broadcast-audio-bitrate");

    if (!broadcastName || !platform || !server ||
        !streamKey || !status || !resolution ||
        !frameRate || !videoBitrate || !audioBitrate) {
      console.warn("Broadcast configuration controls not found.");
      return;
    }

    // BROADCAST ENCODER SETTINGS
    const getEncoderSettings = () => ({
      resolution: resolution.value,
      frameRate: Number(frameRate.value),
      videoBitrate: Number(videoBitrate.value),
      audioBitrate: Number(audioBitrate.value)
    });

    // BROADCAST CONFIGURATION VALIDATION
    const validateBroadcast = () => {
      const name = broadcastName.value.trim();
      const selectedPlatform = platform.value;
      const serverUrl = server.value.trim();
      const key = streamKey.value.trim();

      if (!name || !selectedPlatform ||
          !serverUrl || !key) {
        status.textContent =
          "CONFIGURATION INCOMPLETE";
        return false;
      }

      let validUrl = false;

      try {
        const parsedUrl = new URL(serverUrl);

        validUrl = [
          "https:",
          "rtmp:",
          "rtmps:"
        ].includes(parsedUrl.protocol);
      } catch (error) {
        validUrl = false;
      }

      if (!validUrl) {
        status.textContent =
          "INVALID STREAM SERVER URL";
        return false;
      }

      const encoder = getEncoderSettings();

      status.textContent =
        `CONFIGURATION READY — NOT CONNECTED
        | ${encoder.resolution}
        | ${encoder.frameRate} FPS
        | Video: ${encoder.videoBitrate} kbps
        | Audio: ${encoder.audioBitrate} kbps`;

      return true;
    };

    [
      broadcastName,
      platform,
      server,
      streamKey,
      resolution,
      frameRate,
      videoBitrate,
      audioBitrate
    ].forEach(control => {
      control.addEventListener("input", validateBroadcast);
      control.addEventListener("change", validateBroadcast);
    });

    validateBroadcast();

    console.log("MUBITA TV Broadcast System initialized.");
  }

};

// START STUDIO
document.addEventListener("DOMContentLoaded", () => {
  PocketBroadcast.initialize();
});
