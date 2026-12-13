// PACKWERK – Listen-Manager
// Scriptable-Skriptname: Packwerk-Listen-Manager
// Optionaler Widget-Parameter: Listenname oder Listen-ID. Ohne Parameter wird die erste Liste gezeigt.

const SCRIPT_NAME = "Packwerk-Listen-Manager";
// Gemeinsame Packwerk-Grundfunktionen (in beiden Widgets eingebettet)
const API_KEY = "AIzaSyApeBl7nnTtHHwpKwyjewZx7I8cndtGC1A";
const PROJECT_ID = "packliste-neu";
const PACKWERK_URL = "https://tobischmidt114-commits.github.io/Packwerk/";
const APP_URL = PACKWERK_URL + "app.html";
const LOGIN_URL = PACKWERK_URL + "scriptable-login.html";
const REFRESH_KEY = "packwerk_refresh_token";
const STATE_KEY = "packwerk_oauth_state";

function randomState() {
  const chars = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let value = "";
  for (let i = 0; i < 40; i++) value += chars[Math.floor(Math.random() * chars.length)];
  return value;
}

function errorWidget(message) {
  const w = baseWidget();
  const title = w.addText("PACKWERK");
  title.font = Font.boldSystemFont(12);
  title.textColor = new Color("#D23F08");
  w.addSpacer(8);
  const body = w.addText(String(message || "Unbekannter Fehler"));
  body.font = Font.systemFont(11);
  body.textColor = new Color("#434852");
  body.lineLimit = 5;
  w.url = PACKWERK_URL;
  w.refreshAfterDate = new Date(Date.now() + 30 * 60 * 1000);
  return w;
}

function baseWidget() {
  const w = new ListWidget();
  w.backgroundColor = new Color("#F1F2F4");
  w.setPadding(13, 14, 13, 14);
  return w;
}

async function acceptLoginCallback() {
  const p = args.queryParameters || {};
  if (p.callback !== "1") return false;
  const expectedState = Keychain.contains(STATE_KEY) ? Keychain.get(STATE_KEY) : "";
  if (!p.state || !expectedState || p.state !== expectedState) {
    throw new Error("Der Anmeldestatus ist ungültig. Bitte starte die Anmeldung erneut.");
  }
  if (!p.refreshToken) throw new Error("Firebase hat kein Refresh-Token geliefert.");
  Keychain.set(REFRESH_KEY, p.refreshToken);
  Keychain.remove(STATE_KEY);
  return true;
}

async function startGoogleLogin(scriptName) {
  if (config.runsInWidget) {
    throw new Error("Bitte dieses Script einmal direkt in Scriptable öffnen, um Google zu verbinden.");
  }
  const state = randomState();
  Keychain.set(STATE_KEY, state);
  const url = LOGIN_URL + "?state=" + encodeURIComponent(state) + "&scriptName=" + encodeURIComponent(scriptName);
  Safari.open(url);
}

async function getIdToken(scriptName) {
  if (!Keychain.contains(REFRESH_KEY)) {
    await startGoogleLogin(scriptName);
    return null;
  }
  const refreshToken = Keychain.get(REFRESH_KEY);
  const req = new Request("https://securetoken.googleapis.com/v1/token?key=" + API_KEY);
  req.method = "POST";
  req.headers = { "Content-Type": "application/x-www-form-urlencoded" };
  req.body = "grant_type=refresh_token&refresh_token=" + encodeURIComponent(refreshToken);
  const result = await req.loadJSON();
  if (!result.id_token) {
    const message = result.error && result.error.message ? result.error.message : "TOKEN_REFRESH_FEHLGESCHLAGEN";
    if (/INVALID_GRANT|TOKEN_EXPIRED|USER_NOT_FOUND/i.test(message)) {
      Keychain.remove(REFRESH_KEY);
      if (!config.runsInWidget) {
        await startGoogleLogin(scriptName);
        return null;
      }
      throw new Error("Deine Anmeldung ist abgelaufen. Öffne das Script in Scriptable und melde dich erneut an.");
    }
    throw new Error(message);
  }
  if (result.refresh_token) Keychain.set(REFRESH_KEY, result.refresh_token);
  return result.id_token;
}

async function getUserId(idToken) {
  const req = new Request("https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=" + API_KEY);
  req.method = "POST";
  req.headers = { "Content-Type": "application/json" };
  req.body = JSON.stringify({ idToken });
  const data = await req.loadJSON();
  if (data.error) throw new Error(data.error.message || "Firebase-Konto konnte nicht gelesen werden.");
  if (!data.users || !data.users.length) throw new Error("Firebase-Benutzer wurde nicht gefunden.");
  return data.users[0].localId;
}

function decodeFirestoreValue(value) {
  if (!value || typeof value !== "object") return null;
  if (Object.prototype.hasOwnProperty.call(value, "stringValue")) return value.stringValue;
  if (Object.prototype.hasOwnProperty.call(value, "booleanValue")) return value.booleanValue;
  if (Object.prototype.hasOwnProperty.call(value, "integerValue")) return Number(value.integerValue);
  if (Object.prototype.hasOwnProperty.call(value, "doubleValue")) return Number(value.doubleValue);
  if (Object.prototype.hasOwnProperty.call(value, "timestampValue")) return value.timestampValue;
  if (Object.prototype.hasOwnProperty.call(value, "nullValue")) return null;
  if (value.arrayValue) return (value.arrayValue.values || []).map(decodeFirestoreValue);
  if (value.mapValue) return decodeFirestoreFields(value.mapValue.fields || {});
  return null;
}

function decodeFirestoreFields(fields) {
  const result = {};
  for (const key of Object.keys(fields || {})) result[key] = decodeFirestoreValue(fields[key]);
  return result;
}

function decodeList(document) {
  const fields = decodeFirestoreFields(document.fields || {});
  const id = String(document.name || "").split("/").pop() || fields.id || "";
  const rawItems = Array.isArray(fields.items) ? fields.items : [];
  const items = rawItems.map((raw, index) => {
    const item = raw && typeof raw === "object" ? raw : { t: String(raw || "") };
    return {
      id: item.id || String(index),
      t: String(item.t || item.title || item.name || item.text || "Eintrag"),
      c: String(item.c || item.category || ""),
      bag: String(item.bag || ""),
      qty: item.qty == null ? "" : String(item.qty),
      done: item.done === true || item.checked === true || item.packed === true
    };
  });
  return {
    ...fields,
    id,
    title: String(fields.title || fields.name || "Packliste"),
    ownerId: String(fields.ownerId || ""),
    created: Number(fields.created || 0),
    items
  };
}

async function loadLists(idToken, userId) {
  const base = "https://firestore.googleapis.com/v1/projects/" + PROJECT_ID + "/databases/(default)/documents/users/" + encodeURIComponent(userId) + "/lists";
  let pageToken = "";
  let documents = [];
  let pages = 0;
  do {
    let url = base + "?pageSize=100";
    if (pageToken) url += "&pageToken=" + encodeURIComponent(pageToken);
    const req = new Request(url);
    req.headers = { "Authorization": "Bearer " + idToken };
    const data = await req.loadJSON();
    if (data.error) throw new Error(data.error.message || "Packlisten konnten nicht geladen werden.");
    documents = documents.concat(data.documents || []);
    pageToken = data.nextPageToken || "";
    pages++;
  } while (pageToken && pages < 5);
  return documents.map(decodeList).map(list => ({ ...list, ownerId: list.ownerId || userId }))
    .sort((a, b) => (a.created || 0) - (b.created || 0));
}

function packwerkListUrl(list) {
  if (!list) return PACKWERK_URL;
  return APP_URL + "?l=" + encodeURIComponent(list.id) + "&u=" + encodeURIComponent(list.ownerId);
}

function familyName() {
  return config.widgetFamily || "medium";
}

function familyLimit(values) {
  const family = familyName();
  if (family === "small") return values.small;
  if (family === "large") return values.large;
  if (family === "extraLarge" || family === "extraLargePortrait") return values.extraLarge;
  return values.medium;
}

function addBrand(widget, subtitle) {
  const row = widget.addStack();
  row.layoutHorizontally();
  row.centerAlignContent();
  const brand = row.addText("PACKWERK");
  brand.font = Font.boldSystemFont(10);
  brand.textColor = new Color("#D23F08");
  row.addSpacer();
  if (subtitle) {
    const tag = row.addText(subtitle);
    tag.font = Font.semiboldSystemFont(9);
    tag.textColor = new Color("#6A707C");
    tag.lineLimit = 1;
  }
}

function progressText(done, total, length) {
  const percent = total ? Math.round(done / total * 100) : 0;
  const filled = Math.max(0, Math.min(length, Math.round(percent / 100 * length)));
  return "▰".repeat(filled) + "▱".repeat(length - filled);
}

function addListCard(widget, list, compact) {
  const total = list.items.length;
  const done = list.items.filter(item => item.done).length;
  const open = total - done;
  const pct = total ? Math.round(done / total * 100) : 0;
  const card = widget.addStack();
  card.layoutVertically();
  card.setPadding(compact ? 7 : 9, 10, compact ? 7 : 9, 10);
  card.backgroundColor = new Color("#FFFFFF");
  card.cornerRadius = 13;
  card.url = packwerkListUrl(list);

  const title = card.addText(list.title);
  title.font = Font.semiboldSystemFont(compact ? 11 : 12);
  title.textColor = new Color("#121316");
  title.lineLimit = 1;
  title.url = packwerkListUrl(list);
  card.addSpacer(3);

  const meta = card.addStack();
  meta.layoutHorizontally();
  meta.centerAlignContent();
  const stat = meta.addText(done + "/" + total + " erledigt");
  stat.font = Font.systemFont(9);
  stat.textColor = new Color("#6A707C");
  meta.addSpacer();
  const percent = meta.addText(pct + "%");
  percent.font = Font.boldSystemFont(9);
  percent.textColor = new Color("#D23F08");
  card.addSpacer(3);
  const bar = card.addText(progressText(done, total, compact ? 8 : 13));
  bar.font = Font.systemFont(compact ? 8 : 9);
  bar.textColor = new Color("#D23F08");
  bar.lineLimit = 1;
  bar.url = packwerkListUrl(list);
  if (!compact && open > 0) {
    const openLine = card.addText(open + " noch offen");
    openLine.font = Font.systemFont(9);
    openLine.textColor = new Color("#6A707C");
    openLine.lineLimit = 1;
  }
  return card;
}

function addEmptyState(widget, message) {
  const title = widget.addText(message);
  title.font = Font.semiboldSystemFont(12);
  title.textColor = new Color("#121316");
  title.lineLimit = 3;
  widget.addSpacer(4);
  const hint = widget.addText("Tippe hier, um Packwerk zu öffnen.");
  hint.font = Font.systemFont(9);
  hint.textColor = new Color("#6A707C");
}

function showWidget(widget) {
  Script.setWidget(widget);
  if (!config.runsInWidget) return widget.presentMedium();
}

function normalize(value) {
  return String(value || "").trim().toLocaleLowerCase("de-DE").replace(/\s+/g, " ");
}

function chooseList(lists) {
  const parameter = String(args.widgetParameter || "").trim();
  if (!parameter) return lists[0] || null;
  const byId = lists.find(list => list.id === parameter);
  if (byId) return byId;
  const wanted = normalize(parameter);
  const byTitle = lists.find(list => normalize(list.title) === wanted);
  if (byTitle) return byTitle;
  const index = Number(parameter);
  if (Number.isInteger(index) && index >= 1 && index <= lists.length) return lists[index - 1];
  return null;
}

function addTaskRow(widget, item, compact) {
  const row = widget.addStack();
  row.layoutHorizontally();
  row.centerAlignContent();
  const mark = row.addText(item.done ? "✓" : "○");
  mark.font = Font.boldSystemFont(compact ? 11 : 13);
  mark.textColor = item.done ? new Color("#D23F08") : new Color("#6A707C");
  row.addSpacer(6);
  const title = row.addText(item.t);
  title.font = Font.systemFont(compact ? 9 : 10);
  title.textColor = item.done ? new Color("#8A9099") : new Color("#121316");
  title.lineLimit = 1;
  if (item.done) title.textOpacity = 0.75;
  if (item.qty) {
    row.addSpacer(4);
    const qty = row.addText(item.qty);
    qty.font = Font.systemFont(8);
    qty.textColor = new Color("#6A707C");
  }
  return row;
}

function makeManagerWidget(list) {
  const w = baseWidget();
  const family = familyName();
  w.url = list ? packwerkListUrl(list) : PACKWERK_URL;
  addBrand(w, "LISTEN-MANAGER");
  w.addSpacer(family === "small" ? 4 : 7);

  if (!list) {
    addEmptyState(w, lists.length ? "Die angegebene Liste wurde nicht gefunden." : "Noch keine Packlisten vorhanden.");
    w.refreshAfterDate = new Date(Date.now() + 20 * 60 * 1000);
    return w;
  }

  const total = list.items.length;
  const done = list.items.filter(item => item.done).length;
  const openItems = list.items.filter(item => !item.done);
  const pct = total ? Math.round(done / total * 100) : 0;

  const title = w.addText(list.title);
  title.font = Font.boldSystemFont(family === "small" ? 13 : 15);
  title.textColor = new Color("#121316");
  title.lineLimit = 2;
  title.url = packwerkListUrl(list);
  w.addSpacer(4);

  const stats = w.addStack();
  stats.layoutHorizontally();
  stats.centerAlignContent();
  const left = stats.addText(done + " / " + total + " erledigt");
  left.font = Font.semiboldSystemFont(10);
  left.textColor = new Color("#6A707C");
  stats.addSpacer();
  const right = stats.addText(pct + "%");
  right.font = Font.boldSystemFont(12);
  right.textColor = new Color("#D23F08");
  w.addSpacer(4);

  const bar = w.addText(progressText(done, total, family === "small" ? 10 : 18));
  bar.font = Font.systemFont(10);
  bar.textColor = new Color("#D23F08");
  bar.lineLimit = 1;
  bar.url = packwerkListUrl(list);
  w.addSpacer(family === "small" ? 4 : 7);

  if (openItems.length === 0) {
    const complete = w.addText(total ? "Alles gepackt – sehr gut!" : "Diese Liste ist noch leer.");
    complete.font = Font.semiboldSystemFont(11);
    complete.textColor = new Color("#121316");
  } else {
    const maxTasks = familyLimit({ small: 2, medium: 4, large: 7, extraLarge: 11 });
    const shown = openItems.slice(0, maxTasks);
    const heading = w.addText("NOCH OFFEN · " + openItems.length);
    heading.font = Font.boldSystemFont(8);
    heading.textColor = new Color("#D23F08");
    w.addSpacer(3);
    for (let i = 0; i < shown.length; i++) {
      addTaskRow(w, shown[i], family === "small" || family === "medium");
      if (i < shown.length - 1) w.addSpacer(3);
    }
    if (openItems.length > shown.length) {
      w.addSpacer(3);
      const more = w.addText("+ " + (openItems.length - shown.length) + " weitere Aufgaben");
      more.font = Font.systemFont(8);
      more.textColor = new Color("#6A707C");
    }
  }

  w.refreshAfterDate = new Date(Date.now() + 20 * 60 * 1000);
  return w;
}

async function main() {
  try {
    await acceptLoginCallback();
    const idToken = await getIdToken(SCRIPT_NAME);
    if (!idToken) {
      const w = errorWidget("Google-Anmeldung im Browser abschließen. Danach dieses Widget erneut öffnen.");
      await showWidget(w);
    } else {
      const userId = await getUserId(idToken);
      const lists = await loadLists(idToken, userId);
      const list = chooseList(lists);
      const widget = makeManagerWidget(list);
      await showWidget(widget);
    }
  } catch (error) {
    await showWidget(errorWidget(error.message || error));
  }
  Script.complete();
}

await main();
