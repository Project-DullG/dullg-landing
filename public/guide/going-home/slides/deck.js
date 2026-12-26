"use strict";
// 음성 하나를 시계로 삼아 장면·움직임·자막을 맞춥니다. 어느 시각으로 옮겨도 같은 화면이 나옵니다.
document.querySelectorAll(".deck").forEach(deck => {
  const $ = name => deck.querySelector(name);
  const audio = $("audio"), seek = $("input"), clock = $("output"), caption = $(".deck-cap");
  const go = $(".go"), total = Number(deck.dataset.duration);
  const cues = JSON.parse($("script").textContent);
  const scenes = [...deck.querySelectorAll(".scene")].map(el => ({
    el, start: Number(el.dataset.s),
    parts: [...el.querySelectorAll("[data-t]")].map(node => ({
      node,
      rules: node.dataset.t.split(" ").map(rule => {
        const [name, range] = rule.split(":"), [from, to] = range.split("-").map(Number);
        return { name, from, to: to || Infinity };
      }),
    })),
  }));
  scenes.forEach((scene, i) => { scene.end = scenes[i + 1]?.start ?? total; });
  const jumps = [...document.querySelectorAll(`[data-deck="${deck.id}"] [data-seek]`)];
  const chapters = jumps.map(button => Number(button.dataset.seek));
  let at = 0, frame = 0, waiting = false;
  const mmss = t => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, "0")}`, length = mmss(Math.round(total));

  function draw() {
    const index = scenes.findLastIndex(scene => at >= scene.start);
    scenes.forEach(({ el, start, end, parts }, i) => {
      const now = i === index;
      el.classList.toggle("now", now);
      el.setAttribute("aria-hidden", String(!now));
      if (!now) return;
      el.style.setProperty("--p", Math.min(1, (at - start) / (end - start)).toFixed(4));
      for (const { node, rules } of parts) for (const { name, from, to } of rules) node.classList.toggle(name, at >= from && at < to);
    });
    const text = cues.find(cue => at < cue[1])?.[2] ?? cues.at(-1)[2];
    if (caption.textContent !== text) caption.textContent = text;
    if (document.activeElement !== seek || !seek.matches(":active")) seek.value = at;
    seek.setAttribute("aria-valuetext", mmss(at));
    clock.textContent = `${mmss(at + .4)} / ${length}`;
    const chapter = chapters.findLastIndex(start => at >= start);
    jumps.forEach((button, i) => i === chapter ? button.setAttribute("aria-current", "true") : button.removeAttribute("aria-current"));
  }
  function tick() {
    if (!waiting) at = Math.min(audio.currentTime, total - .01);
    draw();
    if (!audio.paused) frame = requestAnimationFrame(tick);
  }
  function label() { go.textContent = !audio.paused ? "일시정지" : audio.ended ? "처음부터" : deck.classList.contains("started") ? "이어 듣기" : "재생"; }
  function move(t) {
    at = Math.max(0, Math.min(total - .01, t));
    if (audio.readyState) audio.currentTime = at; else { waiting = true; audio.load(); }
    draw();
  }
  audio.addEventListener("loadedmetadata", () => { if (waiting) { audio.currentTime = at; waiting = false; } });
  function play() {
    deck.classList.add("started");
    if (audio.ended) move(0);
    audio.play().catch(error => { if (error.name !== "AbortError") caption.textContent = "음성을 불러오지 못했습니다. 이전과 다음 단추로 넘겨 보세요."; });
  }
  const toggle = () => audio.paused ? play() : audio.pause();
  function step(way) {
    deck.classList.add("started");
    const chapter = chapters.findLastIndex(start => at >= start);
    const target = way > 0 ? chapters[chapter + 1] : at - chapters[chapter] > 2 ? chapters[chapter] : chapters[Math.max(0, chapter - 1)];
    if (target !== undefined) move(target + .01);
    label();
  }
  audio.addEventListener("play", () => {
    document.querySelectorAll("video").forEach(video => video.pause());
    cancelAnimationFrame(frame); tick(); label();
  });
  for (const name of ["pause", "ended"]) audio.addEventListener(name, label);
  document.querySelectorAll("video").forEach(video => video.addEventListener("play", () => audio.pause()));

  const speeds = [1, 1.25, 1.5, .8];
  const acts = {
    play: toggle, prev: () => step(-1), next: () => step(1),
    speed(button) { audio.playbackRate = speeds[(speeds.indexOf(audio.playbackRate) + 1) % speeds.length]; button.textContent = `${audio.playbackRate}배속`; },
    full() { setFull(!deck.classList.contains("full")); },
  };
  const fullButton = $("[data-act=full]");
  function setFull(on) {
    deck.classList.toggle("full", on);
    document.documentElement.style.overflow = on ? "hidden" : "";
    fullButton.textContent = on ? "작게 보기" : "크게 보기";
    if (on) deck.requestFullscreen?.().catch(() => {}); else if (document.fullscreenElement) document.exitFullscreen();
  }
  document.addEventListener("fullscreenchange", () => { if (!document.fullscreenElement && deck.classList.contains("full")) setFull(false); });
  deck.addEventListener("click", event => {
    const button = event.target.closest("[data-act]");
    if (button) acts[button.dataset.act](button);
    else if (event.target.closest(".deck-stage")) toggle();
  });
  deck.addEventListener("keydown", event => {
    if (event.target === seek) return;
    if (event.key === "ArrowRight") step(1);
    else if (event.key === "ArrowLeft") step(-1);
    else if (event.key === "Escape" && deck.classList.contains("full")) setFull(false);
    else if (event.key === " " && !event.target.closest("button")) toggle();
    else return;
    event.preventDefault();
  });
  seek.addEventListener("input", () => { deck.classList.add("started"); move(Number(seek.value)); label(); });
  jumps.forEach(button => button.addEventListener("click", () => {
    deck.classList.add("started"); move(Number(button.dataset.seek) + .01); label();
    deck.scrollIntoView({ block: "nearest" });
  }));
  draw(); label();
});
