const eventTime = Date.parse("2026-12-19T21:00:00-05:00");
const albumUrl = "";
const whatsappNumber = "";
const photos = [];
const byId = id => document.getElementById(id);
const intro = byId("intro");
const invitation = byId("invitation");
const opener = byId("open");

function reveal(section) {
  intro.hidden = true;
  invitation.hidden = false;
  const destination = section || invitation.querySelector("h1");
  destination.focus({preventScroll: true});
  if (section) section.scrollIntoView();
  else window.scrollTo(0, 0);
}

if (location.hash === "#galeria") reveal(byId("galeria"));
const openingVideo = byId("opening-video");
const skip = byId("skip");
const music = byId("music");
const musicToggle = byId("music-toggle");
let openingFallback;

function finishOpening() {
  if (intro.hidden) return;
  clearTimeout(openingFallback);
  openingVideo.pause();
  reveal();
}

function syncMusicButton() {
  musicToggle.setAttribute("aria-pressed", String(!music.paused));
  musicToggle.textContent = music.paused ? "Activar música" : "Pausar música";
}

music.volume = 0.55;
music.addEventListener("play", syncMusicButton);
music.addEventListener("pause", syncMusicButton);
musicToggle.addEventListener("click", () => {
  if (music.paused) music.play().catch(syncMusicButton);
  else music.pause();
});

opener.addEventListener("click", () => {
  opener.hidden = true;
  music.play().catch(syncMusicButton);
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
    finishOpening();
    return;
  }
  skip.hidden = false;
  skip.focus();
  openingFallback = setTimeout(finishOpening, 12000);
  openingVideo.play().catch(finishOpening);
});
openingVideo.addEventListener("ended", finishOpening);
openingVideo.addEventListener("error", () => {
  if (opener.hidden) finishOpening();
});
skip.addEventListener("click", finishOpening);

const stars = document.createDocumentFragment();
for (let i = 0; i < 56; i++) {
  const star = document.createElement("span");
  star.className = "spark";
  star.textContent = i % 4 === 0 ? "✦" : "•";
  star.style.left = ((i * 53 + 5) % 97) + "%";
  star.style.top = ((i * 31 + 7) % 99) + "%";
  star.style.fontSize = (7 + i % 9) + "px";
  star.style.setProperty("--duration", (9 + i % 11 * .71) + "s");
  star.style.setProperty("--delay", -(i % 11 * .39) + "s");
  star.style.setProperty("--drift", ((i * 37) % 155 - 77) + "px");
  star.style.setProperty("--rise", (58 + i % 7 * 15) + "px");
  stars.append(star);
}
byId("stars").append(stars);

function updateClock() {
  const remaining = Math.max(0, Math.floor((eventTime - Date.now()) / 1000));
  const values = [Math.floor(remaining / 86400), Math.floor(remaining / 3600) % 24, Math.floor(remaining / 60) % 60, remaining % 60];
  ["days", "hours", "minutes", "seconds"].forEach((id, i) => {
    byId(id).textContent = String(values[i]).padStart(2, "0");
  });
  if (!remaining) byId("clock-message").textContent = "¡Llegó la gran noche de Prom Zyrax!";
}
updateClock();
setInterval(updateClock, 1000);

if (albumUrl) {
  byId("album-link").href = albumUrl;
  byId("album-link").hidden = false;
  byId("album-status").textContent = "Revive los recuerdos de Prom Zyrax.";
}
if (photos.length) {
  byId("album-status").textContent = "Revive los recuerdos de Prom Zyrax.";
  byId("photos").hidden = false;
  photos.forEach(({src, alt}) => {
    const link = document.createElement("a");
    const image = document.createElement("img");
    link.href = src;
    image.src = src;
    image.alt = alt;
    image.loading = "lazy";
    link.append(image);
    byId("photos").append(link);
  });
}

if (!whatsappNumber) {
  byId("confirm").disabled = true;
  byId("rsvp-status").textContent = "Confirmación por WhatsApp pendiente de habilitar.";
}
byId("rsvp").addEventListener("submit", event => {
  event.preventDefault();
  if (!whatsappNumber) return;
  const form = new FormData(event.currentTarget);
  const guest = String(form.get("guest")).trim();
  if (!guest) {
    byId("rsvp-status").textContent = "Escribe tu nombre completo.";
    byId("guest").focus();
    return;
  }
  const message = "Hola, soy " + guest + ". Prom Zyrax: " + form.get("answer") + ".";
  location.href = "https://wa.me/" + whatsappNumber + "?text=" + encodeURIComponent(message);
});
