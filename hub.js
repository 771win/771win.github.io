/* ============================================================
   hub.js — Hub da Tropa (tela unica)
   - injeta o link afiliado em todos os CTAs (config.js)
   - coverflow 3D com capas oficiais (autoplay, swipe, teclado)
   - catálogo, regras e transparência em diálogos nativos
   ============================================================ */
(function () {
  "use strict";

  var cfg = window.SITE_CONFIG || {};
  var AFF = cfg.affiliate || "";

  /* 1) CTAs */
  function wireCtas(root) {
    (root || document).querySelectorAll("[data-cta]").forEach(function (el) {
      if (!AFF) {
        el.removeAttribute("href");
        el.setAttribute("aria-disabled", "true");
        el.removeAttribute("target");
        return;
      }
      el.setAttribute("href", AFF);
      el.setAttribute("target", "_blank");
      el.setAttribute("rel", "noopener sponsored");
    });
  }
  wireCtas(document);
  const destination = document.getElementById("destination");
  if (destination) destination.textContent = AFF ? new URL(AFF).hostname : "indisponível";

  /* 2) catalogo de jogos do dialog (capas oficiais) */
  var GAMES = [
    ["fortune-tiger", "Fortune Tiger", "PG Soft", "Tigrinho"],
    ["mystic-potion", "Mystic Potion", "PG Soft"],
    ["mermaid-riches", "Mermaid Riches", "PG Soft"],
    ["diner-delights", "Diner Delights", "PG Soft"],
    ["gates-of-olympus", "Gates of Olympus", "Pragmatic Play"],
    ["sweet-bonanza", "Sweet Bonanza", "Pragmatic Play"],
    ["sugar-rush", "Sugar Rush", "Pragmatic Play"],
    ["big-bass-bonanza", "Big Bass Bonanza", "Pragmatic Play"],
    ["starlight-princess", "Starlight Princess", "Pragmatic Play"],
    ["gates-of-olympus-1000", "Gates of Olympus 1000", "Pragmatic Play"],
    ["sweet-bonanza-1000", "Sweet Bonanza 1000", "Pragmatic Play"],
    ["sugar-rush-1000", "Sugar Rush 1000", "Pragmatic Play"],
    ["big-bass-splash", "Big Bass Splash", "Pragmatic Play"],
    ["big-bass-cluster-catch", "Big Bass Cluster Catch", "Pragmatic Play"],
    ["dog-house-megaways", "The Dog House Megaways", "Pragmatic Play"],
    ["fortune-of-olympus", "Fortune of Olympus", "Pragmatic Play"],
    ["gates-of-gatotkaca", "Gates of Gatot Kaca", "Pragmatic Play"],
    ["wisdom-of-athena", "Wisdom of Athena", "Pragmatic Play"],
    ["5-lions", "5 Lions", "Pragmatic Play"],
    ["gem-horde", "Gem Horde", "Pragmatic Play"],
    ["man-vs-ape", "Man vs Ape", "Pragmatic Play"],
    ["great-great-ghosts", "Great Great Ghosts", "Pragmatic Play"],
    ["sweet-bonanza-xmas-2500", "Sweet Bonanza Xmas 2500", "Pragmatic Play"],
    ["genie-triple-wish", "Genie Triple Wish", "Pragmatic Play"],
    ["book-of-dead", "Book of Dead", "Play'n GO"],
    ["rich-wilde-and-the-tome-of-dead", "Rich Wilde: Tome of Dead", "Play'n GO"],
    ["myth-of-dead", "Myth of Dead", "Play'n GO"],
    ["book-of-dead-go-collect", "Book of Dead Go Collect", "Play'n GO"],
    ["fate-of-dead-blitzways", "Fate of Dead Blitzways", "Play'n GO"]
  ];

  // O catálogo e o carrossel usam a mesma lista. Nenhuma capa abre o anunciante.
  const grid = document.getElementById("dg-grid");
  const cf = document.getElementById("cf");
  function cover(game, featured) {
    const [slug,name,studio] = game;
    const button = document.createElement("button");
    button.type = "button";
    button.className = featured ? "cf-card" : "dg-card";
    button.setAttribute("aria-label", name + " · " + studio);
    const img = new Image();
    img.dataset.src = "assets/games/" + slug + (studio === "PG Soft" ? ".webp" : ".png");
    if (featured && slug === "fortune-tiger") img.dataset.src = "assets/img/tiger.jpg";
    img.alt = name + " — " + studio;
    img.draggable = false;
    if (!featured) {
      img.loading = "lazy";
      img.src = img.dataset.src;
    }
    if (slug === "fortune-tiger" && featured) img.fetchPriority = "high";
    const meta = document.createElement("span");
    meta.className = featured ? "cf-meta" : "dg-name";
    const title = document.createElement("strong");
    title.textContent = name;
    const provider = document.createElement("small");
    provider.textContent = studio;
    meta.append(title,provider);
    if (featured) {
      const frame = document.createElement("span");
      frame.className = "cf-img";
      frame.append(img);
      button.append(frame);
    } else button.append(img);
    button.append(meta);
    return button;
  }
  // Alterna os estúdios sem criar cópias das capas no DOM.
  const featured = [0,4,1,24,2,6,3,8,5];
  const order = featured.concat(GAMES.map((_,i)=>i).filter(i=>!featured.includes(i)));
  order.forEach(i => cf.append(cover(GAMES[i],true)));
  const strip = document.getElementById("strip");
  const videoPanel = document.getElementById("dlg-max");
  const films = [
    ["fortune-tiger","llAfUFP966Q","ET DO CASSINO"],
    ["gates-of-olympus","9L6HVN_6nS0","Adam BetsMax"],
    ["gates-of-olympus-1000","ot64Q9aJHiU","World First"]
  ];
  const screen = document.getElementById("screen");
  const author = document.getElementById("author");
  const chapters = document.getElementById("chapters");
  function watch(i) {
    const [,id,by] = films[i];
    const player = document.createElement("iframe");
    player.title = "Vídeo de " + by;
    player.src = "https://www.youtube-nocookie.com/embed/" + id + "?rel=0";
    player.allow = "fullscreen; picture-in-picture";
    player.referrerPolicy = "strict-origin-when-cross-origin";
    player.allowFullscreen = true;
    screen.replaceChildren(player);
    const link = document.createElement("a");
    link.href = "https://www.youtube.com/watch?v=" + id;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = "Ver no YouTube ↗";
    author.replaceChildren(document.createTextNode(by),link);
    Array.from(chapters.children).forEach((button,j)=>button.setAttribute("aria-pressed",i===j));
  }
  films.forEach(([slug],i)=>{
    const button = document.createElement("button");
    button.textContent = GAMES.find(g=>g[0]===slug)[1];
    button.addEventListener("click",()=>watch(i));
    chapters.append(button);
  });
  videoPanel.addEventListener("close",()=>screen.replaceChildren());
  document.querySelector(".films").addEventListener("click",()=>{
    const idx = films.findIndex(([slug])=>slug===GAMES[order[cur]][0]);
    watch(Math.max(0,idx));
  });
  const previews = order.map((index,i) => {
    const thumb = document.createElement("button");
    const [slug,name,studio] = GAMES[index];
    thumb.setAttribute("aria-label","Exibir " + name);
    const img = new Image();
    img.alt = "";
    img.draggable = false;
    img.dataset.src = "assets/games/" + slug + (studio === "PG Soft" ? ".webp" : ".png");
    thumb.append(img);
    thumb.addEventListener("click",()=>{
      if (cur === i) return;
      go(i-cur);
      startAuto();
    });
    strip.append(thumb);
    return thumb;
  });
  if (grid) {
    GAMES.forEach((game,i) => {
      const card = cover(game,false);
      card.addEventListener("click", () => {
        cur = order.indexOf(i);
        stopped = true;
        stopAuto();
        updateToggle();
        layout();
        closeAllDialogs();
        cards[cur].focus({preventScroll:true});
      });
      grid.append(card);
    });
    const term = document.getElementById("game-name");
    const studio = document.getElementById("game-studio");
    const count = document.getElementById("game-count");
    const normalize = s => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim().toLowerCase();
    function filterCatalog() {
      const query = normalize(term.value);
      let matches = 0;
      GAMES.forEach(([slug, name, provider], i) => {
        const show = (!studio.value || provider === studio.value) && normalize(name + " " + (GAMES[i][3] || "")).includes(query);
        grid.children[i].hidden = !show;
        if (show) matches++;
      });
      count.textContent = matches ? matches + (matches === 1 ? " jogo" : " jogos") : "Nenhum jogo encontrado";
    }
    term.addEventListener("input", filterCatalog);
    studio.addEventListener("change", filterCatalog);
    document.querySelectorAll('[data-open="dlg-jogos"]').forEach(btn => {
      btn.addEventListener("click", () => {
        term.value = "";
        studio.value = btn.dataset.studio || "";
        filterCatalog();
        grid.parentElement.scrollTop = 0;
      });
    });
    filterCatalog();
  }

  /* 3) dialogs nativos */
  var dialogs = Array.prototype.slice.call(document.querySelectorAll("dialog.hx-dialog"));
  function closeAllDialogs() {
    dialogs.forEach(function (d) { if (d.open) d.close(); });
  }
  document.querySelectorAll("[data-open]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var d = document.getElementById(btn.getAttribute("data-open"));
      if (!d) return;
      closeAllDialogs();
      if (typeof d.showModal === "function") d.showModal();
      else d.setAttribute("open", "");
    });
  });
  dialogs.forEach(function (d) {
    d.addEventListener("click", function (e) {
      // clique no backdrop (fora do conteudo) fecha
      if (e.target === d) d.close();
    });
    d.querySelectorAll("[data-close]").forEach(function (b) {
      b.addEventListener("click", function () { d.close(); });
    });
  });

  /* 4) coverflow 3D */

  var cards = cf ? Array.prototype.slice.call(cf.querySelectorAll(".cf-card")) : [];
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var cur = 0;
  var autoTimer = null;
  var stopped = reduce;
  var updateToggle;
  var suppressClick = false;

  function wrapOffset(diff, n) {
    var half = Math.floor(n / 2);
    if (diff > half) diff -= n;
    if (diff < -half) diff += n;
    return diff;
  }

  function layout() {
    document.getElementById("cf-pos").textContent = String(cur+1).padStart(2,"0") + " / " + cards.length;
    document.documentElement.dataset.studio = GAMES[order[cur]][2] === "PG Soft" ? "pg" : "other";
    var n = cards.length;
    if (!n) return;
    const first = Math.min(Math.max(0,cur-2),n-5);
    previews.forEach((el,i)=>{
      el.hidden = i<first || i>=first+5;
      el.setAttribute("aria-pressed",i===cur);
      if (!el.hidden && !el.firstChild.hasAttribute("src")) el.firstChild.src = el.firstChild.dataset.src;
    });
    document.documentElement.style.setProperty("--cast",["#ff9a32","#6eb3ff","#e887ff","#ff6536","#31dbed","#ff88ab"][cur%6]);
    var vis = 1; // cards visiveis para cada lado
    cards.forEach(function (card, i) {
      var off = wrapOffset(i - cur, n);
      var abs = Math.abs(off);
      var hidden = abs > vis;
      if (hidden && card.hidden) return;
      card.hidden = hidden;
      if (!hidden) {
        const image = card.querySelector("img");
        if (!image.hasAttribute("src")) image.src = image.dataset.src;
      }
      var x = off * 30; // % da largura do card
      var z = -abs * 140;
      var ry = off * -26;
      var sc = 1 - Math.min(abs, 3) * 0.075;
      var op = hidden ? 0 : Math.max(0.18, 1 - abs * 0.26);
      card.style.setProperty("--x", x + "%");
      card.style.setProperty("--z", z + "px");
      card.style.setProperty("--ry", ry + "deg");
      card.style.setProperty("--sc", sc.toFixed(3));
      card.style.setProperty("--op", op.toFixed(2));
      card.style.zIndex = String(10 - abs);
      card.classList.toggle("is-active", off === 0);
      card.setAttribute("aria-hidden", String(off !== 0));
      card.disabled = off !== 0;
      card.tabIndex = off === 0 ? 0 : -1;
      card.setAttribute("aria-current", String(!off));
    });
  }

  function go(delta) {
    if (!cards.length) return;
    cur = (cur + delta + cards.length) % cards.length;
    const keepFocus = cf.contains(document.activeElement);
    layout();
    if (keepFocus) cards[cur].focus({preventScroll:true});
  }

  function startAuto() {
    stopAuto();
    if (stopped || !cards.length) return;
    autoTimer = window.setInterval(function () {
      if (!dragging && !cf.parentElement.matches(":hover, :focus-within") && !document.hidden && !dialogs.some(function (d) { return d.open; })) go(1);
    }, 5600);
  }
  function stopAuto() {
    if (autoTimer) window.clearInterval(autoTimer);
    autoTimer = null;
  }

  if (cf && cards.length) {
    layout();
    startAuto();

    var toggle = document.getElementById("cf-toggle");
    updateToggle = function () {
      document.documentElement.toggleAttribute("data-still",stopped);
      window.dispatchEvent(new Event("motionchange"));
      toggle.setAttribute("aria-label", stopped ? "Retomar rotação" : "Pausar rotação");
      toggle.textContent = stopped ? "▶" : "Ⅱ";
    };
    if (toggle) {
      updateToggle();
      window.matchMedia("(prefers-reduced-motion: reduce)").addEventListener("change", e => {
        if (e.matches) { stopped = true; updateToggle(); stopAuto(); }
      });
      toggle.addEventListener("click", function () {
        stopped = !stopped;
        updateToggle();
        startAuto();
      });
    }

    var prev = document.getElementById("cf-prev");
    var next = document.getElementById("cf-next");
    if (prev) prev.addEventListener("click", function () { go(-1); });
    if (next) next.addEventListener("click", function () { go(1); });

    cf.addEventListener("keydown", function (e) {
      if (e.key === "ArrowLeft") { e.preventDefault(); go(-1); }
      if (e.key === "ArrowRight") { e.preventDefault(); go(1); }
    });

    const stage = cf.parentElement;
    const root = document.documentElement;
    let pointerFrame;
    window.addEventListener("pointermove", e=>{
      if (stopped || pointerFrame || e.pointerType !== "mouse") return;
      pointerFrame = requestAnimationFrame(()=>{
        pointerFrame = 0;
        if (stopped) return;
        root.style.setProperty("--dx", (e.clientX/innerWidth-.5).toFixed(3));
        root.style.setProperty("--dy", (e.clientY/innerHeight-.5).toFixed(3));
      });
    },{passive:true});
    cf.addEventListener("pointermove", e=>{
      if (stopped || e.pointerType!=="mouse") return;
      const box = cf.getBoundingClientRect();
      const dx = (e.clientX-box.left)/box.width-.5;
      const dy = (e.clientY-box.top)/box.height-.5;
      stage.style.setProperty("--rx",(-dy*8)+"deg");
      stage.style.setProperty("--ry-card",(dx*10)+"deg");
      stage.style.setProperty("--spot",(50+dx*90)+"%");
    });
    function resetDepth() {
      if (stopped) {root.style.removeProperty("--dx");root.style.removeProperty("--dy");}
      for(const prop of ["--rx","--ry-card","--spot"]) stage.style.removeProperty(prop);
    }
    cf.addEventListener("pointerleave",resetDepth);
    window.addEventListener("motionchange",resetDepth);
    // swipe / drag
    var startX = null;
    var dragging = false;
    cf.addEventListener("pointerdown", function (e) {
      if (e.pointerType === "mouse" && e.button !== 0) return;
      startX = e.clientX;
      dragging = true;
      suppressClick = false;
    });
    window.addEventListener("pointerup", function (e) {
      if (!dragging) return;
      dragging = false;
      var dx = e.clientX - startX;
      if (Math.abs(dx) > 36) {
        suppressClick = true;
        go(dx < 0 ? 1 : -1);
      }
    });
    cf.addEventListener("pointercancel", function () { dragging = false; suppressClick = false; });

    cards.forEach(function (card, i) {
      card.addEventListener("click", function (e) {
        if (suppressClick && e.detail > 0) {
          suppressClick = false;
          e.preventDefault();
          return;
        }
        if (i !== cur) {
          e.preventDefault();
          // leva o card clicado para o centro
          var n = cards.length;
          var off = wrapOffset(i - cur, n);
          go(off);
        } else {
          document.querySelector(".hx-ctas [data-open]").click();
        }
      });
    });
  }
})();
