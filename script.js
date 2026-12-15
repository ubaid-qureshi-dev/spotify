const audio = document.querySelector("#audio");
const state = { tracks: [], queue: [], folder: "songs/cs", index: -1, shuffle: false, repeat: false, liked: new Set(), metadata: {} };
const $ = (selector) => document.querySelector(selector);
const supportedAudio = /\.(mp3|m4a|ogg|oga|wav|flac|aac|opus|weba)$/i;

function titleFromFile(path) {
  let file = path.split("/").pop().split("\\").pop();
  try { file = decodeURIComponent(file); } catch { /* Keep the original name if malformed. */ }
  file = file.replace(/\.[^.]+$/, "").replace(/\s*\(\d+\)$/, "");
  return file.replace(/[_-]+/g, " ").replace(/\s+/g, " ").trim();
}
function formatTime(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  return `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;
}
function encodePath(path) {
  return path.split("/").map((part) => encodeURIComponent(part)).join("/");
}
async function readDirectory(folder) {
  const response = await fetch(`${encodePath(folder)}/`);
  if (!response.ok) throw new Error(`Can't open ${folder}`);
  const html = await response.text();
  const doc = new DOMParser().parseFromString(html, "text/html");
  return [...doc.querySelectorAll("a[href]")].map((link) => {
    try { return new URL(link.getAttribute("href"), response.url).href; } catch { return ""; }
  });
}
async function scanFolder(folder, deep = false) {
  const links = await readDirectory(folder);
  const tracks = links.filter((url) => supportedAudio.test(new URL(url).pathname)).map((url) => ({
    title: titleFromFile(new URL(url).pathname), src: url, album: folder.split("/").pop(), artist: "Local file", key: url
  }));
  if (!deep) return tracks;
  const nested = links.filter((url) => url.endsWith("/") && new URL(url).pathname !== new URL(`${folder}/`, location.href).pathname);
  const childTracks = await Promise.all(nested.map(async (url) => {
    try { return await scanFolder(new URL(url).pathname.replace(/^\//, ""), true); } catch { return []; }
  }));
  return [...tracks, ...childTracks.flat()];
}
async function findTracks(folder) {
  if (folder === "all") return scanFolder("songs", true);
  try { return await scanFolder(folder); }
  catch (error) {
    if (location.protocol === "file:") throw new Error("Open this project with a local web server so the browser can read the songs folder.");
    throw error;
  }
}
function updateQueue() {
  state.queue = state.shuffle ? [...state.tracks].sort(() => Math.random() - 0.5) : [...state.tracks];
  if (state.index >= 0) state.index = state.queue.findIndex((track) => track.key === state.tracks[state.index]?.key);
}
function renderTracks() {
  const list = $("#track-list");
  list.innerHTML = "";
  $("#empty-state").hidden = state.tracks.length > 0;
  state.tracks.forEach((track, index) => {
    const row = document.createElement("button");
    row.type = "button";
    row.className = "track-card" + (state.tracks[state.index]?.key === track.key ? " playing" : "");
    row.dataset.index = index;
    const art = document.createElement("span"); art.className = "track-card-art";
    const musicIcon = document.createElement("img"); musicIcon.src = "assets/svg/music.svg"; musicIcon.alt = ""; musicIcon.className = "track-music-icon";
    const playIcon = document.createElement("span"); playIcon.className = "track-card-play";
    const playImg = document.createElement("img"); playImg.src = "assets/svg/playbtn.svg"; playImg.alt = "Play";
    playIcon.append(playImg); art.append(musicIcon, playIcon);
    const copy = document.createElement("span"); copy.className = "track-card-copy";
    const title = document.createElement("strong"); title.textContent = track.title;
    const artist = document.createElement("span"); artist.textContent = track.artist || track.album || "Your music";
    copy.append(title, artist); row.append(art, copy);
    row.addEventListener("click", () => playTrack(index));
    list.append(row);
  });
}
function renderQuickPlay() {
  const grid = $("#quick-play"); grid.innerHTML = "";
  const items = [
    { folder: "songs/cs", title: "Happy Hits", art: "art-green" },
    { folder: "songs/ncs", title: "Daily Mix", art: "art-purple" },
    { folder: "all", title: "All songs", art: "art-blue" }
  ];
  items.forEach((item) => {
    const card = document.createElement("button"); card.className = "quick-card";
    const art = document.createElement("span"); art.className = `playlist-art ${item.art}`; art.textContent = "♫";
    const name = document.createElement("b"); name.textContent = item.title;
    const play = document.createElement("span"); play.className = "quick-play"; play.textContent = "▶";
    card.append(art, name, play); card.addEventListener("click", () => selectPlaylist(item.folder)); grid.append(card);
  });
}
async function selectPlaylist(folder) {
  state.folder = folder;
  state.index = -1;
  audio.pause(); audio.removeAttribute("src"); audio.load();
  const title = folder === "all" ? "All songs" : folder.endsWith("/cs") ? "Happy Hits" : "Daily Mix";
  $("#playlist-title").textContent = title;
  $("#playlist-description").textContent = "Your local tracks, ready to play.";
  $(".playlist-link.active")?.classList.remove("active");
  document.querySelector(`.playlist-link[data-folder="${CSS.escape(folder)}"]`)?.classList.add("active");
  $("#now-title").textContent = "Choose a song"; $("#now-artist").textContent = title;
  $("#play img").src = "assets/svg/playbtn.svg"; $("#current-time").textContent = "0:00"; $("#total-time").textContent = "0:00"; $("#seek").value = 0;
  try {
    state.tracks = await findTracks(folder);
    state.tracks.sort((a, b) => a.title.localeCompare(b.title));
    updateQueue(); renderTracks();
  } catch (error) {
    state.tracks = []; renderTracks(); $("#empty-state").hidden = false;
    $("#empty-state").textContent = `${error.message} Start a local server in the project folder and open its address.`;
  }
}
function playTrack(index) {
  const track = state.tracks[index]; if (!track) return;
  state.index = index; audio.src = track.src; audio.play().catch(() => { $("#now-artist").textContent = "This audio link cannot be played here."; });
  $("#now-title").textContent = track.title; $("#now-artist").textContent = track.artist || "Local file";
  $("#play img").src = "assets/svg/pause.svg"; $("#like-current").textContent = state.liked.has(track.key) ? "♥" : "♡";
  renderTracks();
}
function moveTrack(direction) {
  if (!state.tracks.length) return;
  let index = state.index + direction;
  if (state.repeat === "one" && direction > 0) index = state.index;
  else if (index < 0) index = state.repeat === "all" ? state.tracks.length - 1 : 0;
  else if (index >= state.tracks.length) index = state.repeat === "all" ? 0 : state.tracks.length - 1;
  playTrack(index);
}

renderQuickPlay();
document.querySelectorAll(".playlist-link").forEach((button) => button.addEventListener("click", () => selectPlaylist(button.dataset.folder)));
selectPlaylist("songs/cs");
$("#play").addEventListener("click", () => {
  if (!audio.src) return playTrack(0);
  if (audio.paused) audio.play().then(() => { $("#play img").src = "assets/svg/pause.svg"; }).catch(() => {});
  else { audio.pause(); $("#play img").src = "assets/svg/playbtn.svg"; }
});
$("#previous").addEventListener("click", () => audio.currentTime > 3 ? audio.currentTime = 0 : moveTrack(-1));
$("#next").addEventListener("click", () => moveTrack(1));
audio.addEventListener("ended", () => {
  if (state.repeat === "one") { audio.currentTime = 0; audio.play(); }
  else if (state.index < state.tracks.length - 1 || state.repeat === "all") moveTrack(1);
  else $("#play img").src = "assets/svg/playbtn.svg";
});
audio.addEventListener("loadedmetadata", () => {
  const track = state.tracks[state.index]; if (track) track.duration = audio.duration;
  $("#total-time").textContent = formatTime(audio.duration);
});
audio.addEventListener("timeupdate", () => {
  $("#current-time").textContent = formatTime(audio.currentTime);
  $("#total-time").textContent = formatTime(audio.duration);
  $("#seek").value = audio.duration ? Math.round(audio.currentTime / audio.duration * 1000) : 0;
});
$("#seek").addEventListener("input", (event) => { if (Number.isFinite(audio.duration)) audio.currentTime = audio.duration * event.target.value / 1000; });
$("#volume").addEventListener("input", (event) => { audio.volume = Number(event.target.value) / 100; audio.muted = audio.volume === 0; });
$("#volume-icon").addEventListener("click", () => { audio.muted = !audio.muted; $("#volume-icon img").src = audio.muted ? "assets/svg/mute.svg" : "assets/svg/volume.svg"; });
$("#shuffle").addEventListener("click", () => { state.shuffle = true; updateQueue(); if (state.tracks.length) playTrack(Math.floor(Math.random() * state.tracks.length)); });
$("#like-current").addEventListener("click", () => {
  const track = state.tracks[state.index]; if (!track) return;
  if (state.liked.has(track.key)) state.liked.delete(track.key); else state.liked.add(track.key);
  $("#like-current").textContent = state.liked.has(track.key) ? "♥" : "♡";
});
$("#search").addEventListener("input", (event) => {
  const query = event.target.value.trim().toLocaleLowerCase();
  document.querySelectorAll(".track-card").forEach((row) => { row.hidden = !state.tracks[Number(row.dataset.index)]?.title.toLocaleLowerCase().includes(query); });
});
$("#add-url").addEventListener("click", () => $("#url-dialog").showModal());
$("#url-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const src = $("#url-value").value.trim();
  const title = $("#url-title").value.trim();
  state.tracks.push({ title, src, album: "Added audio", artist: "External audio", key: src });
  renderTracks(); $("#url-dialog").close(); event.target.reset();
});
$("#file-picker").addEventListener("change", (event) => {
  [...event.target.files].forEach((file) => state.tracks.push({ title: file.name.replace(/\.[^.]+$/, ""), src: URL.createObjectURL(file), album: "This device", artist: "Local file", key: `${file.name}-${file.lastModified}` }));
  renderTracks(); event.target.value = "";
});
document.querySelector(".library-heading .icon-button").addEventListener("click", () => $("#file-picker").click());
document.addEventListener("keydown", (event) => {
  if (event.code === "Space" && !["INPUT", "BUTTON"].includes(document.activeElement.tagName)) { event.preventDefault(); $("#play").click(); }
});
