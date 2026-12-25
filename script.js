const STORAGE_KEY = "passion_airfry_custom_recipes_v1";

// 12 ricette esatte estratte dalla scatola e dal manuale Passion ZHAF-460AP
const DEFAULT_RECIPES = [
  {
    id: "pizza",
    name: "Pizza",
    category: "forno",
    weight: "15-20 cm (6-8\")",
    timeRange: "17-25 min",
    defaultMins: 21,
    tempRange: "180-200°C",
    defaultTemp: 190,
    shake: false,
    notes: "Non serve scuotere il cestello. Aggiungi 3 minuti se parti a friggitrice fredda.",
    isCustom: false
  },
  {
    id: "patatine",
    name: "Patatine fritte surgelate",
    category: "contorni",
    weight: "500-600g",
    timeRange: "20-25 min",
    defaultMins: 22,
    tempRange: "180-200°C",
    defaultTemp: 190,
    shake: true,
    notes: "Quantità ottimale per renderle croccanti: 500g. Scuoti a metà cottura.",
    isCustom: false
  },
  {
    id: "cosce-pollo",
    name: "Cosce di pollo",
    category: "carne",
    weight: "600-800g",
    timeRange: "35-45 min",
    defaultMins: 40,
    tempRange: "180-200°C",
    defaultTemp: 190,
    shake: true,
    notes: "Scuoti/gira a metà cottura per una doratura uniforme.",
    isCustom: false
  },
  {
    id: "pesce",
    name: "Pesce",
    category: "pesce",
    weight: "500-600g",
    timeRange: "18-22 min",
    defaultMins: 20,
    tempRange: "180-200°C",
    defaultTemp: 190,
    shake: true,
    notes: "Scuoti o gira delicatamente a metà cottura.",
    isCustom: false
  },
  {
    id: "gamberi",
    name: "Gamberi",
    category: "pesce",
    weight: "400-500g",
    timeRange: "18-22 min",
    defaultMins: 20,
    tempRange: "150-180°C",
    defaultTemp: 170,
    shake: true,
    notes: "Il manuale indica 150-180°C (la scatola riporta 180-200°C). Scuoti a metà cottura.",
    isCustom: false
  },
  {
    id: "verdure",
    name: "Verdure",
    category: "contorni",
    weight: "300-500g",
    timeRange: "10-15 min",
    defaultMins: 12,
    tempRange: "150-160°C",
    defaultTemp: 155,
    shake: true,
    notes: "Scuoti bene a metà cottura per cuocerle in modo omogeneo.",
    isCustom: false
  },
  {
    id: "bistecca",
    name: "Bistecca",
    category: "carne",
    weight: "160-200g",
    timeRange: "18-22 min",
    defaultMins: 20,
    tempRange: "160-180°C",
    defaultTemp: 170,
    shake: true,
    notes: "Gira la bistecca a metà cottura.",
    isCustom: false
  },
  {
    id: "torta",
    name: "Torta",
    category: "forno",
    weight: "120-160g",
    timeRange: "14-16 min",
    defaultMins: 15,
    tempRange: "160-180°C",
    defaultTemp: 170,
    shake: false,
    notes: "Usa una teglia o pirofila adatta nel cestello. Non scuotere.",
    isCustom: false
  },
  {
    id: "biscotti",
    name: "Biscotti",
    category: "forno",
    weight: "140-160g",
    timeRange: "13-17 min",
    defaultMins: 15,
    tempRange: "160-180°C",
    defaultTemp: 170,
    shake: false,
    notes: "Non scuotere il cestello durante la cottura.",
    isCustom: false
  },
  {
    id: "ali-pollo",
    name: "Ali di pollo",
    category: "carne",
    weight: "600-800g",
    timeRange: "15-25 min",
    defaultMins: 20,
    tempRange: "170-200°C",
    defaultTemp: 185,
    shake: true,
    notes: "Scuoti a metà cottura per ottenere la pelle croccante.",
    isCustom: false
  },
  {
    id: "arachidi",
    name: "Arachidi",
    category: "contorni",
    weight: "300-500g",
    timeRange: "8-12 min",
    defaultMins: 10,
    tempRange: "180-200°C",
    defaultTemp: 190,
    shake: true,
    notes: "Scuoti a metà cottura per evitare che si brucino.",
    isCustom: false
  },
  {
    id: "salsicce",
    name: "Salsicce",
    category: "carne",
    weight: "400-600g",
    timeRange: "20-25 min",
    defaultMins: 22,
    tempRange: "190-200°C",
    defaultTemp: 195,
    shake: false,
    notes: "Non scuotere. Il manuale sconsiglia ingredienti estremamente grassi.",
    isCustom: false
  }
];

let customRecipes = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
let activeCategory = "tutte";
let searchQuery = "";

const flameSvg = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2c.5 3.5-2.5 5-2.5 8a2.5 2.5 0 0 0 5 0c0-1.5-.8-2.6-.8-2.6s3.3 2.1 3.3 6.1a5 5 0 1 1-10 0C7 9 11 5.5 12 2z"/></svg>`;

function getAllRecipes() {
  return [...customRecipes, ...DEFAULT_RECIPES];
}

function saveCustomRecipes() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(customRecipes));
}

function showToast(msg) {
  const t = document.getElementById("toast");
  t.textContent = msg;
  t.classList.remove("hidden");
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => t.classList.add("hidden"), 2600);
}

// --- NAVIGATION ---
document.querySelectorAll(".nav-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    switchTab(btn.dataset.target);
  });
});

function switchTab(targetId) {
  document.querySelectorAll(".view").forEach(v => v.classList.remove("active"));
  document.getElementById(targetId).classList.add("active");
  document.querySelectorAll(".nav-btn").forEach(b => {
    b.classList.toggle("active", b.dataset.target === targetId);
  });
}

// --- RENDER RECIPES ---
function renderRecipes() {
  const grid = document.getElementById("recipesGrid");
  const filtered = getAllRecipes().filter(r => {
    const matchCat =
      activeCategory === "tutte" ||
      (activeCategory === "personalizzate" ? r.isCustom : r.category === activeCategory);
    const matchSearch = r.name.toLowerCase().includes(searchQuery.toLowerCase());
    return matchCat && matchSearch;
  });

  if (filtered.length === 0) {
    grid.innerHTML = `<p style="grid-column:1/-1;color:#9ca3af;text-align:center;padding:30px 0;">Nessuna ricetta trovata.</p>`;
    return;
  }

  grid.innerHTML = filtered
    .map(
      r => `
      <article class="recipe-card" data-id="${r.id}">
        <div class="recipe-thumb">
          ${r.image ? `<img src="${r.image}" alt="${r.name}" />` : flameSvg}
          ${r.shake ? `<span class="shake-tag">Scuoti</span>` : ""}
        </div>
        <div class="recipe-body">
          <h3>${r.name}</h3>
          <div class="recipe-meta">
            <span class="meta-pill">${r.tempRange}</span>
            <span class="meta-pill">${r.timeRange}</span>
            <span class="meta-pill">${r.weight}</span>
          </div>
        </div>
      </article>
    `
    )
    .join("");

  grid.querySelectorAll(".recipe-card").forEach(card => {
    card.addEventListener("click", () => openDetail(card.dataset.id));
  });
}

document.getElementById("searchInput").addEventListener("input", e => {
  searchQuery = e.target.value;
  renderRecipes();
});

document.querySelectorAll("#categoryChips .chip").forEach(chip => {
  chip.addEventListener("click", () => {
    document.querySelectorAll("#categoryChips .chip").forEach(c => c.classList.remove("active"));
    chip.classList.add("active");
    activeCategory = chip.dataset.cat;
    renderRecipes();
  });
});

// --- DETAIL MODAL ---
const detailModal = document.getElementById("detailModal");
detailModal.querySelector(".modal-backdrop").addEventListener("click", () => detailModal.classList.add("hidden"));

function openDetail(id) {
  const r = getAllRecipes().find(x => x.id === id);
  if (!r) return;

  const content = document.getElementById("detailContent");
  content.innerHTML = `
    <div class="detail-img">${r.image ? `<img src="${r.image}" alt="${r.name}" />` : flameSvg}</div>
    <h2 class="modal-title">${r.name}</h2>
    <div class="detail-grid">
      <div class="detail-stat"><span>Peso / Misura</span><strong>${r.weight}</strong></div>
      <div class="detail-stat"><span>Temperatura</span><strong>${r.tempRange}</strong></div>
      <div class="detail-stat"><span>Tempo</span><strong>${r.timeRange}</strong></div>
    </div>
    <p class="detail-note"><strong>Scuotere a metà:</strong> ${r.shake ? "Sì" : "No"}<br>${r.notes || ""}</p>
    <div class="detail-actions">
      <button class="btn primary" id="btnSendTimer">Imposta nel Timer (${r.defaultMins} min • ${r.defaultTemp}°C)</button>
      ${r.isCustom ? `<button class="btn danger" id="btnDeleteRecipe">Elimina ricetta</button>` : ""}
      <button class="btn secondary" id="btnCloseDetail">Chiudi</button>
    </div>
  `;

  content.querySelector("#btnCloseDetail").addEventListener("click", () => detailModal.classList.add("hidden"));
  content.querySelector("#btnSendTimer").addEventListener("click", () => {
    loadIntoTimer(r.name, 0, r.defaultMins, 0, r.defaultTemp, r.shake);
    detailModal.classList.add("hidden");
    switchTab("view-timer");
    showToast(`Timer impostato: ${r.name}`);
  });

  if (r.isCustom) {
    content.querySelector("#btnDeleteRecipe").addEventListener("click", () => {
      customRecipes = customRecipes.filter(x => x.id !== r.id);
      saveCustomRecipes();
      renderRecipes();
      detailModal.classList.add("hidden");
      showToast("Ricetta eliminata");
    });
  }

  detailModal.classList.remove("hidden");
}

// --- ADD RECIPE MODAL ---
const addModal = document.getElementById("addModal");
document.getElementById("fabAdd").addEventListener("click", () => addModal.classList.remove("hidden"));
document.getElementById("btnCancelAdd").addEventListener("click", () => addModal.classList.add("hidden"));
addModal.querySelector(".modal-backdrop").addEventListener("click", () => addModal.classList.add("hidden"));

document.getElementById("addRecipeForm").addEventListener("submit", e => {
  e.preventDefault();
  const name = document.getElementById("rName").value.trim();
  const category = document.getElementById("rCategory").value;
  const weight = document.getElementById("rWeight").value.trim();
  const tempRaw = document.getElementById("rTemp").value.trim();
  const mins = parseInt(document.getElementById("rMins").value, 10) || 15;
  const shake = document.getElementById("rShake").checked;
  const notes = document.getElementById("rNotes").value.trim();
  const file = document.getElementById("rImage").files[0];

  const tempNumMatch = tempRaw.match(/\d+/);
  const defaultTemp = tempNumMatch ? parseInt(tempNumMatch[0], 10) : 180;
  const tempRange = tempRaw.includes("°") ? tempRaw : `${tempRaw}°C`;

  const save = imgData => {
    customRecipes.unshift({
      id: "custom_" + Date.now(),
      name,
      category,
      weight,
      timeRange: `${mins} min`,
      defaultMins: mins,
      tempRange,
      defaultTemp,
      shake,
      notes,
      image: imgData || null,
      isCustom: true
    });
    saveCustomRecipes();
    renderRecipes();
    e.target.reset();
    addModal.classList.add("hidden");
    showToast("Ricetta salvata!");
  };

  if (file) {
    const reader = new FileReader();
    reader.onload = () => save(reader.result);
    reader.readAsDataURL(file);
  } else {
    save(null);
  }
});

// --- TIMER ---
const ring = document.getElementById("ringProgress");
const radius = 112;
const circumference = 2 * Math.PI * radius;
ring.style.strokeDasharray = `${circumference}`;
ring.style.strokeDashoffset = "0";

let totalSeconds = 20 * 60;
let remainingSeconds = totalSeconds;
let timerInterval = null;
let halfAlertFired = false;

const inputHours = document.getElementById("inputHours");
const inputMins = document.getElementById("inputMins");
const inputSecs = document.getElementById("inputSecs");
const inputTemp = document.getElementById("inputTemp");
const chkShake = document.getElementById("chkShake");
const timeText = document.getElementById("timeText");
const timerLabel = document.getElementById("timerLabel");
const timerTempBadge = document.getElementById("timerTempBadge");
const shakeIndicator = document.getElementById("shakeIndicator");
const btnStart = document.getElementById("btnTimerStart");

function formatTime(sec) {
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  return [h, m, s].map(v => String(v).padStart(2, "0")).join(":");
}

function updateTimerUI() {
  timeText.textContent = formatTime(remainingSeconds);
  const progress = totalSeconds > 0 ? remainingSeconds / totalSeconds : 0;
  ring.style.strokeDashoffset = `${circumference * (1 - progress)}`;
  timerTempBadge.textContent = `${inputTemp.value || 180}°C`;
  shakeIndicator.classList.toggle("hidden", !chkShake.checked);
}

function syncFromInputs() {
  if (timerInterval) return;
  const h = parseInt(inputHours.value, 10) || 0;
  const m = parseInt(inputMins.value, 10) || 0;
  const s = parseInt(inputSecs.value, 10) || 0;
  totalSeconds = h * 3600 + m * 60 + s;
  remainingSeconds = totalSeconds;
  halfAlertFired = false;
  updateTimerUI();
}

[inputHours, inputMins, inputSecs, inputTemp, chkShake].forEach(el => {
  el.addEventListener("input", syncFromInputs);
});

function loadIntoTimer(label, h, m, s, temp, shake) {
  stopTimer();
  timerLabel.textContent = label;
  inputHours.value = h;
  inputMins.value = m;
  inputSecs.value = s;
  inputTemp.value = temp;
  chkShake.checked = shake;
  syncFromInputs();
}

document.getElementById("btnColdStart").addEventListener("click", () => {
  if (timerInterval) {
    remainingSeconds += 180;
    totalSeconds += 180;
    updateTimerUI();
  } else {
    let m = (parseInt(inputMins.value, 10) || 0) + 3;
    let h = parseInt(inputHours.value, 10) || 0;
    if (m >= 60) {
      h += Math.floor(m / 60);
      m %= 60;
    }
    inputHours.value = h;
    inputMins.value = m;
    syncFromInputs();
  }
  showToast("+3 min partenza a freddo");
});

document.getElementById("btnReheat").addEventListener("click", () => {
  loadIntoTimer("Riscalda", 0, 10, 0, 150, false);
  showToast("Riscaldamento: 150°C • 10 min");
});

function playBeep(times = 2) {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    for (let i = 0; i < times; i++) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = 880;
      gain.gain.value = 0.15;
      osc.connect(gain);
      gain.connect(ctx.destination);
      const start = ctx.currentTime + i * 0.25;
      osc.start(start);
      osc.stop(start + 0.16);
    }
  } catch (e) {}
}

function sendNotification(title, body) {
  if ("Notification" in window && Notification.permission === "granted") {
    new Notification(title, { body });
  }
}

document.getElementById("btnNotifyPerm").addEventListener("click", async () => {
  if (!("Notification" in window)) {
    showToast("Notifiche non supportate qui");
    return;
  }
  const perm = await Notification.requestPermission();
  showToast(perm === "granted" ? "Notifiche attivate!" : "Notifiche bloccate");
});

function stopTimer() {
  clearInterval(timerInterval);
  timerInterval = null;
  btnStart.textContent = "Avvia";
}

btnStart.addEventListener("click", () => {
  if (timerInterval) {
    stopTimer();
    return;
  }
  if (remainingSeconds <= 0) syncFromInputs();
  if (remainingSeconds <= 0) return;

  btnStart.textContent = "Pausa";
  timerInterval = setInterval(() => {
    remainingSeconds--;
    updateTimerUI();

    if (chkShake.checked && !halfAlertFired && remainingSeconds === Math.floor(totalSeconds / 2) && totalSeconds > 10) {
      halfAlertFired = true;
      playBeep(2);
      showToast("Metà cottura! Scuoti il cestello");
      sendNotification("Passion AirFry", "Metà cottura raggiunta: scuoti il cestello!");
    }

    if (remainingSeconds <= 0) {
      stopTimer();
      playBeep(4);
      showToast("Cottura terminata!");
      sendNotification("Passion AirFry", `${timerLabel.textContent}: cottura terminata!`);
    }
  }, 1000);
});

document.getElementById("btnTimerReset").addEventListener("click", () => {
  stopTimer();
  syncFromInputs();
});

// Init
renderRecipes();
syncFromInputs();