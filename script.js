
const categoryArtists = {
     korean: [
     "TWICE", "aespa", "LE SSERAFIM", "ILLIT","IVE",  "NewJeans", 
     "ITZY", "NMIXX", "BLACKPINK", "(G)I-DLE", "Red Velvet", "Hearts2Hearts",
     "TXT", "ENHYPEN", "Stray Kids", "SEVENTEEN", "KickFlip", "ATEEZ", "GOT7", "EXO", "TWS", 
],
western: [
     "Sabrina Carpenter", "Ariana Grande", "The Weeknd", "Taylor Swift",
     "Dua Lipa", "Billie Eilish", "Olivia Rodrigo", "Bruno Mars",
     "Justin Bieber", "SZA", "Shawn Mendes", "Harry Styles",
     "Chappell Roan", "Charli xcx", "Post Malone", "Rihanna"
],
eastern: [
     "Atif Aslam", "Arijit Singh", "AP Dhillon", "Diljit Dosanjh",
     "Anuv Jain", "Young Stunners", "Ali Zafar", "Hasan Raheem",
     "Pritam", "Shreya Ghoshal", "Talha Anjum", "Karan Aujla"
]
};

let playlist = [];
const playlistCache = {};
let currentTrack = null;
let currentTwist = "classic";
let round = 1;
let score = 0;
let clipDuration = 4000;
let blurAmount = 22;
let stopTimeout = null;
let chopInterval = null;

const audio = new Audio();

document.querySelectorAll(".cd-card").forEach(card => {
  card.addEventListener("click", async () => {
    const category = card.dataset.category;
    round = 1;
    score = 0;
    
    document.getElementById("home-screen").classList.add("hidden");
    document.getElementById("game-screen").classList.remove("hidden");
    const labels = {
     korean: "K-POP",
     western: "WESTERN",
     eastern: "EASTERN"
    };
    document.getElementById("twist-banner").innerText = `⏳ LOADING ${labels[category]} TRACKS...`;

    await buildPlaylist(category);
    startRound();
  });
});
async function buildPlaylist(category) {
     const artists = categoryArtists[category];
     const host = ["itunes", "apple", "com"].join(".");
     const requests = artists.map(artist =>
          fetch(`https://${host}/search?term=${encodeURIComponent(artist)}&entity=song&attribute=artistTerm&limit=6`)
          .then(res => res.json())
     );
     const responses  = await Promise.all(requests);
     const seenTitles = new Set();
     playlist = [];
     responses.forEach((data, idx) => {
          const targetArtist = artists[idx].toLowerCase();
          data.results.forEach(item => {
               if (!item.previewUrl) return;
               if (!item.artistName.toLowerCase().includes(targetArtist)) return;
               const cleanName = item.trackName.split("(")[0].trim();
               const key = cleanName.toLowerCase();
               
               if (
                    seenTitles.has(key) || 
                    item.trackName.toLowerCase().includes("instrumental") ||
                    item.trackName.toLowerCase().includes("sped up")
               ) return;
               seenTitles.add(key);
               playlist.push({
                    title: cleanName,
                    fullTitle: item.trackName,
                    artist: item.artistName,
                    preview: item.previewUrl,
                    cover: item.artworkUrl100.replace("100x100", "400x400")
               });
          });
     });
     playlist.sort(() => Math.random() - 0.5);
     const datalist = document.getElementById("kpop-list");
     datalist.innerHTML = playlist
     .map(song => `<option value="${song.title}">${song.artist}</option>`)
     .join("");
}
function startRound() {
     if (round > 10 || playlist.length === 0) {
          alert(`Game Over! Final Score: ${score} / 1000`);
          round = 1;
          score = 0;
     }
     currentTrack = playlist.pop();
     clipDuration = 4000;
     blurAmount = 22;

     document.getElementById("round-info").innerText = `Round ${round} / 10`;
     document.getElementById("score-info").innerText = `Score: ${score}`;
     document.getElementById("guess-input").value = "";
     document.getElementById("feedback-msg").innerText = "";
     document.getElementById("play-btn").innerText = "🔊 Play Clip (4s)";
     const artEl = document.getElementById("album-art");
     artEl.src = currentTrack.cover;
     artEl.style.filter = `blur(${blurAmount}px)`;    
     
     const twists = [
          { id: "classic", label: "🎵 CLASSIC INTRO"},
          { id: "chop", label: "✂️ MICRO-CHOP STUTTER"},
          { id: "nightcore", label: "⚡ NIGHTCORE (1.35x)"},
          { id: "slowed", label: "🐌 SLOWED + REVERB (0.72x)"},
          { id: "chorus", label: "🔥 RANDOM CHORUS JUMP"},
          { id: "phantom", label: "👻 PHANTOM MUTE (AUDIO GAPS)"},
          { id: "flash", label: "⏱️ 1.5s MICRO-FLASH"},
          { id: "warp", label: "🎢 WARPED CASSETTE (SPEED SWING)"},
          { id: "blindfolded", label: "🙈 BLINDFOLD (NO COVER ART)"}
     ];
     const chosen =twists[Math.floor(Math.random() * twists.length)];
     currentTwist = chosen.id;
     document.getElementById("twist-banner").innerText = chosen.label;

     audio.pause();
     audio.src = currentTrack.preview;
     audio.playbackRate = 1.0;
     audio.muted = false;
     artEl.style.opacity = "1";
     let startTime = 0;
     if (currentTwist === "nightcore") audio.playbackRate = 1.35;
     if (currentTwist === "slowed") audio.playbackRate = 0.72;
     if (currentTwist === "chorus") startTime = 11;
     if (currentTwist === "flash") {
          clipDuration = 1500;
          startTime = Math.floor(Math.random() * 18);
          document.getElementById("play-btn").innerText = "🔊 Play Clip (1.5s)";
     }
     if (currentTwist === "blindfolded") {
          artEl.style.opacity ="0";
     }

     audio.dataset.startTime = startTime;
     audio.preload = "auto";
     audio.load();
}
function playSnippet() {
  clearTimeout(stopTimeout);
  clearInterval(chopInterval);
  audio.pause();
  const playBtn = document.getElementById("play-btn");
  playBtn.innerText = "🎶 Playing...";
  audio.muted = false;
  audio.currentTime = Number(audio.dataset.startTime || 0);
  audio.play();

  if (currentTwist === "chop") {
     chopInterval = setInterval(() => {
          audio.currentTime = Math.floor(Math.random() * 20);
     }, 700);
  }
  if (currentTwist === "phantom") {
     chopInterval = setInterval(() => {
          audio.muted = !audio.muted;
     }, 500);
  }
  if (currentTwist === "warp") {
     let fast = true;
     chopInterval = setInterval(() => {
          audio.playbackRate = fast ? 1.35 : 0.75;
          fast = !fast;
     }, 600);
  }
  
  stopTimeout = setTimeout(() => {
     clearInterval(chopInterval);
     audio.pause();
     playBtn.innerText = `🔊 Play Clip (${(clipDuration / 1000).toFixed(1)}s)`;
  }, clipDuration);
}

document.getElementById("play-btn").addEventListener("click", playSnippet);
document.getElementById("hint-btn").addEventListener("click", () => {
     clipDuration = Math.min(clipDuration + 2500, 15000);
     blurAmount = Math.max(blurAmount - 7, 0);
     document.getElementById("album-art").style.opacity = "1";
     document.getElementById("album-art").style.filter = `blur(${blurAmount}px)`;
     document.getElementById("play-btn").innerText = `🔊 Play Clip (${(clipDuration / 1000).toFixed(1)}s)`;

     

});
document.getElementById("guess-btn").addEventListener("click", checkGuess);
document.getElementById("guess-input").addEventListener("keydown", e => {
     if (e.key === "Enter") checkGuess();
});
function checkGuess() {
     const guess = document.getElementById("guess-input").value.trim().toLowerCase();
     if (!guess) return;
     
     if (guess === currentTrack.title.toLowerCase()) {
          const earned = blurAmount === 22 ? 100 : 60;
          score += earned;
          revealSong(`✅ CORRECT! +${earned} pts — ${currentTrack.fullTitle} (${currentTrack.artist})`, "#4ade80");
     } else {
          document.getElementById("feedback-msg").style.color = "#f87171";
          document.getElementById("feedback-msg").innerText = "❌ Dead wrong. Try again or use a hint.";
     }
}

document.getElementById("skip-btn").addEventListener("click", () => {
     revealSong(`⏭️ Skipped! It was "${currentTrack.fullTitle}" by ${currentTrack.artist}`, "#fbbf24");
});

function revealSong(message, color) {
  clearTimeout(stopTimeout);
  clearInterval(chopInterval);
  audio.muted = false;
  audio.playbackRate = 1.0;
  audio.play();
  document.getElementById("album-art").style.opacity = "1";
  document.getElementById("album-art").style.filter = "blur(0px)";
  document.getElementById("feedback-msg").style.color = color;
  document.getElementById("feedback-msg").innerText = message;

  setTimeout(() => {
    round++;
    startRound();
  }, 3000);
}
document.getElementById("back-btn").addEventListener("click", () => {
  clearTimeout(stopTimeout);
  clearInterval(chopInterval);
  audio.pause();
  document.getElementById("game-screen").classList.add("hidden");
  document.getElementById("home-screen").classList.remove("hidden");
});

document.querySelectorAll(".theme-dot").forEach(dot => {
     dot.addEventListener("click", () => {
          document.querySelectorAll(".theme-dot").forEach(d => d.classList.remove("active"));
          dot.classList.add("active");
          document.documentElement.style.setProperty("--accent", dot.dataset.accent);
          document.documentElement.style.setProperty("--secondary", dot.dataset.secondary);
     });
});