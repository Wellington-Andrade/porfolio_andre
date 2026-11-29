// Interações do site (o HTML já vem pronto do Astro; aqui só comportamento).
// Portado do site estático original (site/assets/js/main.js).

/* textos da interface no idioma da página (vêm do layout, em #ui-strings) */
const STR = JSON.parse(document.getElementById("ui-strings")?.textContent || "{}");
const T = (k) => STR[k] ?? k;

/* copiar e-mail: no lugar do mailto, copia pra área de transferência e avisa "Copiado" */
async function copyText(text) {
  try { await navigator.clipboard.writeText(text); return true; } catch (e) {}
  // reserva pra navegadores sem acesso à API de área de transferência
  const ta = Object.assign(document.createElement("textarea"), { value: text });
  ta.setAttribute("readonly", ""); ta.style.cssText = "position:fixed;opacity:0";
  document.body.appendChild(ta); ta.select();
  let ok = false; try { ok = document.execCommand("copy"); } catch (e) {}
  ta.remove(); return ok;
}
document.addEventListener("click", async (e) => {
  const btn = e.target.closest(".copy-email");
  if (!btn) return;
  const ok = await copyText(btn.dataset.email);
  const done = btn.querySelector(".copy-done");
  done.textContent = ok ? T("copied") : T("copyFail");
  btn.classList.add("copied");
  clearTimeout(btn._t);
  btn._t = setTimeout(() => { btn.classList.remove("copied"); done.textContent = ""; }, 1600);
});

/* idioma: lembra a escolha (o link já leva pra versão no outro idioma) */
document.addEventListener("click", (e) => {
  const b = e.target.closest(".lang-switch");
  if (!b) return;
  try { localStorage.setItem("lang", b.dataset.lang); } catch (err) {}
});

/* ---------- filtros de Produto / Design ---------- */
function setupFilters() {
  const bar = document.querySelector("[data-filters]");
  const root = document.querySelector("[data-projects]");
  if (!bar || !root) return;
  bar.addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-tag]");
    if (!btn) return;
    bar.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", b === btn));
    const t = btn.dataset.tag;
    root.querySelectorAll(".project").forEach((el) => {
      el.hidden = !!t && !el.dataset.tags.split("|").includes(t);
    });
  });
}

/* ---------- lightbox ---------- */
function setupLightbox() {
  const box = document.createElement("dialog");
  box.className = "lightbox";
  box.innerHTML = `
    <div class="lb-stage"><img alt="" class="on"><img alt=""></div>
    <button class="lb-close" aria-label="${T("close")}">✕</button>
    <button class="lb-prev" aria-label="${T("prev")}">‹</button>
    <button class="lb-next" aria-label="${T("next")}">›</button>
    <button class="lb-zoom" aria-label="${T("zoomIn")}" aria-pressed="false">
      <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4M8 11h6"/><path class="lb-plus" d="M11 8v6"/></svg>
    </button>
    <span class="lb-count"></span>
    <span class="lb-hint">${T("lbHint")}</span>`;
  document.body.appendChild(box);
  const stage = box.querySelector(".lb-stage");
  let [front, back] = stage.querySelectorAll("img");
  const count = box.querySelector(".lb-count");
  const zoomBtn = box.querySelector(".lb-zoom");
  let list = [];
  let pos = 0;

  /* ---- carregamento: a próxima foto só entra quando já chegou (sem piscar) ---- */
  const cache = new Map();
  const load = (src) => {
    if (!cache.has(src)) {
      const pre = new Image();
      cache.set(src, new Promise((res) => {
        pre.onload = pre.onerror = res;
        pre.src = src;
        if (pre.complete) res();
      }));
    }
    return cache.get(src);
  };

  /* ---- zoom e arraste ---- */
  let z = 1, tx = 0, ty = 0;
  const maxZoom = () => {
    // até ~1,5x a resolução real da imagem (mín. 2x, máx. 5x)
    const r = front.naturalWidth / (front.clientWidth || 1);
    return Math.min(5, Math.max(2, r * 1.5));
  };
  const clamp = () => {
    const w = front.clientWidth, h = front.clientHeight;
    const mx = Math.max(0, (w * z - stage.clientWidth) / 2);
    const my = Math.max(0, (h * z - stage.clientHeight) / 2);
    tx = Math.max(-mx, Math.min(mx, tx));
    ty = Math.max(-my, Math.min(my, ty));
  };
  const apply = (animate = true) => {
    clamp();
    front.style.transition = animate ? "transform .25s ease-out, opacity .25s ease" : "opacity .25s ease";
    front.style.transform = `translate(${tx}px, ${ty}px) scale(${z})`;
    box.classList.toggle("zoomed", z > 1);
    zoomBtn.setAttribute("aria-pressed", z > 1);
    zoomBtn.setAttribute("aria-label", z > 1 ? T("zoomOut") : T("zoomIn"));
  };
  // amplia mantendo o ponto (cx, cy) da tela embaixo do cursor/dedo
  const zoomAt = (nz, cx, cy, animate = true) => {
    nz = Math.max(1, Math.min(maxZoom(), nz));
    const r = stage.getBoundingClientRect();
    const px = cx - (r.left + r.width / 2), py = cy - (r.top + r.height / 2);
    tx = px - (px - tx) * (nz / z);
    ty = py - (py - ty) * (nz / z);
    z = nz;
    if (z === 1) { tx = 0; ty = 0; }
    apply(animate);
  };
  const resetZoom = (animate = false) => { z = 1; tx = 0; ty = 0; apply(animate); };
  const center = () => { const r = stage.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };

  /* ---- troca de foto: fade cruzado entre duas camadas ---- */
  let seq = 0;
  const show = async () => {
    const token = ++seq;
    const item = list[pos];
    count.textContent = `${pos + 1} / ${list.length}`;
    await load(item.dataset.full);
    if (token !== seq) return;
    if (front.getAttribute("src") !== item.dataset.full) {
      resetZoom();
      back.src = item.dataset.full;
      back.alt = item.querySelector("img").alt;
      back.style.transform = "";
      back.classList.add("on");
      front.classList.remove("on");
      [front, back] = [back, front];
    }
    [1, -1].forEach((d) => load(list[(pos + d + list.length) % list.length].dataset.full));
  };
  const step = (d) => { pos = (pos + d + list.length) % list.length; show(); };

  document.addEventListener("click", (e) => {
    const shot = e.target.closest(".shot");
    if (!shot) return;
    list = [...document.querySelectorAll(".shot")].filter((s) => !s.closest("[hidden]"));
    pos = list.indexOf(shot);
    resetZoom();
    // abre na hora com a miniatura (já carregada); a versão grande entra em fade quando chega
    const thumbImg = shot.querySelector("img");
    if (!cache.has(shot.dataset.full)) { front.src = thumbImg.currentSrc || thumbImg.src; back.removeAttribute("src"); }
    show();
    box.showModal();
  });

  /* ---- gestos: clique = zoom, arrastar = mover, pinça = zoom, deslizar = trocar ---- */
  const pts = new Map();
  let start = null, pinch = null, moved = false, wasPinch = false;
  stage.addEventListener("pointerdown", (e) => {
    try { stage.setPointerCapture(e.pointerId); } catch (err) {}
    pts.set(e.pointerId, [e.clientX, e.clientY]);
    if (pts.size === 1) {
      // começo de um gesto novo; lembra se o toque foi na foto ou no fundo escuro em volta
      moved = false; wasPinch = false;
      start = { x: e.clientX, y: e.clientY, tx, ty, onImage: e.target.tagName === "IMG" };
    }
    if (pts.size === 2) {
      wasPinch = true; // gesto de dois dedos: no fim, não vira toque nem "deslizar pra trocar"
      const [a, b] = [...pts.values()];
      pinch = { d: Math.hypot(a[0] - b[0], a[1] - b[1]), z, cx: (a[0] + b[0]) / 2, cy: (a[1] + b[1]) / 2 };
    }
  });
  stage.addEventListener("pointermove", (e) => {
    if (!pts.has(e.pointerId)) return;
    pts.set(e.pointerId, [e.clientX, e.clientY]);
    if (pinch && pts.size === 2) {
      const [a, b] = [...pts.values()];
      moved = true;
      zoomAt(pinch.z * (Math.hypot(a[0] - b[0], a[1] - b[1]) / pinch.d), pinch.cx, pinch.cy, false);
      return;
    }
    if (!start) return;
    const dx = e.clientX - start.x, dy = e.clientY - start.y;
    if (Math.abs(dx) + Math.abs(dy) > 6) moved = true;
    if (z > 1) { tx = start.tx + dx; ty = start.ty + dy; apply(false); }
  });
  const end = (e) => {
    if (!pts.has(e.pointerId)) return;
    pts.delete(e.pointerId);
    if (pts.size < 2) pinch = null;
    if (pts.size === 1 && wasPinch && start) {
      // saiu um dedo da pinça: o que ficou continua arrastando a partir de onde está, sem pulo
      const [x, y] = [...pts.values()][0];
      start = { ...start, x, y, tx, ty };
      return;
    }
    if (pts.size > 0 || !start) return;
    if (wasPinch) { start = null; return; } // fim da pinça: não troca de foto nem alterna zoom
    const dx = e.clientX - start.x, dy = e.clientY - start.y;
    if (!moved && e.type === "pointerup" && !start.onImage) {
      // clique no fundo, fora da foto: fecha (ou só tira o zoom, se estiver ampliada)
      if (z > 1) resetZoom(true); else box.close();
    } else if (!moved && e.type === "pointerup") {
      // clique/toque na foto: alterna zoom no ponto clicado
      if (z > 1) resetZoom(true);
      else zoomAt(Math.min(2.5, maxZoom()), e.clientX, e.clientY);
    } else if (z === 1 && Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) {
      step(dx < 0 ? 1 : -1); // deslizar pro lado troca de foto
    }
    start = null;
  };
  stage.addEventListener("pointerup", end);
  stage.addEventListener("pointercancel", end);
  stage.addEventListener("wheel", (e) => {
    e.preventDefault();
    zoomAt(z * Math.exp(-e.deltaY * 0.0015), e.clientX, e.clientY, false);
  }, { passive: false });

  zoomBtn.onclick = () => (z > 1 ? resetZoom(true) : zoomAt(Math.min(2.5, maxZoom()), ...center()));
  box.querySelector(".lb-close").onclick = () => box.close();
  box.querySelector(".lb-prev").onclick = () => step(-1);
  box.querySelector(".lb-next").onclick = () => step(1);
  box.addEventListener("click", (e) => e.target === box && box.close());
  box.addEventListener("close", () => resetZoom());
  box.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") step(-1);
    if (e.key === "ArrowRight") step(1);
    if (e.key === "+" || e.key === "=") zoomAt(z * 1.5, ...center());
    if (e.key === "-") zoomAt(z / 1.5, ...center());
  });
  addEventListener("resize", () => box.open && apply(false));
}

/* ---------- logos: botão temporário Passando × Estático (página de Marcas) ---------- */
function setupLogosToggle() {
  const el = document.querySelector("[data-logos-toggle]");
  const bar = el?.querySelector(".logos-toggle");
  if (!bar) return;
  let mode = "marquee";
  try { mode = localStorage.getItem("logosMode") || mode; } catch (e) {}
  const apply = (m) => {
    el.classList.toggle("logos-static", m === "static");
    bar.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.mode === m));
    try { localStorage.setItem("logosMode", m); } catch (e) {}
  };
  apply(mode);
  bar.addEventListener("click", (e) => {
    const b = e.target.closest("button[data-mode]");
    if (b) apply(b.dataset.mode);
  });
}

/* ---------- home: fotos alternando nos blocos ---------- */
function setupTileSlides() {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  document.querySelectorAll(".section-tile").forEach((tile, t) => {
    const imgs = [...tile.querySelectorAll("img.slide")];
    if (imgs.length < 2) return;
    let i = 0;
    // cada bloco troca em um tempo diferente pra não mudarem os três juntos
    setTimeout(() => setInterval(() => {
      if (document.hidden) return;
      imgs[i].classList.remove("on");
      i = (i + 1) % imgs.length;
      imgs[i].classList.add("on");
    }, 4500), 1500 * t);
  });
}

/* ---------- números que sobem (contagem) ---------- */
function setupCounters() {
  const nums = [...document.querySelectorAll(".stats strong")];
  if (!nums.length || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const run = (el) => {
    const m = el.textContent.match(/^(\D*)(\d+)(.*)$/);
    if (!m) return;
    const [, pre, n, suf] = m, target = +n, dur = 1000, t0 = performance.now();
    const tick = (t) => {
      const p = Math.min((t - t0) / dur, 1);
      const eased = 1 - Math.pow(1 - p, 3); // desacelera no final
      el.textContent = pre + Math.round(target * eased) + suf;
      if (p < 1) requestAnimationFrame(tick);
    };
    el.textContent = pre + "0" + suf;
    requestAnimationFrame(tick);
  };
  const io = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (e.isIntersecting) { run(e.target); io.unobserve(e.target); }
  }), { threshold: 0.6 });
  nums.forEach((el) => io.observe(el));
}

/* ---------- home: indicador "role pra baixo" ---------- */
function setupScrollCue() {
  const cue = document.querySelector(".scroll-cue");
  if (!cue) return;
  const label = cue.querySelector(".scroll-cue-label");
  if (label) cue.setAttribute("aria-label", label.textContent);
  // no navegador de dentro de apps a página rola dentro do <body> (ver "app-nav" no <head>)
  const appNav = document.documentElement.classList.contains("app-nav");
  const pageY = () => (appNav ? document.body.scrollTop : scrollY);
  const update = () => cue.classList.toggle("hide", pageY() > 40);
  document.addEventListener("scroll", update, { passive: true, capture: true });
  update();
  cue.addEventListener("click", () => {
    const target = document.querySelector(".logos") || document.querySelector(".sections");
    if (target) target.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
  });
}

/* ---------- animações ---------- */
// Entrada ao rolar: os elementos sobem e aparecem quando entram na tela.
// Só é ativado via JS — sem JS (ou com "reduzir movimento"), tudo aparece normal.
const REVEAL = [
  ".page-head > *", ".bh-content > *", ".btext > *",
  ".section-tile", ".about > *", ".clients li",
  ".brand-card", ".project-head", ".gallery .shot", ".cards .card", ".bfull",
  ".stats li", ".block-title", ".pager a", ".logos",
  ".bimgtext > *", ".bpair", ".bcredits dl > div",
].join(",");

function setupMotion() {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.documentElement.classList.add("js-motion");
  if (reduce || !("IntersectionObserver" in window)) return;

  const els = [...document.querySelectorAll(REVEAL)];
  // atraso escalonado entre irmãos (ex.: cards da mesma grade entram em sequência)
  // o que já está na tela quando a página abre aparece direto (sem animar na chegada);
  // só anima o que entra ao rolar
  const fold = innerHeight;
  const pending = els.filter((el) => el.getBoundingClientRect().top > fold);
  pending.forEach((el) => {
    const sibs = [...el.parentElement.children].filter((c) => c.matches(REVEAL));
    const i = Math.min(sibs.indexOf(el), 4);
    el.style.setProperty("--d", `${i * 40}ms`);
    el.classList.add("reveal");
  });
  const io = new IntersectionObserver(
    (entries) => entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
    }),
    { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
  );
  pending.forEach((el) => io.observe(el));

}

/* ---------- início ---------- */
setupFilters();
setupLogosToggle();
setupTileSlides();
setupLightbox();
setupScrollCue();
setupMotion();
setupCounters();
