const STORAGE_KEY = "passion_airfry_recipes_v3";
const PUSH_OPT_OUT_KEY = "passion_airfry_push_disabled";
const SUPABASE_URL = "https://jcjqlswsrtvhwfwutdso.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_stK_njmTj6g-_AGGJ7wKUg_SP2pJopy";
const VAPID_PUBLIC_KEY = "BILESZn2wzq7P__6DrLdclTDslIoGZt6vmh7Bqc_udlg6iBfIcZwqRV9Z5rGX5tvulhst__3ukfUBYirSD8AoC8";
const PUSH_FUNCTION_SLUG = "smooth-processor";

const DEFAULT_RECIPES = [
  { id: "pizza", name: "Pizza", category: "forno", weight: "15-20 cm", timeRange: "17-25 min", defaultMins: 21, tempRange: "180-200°C", defaultTemp: 190, shake: false, notes: "Aggiungi 3 min a freddo.", image: "", isDefault: true },
  { id: "patatine", name: "Patatine fritte", category: "contorni", weight: "500-600g", timeRange: "20-25 min", defaultMins: 22, tempRange: "180-200°C", defaultTemp: 190, shake: true, notes: "Ideale 500g con filo d'olio.", image: "", isDefault: true },
  { id: "cosce-pollo", name: "Cosce di pollo", category: "carne", weight: "600-800g", timeRange: "35-45 min", defaultMins: 40, tempRange: "180-200°C", defaultTemp: 190, shake: true, notes: "Gira a metà cottura.", image: "", isDefault: true },
  { id: "pesce", name: "Pesce", category: "pesce", weight: "500-600g", timeRange: "18-22 min", defaultMins: 20, tempRange: "180-200°C", defaultTemp: 190, shake: true, notes: "Gira delicatamente.", image: "", isDefault: true },
  { id: "gamberi", name: "Gamberi", category: "pesce", weight: "400-500g", timeRange: "18-22 min", defaultMins: 20, tempRange: "150-180°C", defaultTemp: 170, shake: true, notes: "Scuoti a metà.", image: "", isDefault: true },
  { id: "verdure", name: "Verdure", category: "contorni", weight: "300-500g", timeRange: "10-15 min", defaultMins: 12, tempRange: "150-160°C", defaultTemp: 155, shake: true, notes: "Doratura uniforme.", image: "", isDefault: true },
  { id: "bistecca", name: "Bistecca", category: "carne", weight: "160-200g", timeRange: "18-22 min", defaultMins: 20, tempRange: "160-180°C", defaultTemp: 170, shake: true, notes: "Gira a metà.", image: "", isDefault: true },
  { id: "torta", name: "Torta", category: "forno", weight: "120-160g", timeRange: "14-16 min", defaultMins: 15, tempRange: "160-180°C", defaultTemp: 170, shake: false, notes: "Usa teglia adatta.", image: "", isDefault: true },
  { id: "biscotti", name: "Biscotti", category: "forno", weight: "140-160g", timeRange: "13-17 min", defaultMins: 15, tempRange: "160-180°C", defaultTemp: 170, shake: false, notes: "Non scuotere.", image: "", isDefault: true },
  { id: "ali-pollo", name: "Ali di pollo", category: "carne", weight: "600-800g", timeRange: "15-25 min", defaultMins: 20, tempRange: "170-200°C", defaultTemp: 185, shake: true, notes: "Pelle croccante.", image: "", isDefault: true },
  { id: "arachidi", name: "Arachidi", category: "contorni", weight: "300-500g", timeRange: "8-12 min", defaultMins: 10, tempRange: "180-200°C", defaultTemp: 190, shake: true, notes: "Controlla gli ultimi minuti.", image: "", isDefault: true },
  { id: "salsicce", name: "Salsicce", category: "carne", weight: "400-600g", timeRange: "20-25 min", defaultMins: 22, tempRange: "190-200°C", defaultTemp: 195, shake: false, notes: "Evita tagli troppo grassi.", image: "", isDefault: true }
];

const hasSupabaseConfig =
  SUPABASE_URL.startsWith("https://") &&
  SUPABASE_ANON_KEY.length > 20 &&
  Boolean(window.supabase);

const sb = hasSupabaseConfig ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY) : null;

let recipes = readInitialRecipes();
let activeCategory = "tutte";
let searchQuery = "";
let draftImageData = "";
let knownRecipeIds = new Set(recipes.map(r => r.id));
let initialCloudSyncDone = false;

const flameSvg = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2c.5 3.5-2.5 5-2.5 8a2.5 2.5 0 0 0 5 0c0-1.5-.8-2.6-.8-2.6s3.3 2.1 3.3 6.1a5 5 0 1 1-10 0C7 9 11 5.5 12 2z"/></svg>`;

function readInitialRecipes() {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
    return Array.isArray(parsed) && parsed.length ? parsed : [...DEFAULT_RECIPES];
  } catch (_) {
    return [...DEFAULT_RECIPES];
  }
}

function saveLocalRecipes() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(recipes));
  } catch (_) {}
}

function isPushOptedOut() {
  try {
    return localStorage.getItem(PUSH_OPT_OUT_KEY) === "1";
  } catch (_) {
    return false;
  }
}

function setPushOptedOut(disabled) {
  try {
    if (disabled) localStorage.setItem(PUSH_OPT_OUT_KEY, "1");
    else localStorage.removeItem(PUSH_OPT_OUT_KEY);
  } catch (_) {}
}

function escapeHtml(str = "") {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function showToast(msg) {
  const t = document.getElementById("toast");
  if (!t) return;
  t.textContent = msg;
  t.classList.remove("hidden");
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => t.classList.add("hidden"), 3200);
}

function parseMinutesInput(rawValue) {
  const cleaned = String(rawValue || "").trim();
  const matches = cleaned.match(/\d+/g);
  if (!matches || matches.length === 0) {
    return { defaultMins: 15, timeRange: "15 min" };
  }
  const nums = matches.map(n => Math.max(1, Math.min(300, parseInt(n, 10))));
  const defaultMins = nums.length >= 2 ? Math.round((nums[0] + nums[1]) / 2) : nums[0];
  const rangeCore = nums.length >= 2 && nums[0] !== nums[1] ? `${nums[0]}-${nums[1]}` : `${nums[0]}`;
  const timeRange = /min/i.test(cleaned) ? cleaned : `${rangeCore} min`;
  return { defaultMins, timeRange };
}

function toDbRow(r) {
  return {
    id: r.id,
    name: r.name,
    category: r.category,
    weight: r.weight,
    time_range: r.timeRange,
    default_mins: r.defaultMins,
    temp_range: r.tempRange,
    default_temp: r.defaultTemp,
    shake: Boolean(r.shake),
    notes: r.notes || "",
    image_url: r.image || "",
    is_default: Boolean(r.isDefault),
    updated_at: new Date().toISOString()
  };
}

function fromDbRow(row) {
  return {
    id: row.id,
    name: row.name,
    category: row.category,
    weight: row.weight,
    timeRange: row.time_range,
    defaultMins: row.default_mins,
    tempRange: row.temp_range,
    defaultTemp: row.default_temp,
    shake: Boolean(row.shake),
    notes: row.notes || "",
    image: row.image_url || "",
    isDefault: Boolean(row.is_default)
  };
}

function urlBase64ToUint8Array(base64String) {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const raw = atob(base64);
  return Uint8Array.from([...raw].map(ch => ch.charCodeAt(0)));
}

async function registerServiceWorker() {
  if (!("serviceWorker" in navigator)) return null;
  try {
    return await navigator.serviceWorker.register("./sw.js");
  } catch (_) {
    return null;
  }
}

async function showSystemNotification(type, title, body, url = "./index.html") {
  if (isPushOptedOut() || !("Notification" in window) || Notification.permission !== "granted") return;
  const reg = await navigator.serviceWorker?.ready.catch(() => null);
  const options = {
    body,
    tag: `airfry-${type}`,
    renotify: true,
    silent: false,
    icon: "./icona.png",
    badge: "./icona.png",
    data: { url, type }
  };

  if (reg?.showNotification) {
    await reg.showNotification(title, options);
  } else {
    new Notification(title, options);
  }
}

async function broadcastPushNotification(type, title, body, url = "./index.html#view-recipes") {
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
    return { ok: false, reason: "Configurazione Supabase mancante" };
  }
  try {
    const res = await fetch(`${SUPABASE_URL}/functions/v1/${PUSH_FUNCTION_SLUG}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "apikey": SUPABASE_ANON_KEY,
        "Authorization": `Bearer ${SUPABASE_ANON_KEY}`
      },
      body: JSON.stringify({ type, title, body, url })
    });
    const text = await res.text();
    let parsed = null;
    try { parsed = JSON.parse(text); } catch (_) {}
    if (!res.ok) {
      return { ok: false, reason: parsed?.error || `HTTP ${res.status}` };
    }
    return { ok: true, data: parsed };
  } catch (err) {
    return { ok: false, reason: err?.message || "Errore di rete" };
  }
}

async function getCurrentPushSubscription() {
  if (!("serviceWorker" in navigator) || !("PushManager" in window)) return null;
  const reg = await navigator.serviceWorker.ready.catch(() => null);
  return reg?.pushManager.getSubscription().catch(() => null);
}

async function refreshNotifyUi() {
  const btn = document.getElementById("btnNotifyPerm");
  const badge = document.getElementById("notifyStatusBadge");
  const text = document.getElementById("notifyStatusText");
  const enableBtn = document.getElementById("btnEnablePush");
  const disableBtn = document.getElementById("btnDisablePush");
  if (!btn || !badge || !text) return;

  const perm = "Notification" in window ? Notification.permission : "unsupported";
  const sub = await getCurrentPushSubscription();
  const active = perm === "granted" && Boolean(sub) && !isPushOptedOut();

  btn.classList.toggle("is-active", active);
  badge.classList.remove("on", "off");

  if (perm === "unsupported") {
    badge.textContent = "Non supportate";
    text.textContent = "Questo browser non supporta le notifiche push.";
    enableBtn.disabled = true;
    disableBtn.disabled = true;
    return;
  }

  if (perm === "denied") {
    badge.textContent = "Bloccate";
    badge.classList.add("off");
    text.textContent = "Permesso bloccato nel telefono/browser. Riattivalo dalle Impostazioni.";
    enableBtn.disabled = true;
    disableBtn.disabled = true;
    return;
  }

  if (active) {
    badge.textContent = "Attive";
    badge.classList.add("on");
    text.textContent = "Dispositivo iscritto: ricevi avvisi anche a app chiusa.";
    enableBtn.disabled = true;
    disableBtn.disabled = false;
  } else {
    badge.textContent = "Disattivate";
    badge.classList.add("off");
    text.textContent = "Nessuna sottoscrizione push attiva su questo dispositivo.";
    enableBtn.disabled = false;
    disableBtn.disabled = true;
  }
}

async function enablePushNotifications() {
  if (!("Notification" in window)) {
    showToast("Notifiche non supportate");
    return;
  }
  const perm = await Notification.requestPermission();
  if (perm !== "granted") {
    showToast("Notifiche bloccate");
    await refreshNotifyUi();
    return;
  }

  setPushOptedOut(false);
  await registerServiceWorker();
  if (!VAPID_PUBLIC_KEY || !("PushManager" in window)) {
    showToast("VAPID mancante");
    await refreshNotifyUi();
    return;
  }

  const reg = await navigator.serviceWorker.ready;
  let sub = await reg.pushManager.getSubscription();
  if (!sub) {
    sub = await reg.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlBase64ToUint8Array(VAPID_PUBLIC_KEY)
    });
  }

  if (sb) {
    const { error } = await sb.from("push_subscriptions").upsert(
      { endpoint: sub.endpoint, subscription: sub.toJSON(), updated_at: new Date().toISOString() },
      { onConflict: "endpoint" }
    );
    if (error) {
      showToast("Errore salvataggio iscrizione DB");
    }
  }

  await refreshNotifyUi();
  showToast("Notifiche attivate!");
  await showSystemNotification("test", "Passion AirFry", "Notifiche push attive su questo dispositivo.", "./index.html");
}

async function disablePushNotifications() {
  setPushOptedOut(true);
  const sub = await getCurrentPushSubscription();
  if (sub) {
    const endpoint = sub.endpoint;
    await sub.unsubscribe().catch(() => {});
    if (sb && endpoint) {
      await sb.from("push_subscriptions").delete().eq("endpoint", endpoint);
    }
  }
  await refreshNotifyUi();
  showToast("Notifiche disattivate");
}

function buildCookingMessage(type) {
  const label = document.getElementById("timerLabel")?.textContent || "Cottura";
  const temp = document.getElementById("timerTempBadge")?.textContent || "180°C";
  if (type === "shake") {
    return {
      title: `Scuoti: ${label}`,
      body: `Metà cottura raggiunta (${temp}). Agita il cestello.`
    };
  }
  return {
    title: `Pronto: ${label}`,
    body: `Timer completato a ${temp}. Controlla il cestello.`
  };
}

async function upsertCloudRecipe(recipe) {
  saveLocalRecipes();
  if (!sb) return;
  const { error } = await sb.from("recipes").upsert(toDbRow(recipe), { onConflict: "id" });
  if (error) showToast("Salvato in locale (sync DB in attesa)");
}

async function deleteCloudRecipe(id) {
  saveLocalRecipes();
  if (!sb) return;
  const { error } = await sb.from("recipes").delete().eq("id", id);
  if (error) showToast("Eliminato in locale (sync DB in attesa)");
}

function handleDeepLinkFromHash() {
  const rawHash = (window.location.hash || "").replace(/^#/, "");
  if (!rawHash) return;
  const [viewPart, queryPart] = rawHash.split("&");
  if (viewPart && document.getElementById(viewPart)) {
    switchTab(viewPart);
  }
  if (queryPart) {
    const params = new URLSearchParams(queryPart);
    const recipeId = params.get("recipe");
    if (recipeId && recipes.some(r => r.id === recipeId)) {
      openDetail(recipeId);
    }
  }
}

window.addEventListener("hashchange", handleDeepLinkFromHash);

async function syncFromCloud() {
  if (!sb) return;
  const { data, error } = await sb.from("recipes").select("*").order("updated_at", { ascending: false });
  if (error) return;

  if (!data || data.length === 0) {
    await sb.from("recipes").upsert(recipes.map(toDbRow), { onConflict: "id" });
    initialCloudSyncDone = true;
    return;
  }

  const mapped = data.map(fromDbRow);
  recipes = mapped;
  knownRecipeIds = new Set(recipes.map(r => r.id));
  initialCloudSyncDone = true;
  saveLocalRecipes();
  renderRecipes();
  handleDeepLinkFromHash();
}

function subscribeRealtime() {
  if (!sb) return;
  sb.channel("recipes-family-sync")
    .on("postgres_changes", { event: "*", schema: "public", table: "recipes" }, () => {
      syncFromCloud();
    })
    .subscribe();
}

function renderRecipes() {
  const grid = document.getElementById("recipesGrid");
  if (!grid) return;

  const q = searchQuery.trim().toLowerCase();
  const list = recipes.filter(r => {
    const matchCat = activeCategory === "tutte" || (activeCategory === "personalizzate" ? !r.isDefault : r.category === activeCategory);
    const matchSearch = !q || r.name.toLowerCase().includes(q) || (r.notes || "").toLowerCase().includes(q);
    return matchCat && matchSearch;
  });

  grid.innerHTML = list.length ? list.map(r => `
    <article class="recipe-card" data-id="${escapeHtml(r.id)}">
      <div class="recipe-thumb">
        ${r.image ? `<img src="${escapeHtml(r.image)}" alt="${escapeHtml(r.name)}" />` : flameSvg}
        ${r.shake ? `<span class="shake-tag">Scuoti</span>` : ""}
      </div>
      <div class="recipe-body">
        <h3>${escapeHtml(r.name)}</h3>
        <div class="recipe-meta">
          <span class="meta-pill">${escapeHtml(r.tempRange)}</span>
          <span class="meta-pill">${escapeHtml(r.timeRange)}</span>
          <span class="meta-pill full">${escapeHtml(r.weight)}</span>
        </div>
      </div>
    </article>
  `).join("") : `<p style="grid-column:1/-1;text-align:center;color:#9ca3af;padding:28px 0;">Nessuna ricetta trovata.</p>`;

  grid.querySelectorAll(".recipe-card").forEach(card => {
    card.addEventListener("click", () => openDetail(card.dataset.id));
  });
}

function closeModal(id) {
  document.getElementById(id)?.classList.add("hidden");
}

document.querySelectorAll("[data-close]").forEach(el => {
  el.addEventListener("click", () => closeModal(el.dataset.close));
});

document.addEventListener("keydown", e => {
  if (e.key === "Escape") {
    ["detailModal", "editorModal"].forEach(closeModal);
    closeNotifyPopover();
  }
});

function openDetail(id) {
  const r = recipes.find(x => x.id === id);
  if (!r) return;
  const box = document.getElementById("detailContent");
  box.innerHTML = `
    <div class="detail-img">${r.image ? `<img src="${escapeHtml(r.image)}" alt="${escapeHtml(r.name)}" />` : flameSvg}</div>
    <h2 class="modal-title">${escapeHtml(r.name)}</h2>
    <div class="detail-grid">
      <div class="detail-stat"><span>Peso</span><strong>${escapeHtml(r.weight)}</strong></div>
      <div class="detail-stat"><span>Temp</span><strong>${escapeHtml(r.tempRange)}</strong></div>
      <div class="detail-stat"><span>Tempo</span><strong>${escapeHtml(r.timeRange)}</strong></div>
    </div>
    <p class="detail-note"><strong>Scuotere a metà:</strong> ${r.shake ? "Sì" : "No"}<br>${escapeHtml(r.notes || "")}</p>
    <div class="detail-actions">
      <button class="btn primary full" id="btnSendTimer" type="button">Imposta nel Timer (${escapeHtml(String(r.defaultMins))} min • ${escapeHtml(String(r.defaultTemp))}°C)</button>
      <button class="btn secondary" id="btnEditRecipe" type="button">Modifica / Foto</button>
      <button class="btn danger" id="btnDeleteRecipe" type="button">Elimina</button>
    </div>
  `;

  box.querySelector("#btnSendTimer").onclick = () => {
    loadIntoTimer(r.name, 0, r.defaultMins, 0, r.defaultTemp, r.shake);
    closeModal("detailModal");
    switchTab("view-timer");
  };
  box.querySelector("#btnEditRecipe").onclick = () => {
    closeModal("detailModal");
    openEditor(r);
  };
  box.querySelector("#btnDeleteRecipe").onclick = async () => {
    const deletedName = r.name;
    const deletedMeta = `${r.tempRange} • ${r.timeRange}`;
    recipes = recipes.filter(x => x.id !== r.id);
    knownRecipeIds.delete(r.id);
    await deleteCloudRecipe(r.id);
    renderRecipes();
    closeModal("detailModal");
    showToast("Ricetta eliminata");

    const delTitle = `Ricetta "${deletedName}" eliminata • tocca per visualizzare`;
    const delRes = await broadcastPushNotification(
      "recipe-deleted",
      delTitle,
      deletedMeta,
      "./index.html#view-recipes"
    );
    if (!delRes.ok) {
      showToast(`Push eliminazione non inviata (${delRes.reason})`);
    }
  };
  document.getElementById("detailModal").classList.remove("hidden");
}

function updateImagePreview(src) {
  draftImageData = src || "";
  const box = document.getElementById("imagePreviewBox");
  const removeBtn = document.getElementById("btnRemoveImage");
  if (draftImageData) {
    box.innerHTML = `<img src="${escapeHtml(draftImageData)}" alt="Anteprima" />`;
    removeBtn.classList.remove("hidden");
  } else {
    box.innerHTML = `<span>Nessuna immagine selezionata</span>`;
    removeBtn.classList.add("hidden");
  }
}

function openEditor(recipe = null) {
  document.getElementById("editorTitle").textContent = recipe ? "Modifica Ricetta" : "Nuova Ricetta";
  document.getElementById("editId").value = recipe ? recipe.id : "";
  document.getElementById("rName").value = recipe ? recipe.name : "";
  document.getElementById("rCategory").value = recipe ? recipe.category : "carne";
  document.getElementById("rWeight").value = recipe ? recipe.weight : "";
  document.getElementById("rTemp").value = recipe ? recipe.tempRange : "180-200°C";
  document.getElementById("rMins").value = recipe ? (recipe.timeRange || recipe.defaultMins) : 18;
  document.getElementById("rShake").checked = recipe ? recipe.shake : true;
  document.getElementById("rNotes").value = recipe ? recipe.notes || "" : "";
  document.getElementById("rImage").value = "";
  updateImagePreview(recipe ? recipe.image || "" : "");
  document.getElementById("editorModal").classList.remove("hidden");
}

document.getElementById("fabAdd").onclick = () => openEditor(null);
document.getElementById("btnCancelEdit").onclick = () => closeModal("editorModal");
document.getElementById("btnRemoveImage").onclick = () => {
  document.getElementById("rImage").value = "";
  updateImagePreview("");
};

document.getElementById("rImage").addEventListener("change", e => {
  const file = e.target.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      const max = 480;
      const scale = Math.min(1, max / Math.max(img.width, img.height));
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
      updateImagePreview(canvas.toDataURL("image/jpeg", 0.72));
    };
    img.src = reader.result;
  };
  reader.readAsDataURL(file);
});

document.getElementById("recipeForm").addEventListener("submit", async e => {
  e.preventDefault();
  const existingId = document.getElementById("editId").value;
  const existing = recipes.find(x => x.id === existingId);
  const isNewRecipe = !existing;
  const { defaultMins, timeRange } = parseMinutesInput(document.getElementById("rMins").value);
  const tempRaw = document.getElementById("rTemp").value.trim() || "180°C";
  const tempNum = parseInt((tempRaw.match(/\d+/) || [180])[0], 10);

  const nextRecipe = {
    id: existingId || `recipe_${Date.now()}`,
    name: document.getElementById("rName").value.trim(),
    category: document.getElementById("rCategory").value,
    weight: document.getElementById("rWeight").value.trim(),
    timeRange,
    defaultMins,
    tempRange: tempRaw.includes("°") ? tempRaw : `${tempRaw}°C`,
    defaultTemp: tempNum,
    shake: document.getElementById("rShake").checked,
    notes: document.getElementById("rNotes").value.trim(),
    image: draftImageData,
    isDefault: existing ? existing.isDefault : false
  };

  if (existing) {
    recipes = recipes.map(r => (r.id === existingId ? nextRecipe : r));
  } else {
    recipes.unshift(nextRecipe);
  }
  knownRecipeIds.add(nextRecipe.id);
  await upsertCloudRecipe(nextRecipe);
  renderRecipes();
  closeModal("editorModal");
  showToast(sb ? "Salvato e sincronizzato!" : "Salvato in locale!");

  const pushTitle = isNewRecipe
    ? `Nuova ricetta "${nextRecipe.name}" aggiunta • tocca per visualizzare`
    : `Ricetta "${nextRecipe.name}" aggiornata • tocca per visualizzare`;
  const pushBody = `${nextRecipe.tempRange} • ${nextRecipe.timeRange}`;
  const pushUrl = `./index.html#view-recipes&recipe=${encodeURIComponent(nextRecipe.id)}`;
  const pushRes = await broadcastPushNotification("recipe", pushTitle, pushBody, pushUrl);
  if (!pushRes.ok) {
    showToast(`Push non inviata (${pushRes.reason})`);
  }
});

document.getElementById("btnExportJson").addEventListener("click", () => {
  const blob = new Blob([JSON.stringify(recipes, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "passion-airfry-ricette.json";
  a.click();
  URL.revokeObjectURL(url);
  showToast("JSON esportato");
});

document.getElementById("importJsonInput").addEventListener("change", e => {
  const file = e.target.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = async () => {
    try {
      const parsed = JSON.parse(String(reader.result));
      if (!Array.isArray(parsed)) throw new Error("Formato non valido");
      recipes = parsed;
      knownRecipeIds = new Set(recipes.map(r => r.id));
      saveLocalRecipes();
      if (sb) await sb.from("recipes").upsert(recipes.map(toDbRow), { onConflict: "id" });
      renderRecipes();
      showToast("Ricette importate!");
    } catch {
      showToast("File JSON non valido");
    }
  };
  reader.readAsText(file);
  e.target.value = "";
});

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

function switchTab(id) {
  document.querySelectorAll(".view").forEach(v => v.classList.remove("active"));
  document.getElementById(id)?.classList.add("active");
  document.querySelectorAll(".nav-btn").forEach(b => b.classList.toggle("active", b.dataset.target === id));
}

document.querySelectorAll(".nav-btn").forEach(btn => {
  btn.addEventListener("click", () => switchTab(btn.dataset.target));
});

const ring = document.getElementById("ringProgress");
const circ = 2 * Math.PI * 112;
ring.style.strokeDasharray = `${circ}`;

let totalSec = 1200;
let remSec = 1200;
let endAtMs = null;
let halfAtMs = null;
let timerId = null;
let halfFired = false;

const [iH, iM, iS, iT] = ["inputHours", "inputMins", "inputSecs", "inputTemp"].map(id => document.getElementById(id));
const chkShake = document.getElementById("chkShake");
const btnStart = document.getElementById("btnTimerStart");

function drawTimer() {
  const h = Math.floor(remSec / 3600);
  const m = Math.floor((remSec % 3600) / 60);
  const s = remSec % 60;
  document.getElementById("timeText").textContent = [h, m, s].map(v => String(v).padStart(2, "0")).join(":");
  ring.style.strokeDashoffset = `${circ * (1 - (totalSec ? remSec / totalSec : 0))}`;
  document.getElementById("timerTempBadge").textContent = `${iT.value || 180}°C`;
  document.getElementById("shakeIndicator").classList.toggle("hidden", !chkShake.checked);
}

function syncTimerInputs() {
  if (timerId) return;
  totalSec = (parseInt(iH.value, 10) || 0) * 3600 + (parseInt(iM.value, 10) || 0) * 60 + (parseInt(iS.value, 10) || 0);
  remSec = totalSec;
  endAtMs = null;
  halfAtMs = null;
  halfFired = false;
  drawTimer();
}

function loadIntoTimer(label, h, m, s, temp, shake) {
  clearInterval(timerId);
  timerId = null;
  btnStart.textContent = "Avvia";
  document.getElementById("timerLabel").textContent = label;
  iH.value = h;
  iM.value = m;
  iS.value = s;
  iT.value = temp;
  chkShake.checked = shake;
  syncTimerInputs();
}

function tickTimer() {
  if (!endAtMs) return;
  const now = Date.now();
  remSec = Math.max(0, Math.ceil((endAtMs - now) / 1000));
  drawTimer();

  if (chkShake.checked && !halfFired && halfAtMs && now >= halfAtMs && totalSec > 10) {
    halfFired = true;
    const msg = buildCookingMessage("shake");
    showToast(msg.body);
    showSystemNotification("shake", msg.title, msg.body, "./index.html#view-timer");
  }

  if (remSec <= 0) {
    clearInterval(timerId);
    timerId = null;
    endAtMs = null;
    halfAtMs = null;
    btnStart.textContent = "Avvia";
    const msg = buildCookingMessage("done");
    showToast(msg.body);
    showSystemNotification("done", msg.title, msg.body, "./index.html#view-timer");
  }
}

[iH, iM, iS, iT, chkShake].forEach(el => el.addEventListener("input", syncTimerInputs));

document.getElementById("btnColdStart").onclick = () => {
  iM.value = (parseInt(iM.value, 10) || 0) + 3;
  syncTimerInputs();
};
document.getElementById("btnReheat").onclick = () => loadIntoTimer("Riscalda", 0, 10, 0, 150, false);
document.getElementById("btnTimerReset").onclick = () => {
  clearInterval(timerId);
  timerId = null;
  btnStart.textContent = "Avvia";
  syncTimerInputs();
};

btnStart.onclick = () => {
  if (timerId) {
    clearInterval(timerId);
    timerId = null;
    endAtMs = null;
    btnStart.textContent = "Avvia";
    return;
  }
  if (remSec <= 0) syncTimerInputs();
  if (remSec <= 0) return;

  const now = Date.now();
  endAtMs = now + remSec * 1000;
  if (!halfAtMs) {
    halfAtMs = now + Math.floor((totalSec * 1000) / 2);
  }
  btnStart.textContent = "Pausa";
  timerId = setInterval(tickTimer, 500);
  tickTimer();
};

document.addEventListener("visibilitychange", () => {
  if (!document.hidden && timerId) tickTimer();
});

const notifyBtn = document.getElementById("btnNotifyPerm");
const notifyPopover = document.getElementById("notifyPopover");

function closeNotifyPopover() {
  notifyPopover?.classList.add("hidden");
  notifyBtn?.setAttribute("aria-expanded", "false");
}

notifyBtn?.addEventListener("click", async e => {
  e.stopPropagation();
  const willOpen = notifyPopover.classList.contains("hidden");
  if (willOpen) {
    await refreshNotifyUi();
    notifyPopover.classList.remove("hidden");
    notifyBtn.setAttribute("aria-expanded", "true");
  } else {
    closeNotifyPopover();
  }
});

document.addEventListener("click", e => {
  if (!e.target.closest(".notify-wrap")) closeNotifyPopover();
});

document.getElementById("btnEnablePush").onclick = enablePushNotifications;
document.getElementById("btnDisablePush").onclick = disablePushNotifications;
document.getElementById("btnTestRecipePush").onclick = async () => {
  const firstId = recipes[0]?.id || "pizza";
  const res = await broadcastPushNotification(
    "recipe",
    `Nuova ricetta "${recipes[0]?.name || "Pizza"}" aggiunta • tocca per visualizzare`,
    "Test condiviso su tutti i dispositivi iscritti.",
    `./index.html#view-recipes&recipe=${encodeURIComponent(firstId)}`
  );
  showToast(res.ok ? "Avviso inviato agli iscritti!" : `Errore push: ${res.reason}`);
};

registerServiceWorker().then(refreshNotifyUi);
renderRecipes();
handleDeepLinkFromHash();
syncTimerInputs();
syncFromCloud();
subscribeRealtime();
