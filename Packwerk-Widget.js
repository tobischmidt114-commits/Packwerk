// PACKWERK – Scriptable Widget
// Dieses Script muss in Scriptable exakt "Packwerk-Widget" heißen.

const API_KEY = "AIzaSyApeBl7nnTtHHwpKwyjewZx7I8cndtGC1A";
const PROJECT_ID = "packliste-neu";
const PACKWERK_URL = "https://tobischmidt114-commits.github.io/Packwerk/";
const LOGIN_URL = PACKWERK_URL + "scriptable-login.html";
const SCRIPT_NAME = "Packwerk-Widget";
const SCRIPT_RUN_URL = "scriptable:///run/" + encodeURIComponent(SCRIPT_NAME);
const REFRESH_KEY = "packwerk_refresh_token";
const STATE_KEY = "packwerk_oauth_state";

function randomState() {
  const chars = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let value = "";
  for (let i = 0; i < 40; i++) value += chars[Math.floor(Math.random() * chars.length)];
  return value;
}

function showError(message) {
  const w = new ListWidget();
  w.backgroundColor = new Color("#101820");
  w.addText("PACKWERK").font = Font.boldSystemFont(16);
  w.addSpacer(8);
  const t = w.addText("Verbindung fehlgeschlagen\n" + message);
  t.font = Font.systemFont(12);
  t.textColor = new Color("#FF7777");
  w.url = SCRIPT_RUN_URL;
  return w;
}

async function acceptLoginCallback() {
  const p = args.queryParameters || {};
  if (p.callback !== "1") return false;

  const expectedState = Keychain.contains(STATE_KEY) ? Keychain.get(STATE_KEY) : "";
  if (!p.state || !expectedState || p.state !== expectedState) {
    throw new Error("LOGIN_STATE_UNGUELTIG");
  }
  if (!p.refreshToken) {
    throw new Error("MISSING_REFRESH_TOKEN");
  }

  Keychain.set(REFRESH_KEY, p.refreshToken);
  Keychain.remove(STATE_KEY);
  return true;
}

async function startGoogleLogin() {
  if (config.runsInWidget) throw new Error("Bitte Packwerk-Widget zuerst direkt in Scriptable öffnen.");
  const state = randomState();
  Keychain.set(STATE_KEY, state);
  const url = LOGIN_URL + "?state=" + encodeURIComponent(state) + "&scriptName=" + encodeURIComponent(SCRIPT_NAME);
  Safari.open(url);
}

async function getIdToken() {
  if (!Keychain.contains(REFRESH_KEY)) {
    await startGoogleLogin();
    return null;
  }

  const refreshToken = Keychain.get(REFRESH_KEY);
  const req = new Request("https://securetoken.googleapis.com/v1/token?key=" + API_KEY);
  req.method = "POST";
  req.headers = { "Content-Type": "application/x-www-form-urlencoded" };
  req.body = "grant_type=refresh_token&refresh_token=" + encodeURIComponent(refreshToken);

  const result = await req.loadJSON();
  if (!result.id_token) {
    if (result.error) throw new Error(result.error.message || "TOKEN_REFRESH_FEHLGESCHLAGEN");
    throw new Error("MISSING_ID_TOKEN");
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
  if (!data.users || !data.users.length) throw new Error("BENUTZER_NICHT_GEFUNDEN");
  return data.users[0].localId;
}

function fieldValue(field) {
  if (!field) return null;
  if (field.stringValue !== undefined) return field.stringValue;
  if (field.booleanValue !== undefined) return field.booleanValue;
  if (field.integerValue !== undefined) return Number(field.integerValue);
  if (field.doubleValue !== undefined) return Number(field.doubleValue);
  return null;
}

function decodeList(doc) {
  const f = doc.fields || {};
  const title = fieldValue(f.title) || fieldValue(f.name) || "Packliste";
  const values = (f.items && f.items.arrayValue && f.items.arrayValue.values) || [];
  const items = values.map(v => {
    const x = v.mapValue ? v.mapValue.fields || {} : {};
    return {
      title: fieldValue(x.t) || fieldValue(x.title) || "Eintrag",
      done: fieldValue(x.done) === true
    };
  });
  return { title, items };
}

async function loadLists(idToken, userId) {
  const url = "https://firestore.googleapis.com/v1/projects/" + PROJECT_ID + "/databases/(default)/documents/users/" + encodeURIComponent(userId) + "/lists?pageSize=100";
  const req = new Request(url);
  req.headers = { "Authorization": "Bearer " + idToken };
  const data = await req.loadJSON();
  if (data.error) throw new Error(data.error.message || "FIRESTORE_FEHLER");
  return (data.documents || []).map(decodeList);
}

function makeWidget(list) {
  const w = new ListWidget();
  w.backgroundColor = new Color("#101820");
  w.setPadding(14, 16, 14, 16);

  const heading = w.addText("PACKWERK");
  heading.font = Font.boldSystemFont(12);
  heading.textColor = new Color("#9BAAB5");
  w.addSpacer(6);

  if (!list) {
    const empty = w.addText("Noch keine Packliste gefunden.");
    empty.font = Font.systemFont(13);
    empty.textColor = Color.white();
    w.url = PACKWERK_URL;
    return w;
  }

  const title = w.addText(list.title);
  title.font = Font.boldSystemFont(17);
  title.textColor = Color.white();
  title.lineLimit = 1;

  const total = list.items.length;
  const done = list.items.filter(x => x.done).length;
  w.addSpacer(7);
  const stats = w.addText(done + " von " + total + " erledigt");
  stats.font = Font.systemFont(11);
  stats.textColor = new Color("#B8C5CE");

  w.addSpacer(6);
  const progress = w.addStack();
  progress.size = new Size(0, 7);
  progress.backgroundColor = new Color("#34434D");
  progress.cornerRadius = 4;
  const fill = progress.addStack();
  fill.backgroundColor = new Color("#72D6B2");
  fill.cornerRadius = 4;
  fill.size = new Size(total ? Math.max(2, 220 * done / total) : 0, 7);

  const openItems = list.items.filter(x => !x.done).slice(0, 3);
  if (openItems.length) {
    w.addSpacer(8);
    for (const item of openItems) {
      const line = w.addText("• " + item.title);
      line.font = Font.systemFont(11);
      line.textColor = new Color("#E5EBEF");
      line.lineLimit = 1;
    }
  }
  w.url = PACKWERK_URL;
  w.refreshAfterDate = new Date(Date.now() + 30 * 60 * 1000);
  return w;
}

async function main() {
  try {
    await acceptLoginCallback();
    const idToken = await getIdToken();
    if (!idToken) {
      const w = new ListWidget();
      w.backgroundColor = new Color("#101820");
      w.addText("PACKWERK").font = Font.boldSystemFont(16);
      w.addSpacer(8);
      const t = w.addText("Google-Anmeldung im Browser abschließen.");
      t.font = Font.systemFont(12);
      t.textColor = Color.white();
      Script.setWidget(w);
      if (!config.runsInWidget) await w.presentMedium();
      Script.complete();
      return;
    }

    const userId = await getUserId(idToken);
    const lists = await loadLists(idToken, userId);
    const widget = makeWidget(lists[0] || null);
    Script.setWidget(widget);
    if (!config.runsInWidget) await widget.presentMedium();
  } catch (e) {
    const widget = showError(String(e.message || e));
    Script.setWidget(widget);
    if (!config.runsInWidget) await widget.presentMedium();
  }
  Script.complete();
}

await main();
