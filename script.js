const menuButton = document.querySelector(".menu-toggle");
const navLinks = document.querySelector(".nav-links");

menuButton?.addEventListener("click", () => {
  const isOpen = navLinks.classList.toggle("is-open");
  menuButton.setAttribute("aria-expanded", String(isOpen));
  menuButton.setAttribute("aria-label", isOpen ? "Close navigation" : "Open navigation");
});

navLinks?.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    navLinks.classList.remove("is-open");
    menuButton?.setAttribute("aria-expanded", "false");
    menuButton?.setAttribute("aria-label", "Open navigation");
  });
});

let selectedProjectFilter = "all";

function applyProjectFilter() {
  document.querySelectorAll(".project-card").forEach((card) => {
    const matches = selectedProjectFilter === "all" || card.dataset.category === selectedProjectFilter;
    card.classList.toggle("is-filtered", !matches);
  });
}

document.querySelectorAll(".filter-button").forEach((button) => {
  button.addEventListener("click", () => {
    selectedProjectFilter = button.dataset.filter;
    document.querySelectorAll(".filter-button").forEach((filterButton) => {
      const selected = filterButton === button;
      filterButton.classList.toggle("is-active", selected);
      filterButton.setAttribute("aria-pressed", String(selected));
    });
    applyProjectFilter();
  });
});

const year = document.querySelector("#year");
if (year) year.textContent = String(new Date().getFullYear());

const contactForm = document.querySelector("#contact-form");
contactForm?.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!contactForm.reportValidity()) return;

  const formData = new FormData(contactForm);
  const name = String(formData.get("name")).trim();
  const email = String(formData.get("email")).trim();
  const option = String(formData.get("option")).trim();
  const message = String(formData.get("message")).trim();
  const subject = `${option} — ${name}`;
  const body = [
    `Hi Samarth,`,
    ``,
    message,
    ``,
    `Name: ${name}`,
    `Email: ${email}`,
    `Topic: ${option}`,
  ].join("\n");
  const mailto = `mailto:samarthdubey.work@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  window.location.href = mailto;
});

const canvas = document.querySelector("#game-canvas");
const startButton = document.querySelector("#start-game");
const message = document.querySelector("#game-message");
const scoreLabel = document.querySelector("#score");
const soundButton = document.querySelector("#sound-toggle");
const context = canvas?.getContext("2d");

if (canvas && context && startButton && message && scoreLabel && soundButton) {
  const width = canvas.width;
  const height = canvas.height;
  const floor = 218;
  const player = { x: 70, y: floor - 26, width: 23, height: 26, velocity: 0 };
  const obstacles = [];
  let state = "idle";
  let score = 0;
  let frame = 0;
  let soundEnabled = false;
  let audioContext;

  function beep(frequency, duration = 0.06) {
    if (!soundEnabled) return;
    audioContext ??= new window.AudioContext();
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    oscillator.type = "square";
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(0.035, audioContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + duration);
    oscillator.connect(gain);
    gain.connect(audioContext.destination);
    oscillator.start();
    oscillator.stop(audioContext.currentTime + duration);
  }

  function drawBackground() {
    context.fillStyle = "#a9d8bd";
    context.fillRect(0, 0, width, height);
    context.fillStyle = "#d7edcf";
    context.fillRect(316, 52, 4, 4);
    context.fillRect(380, 93, 3, 3);
    context.fillRect(253, 80, 3, 3);
    context.fillStyle = "#8fc6a8";
    context.fillRect(0, 174, 76, 20);
    context.fillRect(52, 160, 65, 34);
    context.fillRect(290, 165, 72, 29);
    context.fillRect(348, 177, 80, 17);
    context.fillStyle = "#e8d991";
    context.fillRect(0, floor, width, height - floor);
    context.fillStyle = "#638c58";
    context.fillRect(0, floor, width, 5);
    for (let x = 5; x < width; x += 22) {
      context.fillRect(x + (frame % 22), floor + 11, 5, 3);
    }
  }

  function drawPlayer() {
    const bottom = player.y + player.height;
    context.fillStyle = "#23362f";
    context.fillRect(player.x + 3, player.y + 2, 17, 18);
    context.fillStyle = "#f3c957";
    context.fillRect(player.x + 5, player.y + 4, 15, 15);
    context.fillStyle = "#f17858";
    context.fillRect(player.x + 18, player.y + 9, 8, 5);
    context.fillStyle = "#fff8df";
    context.fillRect(player.x + 13, player.y + 6, 5, 5);
    context.fillStyle = "#23362f";
    context.fillRect(player.x + 16, player.y + 7, 2, 3);
    context.fillStyle = "#d79b3c";
    context.fillRect(player.x + 7, bottom - 6, 5, 6);
    context.fillRect(player.x + 16, bottom - 6, 5, 6);
  }

  function drawObstacle(obstacle) {
    context.fillStyle = "#293c31";
    context.fillRect(obstacle.x - 3, floor - obstacle.height - 3, obstacle.width + 6, obstacle.height + 3);
    context.fillStyle = "#5f995a";
    context.fillRect(obstacle.x, floor - obstacle.height, obstacle.width, obstacle.height);
    context.fillStyle = "#8bc575";
    context.fillRect(obstacle.x + 5, floor - obstacle.height + 4, 4, obstacle.height - 8);
  }

  function render() {
    context.clearRect(0, 0, width, height);
    drawBackground();
    obstacles.forEach(drawObstacle);
    drawPlayer();
  }

  function startGame() {
    state = "running";
    score = 0;
    frame = 0;
    player.y = floor - player.height;
    player.velocity = 0;
    obstacles.length = 0;
    scoreLabel.textContent = "000";
    message.classList.add("is-hidden");
    beep(520, 0.09);
  }

  function jump() {
    if (state === "idle" || state === "over") {
      startGame();
      return;
    }
    if (player.y >= floor - player.height - 1) {
      player.velocity = -9.5;
      beep(680);
    }
  }

  function endGame() {
    state = "over";
    message.querySelector(".message-kicker").textContent = "GAME OVER";
    message.querySelector("strong").textContent = `Score: ${String(score).padStart(3, "0")}`;
    startButton.innerHTML = 'PLAY AGAIN <span aria-hidden="true">▶</span>';
    message.classList.remove("is-hidden");
    beep(180, 0.2);
  }

  function overlapsPlayer(obstacle) {
    return player.x + player.width - 3 > obstacle.x &&
      player.x + 3 < obstacle.x + obstacle.width &&
      player.y + player.height - 2 > floor - obstacle.height;
  }

  function tick() {
    if (state === "running") {
      frame += 1;
      player.velocity += 0.48;
      player.y = Math.min(floor - player.height, player.y + player.velocity);
      if (player.y >= floor - player.height) player.velocity = 0;

      if (frame % 84 === 0) {
        const obstacleHeight = 19 + Math.floor(Math.random() * 18);
        obstacles.push({ x: width + 10, width: 18, height: obstacleHeight, counted: false });
      }

      obstacles.forEach((obstacle) => {
        obstacle.x -= 3.2;
        if (!obstacle.counted && obstacle.x + obstacle.width < player.x) {
          obstacle.counted = true;
          score += 1;
          scoreLabel.textContent = String(score).padStart(3, "0");
          if (score % 5 === 0) beep(820, 0.1);
        }
      });
      while (obstacles.length && obstacles[0].x + obstacles[0].width < 0) obstacles.shift();
      if (obstacles.some(overlapsPlayer)) endGame();
    }

    render();
    window.requestAnimationFrame(tick);
  }

  const projectGrid = document.querySelector("#project-grid");
  const projectStatus = document.querySelector("#project-status");
  const githubUsername = "SamCodes71";
  const gameProjectPattern = /\b(game|pygame|arcade|godot|unity|gamedev|game[- ]?dev|flappy|platformer|phaser|unreal)\b/i;

  function makeProjectLink(label, url) {
    const link = document.createElement("a");
    link.href = url;
    link.target = "_blank";
    link.rel = "noreferrer";
    link.textContent = label;
    return link;
  }

  function makeProjectCard(repository, index) {
    const topics = Array.isArray(repository.topics) ? repository.topics : [];
    const description = typeof repository.description === "string" && repository.description.trim()
      ? repository.description.trim()
      : "No description yet — open the repository to see what’s inside.";
    const isGame = gameProjectPattern.test([repository.name, description, repository.language, ...topics].join(" "));
    const category = isGame ? "game" : "tools";
    const language = typeof repository.language === "string" ? repository.language : "Open source";
    const languageTheme = isGame ? "game" : language === "Python" ? "python" :
      ["TypeScript", "JavaScript"].includes(language) ? "typescript" : language === "HTML" ? "html" : "default";
    const initials = repository.name
      .replace(/[-_]+/g, " ")
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((word) => word[0])
      .join("")
      .toUpperCase();
    const updatedAt = new Date(repository.pushed_at || repository.updated_at);
    const updatedLabel = Number.isNaN(updatedAt.getTime())
      ? "Recently updated"
      : `Updated ${updatedAt.toLocaleDateString(undefined, { month: "short", year: "numeric" })}`;

    const card = document.createElement("article");
    card.className = "project-card";
    card.dataset.category = category;

    const art = document.createElement("div");
    art.className = `project-art repo-art theme-${languageTheme}`;
    art.setAttribute("aria-hidden", "true");
    const artLabel = document.createElement("span");
    artLabel.className = "repo-art-label";
    artLabel.textContent = `${isGame ? "ARCADE" : "REPO"} / ${String(index + 1).padStart(2, "0")}`;
    const emblem = document.createElement("span");
    emblem.className = "repo-emblem";
    emblem.textContent = initials || "SD";
    const artLanguage = document.createElement("span");
    artLanguage.className = "repo-art-language";
    artLanguage.textContent = language.toUpperCase();
    art.append(artLabel, emblem, artLanguage);

    const meta = document.createElement("div");
    meta.className = "project-meta";
    const projectType = document.createElement("span");
    projectType.textContent = isGame ? "GAME PROJECT" : "GITHUB PROJECT";
    const updated = document.createElement("span");
    updated.className = "project-type";
    updated.textContent = updatedLabel;
    meta.append(projectType, updated);

    const title = document.createElement("h3");
    title.textContent = repository.name;
    const summary = document.createElement("p");
    summary.textContent = description;

    const footer = document.createElement("div");
    footer.className = "project-footer";
    const tagList = document.createElement("div");
    tagList.className = "tag-list";
    const tags = [language, ...topics].filter(Boolean).slice(0, 3);
    tags.forEach((tag) => {
      const chip = document.createElement("span");
      chip.textContent = tag.replace(/-/g, " ");
      tagList.append(chip);
    });
    if (!tags.length) {
      const chip = document.createElement("span");
      chip.textContent = "Open source";
      tagList.append(chip);
    }

    const links = document.createElement("div");
    links.className = "repo-links";
    const sourceUrl = getSafeWebUrl(repository.html_url);
    if (sourceUrl) links.append(makeProjectLink("View source ↗", sourceUrl));
    const homepageUrl = getSafeWebUrl(repository.homepage);
    if (homepageUrl) links.append(makeProjectLink("Live ↗", homepageUrl));
    footer.append(tagList, links);
    card.append(art, meta, title, summary, footer);
    return card;
  }

  function getSafeWebUrl(value) {
    if (typeof value !== "string" || !value.trim()) return null;
    try {
      const url = new URL(value);
      return url.protocol === "https:" || url.protocol === "http:" ? url.href : null;
    } catch {
      return null;
    }
  }

  async function fetchPublicRepositories() {
    const repositories = [];
    for (let page = 1; ; page += 1) {
      const response = await fetch(
        `https://api.github.com/users/${githubUsername}/repos?sort=updated&per_page=100&page=${page}`,
        { headers: { Accept: "application/vnd.github+json" } }
      );
      if (!response.ok) {
        const error = new Error(`GitHub returned ${response.status}`);
        error.status = response.status;
        throw error;
      }

      const pageRepositories = await response.json();
      if (!Array.isArray(pageRepositories)) throw new Error("GitHub returned an unexpected response");
      repositories.push(...pageRepositories);
      if (pageRepositories.length < 100) break;
    }
    return repositories;
  }

  async function loadProjects() {
    if (!projectGrid || !projectStatus) return;
    projectStatus.classList.remove("is-error");
    projectStatus.textContent = "Loading public GitHub projects…";
    projectGrid.replaceChildren();

    try {
      const repositories = await fetchPublicRepositories();
      const projects = repositories
        .filter((repository) =>
          repository &&
          typeof repository.name === "string" &&
          typeof repository.html_url === "string" &&
          !repository.fork &&
          !["portfolio", githubUsername.toLowerCase()].includes(repository.name.toLowerCase())
        )
        .sort((a, b) => new Date(b.pushed_at || b.updated_at) - new Date(a.pushed_at || a.updated_at));
      const games = projects.filter((repository) =>
        gameProjectPattern.test([repository.name, repository.description, repository.language, ...(repository.topics || [])].join(" "))
      ).length;

      document.querySelector("#all-count").textContent = String(projects.length).padStart(2, "0");
      document.querySelector("#game-filter-count").textContent = String(games).padStart(2, "0");
      document.querySelector("#tools-count").textContent = String(projects.length - games).padStart(2, "0");
      document.querySelector("#game-count").textContent = String(games).padStart(2, "0");
      projectGrid.append(...projects.map(makeProjectCard));
      applyProjectFilter();

      if (projects.length) {
        projectStatus.textContent = `Showing ${projects.length} public projects, sorted by recent activity.`;
      } else {
        projectStatus.textContent = "No public projects found yet. New public repositories will show up here automatically.";
      }
    } catch (error) {
      console.error("Could not load public GitHub projects:", error);
      projectStatus.classList.add("is-error");
      projectStatus.textContent = error.status === 403 || error.status === 429
        ? "GitHub’s public API is temporarily rate-limited. Try again shortly or browse the repositories directly."
        : "Could not load projects from GitHub. Check your connection and try again.";
      const retryButton = document.createElement("button");
      retryButton.className = "retry-button";
      retryButton.type = "button";
      retryButton.textContent = "Retry";
      retryButton.addEventListener("click", loadProjects);
      projectStatus.append(retryButton, document.createTextNode(" "));
      const githubLink = makeProjectLink("Open GitHub ↗", `https://github.com/${githubUsername}?tab=repositories`);
      projectStatus.append(githubLink);
    }
  }

  loadProjects();

  startButton.addEventListener("click", startGame);
  canvas.addEventListener("pointerdown", jump);
  window.addEventListener("keydown", (event) => {
    if (event.code !== "Space" && event.code !== "ArrowUp") return;
    if (event.target instanceof HTMLElement && event.target.closest("button, a")) return;
    event.preventDefault();
    jump();
  });
  soundButton.addEventListener("click", () => {
    soundEnabled = !soundEnabled;
    soundButton.setAttribute("aria-pressed", String(soundEnabled));
    soundButton.setAttribute("aria-label", soundEnabled ? "Turn sound off" : "Turn sound on");
    soundButton.querySelector("span").textContent = soundEnabled ? "Sound on" : "Sound off";
    if (soundEnabled) beep(520);
  });

  message.querySelector(".message-kicker").textContent = "INSERT COIN";
  message.querySelector("strong").textContent = "Ready, player?";
  render();
  window.requestAnimationFrame(tick);
}
