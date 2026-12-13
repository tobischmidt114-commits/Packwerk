// PACKWERK – Listen-Übersicht
// Scriptable-Skriptname: Packwerk-Listen-Uebersicht
// Unterstützt small, medium, large und extraLarge (iPad).

const SCRIPT_NAME = "Packwerk-Listen-Uebersicht";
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

function makeOverviewWidget(lists) {
  const w = baseWidget();
  const family = familyName();
  const totalLists = lists.length;
  const allItems = lists.reduce((sum, list) => sum + list.items.length, 0);
  const doneItems = lists.reduce((sum, list) => sum + list.items.filter(item => item.done).length, 0);
  const percent = allItems ? Math.round(doneItems / allItems * 100) : 0;
  w.url = lists.length ? packwerkListUrl(lists[0]) : PACKWERK_URL;

  addBrand(w, "LISTEN-ÜBERSICHT");
  w.addSpacer(family === "small" ? 5 : 8);

  if (family === "small") {
    const count = w.addText(String(totalLists));
    count.font = Font.boldSystemFont(29);
    count.textColor = new Color("#121316");
    const label = w.addText(totalLists === 1 ? "Packliste" : "Packlisten");
    label.font = Font.systemFont(10);
    label.textColor = new Color("#6A707C");
    w.addSpacer(5);
    const stat = w.addText(doneItems + " / " + allItems + " erledigt");
    stat.font = Font.semiboldSystemFont(10);
    stat.textColor = new Color("#121316");
    const pct = w.addText(percent + "% gesamt");
    pct.font = Font.boldSystemFont(10);
    pct.textColor = new Color("#D23F08");
    w.addSpacer(4);
    if (lists.length) addListCard(w, lists[0], true);
    else addEmptyState(w, "Noch keine Packlisten.");
  } else {
    const summary = w.addStack();
    summary.layoutHorizontally();
    summary.centerAlignContent();
    const left = summary.addStack();
    left.layoutVertically();
    const count = left.addText(String(totalLists) + (totalLists === 1 ? " Packliste" : " Packlisten"));
    count.font = Font.boldSystemFont(15);
    count.textColor = new Color("#121316");
    const items = left.addText(doneItems + " von " + allItems + " Aufgaben erledigt");
    items.font = Font.systemFont(9);
    items.textColor = new Color("#6A707C");
    summary.addSpacer();
    const pct = summary.addText(percent + "%");
    pct.font = Font.boldSystemFont(19);
    pct.textColor = new Color("#D23F08");
    w.addSpacer(7);
    const maxRows = familyLimit({ small: 1, medium: 2, large: 5, extraLarge: 8 });
    const shown = lists.slice(0, maxRows);
    if (shown.length) {
      for (let i = 0; i < shown.length; i++) {
        addListCard(w, shown[i], family === "medium");
        if (i < shown.length - 1) w.addSpacer(5);
      }
      if (lists.length > shown.length) {
        w.addSpacer(4);
        const more = w.addText("+ " + (lists.length - shown.length) + " weitere Listen");
        more.font = Font.systemFont(9);
        more.textColor = new Color("#6A707C");
      }
    } else {
      addEmptyState(w, "Noch keine Packlisten.");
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
      const widget = makeOverviewWidget(lists);
      await showWidget(widget);
    }
  } catch (error) {
    await showWidget(errorWidget(error.message || error));
  }
  Script.complete();
}

await main();
