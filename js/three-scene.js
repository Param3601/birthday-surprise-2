
import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js";
// ========================================
// 1. BASIC SETUP
// ========================================

const container = document.getElementById("threeSceneContainer");

if (!container) {
    throw new Error("threeSceneContainer not found!");
}

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x05030a);
scene.fog = new THREE.Fog(0x05030a, 15, 35);

const camera = new THREE.PerspectiveCamera(
    55,
    window.innerWidth / window.innerHeight,
    0.1,
    100
);

camera.position.set(0, 2.3, 10);
camera.lookAt(0, 2.3, 1.5);

const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: false
});

renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1;

container.appendChild(renderer.domElement);


// ========================================
// 2. LIGHTING
// ========================================

const ambientLight = new THREE.AmbientLight(0x777799, 0.35);
scene.add(ambientLight);

const purpleLight = new THREE.PointLight(0x9b65ff, 12, 22);
purpleLight.position.set(0, 4, -3);
scene.add(purpleLight);

const entranceLight = new THREE.PointLight(0x5d3a8a, 5, 15);
entranceLight.position.set(0, 3, 6);
scene.add(entranceLight);

// Main warm room light - initially OFF
const roomLight = new THREE.PointLight(0xffc58a, 0, 24);
roomLight.position.set(0, 5.5, -3);
roomLight.castShadow = true;
scene.add(roomLight);

let targetLightIntensity = 0;


// ========================================
// 3. ROOM
// ========================================

// Floor

const floorMaterial = new THREE.MeshStandardMaterial({
    color: 0x17101e,
    roughness: 0.85
});

const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(14, 22),
    floorMaterial
);

floor.rotation.x = -Math.PI / 2;
floor.position.set(0, 0, -1);
floor.receiveShadow = true;
scene.add(floor);


// Walls

const wallMaterial = new THREE.MeshStandardMaterial({
    color: 0x100b18,
    roughness: 0.9
});

const backWall = new THREE.Mesh(
    new THREE.BoxGeometry(14, 7, 0.3),
    wallMaterial
);

backWall.position.set(0, 3.5, -11);
backWall.receiveShadow = true;
scene.add(backWall);


const leftWall = new THREE.Mesh(
    new THREE.BoxGeometry(0.3, 7, 22),
    wallMaterial
);

leftWall.position.set(-7, 3.5, -1);
scene.add(leftWall);


const rightWall = new THREE.Mesh(
    new THREE.BoxGeometry(0.3, 7, 22),
    wallMaterial
);

rightWall.position.set(7, 3.5, -1);
scene.add(rightWall);


// Ceiling

const ceiling = new THREE.Mesh(
    new THREE.BoxGeometry(14, 0.3, 22),
    new THREE.MeshStandardMaterial({
        color: 0x09060e,
        roughness: 1
    })
);

ceiling.position.set(0, 7, -1);
scene.add(ceiling);


// ========================================
// 4. DOOR FRAME
// ========================================

const frameMaterial = new THREE.MeshStandardMaterial({
    color: 0x493024,
    roughness: 0.65
});

function addFrame(width, height, depth, x, y, z) {

    const mesh = new THREE.Mesh(
        new THREE.BoxGeometry(width, height, depth),
        frameMaterial
    );

    mesh.position.set(x, y, z);
    scene.add(mesh);
}

addFrame(0.25, 5.2, 0.4, -1.8, 2.6, 1.5);
addFrame(0.25, 5.2, 0.4, 1.8, 2.6, 1.5);
addFrame(3.85, 0.25, 0.4, 0, 5.2, 1.5);


// ========================================
// 5. WOODEN DOOR
// ========================================

const doorGroup = new THREE.Group();

doorGroup.position.set(-1.65, 0, 1.5);
scene.add(doorGroup);


// Main door

const doorMaterial = new THREE.MeshStandardMaterial({
    color: 0x75452d,
    roughness: 0.55,
    metalness: 0.05
});

const door = new THREE.Mesh(
    new THREE.BoxGeometry(3.3, 4.9, 0.18),
    doorMaterial
);

door.position.set(1.65, 2.45, 0);
door.castShadow = true;
door.receiveShadow = true;
doorGroup.add(door);


// Decorative panels

function createDoorPanel(y, height) {

    const material = new THREE.MeshStandardMaterial({
        color: 0x966044,
        roughness: 0.6
    });

    const panel = new THREE.Mesh(
        new THREE.BoxGeometry(2.5, height, 0.08),
        material
    );

    panel.position.set(1.65, y, 0.11);
    doorGroup.add(panel);
}

createDoorPanel(1.3, 1.5);
createDoorPanel(3.5, 1.5);


// Door handle

const handleMaterial = new THREE.MeshStandardMaterial({
    color: 0xc49a48,
    metalness: 0.85,
    roughness: 0.25
});

const handle = new THREE.Mesh(
    new THREE.SphereGeometry(0.11, 20, 20),
    handleMaterial
);

handle.position.set(2.85, 2.4, 0.22);
doorGroup.add(handle);


// ========================================
// 6. AUTOMATIC WALL SWITCH
// ========================================

// Switch plate beside the entrance

const switchPlate = new THREE.Mesh(
    new THREE.BoxGeometry(0.45, 0.65, 0.1),
    new THREE.MeshStandardMaterial({
        color: 0x29232e,
        roughness: 0.7
    })
);

switchPlate.position.set(2.5, 1.6, 1.25);
scene.add(switchPlate);


// Switch button

const switchButton = new THREE.Mesh(
    new THREE.BoxGeometry(0.16, 0.28, 0.08),
    new THREE.MeshStandardMaterial({
        color: 0xb9a5c9,
        roughness: 0.4
    })
);

switchButton.position.set(2.5, 1.6, 1.37);
scene.add(switchButton);


// Switch animation state

let switchActivated = false;
let switchAnimation = 0;


// Automatically activate the switch

function activateSwitch() {

    if (switchActivated) return;

    switchActivated = true;
    switchAnimation = 1;

    targetLightIntensity = 18;

    wallBulbLight.intensity = 12;

    console.log("Automatic switch activated!");

    // Wait for the room lights to turn on,
    // then move the camera towards the sofa.

    setTimeout(() => {

        cameraSeating = true;
        seatProgress = 0;

        // Save the camera's current position
        // so the sitting animation starts smoothly.

        seatStartPosition.copy(camera.position);

        seatStartLookAt.set(0, 2.3, -5);

    }, 2500);
}


// ========================================
// 7. SOFA
// ========================================

const sofaGroup = new THREE.Group();

const sofaMaterial = new THREE.MeshStandardMaterial({
    color: 0x493044,
    roughness: 0.9
});

const sofaDarkMaterial = new THREE.MeshStandardMaterial({
    color: 0x30202f,
    roughness: 0.95
});


// Sofa base

const sofaBase = new THREE.Mesh(
    new THREE.BoxGeometry(4.5, 0.65, 1.7),
    sofaDarkMaterial
);

sofaBase.position.set(0, 0.55, -6);
sofaGroup.add(sofaBase);


// Sofa seat

const sofaSeat = new THREE.Mesh(
    new THREE.BoxGeometry(4.2, 0.35, 1.45),
    sofaMaterial
);

sofaSeat.position.set(0, 0.95, -6.15);
sofaGroup.add(sofaSeat);


// Sofa backrest

const sofaBack = new THREE.Mesh(
    new THREE.BoxGeometry(4.4, 1.5, 0.4),
    sofaMaterial
);

sofaBack.position.set(0, 1.55, -5.25);
sofaGroup.add(sofaBack);


// Sofa armrests

function createArmrest(x) {

    const arm = new THREE.Mesh(
        new THREE.BoxGeometry(0.4, 1.1, 1.6),
        sofaDarkMaterial
    );

    arm.position.set(x, 1.1, -6);
    sofaGroup.add(arm);
}

createArmrest(-2.05);
createArmrest(2.05);


// Sofa legs

const legMaterial = new THREE.MeshStandardMaterial({
    color: 0x241712,
    roughness: 0.7
});

function createSofaLeg(x, z) {

    const leg = new THREE.Mesh(
        new THREE.BoxGeometry(0.12, 0.45, 0.12),
        legMaterial
    );

    leg.position.set(x, 0.22, z);
    sofaGroup.add(leg);
}

createSofaLeg(-1.9, -5.35);
createSofaLeg(1.9, -5.35);
createSofaLeg(-1.9, -6.65);
createSofaLeg(1.9, -6.65);


// Add sofa to room

sofaGroup.traverse((object) => {

    if (object.isMesh) {
        object.castShadow = true;
        object.receiveShadow = true;
    }

});

scene.add(sofaGroup);


// ========================================
// 8. TELEVISION
// ========================================

const tvGroup = new THREE.Group();


// TV outer frame

const tvFrame = new THREE.Mesh(
    new THREE.BoxGeometry(5.2, 3, 0.25),
    new THREE.MeshStandardMaterial({
        color: 0x090909,
        roughness: 0.4,
        metalness: 0.3
    })
);

tvFrame.position.set(0, 3.3, -10.65);
tvGroup.add(tvFrame);


// TV screen

const tvScreenMaterial = new THREE.MeshStandardMaterial({
    color: 0x080610,
    emissive: 0x160d22,
    emissiveIntensity: 0.2,
    roughness: 0.25
});

const tvScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(4.95, 2.75),
    tvScreenMaterial
);

tvScreen.position.set(0, 3.3, -10.505);
tvGroup.add(tvScreen);


// TV stand

const tvStand = new THREE.Mesh(
    new THREE.BoxGeometry(2, 0.18, 0.8),
    new THREE.MeshStandardMaterial({
        color: 0x241914,
        roughness: 0.6
    })
);

tvStand.position.set(0, 1.65, -10.3);
tvGroup.add(tvStand);


// TV legs

function createTVLeg(x) {

    const leg = new THREE.Mesh(
        new THREE.BoxGeometry(0.12, 0.65, 0.5),
        legMaterial
    );

    leg.position.set(x, 1.25, -10.35);
    tvGroup.add(leg);
}

createTVLeg(-1.5);
createTVLeg(1.5);

scene.add(tvGroup);
// Lower the TV to bring it into the centre of the view
tvGroup.position.y = -0.8;

// ========================================
// TV SCREEN - BIRTHDAY CONTENT
// ========================================

/// ========================================
// TV SCREEN - BIRTHDAY CONTENT
// ========================================

const tvCanvas = document.createElement("canvas");

tvCanvas.width = 1024;
tvCanvas.height = 576;

const tvContext = tvCanvas.getContext("2d");

const tvTexture = new THREE.CanvasTexture(tvCanvas);

tvTexture.colorSpace = THREE.SRGBColorSpace;

// Apply canvas to TV
tvScreen.material = new THREE.MeshBasicMaterial({
    map: tvTexture,
    toneMapped: false
});

let tvContentStarted = false;
let currentVideo = null;


// ========================================
// BIRTHDAY VIDEOS
// ========================================

const birthdayVideos = [
    "videos/video1.mp4",
    "videos/video2.mp4",
    "videos/video3.mp4",
    "videos/video4.mp4"
];


// ========================================
// SHOW CANVAS ON TV
// ========================================

function showTVCanvas() {

    if (currentVideo) {
        currentVideo.pause();
        currentVideo = null;
    }

    tvScreen.material = new THREE.MeshBasicMaterial({
        map: tvTexture,
        toneMapped: false
    });

    tvTexture.needsUpdate = true;
}


// ========================================
// FIRST TV MESSAGE
// ========================================

function startTVContent() {

    if (tvContentStarted) return;

    tvContentStarted = true;

    tvContext.fillStyle = "#10091d";
    tvContext.fillRect(0, 0, 1024, 576);

    tvContext.textAlign = "center";
    tvContext.textBaseline = "middle";

    tvContext.fillStyle = "#ffb6d5";
    tvContext.font = "bold 65px Georgia";

    tvContext.fillText(
        "Hey, Beautiful ❤️",
        512,
        250
    );

    tvContext.fillStyle = "#ffffff";
    tvContext.font = "30px Georgia";

    tvContext.fillText(
        "I made something special for you...",
        512,
        330
    );

    tvTexture.needsUpdate = true;

    // Wait 5 seconds before static
    setTimeout(() => {

        startTVStatic(() => {
            playBirthdayVideo(0);
        });

    }, 5000);
}


// ========================================
// NOSTALGIC 90s TV STATIC
// ========================================

function startTVStatic(onComplete) {

    console.log("TV static started!");

    // Make sure canvas is visible
    showTVCanvas();

    const startTime = performance.now();
    const duration = 4500;

    function animateStatic() {

        const elapsed = performance.now() - startTime;

        // Static finished
        if (elapsed >= duration) {

            tvContext.fillStyle = "#000000";
            tvContext.fillRect(0, 0, 1024, 576);

            tvTexture.needsUpdate = true;

            console.log("TV static finished!");

            if (onComplete) {
                onComplete();
            }

            return;
        }

        // Generate television noise
        const imageData = tvContext.createImageData(1024, 576);

        for (let i = 0; i < imageData.data.length; i += 4) {

            const noise = Math.random() * 255;

            imageData.data[i] = noise;
            imageData.data[i + 1] = noise;
            imageData.data[i + 2] = noise;
            imageData.data[i + 3] = 255;
        }

        tvContext.putImageData(imageData, 0, 0);

        // Horizontal interference lines
        for (let i = 0; i < 15; i++) {

            const y = Math.random() * 576;

            tvContext.fillStyle =
                `rgba(255,255,255,${Math.random() * 0.5})`;

            tvContext.fillRect(
                0,
                y,
                1024,
                Math.random() * 5 + 1
            );
        }

        tvTexture.needsUpdate = true;

        requestAnimationFrame(animateStatic);
    }

    animateStatic();
}


// ========================================
// MESSAGE BEFORE SECOND VIDEO
// ========================================

function showIntermissionMessage(message, callback) {

    tvContext.fillStyle = "#080812";
    tvContext.fillRect(0, 0, tvCanvas.width, tvCanvas.height);

    tvContext.textAlign = "center";
    tvContext.textBaseline = "middle";

    tvContext.fillStyle = "#ffffff";
    tvContext.font = "bold 48px Arial";

    tvContext.fillText(
        message,
        tvCanvas.width / 2,
        tvCanvas.height / 2
    );

    tvTexture.needsUpdate = true;

    setTimeout(() => {
        callback();
    }, 3000);
}

// ========================================
// PLAY VIDEOS DIRECTLY ON TV
// ========================================

function playBirthdayVideo(index) {

    if (index >= birthdayVideos.length) {

        console.log("All birthday videos finished!");
        return;
    }

    console.log("Playing:", birthdayVideos[index]);

    const video = document.createElement("video");

    video.src = birthdayVideos[index];
    video.crossOrigin = "anonymous";

    video.playsInline = true;
    video.loop = false;
    video.muted = false;
    video.volume = 1;
    video.preload = "auto";

    currentVideo = video;

    const videoTexture = new THREE.VideoTexture(video);

    videoTexture.colorSpace = THREE.SRGBColorSpace;

    // Display video on TV
    tvScreen.material = new THREE.MeshBasicMaterial({
        map: videoTexture,
        toneMapped: false
    });

    // ====================================
// VIDEO ENDS
// ====================================

video.onended = () => {
    showTVCanvas();

    currentVideo = null;
    videoTexture.dispose();

    // VIDEO 1 ENDS
    if (index === 0) {
        showIntermissionMessage("She loses everytime 😂", () => {
            startTVStatic(() => {
                playBirthdayVideo(1);
            });
        });
    }

    // VIDEO 2 ENDS
    else if (index === 1) {
        showIntermissionMessage("She is trying her best ❤️", () => {
            startTVStatic(() => {
                playBirthdayVideo(2);
            });
        });
    }

    // VIDEO 3 ENDS
    else if (index === 2) {
        showIntermissionMessage("Here comes the golden moment", () => {
            startTVStatic(() => {
                playBirthdayVideo(3);
            });
        });
    }

    // VIDEO 4 ENDS
else if (index === 3) {
    showIntermissionMessage("She lost again 😂", () => {
        showIntermissionMessage("She is unable to win single time 😎", () => {

            startTVStatic(() => {
                startAfterVideos();
            });

        });
    });
}

    

};


    video.onerror = () => {

        console.error(
            "Unable to load video:",
            birthdayVideos[index]
        );

    };


    video.play().catch(error => {

        console.error("Video playback failed:", error);

    });

}

function showTVBlackScreen() {

    tvContext.fillStyle = "#000000";
    tvContext.fillRect(0, 0, tvCanvas.width, tvCanvas.height);

    tvTexture.needsUpdate = true;

    console.log("Birthday video sequence completed.");
}

// ========================================
// AFTER VIDEOS - HER SPECIAL MOMENT ❤️
// ========================================

function showCenteredMessage(message) {
    tvContext.fillStyle = "#10091d";
    tvContext.fillRect(0, 0, tvCanvas.width, tvCanvas.height);

    const maxWidth = tvCanvas.width - 100;
    let fontSize = 48;

    // Reduce font size until the message fits
    do {
        tvContext.font = `bold ${fontSize}px Arial`;

        if (tvContext.measureText(message).width <= maxWidth) {
            break;
        }

        fontSize -= 2;
    } while (fontSize > 20);

    tvContext.fillStyle = "#ffffff";
    tvContext.textAlign = "center";
    tvContext.textBaseline = "middle";
    tvContext.font = `bold ${fontSize}px Arial`;

    // Wrap long messages into multiple lines
    const words = message.split(" ");
    const lines = [];
    let currentLine = "";

    words.forEach(word => {
        const testLine = currentLine ? currentLine + " " + word : word;

        if (tvContext.measureText(testLine).width > maxWidth && currentLine) {
            lines.push(currentLine);
            currentLine = word;
        } else {
            currentLine = testLine;
        }
    });

    if (currentLine) lines.push(currentLine);

    const lineHeight = fontSize * 1.3;
    const startY = (tvCanvas.height - (lines.length - 1) * lineHeight) / 2;

    lines.forEach((line, index) => {
        tvContext.fillText(
            line,
            tvCanvas.width / 2,
            startY + index * lineHeight
        );
    });

    tvTexture.needsUpdate = true;
}


// Draw picture on TV
function drawImageCover(img) {
    const canvasWidth = tvCanvas.width;
    const canvasHeight = tvCanvas.height;

    // Clear the TV screen
    tvContext.fillStyle = "#10091d";
    tvContext.fillRect(0, 0, canvasWidth, canvasHeight);

    // Calculate size while preserving the complete image
    const scale = Math.min(
        canvasWidth / img.width,
        canvasHeight / img.height
    );

    const width = img.width * scale;
    const height = img.height * scale;

    // Centre the complete photo
    const x = (canvasWidth - width) / 2;
    const y = (canvasHeight - height) / 2;

    tvContext.drawImage(img, x, y, width, height);

    tvTexture.needsUpdate = true;
}


// Draw speech bubble
function drawSpeechBubble(message, x, y, width) {

    const height = 65;

    tvContext.fillStyle = "rgba(255, 230, 245, 0.95)";

    tvContext.beginPath();
    tvContext.roundRect(x, y, width, height, 22);
    tvContext.fill();

    tvContext.fillStyle = "#32152e";
    tvContext.font = "bold 25px Arial";
    tvContext.textAlign = "center";
    tvContext.textBaseline = "middle";

    tvContext.fillText(
        message,
        x + width / 2,
        y + height / 2
    );

    tvTexture.needsUpdate = true;
}


// FIRST PICTURE
function showFirstPicture() {

    const img = new Image();

    img.src = "photos/photo1.jpeg";

    img.onload = () => {

        drawImageCover(img);

        // First bubble from top-right
        setTimeout(() => {

            drawSpeechBubble(
                "Ahaaaaan 😏😏",
                570, 35, 410
            );

            // Second bubble below the first
            setTimeout(() => {

                drawSpeechBubble(
                    "I still love those moments 😌",
                    430, 115, 550
                );

            }, 1500);

        }, 1000);

        // Picture and bubbles stay visible
        setTimeout(() => {

            startTVStatic(() => {

                showCenteredMessage("Heheheheh");

                setTimeout(() => {

                    showSecondPicture();

                }, 3000);

            });

        }, 6500);

    };

    img.onerror = () => {
        console.error("Could not load photos/photo1.jpeg");
    };
}


// SECOND PICTURE
function showSecondPicture() {

    const img = new Image();

    img.src = "photos/photo2.jpeg";

    img.onload = () => {

        drawImageCover(img);

        // Show picture for 4 seconds
        setTimeout(() => {
            showLaughingEmoji();
        }, 4000);

    };

    img.onerror = () => {
        console.error("Could not load photos/photo2.jpg");
    };
}


// LAUGHING EMOJI
function showLaughingEmoji() {

    tvContext.fillStyle = "#10091d";
    tvContext.fillRect(0, 0, 1024, 576);

    tvContext.textAlign = "center";
    tvContext.textBaseline = "middle";
    tvContext.font = "180px Arial";

    tvContext.fillText("😂", 512, 288);

    tvTexture.needsUpdate = true;

    setTimeout(() => {

       startTVStatic(() => {
    startNextTVSequence();
});

    }, 2500);
}


// START THE NEW SEQUENCE
function startAfterVideos() {

    console.log("Starting her special moment!");

    showCenteredMessage("But fir bhi pataka toh hai 😏");

    setTimeout(() => {
        showFirstPicture();
    }, 3000);
}


// ========================================
// NEXT TV SEQUENCE - MORE PICTURES ❤️
// ========================================
// Khudaya Khair song
const khudayaAudio = new Audio("audio/khudaya-khair.mp3");
khudayaAudio.preload = "auto";

// Shin Chan ending song for final birthday page
const shinchanAudio = new Audio("audio/shinchan-ending.mp3");
shinchanAudio.preload = "auto";

let khudayaStopTimer;

function startKhudayaAudio() {

    khudayaAudio.pause();

    clearTimeout(khudayaStopTimer);

    const playKhudaya = () => {

        khudayaAudio.currentTime = 44;

        khudayaAudio.play().then(() => {

            khudayaStopTimer = setTimeout(() => {
                khudayaAudio.pause();
                khudayaAudio.currentTime = 75;
            }, 31000);

        }).catch(error => {
            console.error("Khudaya Khair could not play:", error);
        });

    };

    if (khudayaAudio.readyState >= 1) {
        playKhudaya();
    } else {
        khudayaAudio.addEventListener(
            "loadedmetadata",
            playKhudaya,
            { once: true }
        );
    }
}

// Display a picture for a specified duration
function showNextPicture(imageName, duration, callback) {

    const img = new Image();

    img.src = "photos/" + imageName;

    img.onload = () => {

        drawImageCover(img);

        // Start Khudaya Khair when Photo 11 appears
        if (imageName === "photo11.jpeg") {
            startKhudayaAudio();
        }

        setTimeout(() => {
            callback();
        }, duration);

    };

    img.onerror = () => {
        console.error("Could not load photos/" + imageName);
    };
}
// ==================================
// SECOND YOUTUBE SONG FUNCTIONS
// ==================================

let secondSongPlayer = null;
let secondSongApiPromise = null;


// Load YouTube API
function loadYouTubeAPI() {

    if (window.YT && window.YT.Player) {
        return Promise.resolve();
    }

    if (secondSongApiPromise) {
        return secondSongApiPromise;
    }

    secondSongApiPromise = new Promise((resolve) => {

        window.onYouTubeIframeAPIReady = function () {
            resolve();
        };

        const script = document.createElement("script");

        script.src = "https://www.youtube.com/iframe_api";

        document.head.appendChild(script);

    });

    return secondSongApiPromise;
}


// Start second song
function startSecondSong(onStarted) {

    const container = document.getElementById("secondSongContainer");

    if (!container) return;

    container.style.display = "block";

    loadYouTubeAPI().then(() => {

        secondSongPlayer = new YT.Player("secondSongPlayer", {

            videoId: "0ZfIIDS41y0",

            playerVars: {
                autoplay: 1,
                controls: 1,
                playsinline: 1,
                enablejsapi: 1,
                rel: 0
            },

            events: {

              onReady: function (event) {
    event.target.playVideo();
    console.log("Autoplay requested!");
},

                onStateChange: function (event) {

    if (
        event.data === YT.PlayerState.PLAYING &&
        typeof onStarted === "function"
    ) {
        onStarted();
    }

}

            }

        });

    });

}


// Stop second song
function stopSecondSong() {

    const container = document.getElementById("secondSongContainer");

    if (secondSongPlayer) {
        secondSongPlayer.stopVideo();
    }

    if (container) {
        container.style.display = "none";
    }

}

// ==================================
// SECOND SONG PHOTO SYNCHRONISATION
// ==================================

const secondSongImages = {};

function preloadSecondSongImages() {

    const imageNames = [
        "photo3.jpeg",
        "photo4.jpeg",
        "photo5.jpeg",
        "photo6.1.jpeg",
        "photo6.jpeg"
    ];

    return Promise.all(

        imageNames.map(name => {

            return new Promise((resolve, reject) => {

                const img = new Image();

                img.onload = () => {
                    secondSongImages[name] = img;
                    resolve();
                };

                img.onerror = () => {
                    reject(new Error("Could not load " + name));
                };

                img.src = "photos/" + name;

            });

        })

    );

}


function runSecondSongTimeline(onComplete) {

    const sequence = [

        { time: 0, type: "image", value: "photo3.jpeg" },

        { time: 2, type: "message", value: "Arey 😂" },

        { time: 3, type: "message", value: "Once more ...." },

        { time: 4, type: "image", value: "photo4.jpeg" },

        { time: 6, type: "message", value: "Arrreeeyyyy" },

        { time: 8, type: "image", value: "photo5.jpeg" },

        { time: 10, type: "image", value: "photo6.1.jpeg" },

        { time: 12, type: "image", value: "photo6.jpeg" }

    ];

    let lastIndex = -1;

    const timer = setInterval(() => {

        if (!secondSongPlayer) return;

        const currentTime = secondSongPlayer.getCurrentTime();

        sequence.forEach((item, index) => {

            if (currentTime >= item.time && index > lastIndex) {

                lastIndex = index;

                if (item.type === "image") {

                    drawImageCover(secondSongImages[item.value]);

                } else {

                    showCenteredMessage(item.value);

                }

            }

        });

        if (currentTime >= 14) {

            clearInterval(timer);

            onComplete();

        }

    }, 50);

}

// START NEW SEQUENCE
function startNextTVSequence() {

    showCenteredMessage(
        "Chalo itni bezzati ke baad kuch acha dikha dete hai thoda"
    );

    setTimeout(() => {

        // Preload all photos before starting the song
        preloadSecondSongImages().then(() => {
console.log("All second song photos loaded!");
            // Start the second YouTube song
            startSecondSong(() => {
console.log("Second song has started!");
                // This begins only when the song actually plays
                runSecondSongTimeline(() => {

                    // Stop second song after 14 seconds
                    stopSecondSong();

                    showCenteredMessage("😮‍💨");

                    setTimeout(() => {

                        showCenteredMessage("Last try 😤");

                        setTimeout(() => {

                            showNextPicture("photo7.jpeg", 4000, () => {

                                showNextPicture("photo8.jpeg", 4000, () => {

                                    showCenteredMessage("Faltu ka flex 🙄");

                                    setTimeout(() => {

                                        showCenteredMessage(
                                            "Bhagte hai nahi aur pic dekho kisi celeb se kam nahi 😒"
                                        );

                                        setTimeout(() => {

                                            startTVStatic(() => {
                                                startThirdTVSequence();
                                            });

                                        }, 3000);

                                    }, 3000);

                                });

                            });

                        }, 2500);

                    }, 2500);

                });

            });

        }).catch(error => {

            console.error(
                "Second song photos failed to load:",
                error
            );

        });

    }, 3000);

}
// ========================================
// PLAY VIDEO FOR THIRD TV SEQUENCE
// ========================================

function playSequenceVideo(filename, callback) {
    const video = document.createElement("video");

    video.src = "videos/" + filename;
    video.playsInline = true;
    video.muted = false;
    video.volume = 1;
    video.loop = false;
    video.preload = "auto";

    const videoTexture = new THREE.VideoTexture(video);
    videoTexture.colorSpace = THREE.SRGBColorSpace;

    tvScreen.material = new THREE.MeshBasicMaterial({
        map: videoTexture
    });

    currentVideo = video;

    video.onended = () => {
        currentVideo = null;

        showTVCanvas();
        videoTexture.dispose();

        callback();
    };

    video.onerror = () => {
        console.error("Could not play " + filename);

        currentVideo = null;
        showTVCanvas();
        videoTexture.dispose();

        callback();
    };

    video.play().catch(error => {
        console.error("Video playback error:", error);
    });
}

// ========================================
// THIRD TV SEQUENCE - MORE MEMORIES ❤️
// ========================================

function startThirdTVSequence() {

    showCenteredMessage("ufffff");

    setTimeout(() => {

        showNextPicture("photo9.jpeg", 3000, () => {

            // Extra photo between photo9 and photo10
            showNextPicture("photo10.1.jpeg", 3000, () => {

                showNextPicture("photo10.jpeg", 3000, () => {

                    showCenteredMessage("😏😏");

                    setTimeout(() => {

                        showCenteredMessage("kuch fursat ke pal 🤌🏻");

                        setTimeout(() => {

                            showCenteredMessage("kuch haaan");

                            setTimeout(() => {

                                showCenteredMessage(
                                    "zyda nahi varna tum chane ke jhar par jaogi !!"
                                );

                                setTimeout(() => {
showNextPicture("photo11.jpeg", 6200, () => {

    showNextPicture("photo12.jpeg", 6200, () => {

        // Extra photo between photo12 and photo13
        showNextPicture("photo13.1.jpeg", 6200, () => {

            showNextPicture("photo13.jpeg", 6200, () => {

                showNextPicture("photo14.1.jpeg", 6200, () => {

                    showCenteredMessage("End me");

        setTimeout(() => {

            playSequenceVideo("video5.mp4", () => {

                showCenteredMessage(
                    "Ant bhala toh sab bhala 😌"
                );

                setTimeout(() => {

                   playSequenceVideo("video6.mp4", () => {

    startTVStatic(() => {

        // First message
        showCenteredMessage("Finally 😮‍💨");

        setTimeout(() => {

            // Second message
            showCenteredMessage("Bas bas itna hi tha 😤");

            setTimeout(() => {

                // Third message
                showCenteredMessage("Wese One more thing 😏");

                setTimeout(() => {

                    // Final birthday reveal
                    showFinalBirthdayPage();

                }, 4000);

            }, 4000);

        }, 4000);

    });

});

                }, 3000);

            });

        }, 3000);

    });

});

});
});
});
}, 3000);
}, 3000);
}, 3000);
}, 2500);
});
});
});
}, 3000);
}





// ========================================
// FINAL BIRTHDAY PAGE TRANSITION ❤️
// ========================================

function showFinalBirthdayPage() {

    console.log("Starting final birthday reveal!");

    const finalPage = document.getElementById("finalBirthdayPage");
    const page3 = document.getElementById("page3");

    if (!finalPage) {
        console.error("Final birthday page not found!");
        return;
    }

    // Hide the entire Three.js room scene
    if (page3) {
        page3.style.display = "none";
    } else {
        container.style.display = "none";
    }

    // Show the final birthday page
    finalPage.style.display = "flex";


    // Start Shin Chan song from the beginning
shinchanAudio.currentTime = 0;
shinchanAudio.play().catch(error => {
    console.error("Shin Chan song could not play:", error);
});

    // Prevent scrolling
    document.body.style.overflow = "hidden";

    console.log("Happy Birthday Kishu! ❤️");
}
// ========================================
// 9. WALL-MOUNTED BULB ABOVE TV
// ========================================

// Wall mounting plate
const wallLightPlate = new THREE.Mesh(
    new THREE.BoxGeometry(0.65, 0.35, 0.16),
    new THREE.MeshStandardMaterial({
        color: 0x292329,
        metalness: 0.5,
        roughness: 0.5
    })
);

wallLightPlate.position.set(0, 4.65, -10.78);
scene.add(wallLightPlate);


// Visible warm bulb
const wallBulb = new THREE.Mesh(
    new THREE.SphereGeometry(0.19, 24, 24),
    new THREE.MeshStandardMaterial({
        color: 0xffd69a,
        emissive: 0xffa64d,
        emissiveIntensity: 1.5
    })
);

wallBulb.position.set(0, 4.35, -10.65);
scene.add(wallBulb);


// Light directed downwards
const wallBulbLight = new THREE.SpotLight(
    0xffc477,
    0,
    14,
    Math.PI / 3,
    0.65,
    2
);

wallBulbLight.position.set(0, 4.35, -10.45);
wallBulbLight.target.position.set(0, 1.7, -8.5);

scene.add(wallBulbLight);
scene.add(wallBulbLight.target);
// ========================================
// 9. DOOR AND CAMERA ANIMATION
// ========================================

let doorOpening = false;
let doorOpened = false;

let doorRotation = 0;

let cameraWalking = false;
// ========================================
// CAMERA SITTING ANIMATION
// ========================================

let cameraSeating = false;
let seatProgress = 0;
let tvStarted = false;
const seatStartPosition = new THREE.Vector3();
const seatStartLookAt = new THREE.Vector3();

const seatedCameraPosition = new THREE.Vector3(
    0,
    1.35,
    -5.0
);

const seatedCameraLookAt = new THREE.Vector3(
    0,
    1.8,
    -10.65
);
let cameraStartZ = 10;

// Stop near the switch instead of walking past it
const cameraTargetZ = 0.2;

let cameraProgress = 0;

let cameraArrived = false;

const clock = new THREE.Clock();


// Start door opening

function startDoorSequence() {

    if (doorOpening || doorOpened) return;

    doorOpening = true;
    doorRotation = 0;

    console.log("Door opening...");
}


// ========================================
// 10. WATCH FOR PAGE 3
// ========================================

const page3 = document.getElementById("page3");

if (page3) {

    const observer = new MutationObserver(() => {

        if (page3.classList.contains("door-opening")) {
            startDoorSequence();
        }

    });

    observer.observe(page3, {
        attributes: true,
        attributeFilter: ["class"]
    });

    if (page3.classList.contains("door-opening")) {
        startDoorSequence();
    }
}


// ========================================
// 11. ANIMATION LOOP
// ========================================

function animate() {

    requestAnimationFrame(animate);

    const delta = Math.min(clock.getDelta(), 0.05);


    // Gradually turn on the room lights

    roomLight.intensity = THREE.MathUtils.lerp(
        roomLight.intensity,
        targetLightIntensity,
        delta * 1.5
    );


    // Animate the switch pressing down

    if (switchAnimation > 0) {

        switchAnimation = Math.max(
            0,
            switchAnimation - delta * 2
        );

        switchButton.position.y = THREE.MathUtils.lerp(
            1.6,
            1.48,
            1 - switchAnimation
        );
    }


    // Open the door

    if (doorOpening) {

        doorRotation += delta * 0.9;

        if (doorRotation >= Math.PI / 2) {

            doorRotation = Math.PI / 2;

            doorOpening = false;
            doorOpened = true;

            cameraWalking = true;

            cameraStartZ = camera.position.z;
            cameraProgress = 0;
        }

        doorGroup.rotation.y = -doorRotation;
    }


    // Camera enters the room

    if (cameraWalking) {

        cameraProgress += delta * 0.3;

        if (cameraProgress >= 1) {

            cameraProgress = 1;
            cameraWalking = false;

            cameraArrived = true;

            console.log("Camera stopped near the switch.");

            setTimeout(() => {
                activateSwitch();
            }, 1200);
        }

        const smoothProgress =
            cameraProgress * cameraProgress *
            (3 - 2 * cameraProgress);

        camera.position.z = THREE.MathUtils.lerp(
            cameraStartZ,
            cameraTargetZ,
            smoothProgress
        );

        camera.lookAt(0, 2.3, -5);
    }


    // Camera moves towards sofa and sits

    if (cameraSeating) {

        seatProgress += delta * 0.35;

        if (seatProgress >= 1) {
            seatProgress = 1;
        }

        const smoothProgress =
            seatProgress * seatProgress *
            (3 - 2 * seatProgress);

        // Move camera into sitting position

        camera.position.lerpVectors(
            seatStartPosition,
            seatedCameraPosition,
            smoothProgress
        );

        // Turn camera towards TV

        const currentLookAt = new THREE.Vector3().lerpVectors(
            seatStartLookAt,
            seatedCameraLookAt,
            smoothProgress
        );

        camera.lookAt(currentLookAt);


        // Camera has finished sitting

        if (seatProgress >= 1 && !tvStarted) {

            cameraSeating = false;
            tvStarted = true;

            console.log("Camera has sat on the sofa.");

            // Turn on TV birthday presentation

            setTimeout(() => {
                startTVContent();
            }, 1000);
        }
    }


    // Make TV screen glow

    if (lightsOnValue()) {

        tvScreenMaterial.emissiveIntensity =
            THREE.MathUtils.lerp(
                tvScreenMaterial.emissiveIntensity,
                0.65,
                delta * 1.2
            );
    }


    renderer.render(scene, camera);
}
// ========================================
// HELPER FOR TV LIGHTING
// ========================================

function lightsOnValue() {
    return switchActivated;
}


// Start animation loop
animate();


// ========================================
// WINDOW RESIZE
// ========================================

window.addEventListener("resize", () => {

    camera.aspect = window.innerWidth / window.innerHeight;

    camera.updateProjectionMatrix();

    renderer.setSize(
        window.innerWidth,
        window.innerHeight
    );

});
