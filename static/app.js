"use strict";
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const store = {
  get(k, d) { try { return localStorage.getItem("gd." + k) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem("gd." + k, v); } catch { /* private mode */ } },
};

/* ------------------------------------------------------------------ text */
const TEXT = {
  en: {
    tag: "掼蛋 with friends. Bots fill empty seats.", name: "Your name", create: "Create a table", join: "Join",
    code: "Code", practice: "Play 3 bots", rules: "How to play", other: "中文", joinTable: "Join table",
    table: "Table code", share: "Copy invite link", copied: "Link copied. Send it to your friends!", sit: "Sit here", bot: "Add bot",
    remove: "Remove", fill: "Fill with bots", start: "Start", waitHost: "Waiting for {n} to start", timer: "Turn timer", off: "Off", sec: "{n}s",
    partners: "Partners sit across from each other", leave: "Leave", watching: "Watching", offline: "offline",
    us: "Us", them: "Them", level: "Level", pass: "Pass", hint: "Hint", play: "Play", cant: "Nothing beats this",
    sf: "Flush", group: "Group", reset: "Reset", lead: "Your lead", auto: "Autoplay is on", back: "I'm back", passed: "Pass",
    places: ["1st", "2nd", "3rd", "Last"], left: "{n} left", mate: "You're out! This is your partner's hand",
    tribute: "Tribute", gives: "{a} gives {b}", returns: "returned", pick: "Choose a card, 10 or lower, to return", waitReturn: "Waiting for the return card",
    giveback: "Return card", resist: "Tribute refused! Two big jokers", first: "{a} leads", inherit: "{a} takes over the lead",
    bomb: "BOMB!", sfx: "STRAIGHT FLUSH!", jokers: "FOUR JOKERS!", tube: "Tube", plate: "Plate", tubeD: "three pairs in a row", plateD: "two triples in a row", which: "Play these as…",
    won: "{a} wins the match!", weMatch: "Your team wins the match!", theyMatch: "The other team wins the match", weWin: "Your team won the hand", theyWin: "The other team won the hand", handWon: "{a} won the hand", up: "Up {n}: level {a} → {b}", dropped: "{a}: back to level 2 after a third miss at A",
    aceMiss: "Not past A yet. The level stays at A.", next: "Next hand", waiting: "Waiting for the others…", again: "Back to the lobby", waitLobby: "Waiting for the host", stay: "Look at the table",
    chat: "Chat", say: "Say something", send: "Send", close: "Close", sound: "Sound", count: "Card counter", menu: "Menu", quit: "Leave table", quitAsk: "A bot will play your seat if you leave.", endGame: "End match for everyone", takeSeat: "Take this seat", reconnect: "Reconnecting…", takeover: "{a} sat down", teamA: "Blue", teamB: "Orange",
    phrases: ["Hurry up, the flowers have wilted!", "Nice play, partner!", "Leave this one to me.", "Got any bombs left?", "Let my partner through!", "Ouch, my bomb!", "Good game!", "Sorry, my mistake.", "Watch out, they're nearly out!", "One more hand?"],
    err_beat: "That doesn't beat the last play", err_combo: "That isn't a valid combination", err_turn: "It's not your turn", err_lead: "You have the lead, so you must play", err_cards: "Select some cards first", err_return: "Return a card of 10 or lower, not a level card", err_not_now: "You can't do that right now",
    err_room: "That table doesn't exist or has closed", err_join: "Please join the table again", err_full: "That table is full", err_taken: "That seat is taken", err_host: "Only the host can do that", err_seats: "All four seats must be filled", err_slow: "Slow down a little", err_busy: "The server is full. Try again soon.", err_unknown: "Something went wrong", err_net: "Can't reach the server. Trying again…",
  },
  zh: {
    tag: "和朋友一起掼蛋，空位由机器人补上", name: "你的昵称", create: "创建房间", join: "加入", code: "房间号", practice: "人机练习", rules: "玩法规则", other: "English", joinTable: "加入房间",
    table: "房间号", share: "复制邀请链接", copied: "链接已复制，发给好友吧！", sit: "坐这里", bot: "加机器人", remove: "移除", fill: "机器人补位", start: "开始", waitHost: "等待{n}开始", timer: "出牌时间", off: "不限", sec: "{n}秒",
    partners: "对面的玩家是队友", leave: "离开", watching: "旁观", offline: "离线",
    us: "我方", them: "对方", level: "本局打", pass: "不出", hint: "提示", play: "出牌", cant: "没有牌大过上家",
    sf: "同花顺", group: "理牌", reset: "恢复", lead: "请出牌", auto: "托管中", back: "取消托管", passed: "不出",
    places: ["头游", "二游", "三游", "末游"], left: "剩{n}张", mate: "你已出完，正在看队友的牌",
    tribute: "进贡", gives: "{a} 进贡给 {b}", returns: "还贡", pick: "请选择一张10或以下的牌还贡", waitReturn: "等待还贡", giveback: "还贡", resist: "抗贡！双大王", first: "{a} 先出", inherit: "{a} 接风",
    bomb: "炸弹", sfx: "同花顺", jokers: "天王炸", tube: "三连对", plate: "钢板", tubeD: "三组连续对子", plateD: "两组连续三张", which: "选择牌型",
    won: "{a}赢得整场比赛！", weMatch: "我方赢得整场比赛！", theyMatch: "对方赢得整场比赛", weWin: "本局我方获胜", theyWin: "本局对方获胜", handWon: "本局{a}获胜", up: "升{n}级：{a} → {b}", dropped: "{a}三次未过A，退回打2", aceMiss: "未过A，继续打A", next: "下一局", waiting: "等待其他玩家…", again: "返回房间", waitLobby: "等待房主", stay: "看看牌桌",
    chat: "聊天", say: "说点什么", send: "发送", close: "关闭", sound: "声音", count: "记牌器", menu: "菜单", quit: "离开房间", quitAsk: "离开后由机器人代打。", endGame: "为所有人结束比赛", takeSeat: "坐这个位子", reconnect: "正在重新连接…", takeover: "{a} 入座", teamA: "蓝队", teamB: "橙队",
    phrases: ["快点吧，我等得花儿都谢了！", "队友打得漂亮！", "这把交给我。", "还有炸弹吗？", "让我队友走！", "哎呀，我的炸弹！", "打得不错！", "不好意思，打错了。", "小心，他快走了！", "再来一局？"],
    err_beat: "这手牌压不过上家", err_combo: "牌型不正确", err_turn: "还没轮到你", err_lead: "轮到你领出，必须出牌", err_cards: "请先选牌", err_return: "只能还10或以下的牌，级牌除外", err_not_now: "现在不能这样做", err_room: "房间不存在或已关闭", err_join: "请重新加入房间", err_full: "房间已满", err_taken: "座位已有人", err_host: "只有房主可以操作", err_seats: "需要坐满四人", err_slow: "慢一点", err_busy: "服务器已满，请稍后再试", err_unknown: "出错了", err_net: "连接不上服务器，正在重试…",
  },
};
let lang = store.get("lang", (navigator.language || "").startsWith("zh") ? "zh" : "en");
const t = (k, v = {}) => String(TEXT[lang][k] ?? k).replace(/\{(\w+)\}/g, (_, x) => v[x] ?? "");

const RULES = {
  en: `<h3>Goal</h3><p>Two teams of two, partners opposite, two decks, 27 cards each. Get rid of your cards before the other team. The first team past level A wins the match.</p>
<h3>Levels</h3><p>Everyone starts at level 2. The hand winner's team moves up: partner 2nd, up 3. Partner 3rd, up 2. Partner last, up 1. To win at A, one of you must finish 1st and the other can't be last. Miss three times and you go back to 2.</p>
<h3>Special cards</h3><ul><li>Cards of the current level rank above A and below the jokers.</li><li>The two <b>hearts</b> of the level are wild. They stand for any card except a joker.</li></ul>
<h3>Combinations</h3><ul><li>Single, pair, triple, full house (3 + 2)</li><li>Straight: exactly 5 in a row. A can be high or low.</li><li>Tube: 3 pairs in a row. Plate: 2 triples in a row.</li><li>You must match the type of the last play and beat it, or play a bomb.</li></ul>
<h3>Bombs, weakest to strongest</h3><p>4 of a kind, 5 of a kind, straight flush, 6 of a kind and up, four jokers.</p>
<h3>Tribute</h3><p>Next hand, last place gives their best card (never a wild) to 1st and gets back a card of 10 or lower. If a team finishes 1st and 2nd, both losers give. Holding both big jokers cancels it.</p>
<h3>Taking over</h3><p>If you go out and nobody beats your last play, your partner leads.</p>
<h3>Table controls</h3><p>Tap or swipe to select cards. <b>Group</b> stacks the selected cards together. <b>Flush</b> finds your straight flushes. Keys: Enter to play, P to pass, H for a hint, Esc to clear.</p>`,
  zh: `<h3>目标</h3><p>四人两队，对家为队友，两副牌每人27张。先出完牌，先打过A的一队获胜。</p>
<h3>升级</h3><p>从2打起。头游一方升级：队友二游升3级，三游升2级，末游升1级。打A时必须拿头游，且队友不能是末游。三次不过A退回打2。</p>
<h3>特殊牌</h3><ul><li>级牌大于A，小于王。</li><li>两张<b>红桃级牌</b>是逢人配，可当除王以外的任意牌。</li></ul>
<h3>牌型</h3><ul><li>单张、对子、三张、三带二</li><li>顺子：必须5张，A可大可小</li><li>三连对、钢板（两个连续三张）</li><li>必须同牌型压过上家，或者用炸弹。</li></ul>
<h3>炸弹从小到大</h3><p>四张、五张、同花顺、六张及以上、四大天王。</p>
<h3>进贡</h3><p>下一局末游把最大的牌（逢人配除外）进贡给头游，头游还一张10或以下的牌。双下时两人都进贡。进贡方有两张大王可以抗贡。</p>
<h3>接风</h3><p>出完最后一手无人能压时，由队友接风出牌。</p>
<h3>操作</h3><p>点击或滑动选牌。<b>理牌</b>把选中的牌放成一列，<b>同花顺</b>查找手里的同花顺。快捷键：Enter 出牌，P 不出，H 提示，Esc 取消。</p>`,
};

/* ----------------------------------------------------------------- cards */
const SUITS = ["♠", "♥", "♣", "♦"].map((s) => s + "\uFE0E");
const rankOf = (c) => { const k = c % 54; return k < 52 ? (k >> 2) + 2 : k - 36; };
const suitOf = (c) => (c % 54 < 52 ? (c % 54) & 3 : -1);
const rankName = (r) => ({ 11: "J", 12: "Q", 13: "K", 14: "A", 16: "🃏", 17: "🃏" }[r] || String(r));
const isWild = (c) => suitOf(c) === 1 && rankOf(c) === S.level;
function cardHtml(c, as, attrs = "") {
  const r = rankOf(c), s = suitOf(c);
  if (r > 15) return `<div class="card jk ${r === 17 ? "r" : ""}" ${attrs}><b>JOKER</b><em>${r === 17 ? "🤡" : "🃏"}</em></div>`;
  const cls = `${s & 1 ? "r" : ""} ${isWild(c) ? "wild" : r === S.level ? "lvl" : ""}`;
  return `<div class="card ${cls}" ${attrs}><b>${rankName(r)}</b><i>${SUITS[s]}</i><em>${SUITS[s]}</em>${as ? `<span class="as">=${rankName(as)}</span>` : ""}</div>`;
}

/* ----------------------------------------------------------------- state */
let S = null;                       // latest view from the server
let room = null, stream = null, lastEvent = null, clockEnd = 0;
let selected = new Set(), stacks = [], handNo = null, moves = null, moveAt = 0, movesFor = "";
let resultSeen = 0, showCounter = store.get("counter", "0") === "1", soundOn = store.get("sound", "1") === "1";
let myName = store.get("name", ""), myAvatar = store.get("avatar", "🥚"), busy = false;
const AVATARS = ["🥚", "🐼", "🦊", "🐯", "🐰", "🐵", "🐲", "🐱", "🐶", "🐸", "🦁", "🐷"];
let token = store.get("token", "");
if (!/^[\w-]{16,64}$/.test(token)) {
  token = [...crypto.getRandomValues(new Uint8Array(16))].map((b) => b.toString(16).padStart(2, "0")).join("");
  store.set("token", token);
}

async function post(path, body) {
  let r;
  try {
    r = await fetch(path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token, ...body }) });
  } catch { throw new Error("err_net"); }
  const d = await r.json().catch(() => ({ error: "err_unknown" }));
  if (d.error) throw new Error(d.error);
  return d;
}
async function act(type, extra = {}) {
  try { return await post("/api/act", { room, type, ...extra }); }
  catch (e) { toast(t(e.message)); return null; }
}
let toastTimer;
function toast(msg) {
  $("toast").textContent = msg;
  $("toast").classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => $("toast").classList.remove("show"), 2200);
}

/* ------------------------------------------------------------ connection */
function connect() {
  stream?.close();
  const es = stream = new EventSource(`/api/events?room=${room}&token=${token}`);
  es.onmessage = (e) => { if (stream === es) receive(JSON.parse(e.data)); };
  es.onerror = () => {
    if (stream !== es) return;
    if (S) toast(t("reconnect"));
    if (es.readyState === EventSource.CLOSED) setTimeout(() => stream === es && rejoin(), 1500);
  };
}
async function rejoin() {
  try {
    await post("/api/act", { room, type: "join", name: myName, avatar: myAvatar });
    connect();
  } catch (e) {
    if (e.message === "err_net") { setTimeout(rejoin, 2500); return; }
    exit();
    toast(t(e.message));
  }
}
async function enter(code) {
  room = code;
  await post("/api/act", { room, type: "join", name: myName, avatar: myAvatar });
  store.set("room", room);
  history.replaceState(null, "", "?room=" + room);
  S = null; lastEvent = null; handNo = null;
  connect();
}
function exit() {
  stream?.close(); stream = null; S = null; room = null;
  store.set("room", "");
  history.replaceState(null, "", location.pathname);
  closeModal();
  home();
}
setInterval(() => { if (room) post("/api/ping", {}).catch(() => {}); }, 60000);
document.addEventListener("visibilitychange", () => {
  if (!document.hidden && room && stream?.readyState === EventSource.CLOSED) rejoin();
});

function receive(v) {
  const before = S;
  S = v;
  if (v.left != null) clockEnd = Date.now() + v.left * 1000;
  if (v.phase === "lobby") {
    if (before && before.phase !== "lobby") closeModal();
    handNo = null; resultSeen = 0;
    lastEvent = v.events.at(-1)?.id ?? 0;
    return lobby();
  }
  if (v.hand_no !== handNo) {
    handNo = v.hand_no; selected.clear(); moves = null;
    try { const k = JSON.parse(store.get("stacks", "null")); stacks = k && k.key === room + handNo ? k.stacks : []; } catch { stacks = []; }
    if ($("modal").dataset.kind === "result") closeModal();
  }
  show("table");
  draw();
  const fresh = lastEvent === null ? [] : v.events.filter((e) => e.id > lastEvent);
  lastEvent = v.events.at(-1)?.id ?? 0;
  fresh.forEach(effect);
  if (v.phase === "play" && v.turn === v.you && (!before || before.turn !== v.turn || before.phase !== "play")) sfx("turn");
  if (v.result && resultSeen !== v.hand_no) {
    resultSeen = v.hand_no;
    setTimeout(() => S?.result && result(), fresh.length ? 1300 : 0);
  } else if (v.result && $("modal").dataset.kind === "result") result();
}

/* --------------------------------------------------------- home and lobby */
function show(id) {
  for (const s of ["home", "lobby", "table"]) $(s).hidden = s !== id;
  resize();
}
function home() {
  const code = (new URLSearchParams(location.search).get("room") || "").toUpperCase().slice(0, 4);
  $("home").innerHTML = `
    <div class="logo"><img src="/icon.svg" alt=""><h1>Guan Dan<span>${t("tag")}</span></h1></div>
    <form class="panel" id="hello">
      <label>${t("name")}<input id="nm" maxlength="14" autocomplete="nickname" value="${esc(myName)}" required></label>
      <div class="avatars">${AVATARS.map((a) => `<button type="button" data-av="${a}" aria-pressed="${a === myAvatar}">${a}</button>`).join("")}</div>
      ${code ? `<button class="btn" data-go="link">${t("joinTable")} ${esc(code)}</button>` : ""}
      <button class="btn ${code ? "plain" : ""}" data-go="create">${t("create")}</button>
      <button class="btn blue" data-go="practice">${t("practice")}</button>
      ${code ? "" : `<div class="row join"><input id="cd" maxlength="4" placeholder="${t("code")}" aria-label="${t("code")}" autocapitalize="characters" autocomplete="off"><button class="btn plain" data-go="code">${t("join")}</button></div>`}
    </form>
    <div class="links"><button data-rules>${t("rules")}</button><button data-lang>${t("other")}</button></div>`;
  show("home");
  $("home").onclick = (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    if (b.dataset.av) {
      myAvatar = b.dataset.av;
      document.querySelectorAll("[data-av]").forEach((x) => x.setAttribute("aria-pressed", x === b));
    } else if ("rules" in b.dataset) rules();
    else if ("lang" in b.dataset) { myName = $("nm").value; switchLang(); }
  };
  $("cd")?.addEventListener("keydown", (e) => {
    if (e.key === "Enter") { e.preventDefault(); document.querySelector("[data-go=code]").click(); }
  });
  $("hello").onsubmit = async (e) => {
    e.preventDefault();
    if (busy) return;
    myName = $("nm").value.trim();
    if (!myName) return;
    store.set("name", myName); store.set("avatar", myAvatar);
    const go = e.submitter?.dataset.go || (code ? "link" : "create");
    busy = true;
    try {
      if (go === "link" || go === "code") await enter(go === "link" ? code : $("cd").value.trim().toUpperCase());
      else {
        await enter((await post("/api/create", { name: myName, avatar: myAvatar })).code);
        if (go === "practice") { await act("fill"); await act("start"); }
      }
    } catch (err) { room = null; toast(t(err.message)); }
    busy = false;
  };
}
function switchLang() {
  lang = lang === "en" ? "zh" : "en";
  store.set("lang", lang);
  document.documentElement.lang = lang;
  if (!S) home(); else if (S.phase === "lobby") lobby(); else { for (const k in drawn) delete drawn[k]; draw(); }
}
function lobby() {
  const host = S.seats.find((s) => s?.host)?.name || "";
  const seat = (s, i) => {
    const face = s ? `<div class="face ${i % 2 ? "" : "us"} ${s.online ? "" : "off"}">${s.avatar}</div><div class="name">${esc(s.name)}${s.host ? " 👑" : ""}</div>`
      : `<div class="face empty ${i % 2 ? "" : "us"}">+</div>`;
    const b = [];
    if (i !== S.you && (!s || s.bot)) b.push(`<button class="btn blue" data-act="sit" data-seat="${i}">${t("sit")}</button>`);
    if (S.host && !s) b.push(`<button class="btn plain" data-act="addbot" data-seat="${i}">${t("bot")}</button>`);
    if (S.host && s && i !== S.you) b.push(`<button class="btn plain" data-act="kick" data-seat="${i}">${t("remove")}</button>`);
    return `<div class="place s${i}">${face}${b.join("")}</div>`;
  };
  const full = S.seats.every(Boolean);
  $("lobby").innerHTML = `
    <div class="code"><small>${t("table")}</small><b>${S.code}</b><button class="btn" data-share>${t("share")}</button></div>
    <div class="square">${S.seats.map(seat).join("")}</div>
    <small>${t("partners")}${S.watching.length ? ` · ${t("watching")}: ${S.watching.map(esc).join(", ")}` : ""}</small>
    ${S.host ? `<div class="row"><label>${t("timer")} <select id="tm">${[0, 20, 30, 60].map((n) => `<option value="${n}" ${n === S.timer ? "selected" : ""}>${n ? t("sec", { n }) : t("off")}</option>`).join("")}</select></label>
      ${full ? "" : `<button class="btn blue" data-act="fill">${t("fill")}</button>`}<button class="btn" data-act="start" ${full ? "" : "disabled"}>${t("start")}</button></div>` : `<div>${t("waitHost", { n: esc(host) })}</div>`}
    <div class="links"><button data-rules>${t("rules")}</button><button data-lang>${t("other")}</button><button data-leave>${t("leave")}</button></div>`;
  show("lobby");
  if ($("tm")) $("tm").onchange = (e) => act("timer", { value: +e.target.value });
  $("lobby").onclick = (e) => {
    const d = e.target.closest("button")?.dataset;
    if (!d) return;
    if (d.act) act(d.act, d.seat ? { seat: +d.seat } : {});
    else if ("share" in d) share();
    else if ("rules" in d) rules();
    else if ("lang" in d) switchLang();
    else if ("leave" in d) act("leave").then(exit);
  };
}
async function share() {
  const url = `${location.origin}/?room=${S.code}`;
  if (navigator.share && matchMedia("(pointer: coarse)").matches) {
    try { await navigator.share({ title: "Guan Dan 掼蛋", url }); return; } catch (e) { if (e.name === "AbortError") return; }
  }
  try { await navigator.clipboard.writeText(url); toast(t("copied")); } catch { prompt(t("share"), url); }
}

/* ----------------------------------------------------------------- table */
const drawn = {};
function put(id, html) {            // only touch the page when something changed
  if (drawn[id] === html) return false;
  drawn[id] = html; $(id).innerHTML = html;
  return true;
}
const base = () => S.you ?? 0;
const pos = (seat) => (seat - base() + 4) % 4;          // 0 me, 1 right, 2 across, 3 left
const who = (seat) => esc(S.seats[seat].name);
const ours = (team) => team === base() % 2;
const teamName = (team) => (S.you == null ? t(team ? "teamB" : "teamA") : t(ours(team) ? "us" : "them"));
const ICON = {
  count: '<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18M9 4v16M15 4v16"/></svg>',
  chat: '<svg viewBox="0 0 24 24"><path d="M4 5h16v11H11l-5 4v-4H4z"/></svg>',
  sound: '<svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9zM16.5 9a4 4 0 0 1 0 6M19 6.5a8 8 0 0 1 0 11"/></svg>',
  mute: '<svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9zM17 9l5 6M22 9l-5 6"/></svg>',
  menu: '<svg viewBox="0 0 24 24"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
};
function waitingOn(i) {
  return S.phase === "play" ? S.turn === i : S.phase === "tribute" && S.tribute.some((x) => x.taker === i && x.back == null);
}
function seatHtml(i) {
  const s = S.seats[i], p = pos(i), turn = waitingOn(i);
  return `<div class="seat p${p} ${turn ? "turn" : ""}" data-s="${i}"><div class="face ${i % 2 === base() % 2 ? "us" : ""} ${s.online ? "" : "off"}">${s.avatar}
    ${turn && S.timer && !s.bot && !s.auto ? '<span class="clock"></span>' : ""}
    ${s.place ? `<span class="badge place${s.place}">${t("places")[0] && TEXT[lang].places[s.place - 1]}</span>` : ""}
    ${s.auto ? '<span class="robot">🤖</span>' : ""}
    ${s.count && s.count <= 10 && p ? `<span class="left">${t("left", { n: s.count })}</span>` : ""}</div>
    <div class="name">${esc(s.name)}</div></div>`;
}
function draw() {
  const u = ours(0) ? 0 : 1, th = 1 - u;
  const lv = (team, c) => `<span class="${c}">${teamName(team)}</span><b class="${S.declarer === team || S.declarer == null ? "on" : c}">${rankName(S.levels[team])}</b>`;
  put("score", `<div class="lv">${lv(u, "u")}${lv(th, "t")}</div><div class="now">${t("level")}<b>${rankName(S.level)}</b></div>`);
  put("tools", `<button data-t="count" aria-label="${t("count")}" title="${t("count")}" aria-pressed="${showCounter}">${ICON.count}</button><button data-t="chat" aria-label="${t("chat")}" title="${t("chat")}">${ICON.chat}</button>
    <button data-t="sound" aria-label="${t("sound")}" title="${t("sound")}">${soundOn ? ICON.sound : ICON.mute}</button><button data-t="menu" aria-label="${t("menu")}" title="${t("menu")}">${ICON.menu}</button>`);
  drawCounter();
  if (put("seats", [1, 2, 3].map((p) => seatHtml((base() + p) % 4)).join(""))) bubbles.forEach(drawBubble);
  drawPlays();
  drawCentre();
  drawMid();
  drawHand();
  tickClock();
}
function drawCounter() {
  $("counter").hidden = !showCounter;
  const ranks = [17, 16, S.level, ...[14, 13, 12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2].filter((r) => r !== S.level)];
  const mine = {};
  for (const c of [...S.hand, ...(S.mate || [])]) mine[rankOf(c)] = (mine[rankOf(c)] || 0) + 1;
  const n = (r) => (r > 15 ? 2 : 8) - S.played[r] - (mine[r] || 0);
  const label = (r) => (r === 17 ? '<span class="hot">★</span>' : r === 16 ? "☆" : rankName(r));
  put("counter", `<table><tr>${ranks.map((r) => `<td>${label(r)}</td>`).join("")}</tr><tr>${ranks.map((r) => `<td class="${n(r) === 0 ? "zero" : n(r) >= 4 ? "hot" : ""}">${n(r)}</td>`).join("")}</tr></table>`);
}
const playKey = {};
function drawPlays() {
  const mineHidden = S.phase === "play" && S.turn === S.you;
  for (let p = 0; p < 4; p++) {
    let el = document.querySelector(".play" + p);
    if (!el) { el = document.createElement("div"); el.className = "play" + p; $("plays").append(el); }
    const x = S.table[(base() + p) % 4];
    const key = !x || S.phase === "tribute" || (p === 0 && mineHidden) ? "" : JSON.stringify([x, S.level, lang]);
    if (playKey[p] === key) continue;
    playKey[p] = key;
    el.innerHTML = !key ? "" : x === "pass" ? `<span class="passed">${t("passed")}</span>` : x.cards.map((c) => cardHtml(c, x.wild[c])).join("");
    el.classList.toggle("many", el.children.length > 6);
    el.firstChild && [...el.children].forEach((c) => c.classList.add("in"));
  }
}
function drawCentre() {
  let h = "";
  if (S.phase === "tribute") {
    h = `<div class="swap">${S.tribute.map((x) => `<div class="line">${t("gives", { a: who(x.giver), b: who(x.taker) })} ${cardHtml(x.card)}${x.back == null ? "" : `${t("returns")} ${cardHtml(x.back)}`}</div>`).join("")}
      <div>${S.returns?.length ? t("pick") : t("waitReturn")}</div></div>`;
  }
  put("centre", h);
}
function drawMid() {
  const mine = S.you != null, myTurn = mine && S.phase === "play" && S.turn === S.you, me = mine && S.seats[S.you];
  let acts = "";
  if (mine && me.auto && !me.place) acts = `<span>🤖 ${t("auto")}</span><button class="btn" data-a="back">${t("back")}</button>`;
  else if (S.phase === "tribute" && S.returns?.length) acts = `<button class="btn" data-a="giveback" ${selected.size === 1 ? "" : "disabled"}>${t("giveback")}</button>`;
  else if (myTurn && !S.can) acts = `<span>${t("cant")}</span><button class="btn" data-a="pass">${t("pass")}</button>`;
  else if (myTurn) acts = `${S.lead ? "" : `<button class="btn blue" data-a="pass">${t("pass")}</button>`}<button class="btn blue" data-a="hint">${t("hint")}</button><button class="btn" data-a="play" ${selected.size ? "" : "disabled"}>${t("play")}</button>`;
  else if (S.result && !$("modal").dataset.kind) acts = `<button class="btn" data-a="result">${t(S.result.won ? "again" : "next")}</button>`;
  const canSort = mine && S.hand.length > 1 && !S.result;
  const sort = canSort ? `<button class="btn plain" data-a="flush">${t("sf")}</button><button class="btn plain" data-a="group" ${selected.size ? "" : "disabled"}>${t("group")}</button><button class="btn plain" data-a="reset" ${stacks.length ? "" : "disabled"}>${t("reset")}</button>` : "";
  if (put("mid", `${seatHtml(base())}<div class="acts">${acts}</div><div class="sort">${sort}</div>`)) bubbles.forEach(drawBubble);
}

/* the hand: one column per rank, plus any stacks the player made */
function columns(cards) {
  const have = new Set(cards);
  const own = stacks.map((g) => g.filter((c) => have.has(c))).filter((g) => g.length);
  const used = new Set(own.flat()), cols = new Map();
  for (const c of cards) {
    if (used.has(c)) continue;
    const r = rankOf(c);
    if (!cols.has(r)) cols.set(r, []);
    cols.get(r).push(c);
  }
  return [...own, ...cols.values()];
}
function drawHand() {
  const cards = S.mate || S.hand, el = $("hand"), look = !!S.mate;
  el.classList.toggle("look", look);
  for (const c of selected) if (!S.hand.includes(c)) selected.delete(c);
  const W = el.clientWidth, H = el.clientHeight, cols = columns(cards);
  const cw = Math.min(U * 16, H * .36, W / (cols.length * .84 + .16) - U * .5), step = Math.min(cw + U * .7, (W - cw - U * 5) / Math.max(1, cols.length - 1));
  const x0 = (W - cw - step * (cols.length - 1)) / 2, ch = cw * 1.4, bottom = H - ch - U * 1.5;
  const old = new Map([...el.querySelectorAll(".card")].map((n) => [+n.dataset.c, n]));
  let z = 0;
  cols.forEach((col, i) => {
    const dy = Math.min(cw * .53, (bottom - U) / Math.max(1, col.length - 1));
    col.forEach((c, j) => {
      let n = old.get(c);
      old.delete(c);
      const sig = S.level + "";
      if (!n || n.dataset.sig !== sig) {
        n?.remove();
        const w = document.createElement("div");
        w.innerHTML = cardHtml(c, null, `data-c="${c}" data-sig="${sig}"`);
        n = w.firstChild;
        el.append(n);
      }
      n.style.setProperty("--cw", cw + "px");
      n.style.zIndex = ++z;
      n.style.transform = `translate(${x0 + i * step}px, ${bottom - dy * (col.length - 1 - j)}px)`;
      n.classList.toggle("on", selected.has(c));
      n.classList.toggle("no", S.phase === "tribute" && !!S.returns?.length && !S.returns.includes(c));
    });
  });
  old.forEach((n) => n.remove());
  let cap = el.querySelector(".cap");
  if (look && !cap) { cap = document.createElement("div"); cap.className = "cap"; el.append(cap); }
  if (cap) { if (look) cap.textContent = t("mate"); else cap.remove(); }
}
let drag = null;
function cardAt(e) {
  const n = document.elementFromPoint(e.clientX, e.clientY)?.closest("#hand .card");
  return n ? +n.dataset.c : null;
}
function pick(c) {
  if (c == null || drag.seen.has(c)) return;
  drag.seen.add(c);
  if (S.phase === "tribute" && S.returns?.length) {
    if (!S.returns.includes(c)) return toast(t("err_return"));
    selected.clear();
  }
  drag.on ? selected.add(c) : selected.delete(c);
  sfx("tap");
  drawHand(); drawMid();
}
$("hand").addEventListener("pointerdown", (e) => {
  if (!S || S.mate || S.you == null || S.result) return;
  const c = cardAt(e);
  if (c == null) { selected.clear(); drawHand(); drawMid(); return; }
  drag = { on: !selected.has(c), seen: new Set() };
  pick(c);
});
addEventListener("pointermove", (e) => { if (drag && S && !(S.phase === "tribute")) pick(cardAt(e)); });
addEventListener("pointerup", () => { drag = null; });
addEventListener("pointercancel", () => { drag = null; });

function select(cards) { selected = new Set(cards); drawHand(); drawMid(); }
async function cycle(kind) {
  const key = kind + S.hand_no + "/" + S.hand.length + "/" + JSON.stringify(S.table) + S.turn;
  if (movesFor !== key) {
    const r = await act(kind);
    if (!r) return;
    moves = r.moves; movesFor = key; moveAt = 0;
  }
  if (!moves.length) return toast(kind === "hint" ? t("cant") : "0 × " + t("sfx"));
  select(moves[moveAt++ % moves.length]);
}
async function play(as) {
  if (!selected.size || busy) return;
  busy = true;
  const r = await act("play", { cards: [...selected], ...(as ? { as } : {}) });
  busy = false;
  if (r?.options) {
    modal("choose", `<h2>${t("which")}</h2><div class="row">${r.options.map((o) => `<button class="btn" data-as="${o}">${t(o)}: ${t(o + "D")}</button>`).join("")}</div>`);
  } else if (r) selected.clear();
}
const actions = {
  play: () => play(),
  pass: () => { selected.clear(); act("pass"); },
  hint: () => cycle("hint"),
  flush: () => cycle("flush"),
  back: () => act("auto", { on: false }),
  giveback: () => act("giveback", { card: [...selected][0] }).then((r) => r && selected.clear()),
  result: () => result(),
  group() {
    const sel = [...selected];
    stacks = stacks.map((g) => g.filter((c) => !selected.has(c))).filter((g) => g.length);
    const v = (c) => (rankOf(c) === S.level ? 15 : rankOf(c));
    stacks.unshift(sel.sort((a, b) => v(b) - v(a)));
    saveStacks(); select([]);
  },
  reset() { stacks = []; saveStacks(); select([]); },
};
const saveStacks = () => store.set("stacks", JSON.stringify({ key: room + handNo, stacks }));
$("mid").onclick = (e) => { const a = e.target.closest("[data-a]"); if (a && !a.disabled) actions[a.dataset.a](); };
$("tools").onclick = (e) => {
  const k = e.target.closest("button")?.dataset.t;
  if (k === "count") { showCounter = !showCounter; store.set("counter", showCounter ? "1" : "0"); draw(); }
  if (k === "sound") { soundOn = !soundOn; store.set("sound", soundOn ? "1" : "0"); draw(); }
  if (k === "chat") chat();
  if (k === "menu") menu();
};
$("seats").onclick = (e) => {
  const i = +e.target.closest(".seat")?.dataset.s;
  if (S.you == null && S.seats[i]?.bot) modal("seat", `<h2>${who(i)}</h2><button class="btn" data-take="${i}">${t("takeSeat")}</button><button class="btn plain" data-x>${t("close")}</button>`);
};
addEventListener("keydown", (e) => {
  if (e.key === "Escape" && $("modal").dataset.kind && $("modal").dataset.kind !== "result") return closeModal();
  if (!S || $("table").hidden || $("modal").dataset.kind || e.target.matches("input,button") && e.key === "Enter") return;
  const k = e.key.toLowerCase(), b = (a) => document.querySelector(`#mid [data-a=${a}]:not(:disabled)`)?.click();
  if (k === "enter") b(S.phase === "tribute" ? "giveback" : "play");
  if (k === "p") b("pass");
  if (k === "h") b("hint");
  if (k === "escape") select([]);
});

/* ---------------------------------------------------------------- dialogs */
function modal(kind, html) {
  const m = $("modal");
  m.dataset.kind = kind; m.hidden = false;
  m.innerHTML = `<div class="box" role="dialog" aria-modal="true">${html}</div>`;
}
function closeModal() {
  $("modal").hidden = true; delete $("modal").dataset.kind; $("modal").innerHTML = "";
  if (S && S.phase !== "lobby" && !$("table").hidden) drawMid();
}
$("modal").onclick = (e) => {
  const d = e.target.closest("button")?.dataset;
  if (e.target === $("modal") && $("modal").dataset.kind !== "result") return closeModal();
  if (!d) return;
  if ("x" in d) closeModal();
  if (d.as) { closeModal(); play(d.as); }
  if (d.phrase) { act("chat", { phrase: +d.phrase }); closeModal(); }
  if (d.take) { act("sit", { seat: +d.take }); closeModal(); }
  if (d.m === "ready") act("ready");
  if (d.m === "lobby") act("lobby");
  if (d.m === "rules") rules();
  if (d.m === "lang") { closeModal(); switchLang(); }
  if (d.m === "share") share();
  if (d.m === "leave") act("leave").then(exit);
};
const rules = () => modal("rules", `<h2>${t("rules")}</h2>${RULES[lang]}<button class="btn" data-x>${t("close")}</button>`);
function chat() {
  modal("chat", `<h2>${t("chat")}</h2><div class="phrases">${TEXT[lang].phrases.map((p, i) => `<button data-phrase="${i}">${p}</button>`).join("")}</div>
    <form><input maxlength="80" placeholder="${t("say")}" aria-label="${t("say")}"><button class="btn">${t("send")}</button></form><button class="btn plain" data-x>${t("close")}</button>`);
  $("modal").querySelector("form").onsubmit = (e) => {
    e.preventDefault();
    const text = e.target.querySelector("input").value.trim();
    if (text) act("chat", { text });
    closeModal();
  };
}
const menu = () => modal("menu", `<h2>${t("table")} ${S.code}</h2><button class="btn" data-m="share">${t("share")}</button><button class="btn plain" data-m="rules">${t("rules")}</button><button class="btn plain" data-m="lang">${t("other")}</button>
  ${S.host ? `<button class="btn plain" data-m="lobby">${t("endGame")}</button>` : ""}<button class="btn plain" data-m="leave">${t("quit")}</button><p>${S.you == null ? "" : t("quitAsk")}</p><button class="btn blue" data-x>${t("close")}</button>`);
function result() {
  const r = S.result;
  const title = r.won ? `<h2 class="win">🏆 ${S.you == null ? t("won", { a: teamName(r.team) }) : t(ours(r.team) ? "weMatch" : "theyMatch")}</h2>` : `<h2>${S.you == null ? t("handWon", { a: teamName(r.team) }) : t(ours(r.team) ? "weWin" : "theyWin")}</h2>`;
  const a = r.before[r.team], b = r.after[r.team];
  const note = r.won ? "" : `<p style="text-align:center">${a === 14 && b === 14 ? t("aceMiss") : a === b || r.dropped === r.team ? "" : t("up", { n: b - a, a: rankName(a), b: rankName(b) })}${r.dropped == null ? "" : `<br>${t("dropped", { a: teamName(r.dropped) })}`}</p>`;
  const rows = r.order.map((s, i) => `<div class="${s % 2 === base() % 2 ? "" : "t"}"><b>${TEXT[lang].places[i]}</b><span>${S.seats[s].avatar} ${who(s)}</span><span>${S.seats[s].ready ? "✓" : r.hands[s] ? t("left", { n: r.hands[s].length }) : ""}</span></div>`).join("");
  const mine = S.you != null && S.seats[S.you];
  const go = r.won ? (S.host ? `<button class="btn" data-m="lobby">${t("again")}</button>` : `<p>${t("waitLobby")}</p>`)
    : !mine ? "" : mine.ready ? `<button class="btn" disabled>${t("waiting")}</button>` : `<button class="btn" data-m="ready">${t("next")}</button>`;
  modal("result", `${title}${note}<div class="rank">${rows}</div><div class="row">${go}<button class="btn plain" data-x>${t("stay")}</button></div>`);
  drawMid();
}

/* ---------------------------------------------------------------- effects */
const bubbles = new Map();
function drawBubble(text, seat) {
  const el = document.querySelector(`.seat[data-s="${seat}"]`);
  if (!el || el.querySelector(".bubble")) return;
  const b = document.createElement("div");
  b.className = "bubble"; b.textContent = text;
  el.append(b);
}
function burst(word) {
  const pts = [...Array(28)].map((_, i) => { const a = i * Math.PI / 14, r = i % 2 ? 58 : 96; return `${100 + r * Math.cos(a)},${100 + r * .72 * Math.sin(a)}`; }).join(" ");
  flash(`<div class="boom"><svg viewBox="0 20 200 160"><polygon points="${pts}" fill="#ff8a1f"/><polygon points="${pts}" fill="#ffd84a" transform="translate(28 28) scale(.72)"/></svg><b>${word}</b></div>`, 1200);
}
function flash(html, ms) {
  const d = document.createElement("div");
  d.innerHTML = html;
  const n = d.firstChild;
  $("fx").append(n);
  setTimeout(() => n.remove(), ms);
}
const note = (s) => flash(`<div class="note">${s}</div>`, 1900);
function effect(e) {
  if (e.kind === "play") {
    const big = { bomb: "bomb", sf: "sfx", jokers: "jokers" }[e.type];
    if (big) {
      burst(t(big)); sfx("bomb");
      $("table").classList.add("shake"); setTimeout(() => $("table").classList.remove("shake"), 450);
    } else sfx("play");
  }
  if (e.kind === "pass") sfx("pass");
  if (e.kind === "finish") { note(`${who(e.seat)}: ${TEXT[lang].places[e.place - 1]}`); sfx("finish"); }
  if (e.kind === "first") note(t("first", { a: who(e.seat) }));
  if (e.kind === "inherit") note(t("inherit", { a: who(e.seat) }));
  if (e.kind === "resist") note(t("resist"));
  if (e.kind === "takeover") note(t("takeover", { a: who(e.seat) }));
  if (e.kind === "deal") sfx("deal");
  if (e.kind === "chat") {
    const text = e.text ?? TEXT[lang].phrases[e.phrase];
    if (e.seat == null) return toast(`${e.name}: ${text}`);
    document.querySelector(`.seat[data-s="${e.seat}"] .bubble`)?.remove();
    bubbles.set(e.seat, text); drawBubble(text, e.seat); sfx("tap");
    setTimeout(() => { if (bubbles.get(e.seat) === text) { bubbles.delete(e.seat); document.querySelector(`.seat[data-s="${e.seat}"] .bubble`)?.remove(); } }, 4000);
  }
}
let audio;
function sfx(kind) {
  if (!soundOn) return;
  try {
    audio ??= new (window.AudioContext || window.webkitAudioContext)();
    if (audio.state !== "running") { audio.resume(); if (kind !== "tap") return; }
    const at = audio.currentTime;
    const tone = (f, d, len, vol = .12, type = "sine", to = f) => {
      const o = audio.createOscillator(), g = audio.createGain();
      o.type = type; o.frequency.setValueAtTime(f, at + d); o.frequency.exponentialRampToValueAtTime(to, at + d + len);
      g.gain.setValueAtTime(vol, at + d); g.gain.exponentialRampToValueAtTime(.0001, at + d + len);
      o.connect(g).connect(audio.destination); o.start(at + d); o.stop(at + d + len);
    };
    const noise = (d, len, vol, freq) => {
      const b = audio.createBuffer(1, audio.sampleRate * len, audio.sampleRate), x = b.getChannelData(0);
      for (let i = 0; i < x.length; i++) x[i] = (Math.random() * 2 - 1) * (1 - i / x.length) ** 2;
      const s = audio.createBufferSource(), f = audio.createBiquadFilter(), g = audio.createGain();
      s.buffer = b; f.type = "lowpass"; f.frequency.value = freq; g.gain.value = vol;
      s.connect(f).connect(g).connect(audio.destination); s.start(at + d);
    };
    ({
      tap: () => noise(0, .03, .15, 3000), play: () => noise(0, .09, .4, 2200), pass: () => tone(260, 0, .12, .06, "sine", 190),
      deal: () => { for (let i = 0; i < 9; i++) noise(i * .07, .05, .2, 2600); }, turn: () => { tone(660, 0, .14); tone(880, .11, .2); },
      bomb: () => { noise(0, .7, .9, 700); tone(130, 0, .5, .4, "triangle", 38); }, finish: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, i * .09, .22)),
    })[kind]();
  } catch { /* no audio available */ }
}
function tickClock() {
  if (!S || S.left == null) return;
  const n = Math.max(0, Math.min(S.timer, Math.ceil((clockEnd - Date.now()) / 1000)));
  document.querySelectorAll(".clock").forEach((c) => { c.textContent = n; c.classList.toggle("low", n <= 5); });
}
setInterval(tickClock, 250);

/* Phones held upright get the table turned sideways, like the mini program. */
let U = 4;
function resize() {
  const tb = $("table"), w = innerWidth, h = innerHeight, turned = !tb.hidden && w < h && w < 700 && navigator.maxTouchPoints > 0;
  const W = turned ? h : w, H = turned ? w : h;
  U = Math.min(H / 100, W / 190);
  tb.style.width = W + "px"; tb.style.height = H + "px";
  tb.style.setProperty("--u", U + "px");
  tb.style.setProperty("--hand", Math.min(H * .43, U * 52) + "px");
  tb.style.transform = turned ? `translateX(${w}px) rotate(90deg)` : "";
  tb.classList.toggle("turned", turned);
  document.body.classList.toggle("turned", turned);
  if (!tb.hidden && S?.hand) drawHand();
}
addEventListener("resize", resize);

/* ------------------------------------------------------------------ start */
document.documentElement.lang = lang;
(function start() {
  const code = (new URLSearchParams(location.search).get("room") || "").toUpperCase();
  home();
  if (code && code === store.get("room", "") && myName) enter(code).catch(() => { room = null; store.set("room", ""); });
})();
