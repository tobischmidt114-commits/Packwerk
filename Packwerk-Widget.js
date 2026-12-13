// ==========================================
// PACKWERK WIDGET
// Scriptable für iPhone und iPad
// WICHTIG: Scriptable-Skriptname: Packwerk-Widget
// ==========================================

const API_KEY = "AIzaSyApeBl7nnTtHHwpKwyjewZx7I8cndtGC1A";
const PROJECT_ID = "packliste-neu";
const PACKWERK_URL = "https://tobischmidt114-commits.github.io/Packwerk/";
const LOGIN_URL = PACKWERK_URL + "scriptable-login.html";

// Muss exakt dem Namen oben in Scriptable entsprechen.
const SCRIPT_NAME = "Packwerk-Widget";
const SCRIPT_RUN_URL =
  "scriptable:///run?scriptName=" + encodeURIComponent(SCRIPT_NAME);

const REFRESH_KEY = "packwerk_refresh_token";
const STATE_KEY = "packwerk_oauth_state";

// ==========================================
// HILFSFUNKTIONEN
// ==========================================

function randomState() {
  const chars = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789_-";
  let out = "";
  for (let i = 0; i < 36; i++) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return out;
}

function makeLoginUrl(state) {
  return LOGIN_URL +
    "?state=" + encodeURIComponent(state) +
    "&scriptName=" + encodeURIComponent(SCRIPT_NAME);
}

// ==========================================
// INTERNETANFRAGEN
// ==========================================

async function request(url, method = "GET", body = null, headers = {}) {
  const req = new Request(url);
  req.method = method;
  req.headers = { ...headers };

  if (body !== null) {
    req.body = body;
    if (!req.headers["Content-Type"]) {
      req.headers["Content-Type"] = "application/json";
    }
  }

  const raw = await req.loadString();
  let result = {};
  try {
    result = raw ? JSON.parse(raw) : {};
  } catch (_) {
    result = { rawResponse: raw };
  }

  const status = req.response ? req.response.statusCode : 0;
  if (status >= 400) {
    throw new Error(
      result?.error?.message || result?.error?.status ||
      `HTTP ${status}: ${String(raw).slice(0, 180)}`
    );
  }

  return result;
}

// ==========================================
// GOOGLE LOGIN RÜCKKEHR
// ==========================================

async function acceptLoginCallback() {
  const params = args.queryParameters || {};
  const hasCallback = Boolean(params.state || params.googleIdToken);

  if (!hasCallback) return false;

  const expected = Keychain.contains(STATE_KEY)
    ? Keychain.get(STATE_KEY)
    : "";

  if (!params.googleIdToken || !params.state || !expected || params.state !== expected) {
    throw new Error(
      "Die Rückgabe von Google ist unvollständig oder ungültig. Bitte starte die Anmeldung erneut in Scriptable."
    );
  }

  // Das kurzlebige Google-ID-Token wird erst in Scriptable gegen
  // ein Firebase-Refresh-Token getauscht. Das Refresh-Token landet
  // dadurch nicht in der Browser-URL.
  const data = await request(
    `https://identitytoolkit.googleapis.com/v1/accounts:signInWithIdp?key=${API_KEY}`,
    "POST",
    JSON.stringify({
      postBody: `id_token=${encodeURIComponent(params.googleIdToken)}&providerId=google.com`,
      requestUri: PACKWERK_URL,
      returnSecureToken: true
    })
  );

  if (!data.refreshToken) {
    throw new Error(data.error?.message || "Firebase konnte die Google-Anmeldung nicht abschließen.");
  }

  Keychain.set(REFRESH_KEY, data.refreshToken);
  Keychain.remove(STATE_KEY);
  return true;
}

// ==========================================
// GOOGLE ANMELDUNG STARTEN
// ==========================================

async function startGoogleLogin() {
  // Die Anmeldung muss in der Scriptable-App laufen, nicht in der Widget-Erweiterung.
  if (config.runsInWidget) {
    return null;
  }

  const state = randomState();
  Keychain.set(STATE_KEY, state);

  const loginUrl = makeLoginUrl(state);
  Safari.open(loginUrl);

  // Kein Widget-Popup mehr anzeigen: Das hatte den Ablauf unnötig überlagert.
  return null;
}

// ==========================================
// FIREBASE TOKEN ERNEUERN
// ==========================================

async function getToken() {
  if (!Keychain.contains(REFRESH_KEY)) {
    await startGoogleLogin();
    return null;
  }

  const refresh = Keychain.get(REFRESH_KEY);
  const data = await request(
    `https://securetoken.googleapis.com/v1/token?key=${API_KEY}`,
    "POST",
    `grant_type=refresh_token&refresh_token=${encodeURIComponent(refresh)}`,
    { "Content-Type": "application/x-www-form-urlencoded" }
  );

  if (!data.id_token) {
    throw new Error(
      data.error?.message || "Firebase-Sitzung konnte nicht erneuert werden."
    );
  }

  Keychain.set(REFRESH_KEY, data.refresh_token || refresh);
  return data.id_token;
}

// ==========================================
// FIRESTORE DATEN AUSLESEN
// ==========================================

function value(v) {
  if (!v) return null;
  if (v.stringValue !== undefined) return v.stringValue;
  if (v.booleanValue !== undefined) return v.booleanValue;
  if (v.integerValue !== undefined) return Number(v.integerValue);
  if (v.doubleValue !== undefined) return Number(v.doubleValue);
  if (v.timestampValue !== undefined) return v.timestampValue;
  if (v.arrayValue) return (v.arrayValue.values || []).map(value);
  if (v.mapValue) {
    return Object.fromEntries(
      Object.entries(v.mapValue.fields || {}).map(([k, x]) => [k, value(x)])
    );
  }
  return null;
}

// ==========================================
// PACKLISTEN LADEN
// ==========================================

async function loadLists(token) {
  const userInfo = await request(
    `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${API_KEY}`,
    "POST",
    JSON.stringify({ idToken: token })
  );

  const userId = userInfo.users?.[0]?.localId;
  if (!userId) {
    throw new Error("Firebase-Nutzer wurde nicht gefunden.");
  }

  const url =
    `https://firestore.googleapis.com/v1/projects/${PROJECT_ID}` +
    `/databases/(default)/documents/users/${userId}/lists?pageSize=100`;

  const result = await request(url, "GET", null, {
    Authorization: `Bearer ${token}`
  });

  return (result.documents || []).map(doc => {
    const fields = Object.fromEntries(
      Object.entries(doc.fields || {}).map(([k, v]) => [k, value(v)])
    );

    return {
      title: fields.title || "Ohne Titel",
      items: Array.isArray(fields.items) ? fields.items : [],
      trip: fields.trip || {},
      created: fields.createdAt || fields.created || 0
    };
  }).sort((a, b) => {
    const aDate = Date.parse(a.created) || Number(a.created) || 0;
    const bDate = Date.parse(b.created) || Number(b.created) || 0;
    return bDate - aDate;
  });
}

// ==========================================
// BASIS DESIGN
// ==========================================

function basicWidget(title, subtitle) {
  const w = new ListWidget();
  w.backgroundColor = new Color("#F3F1E9");
  w.setPadding(18, 18, 18, 18);
  w.url = SCRIPT_RUN_URL;
  w.refreshAfterDate = new Date(Date.now() + 30 * 60 * 1000);

  const brand = w.addText("PACKWERK");
  brand.font = Font.boldSystemFont(10);
  brand.textColor = new Color("#55745B");

  w.addSpacer(12);
  const heading = w.addText(title);
  heading.font = Font.semiboldSystemFont(19);
  heading.textColor = new Color("#20251F");

  if (subtitle) {
    w.addSpacer(7);
    const detail = w.addText(subtitle);
    detail.font = Font.systemFont(12);
    detail.textColor = new Color("#77776F");
    detail.lineLimit = 4;
  }

  return w;
}

// ==========================================
// DASHBOARD WIDGET
// ==========================================

function makeWidget(list) {
  if (!list) {
    return basicWidget(
      "Deine Packlisten",
      "In deinem Packwerk-Konto wurden noch keine Packlisten gefunden."
    );
  }

  const w = basicWidget(list.title, "");
  const items = Array.isArray(list.items) ? list.items : [];
  const done = items.filter(item => item && item.done === true).length;
  const total = items.length;
  const percent = total ? Math.round(done / total * 100) : 0;

  w.addSpacer(2);
  const stats = w.addText(`${done} von ${total} erledigt`);
  stats.font = Font.systemFont(12);
  stats.textColor = new Color("#77776F");

  w.addSpacer(9);
  const bar = w.addStack();
  bar.size = new Size(260, 7);
  bar.backgroundColor = new Color("#DCDDD3");
  bar.cornerRadius = 4;

  const fill = bar.addStack();
  fill.size = new Size(Math.max(1, 260 * percent / 100), 7);
  fill.backgroundColor = new Color("#55745B");
  fill.cornerRadius = 4;

  w.addSpacer(8);
  const percentage = w.addText(`${percent}% FERTIG`);
  percentage.font = Font.boldSystemFont(10);
  percentage.textColor = new Color("#55745B");

  const open = items.filter(item => item && !item.done).slice(0, 3);
  if (open.length) {
    w.addSpacer(8);
    for (const item of open) {
      const row = w.addText("○  " + (item.t || "Gegenstand"));
      row.font = Font.systemFont(11);
      row.textColor = new Color("#343A33");
      row.lineLimit = 1;
    }
  }

  w.addSpacer();
  const footer = w.addText("PACKWERK  ↗");
  footer.font = Font.boldSystemFont(9);
  footer.textColor = new Color("#55745B");

  return w;
}

// ==========================================
// HAUPTPROGRAMM
// ==========================================

async function main() {
  try {
    await acceptLoginCallback();

    const token = await getToken();
    if (!token) {
      // Login wurde im Browser geöffnet; kein Fehlerwidget anzeigen.
      return;
    }

    const lists = await loadLists(token);
    const widget = makeWidget(lists[0] || null);
    Script.setWidget(widget);

    if (!config.runsInWidget) {
      await widget.presentMedium();
    }
  } catch (e) {
    const message = String(e.message || e);
    const w = basicWidget("Verbindung fehlgeschlagen", message.slice(0, 180));
    Script.setWidget(w);

    if (!config.runsInWidget) {
      await w.presentMedium();
    }
  }
}

await main();
Script.complete();
