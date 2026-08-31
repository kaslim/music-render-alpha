const header = document.querySelector("[data-header]");
const menuButton = document.querySelector("[data-menu]");
const nav = document.querySelector("nav");

const updateHeader = () => header?.classList.toggle("scrolled", window.scrollY > 24);
updateHeader();
window.addEventListener("scroll", updateHeader, { passive: true });

menuButton?.addEventListener("click", () => {
  const open = nav.classList.toggle("open");
  menuButton.setAttribute("aria-expanded", String(open));
});

nav?.addEventListener("click", (event) => {
  if (event.target.closest("a")) {
    nav.classList.remove("open");
    menuButton?.setAttribute("aria-expanded", "false");
  }
});

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.12 }
);
document.querySelectorAll(".reveal").forEach((element) => revealObserver.observe(element));

const player = document.querySelector("[data-player]");
if (player) {
  const audio = {
    a: player.querySelector("[data-a]"),
    b: player.querySelector("[data-b]"),
  };
  const buttons = [...player.querySelectorAll("[data-track]")];
  const progress = player.querySelector("[data-progress]");
  const currentLabel = player.querySelector("[data-current]");
  const durationLabel = player.querySelector("[data-duration]");
  let activeKey = "a";

  const formatTime = (value) => {
    if (!Number.isFinite(value)) return "0:00";
    const minutes = Math.floor(value / 60);
    const seconds = Math.floor(value % 60).toString().padStart(2, "0");
    return `${minutes}:${seconds}`;
  };

  const syncPlayer = () => {
    const activeAudio = audio[activeKey];
    const ratio = activeAudio.duration ? activeAudio.currentTime / activeAudio.duration : 0;
    progress.style.width = `${ratio * 100}%`;
    currentLabel.textContent = formatTime(activeAudio.currentTime);
    durationLabel.textContent = formatTime(activeAudio.duration || 41);
    buttons.forEach((button) => {
      const isActive = button.dataset.track === activeKey;
      button.classList.toggle("active", isActive);
      const symbol = button.querySelector(".play-control");
      symbol.textContent = isActive && !activeAudio.paused ? "Ⅱ" : "▶";
      button.setAttribute("aria-label", `${isActive && !activeAudio.paused ? "暂停" : "播放"} Version ${button.dataset.track.toUpperCase()}`);
    });
  };

  buttons.forEach((button) => {
    button.addEventListener("click", async () => {
      const nextKey = button.dataset.track;
      if (nextKey !== activeKey) {
        audio[activeKey].pause();
        activeKey = nextKey;
      }
      const activeAudio = audio[activeKey];
      if (activeAudio.paused) {
        try { await activeAudio.play(); } catch { /* Browser may require another explicit click. */ }
      } else {
        activeAudio.pause();
      }
      syncPlayer();
    });
  });

  Object.values(audio).forEach((element) => {
    element.addEventListener("timeupdate", syncPlayer);
    element.addEventListener("loadedmetadata", syncPlayer);
    element.addEventListener("ended", syncPlayer);
  });
  syncPlayer();
}

document.querySelector("[data-copy]")?.addEventListener("click", async (event) => {
  const button = event.currentTarget;
  const value = button.querySelector("code").textContent;
  try {
    await navigator.clipboard.writeText(value);
    const label = button.querySelector("span");
    label.textContent = "已复制";
    window.setTimeout(() => { label.textContent = "复制命令"; }, 1800);
  } catch {
    window.prompt("复制以下命令：", value);
  }
});
