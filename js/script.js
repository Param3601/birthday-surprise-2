document.addEventListener("DOMContentLoaded", function () {
// ==================================
// YOUTUBE MUSIC PLAYER
// ==================================

let birthdayMusicPlayer;
let birthdayMusicReady = false;
let musicStartRequested = false;

window.onYouTubeIframeAPIReady = function () {

    birthdayMusicPlayer = new YT.Player(
        document.querySelector(".portrait-song-player iframe"),
        {
            events: {
                onReady: function (event) {
                    birthdayMusicReady = true;

                    if (musicStartRequested) {
                        event.target.playVideo();
                    }
                }
            }
        }
    );

};
    // ==================================
    // 1. FLOATING HEARTS
    // ==================================

    const heartsContainer = document.getElementById("floatingHearts");

    function createHeart() {

        if (!heartsContainer) return;

        const heart = document.createElement("span");

        heart.className = "heart";
        heart.textContent = Math.random() > 0.5 ? "♡" : "♥";

        const size = 12 + Math.random() * 17;

        heart.style.left = (Math.random() * 100) + "%";
        heart.style.fontSize = size + "px";
        heart.style.animationDuration = (8 + Math.random() * 7) + "s";

        heartsContainer.appendChild(heart);

        heart.addEventListener("animationend", function () {
            heart.remove();
        });
    }

    for (let i = 0; i < 10; i++) {
        setTimeout(createHeart, i * 500);
    }

    setInterval(createHeart, 1100);


    // ==================================
    // 2. PAGE 1 TO PAGE 2
    // ==================================

    const openButton = document.getElementById("openButton");
    const welcome = document.getElementById("welcome");
    const page2 = document.getElementById("page2");

    if (openButton && welcome && page2) {

       openButton.addEventListener("click", function () {

    welcome.style.display = "none";
    page2.style.display = "flex";

    musicStartRequested = true;

if (birthdayMusicReady && birthdayMusicPlayer) {
    birthdayMusicPlayer.playVideo();
}

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });

});
    }


    // ==================================
    // 3. THANK YOU BUTTON
    // ==================================

    const thankYouButton = document.getElementById("thankYouButton");
    const prankMessage = document.getElementById("prankMessage");
    const prankButtons = document.getElementById("prankButtons");

    if (thankYouButton && prankMessage && prankButtons) {

        thankYouButton.addEventListener("click", function () {

            thankYouButton.style.display = "none";
            prankMessage.style.display = "block";

            setTimeout(function () {
                prankButtons.style.display = "flex";
            }, 2000);

        });
    }


    // ==================================
    // 4. FIRST PRANK BUTTON - EMOJIS
    // ==================================

    const yesButton = document.getElementById("yesButton");

    if (yesButton) {

        yesButton.addEventListener("click", function () {

            yesButton.remove();

            const prankScreen = document.createElement("div");

            prankScreen.className = "prank-screen";

            prankScreen.innerHTML =
                '<div class="prank-emojis">😒😤</div>';

            document.body.appendChild(prankScreen);

            setTimeout(function () {
                prankScreen.remove();
            }, 3000);

        });
    }


    // ==================================
    // 5. SECOND PRANK BUTTON - HEHEHEHE
    // ==================================

    const normalButton = document.getElementById("normalButton");

    if (normalButton) {

        normalButton.addEventListener("click", function () {

            if (birthdayMusicPlayer) {
    birthdayMusicPlayer.stopVideo();
}

            const prankScreen = document.createElement("div");

            prankScreen.className = "prank-screen";

            prankScreen.innerHTML =
                '<div class="prank-hehehe">Hehehehe</div>';

            document.body.appendChild(prankScreen);


            // Wait for Hehehehe prank
            setTimeout(function () {

                prankScreen.remove();

                const page2 = document.getElementById("page2");
                const page3 = document.getElementById("page3");

                if (!page2 || !page3) return;


               // STOP FIRST YOUTUBE SONG
// STOP AND REMOVE FIRST YOUTUBE PLAYER
const firstSongPlayer = document.getElementById("firstSongPlayer");

if (firstSongPlayer) {
    firstSongPlayer.remove();
}

// Hide birthday message
page2.style.display = "none";


// Show dark room
page3.style.display = "block";
                window.scrollTo(0, 0);


                // ==================================
                // 6. OPEN THE DOOR
                // ==================================

                setTimeout(function () {

                    page3.classList.add("door-opening");

                }, 1000);

            }, 4000);

        });
    }

});
