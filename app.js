import { musicList } from "./data.js";

const audio = document.getElementById("audio");

const albumImage = document.getElementById("albumImage");
const songName = document.getElementById("songName");
const artistName = document.getElementById("artistName");

const playBtn = document.getElementById("playBtn");
const prevBtn = document.getElementById("prevBtn");
const nextBtn = document.getElementById("nextBtn");

const progress = document.getElementById("progress");
const currentTime = document.getElementById("currentTime");
const duration = document.getElementById("duration");

const backwardBtn = document.getElementById("backwardBtn");
const forwardBtn = document.getElementById("forwardBtn");

const volume = document.getElementById("volume");
const speedBtn = document.getElementById("speedBtn");

const repeatBtn = document.getElementById("repeatBtn");
const shuffleBtn = document.getElementById("shuffleBtn");

const favoriteBtn = document.getElementById("favoriteBtn");
const playlist = document.getElementById("playlist");

const musicFiles = document.getElementById("musicFiles");

let currentIndex = 0;
let isPlaying = false;
let isShuffle = false;
let isRepeat = false;

let favorites = [];

let speeds = [1, 1.25, 1.5, 2];
let speedIndex = 0;

function loadMusic(index) {

    const music = musicList[index];

    songName.textContent = music.musicName;
    artistName.textContent = music.artistName;

    albumImage.src = music.imagePath
        ? `./images/${music.imagePath}`
        : "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSCeVHkLXZB8niOQCXjnsgAlHb3ZEvYtXkDnO1DCR-aBQ&s=10";

    audio.src = music.custom
        ? music.musicPath
        : `./audio/${music.musicPath}`;

    progress.value = 0;

    currentTime.textContent = "00:00";
    duration.textContent = "00:00";

    updatePlaylist();
    updateFavorite();
}

function playMusic() {

    audio.play().then(() => {
        isPlaying = true;
        playBtn.innerHTML = '<i class="fa-solid fa-pause"></i>';
    }).catch(error => {
        console.log("Music could not be played:", error);
    });

}

function pauseMusic() {

    audio.pause();

    isPlaying = false;

    playBtn.innerHTML = '<i class="fa-solid fa-play"></i>';
}

playBtn.addEventListener("click", () => {

    if (isPlaying) {
        pauseMusic();
    } else {
        playMusic();
    }

});

audio.addEventListener("play", () => {

    isPlaying = true;
    playBtn.innerHTML = '<i class="fa-solid fa-pause"></i>';

});

audio.addEventListener("pause", () => {

    isPlaying = false;
    playBtn.innerHTML = '<i class="fa-solid fa-play"></i>';

});

function nextMusic() {

    if (isShuffle) {

        let randomIndex;

        do {
            randomIndex = Math.floor(Math.random() * musicList.length);
        } while (musicList.length > 1 && randomIndex === currentIndex);

        currentIndex = randomIndex;

    } else {

        currentIndex++;

        if (currentIndex >= musicList.length) {
            currentIndex = 0;
        }

    }

    loadMusic(currentIndex);
    playMusic();
}

nextBtn.addEventListener("click", nextMusic);

prevBtn.addEventListener("click", () => {

    currentIndex--;

    if (currentIndex < 0) {
        currentIndex = musicList.length - 1;
    }

    loadMusic(currentIndex);
    playMusic();

});

audio.addEventListener("ended", () => {

    if (isRepeat) {

        audio.currentTime = 0;
        playMusic();

    } else {

        nextMusic();

    }

});

audio.addEventListener("loadedmetadata", () => {

    progress.max = audio.duration;

    duration.textContent = formatTime(audio.duration);

});

audio.addEventListener("timeupdate", () => {

    progress.value = audio.currentTime;

    currentTime.textContent = formatTime(audio.currentTime);

});

progress.addEventListener("input", () => {

    audio.currentTime = progress.value;

});

function formatTime(seconds) {

    if (!Number.isFinite(seconds)) {
        return "00:00";
    }

    const min = Math.floor(seconds / 60);
    const sec = Math.floor(seconds % 60);

    return `${String(min).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;

}

backwardBtn.addEventListener("click", () => {

    audio.currentTime = Math.max(0, audio.currentTime - 10);

});

forwardBtn.addEventListener("click", () => {

    audio.currentTime = Math.min(
        audio.duration || 0,
        audio.currentTime + 10
    );

});

volume.addEventListener("input", () => {

    audio.volume = volume.value;

});

audio.volume = volume.value;

speedBtn.addEventListener("click", () => {

    speedIndex++;

    if (speedIndex >= speeds.length) {
        speedIndex = 0;
    }

    audio.playbackRate = speeds[speedIndex];

    speedBtn.textContent = speeds[speedIndex] + "x";

});

shuffleBtn.addEventListener("click", () => {

    isShuffle = !isShuffle;

    shuffleBtn.classList.toggle("text-cyan-500", isShuffle);

});


// 14. REPEAT

repeatBtn.addEventListener("click", () => {

    isRepeat = !isRepeat;

    repeatBtn.classList.toggle("text-cyan-500", isRepeat);

});

favoriteBtn.addEventListener("click", () => {

    const music = musicList[currentIndex];

    if (favorites.includes(music.id)) {

        favorites = favorites.filter(id => id !== music.id);

    } else {

        favorites.push(music.id);

    }

    updateFavorite();

});

function updateFavorite() {

    const isFavorite = favorites.includes(musicList[currentIndex].id);

    favoriteBtn.innerHTML = isFavorite
        ? '<i class="fa-solid fa-heart"></i>'
        : '<i class="fa-regular fa-heart"></i>';

    favoriteBtn.classList.toggle("text-red-500", isFavorite);

}

function updatePlaylist() {

    playlist.innerHTML = "";

    musicList.forEach((music, index) => {

        const li = document.createElement("li");

        li.className = `
            flex items-center justify-between
            p-3 rounded-lg cursor-pointer
            hover:bg-slate-200 dark:hover:bg-slate-600
            transition
        `;

        li.innerHTML = `
            <div>
                <p class="font-semibold">${music.musicName}</p>
                <p class="text-xs text-slate-500 dark:text-slate-400">
                    ${music.artistName}
                </p>
            </div>

            <i class="fa-solid fa-play text-cyan-500"></i>
        `;

        if (index === currentIndex) {
            li.classList.add("bg-slate-200", "dark:bg-slate-600");
        }

        li.addEventListener("click", () => {

            currentIndex = index;

            loadMusic(currentIndex);
            playMusic();

        });

        playlist.appendChild(li);

    });

}

musicFiles.addEventListener("change", (event) => {

    const files = Array.from(event.target.files);

    files.forEach(file => {

        if (!file.type.startsWith("audio/")) return;

        const musicUrl = URL.createObjectURL(file);

        musicList.push({
            id: Date.now() + Math.random(),
            artistName: "Unknown Artist",
            musicName: file.name.replace(/\.[^/.]+$/, ""),
            musicPath: musicUrl,
            imagePath: null,
            custom: true
        });

    });

    updatePlaylist();

    event.target.value = "";

});


loadMusic(currentIndex);
