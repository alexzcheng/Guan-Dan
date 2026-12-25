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
    tag: "Play with friends. Bots fill empty seats.", name: "Your name", create: "Create a table", join: "Join",
    code: "Code", practice: "Play 3 bots", rules: "How to play", other: "中文", joinTable: "Join table",
    table: "Table code", share: "Copy invite link", copied: "Link copied. Send it to your friends!", sit: "Sit here", bot: "Add bot",
    remove: "Remove", fill: "Fill with bots", start: "Start", waitHost: "Waiting for {n} to start", timer: "Turn timer", off: "Off", sec: "{n}s",
    partners: "Partners sit across from each other", leave: "Leave", watching: "Watching", offline: "offline",
    us: "Us", them: "Them", level: "Level", pass: "Pass", hint: "Hint", play: "Play", cant: "Nothing beats this",
    sf: "Flush", group: "Group these", arrange: "Auto group", reset: "Reset", partner: "Partner", rival: "Rival", wildTag: "WILD", lvTag: "LV", tags: { bomb: "{n} BOMB", sf: "FLUSH", jokers: "JOKERS", straight: "STRAIGHT", full: "FULL", tube: "TUBE", plate: "PLATE" }, invite: "Invite friends", friends: "Play with friends", friendsD: "Bots fill the gaps", practiceD: "Start right away", joinD: "Have a table code?", more: "Menu", team: "Blue team", lead: "Your lead", auto: "Autoplay is on", back: "I'm back", passed: "Pass",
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
    sf: "同花顺", group: "理牌", arrange: "一键理", reset: "恢复", partner: "队友", rival: "对手", wildTag: "逢人配", lvTag: "级", tags: { bomb: "{n}炸", sf: "同花顺", jokers: "王炸", straight: "顺子", full: "三带二", tube: "三连对", plate: "钢板" }, invite: "邀请好友", friends: "好友房", friendsD: "空位由机器人补上", practiceD: "马上开局", joinD: "输入房间号", more: "菜单", team: "蓝队", lead: "请出牌", auto: "托管中", back: "取消托管", passed: "不出",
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
<h3>Table controls</h3><p><b>Auto group</b> sorts your hand into the best straight flushes, bombs, straights and full houses. After that, tap a card to pick its whole group, and tap again to keep only that card. Swipe to pick cards one by one, and use <b>Group these</b> to make your own stack. <b>Flush</b> steps through your straight flushes. Keys: G to auto group, Enter to play, P to pass, H for a hint, Esc to clear.</p>`,
  zh: `<h3>目标</h3><p>四人两队，对家为队友，两副牌每人27张。先出完牌，先打过A的一队获胜。</p>
<h3>升级</h3><p>从2打起。头游一方升级：队友二游升3级，三游升2级，末游升1级。打A时必须拿头游，且队友不能是末游。三次不过A退回打2。</p>
<h3>特殊牌</h3><ul><li>级牌大于A，小于王。</li><li>两张<b>红桃级牌</b>是逢人配，可当除王以外的任意牌。</li></ul>
<h3>牌型</h3><ul><li>单张、对子、三张、三带二</li><li>顺子：必须5张，A可大可小</li><li>三连对、钢板（两个连续三张）</li><li>必须同牌型压过上家，或者用炸弹。</li></ul>
<h3>炸弹从小到大</h3><p>四张、五张、同花顺、六张及以上、四大天王。</p>
<h3>进贡</h3><p>下一局末游把最大的牌（逢人配除外）进贡给头游，头游还一张10或以下的牌。双下时两人都进贡。进贡方有两张大王可以抗贡。</p>
<h3>接风</h3><p>出完最后一手无人能压时，由队友接风出牌。</p>
<h3>操作</h3><p><b>一键理</b>自动理出同花顺、炸弹、顺子和三带二。理牌后点一张选中整组，再点一次只留这一张。滑动可逐张选牌，<b>理牌</b>把选中的牌放成一列，<b>同花顺</b>查找手里的同花顺。快捷键：G 一键理，Enter 出牌，P 不出，H 提示，Esc 取消。</p>`,
};

/* ----------------------------------------------------------------- cards */
const rankOf = (c) => { const k = c % 54; return k < 52 ? (k >> 2) + 2 : k - 36; };
const suitOf = (c) => (c % 54 < 52 ? (c % 54) & 3 : -1);
const rankName = (r) => ({ 11: "J", 12: "Q", 13: "K", 14: "A" }[r] || String(r));
const isWild = (c) => suitOf(c) === 1 && rankOf(c) === S?.level;
function cardHtml(c, as, attrs = "") {
  const r = rankOf(c), s = suitOf(c);
  if (r > 15) return `<div class="card jk ${r === 17 ? "r" : ""}" ${attrs}><b>JOKER</b>${prop(0, "big")}</div>`;
  const wild = isWild(c), lvl = r === S?.level;
  return `<div class="card ${s & 1 ? "r" : ""} ${wild ? "wild" : ""} ${r === 10 ? "ten" : ""}" ${attrs}><b>${rankName(r)}</b>${ART.suit(s, "small")}${ART.suit(s, "big")}
    ${lvl ? `<span class="lv-tag"><i>${t("lvTag")}</i></span>` : ""}${as ? `<span class="as">${rankName(as)}</span>` : ""}</div>`;
}
const tagText = (type, n) => {
  const w = TEXT[lang].tags[type];
  return w ? w.replace("{n}", lang === "zh" ? "零一二三四五六七八九十"[n] : n) : "";
};

/* ----------------------------------------------------------------- state */
let S = null;                       // latest view from the server
let room = null, stream = null, lastEvent = null, clockEnd = 0;
let selected = new Set(), stacks = [], arranged = store.get("arranged", "0") === "1", arranging = false, handNo = null, moves = null, moveAt = 0, movesFor = "";
let resultSeen = 0, showCounter = store.get("counter", "0") === "1", soundOn = store.get("sound", "1") === "1";
let myName = store.get("name", ""), myAvatar = store.get("avatar", "🥚"), busy = false;
const AVATARS = Object.keys(FACES);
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
function leave() {                  // close the stream first, or its end looks like a lost connection
  stream?.close(); stream = null;
  return act("leave").then(exit);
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
    try { const k = JSON.parse(store.get("stacks", "null")); stacks = k && k.key === room + handNo && k.stacks.every((g) => g.cards) ? k.stacks : []; } catch { stacks = []; }
    if ($("modal").dataset.kind === "result") closeModal();
  }
  const fresh = lastEvent === null ? [] : v.events.filter((e) => e.id > lastEvent), dealt = fresh.some((e) => e.kind === "deal");
  lastEvent = v.events.at(-1)?.id ?? 0;
  show("table");
  moving = !still.matches && !!fresh.length && !document.hidden;
  draw();
  if (dealt && moving) dealOut();
  moving = false;
  if (arranged && stale()) arrange();
  fresh.forEach((e) => (dealt && e.kind !== "deal" ? setTimeout(effect, still.matches ? 0 : 1500, e) : effect(e)));
  if (v.phase === "play" && v.turn === v.you && (!before || before.turn !== v.turn || before.phase !== "play")) sfx("turn");
  if (v.result && resultSeen !== v.hand_no) {
    resultSeen = v.hand_no;
    setTimeout(() => S?.result && result(), fresh.length ? 1300 : 0);
  } else if (v.result && $("modal").dataset.kind === "result") result();
}

/* --------------------------------------------------------- home and lobby */
function show(id) {                 // resizing redraws the hand, so only when the screen changes
  if (!$(id).hidden) return;
  for (const s of ["home", "lobby", "table"]) $(s).hidden = s !== id;
  resize();
}
function home() {
  const code = (new URLSearchParams(location.search).get("room") || "").toUpperCase().slice(0, 4);
  $("home").innerHTML = `
    <div class="hero"><img class="cast" src="/hero.webp" width="900" height="580" alt="">${logoSvg()}<p>${t("tag")}</p></div>
    <form class="panel" id="hello">
      <div class="who"><button type="button" class="face us" data-faces aria-label="Avatar">${avatarHtml(myAvatar)}</button>
        <label>${t("name")}<input id="nm" maxlength="14" autocomplete="nickname" value="${esc(myName)}" required></label></div>
      <div class="avatars" id="faces" ${myName ? "hidden" : ""}>${AVATARS.map((a) => `<button type="button" class="face" data-av="${a}" aria-label="${a}" aria-pressed="${a === myAvatar}">${avatarHtml(a)}</button>`).join("")}</div>
      ${code ? `<button class="btn gold wide" data-go="link">${t("joinTable")} ${esc(code)}</button>` : ""}
      <div class="tiles"><button class="tile orange" data-go="create"><b>${t("friends")}</b><span>${t("friendsD")}</span><i class="duo">${avatarHtml("🐰")}${avatarHtml("🦊")}</i></button>
        <button class="tile blue" data-go="practice"><b>${t("practice")}</b><span>${t("practiceD")}</span>${prop(1, "cup")}</button></div>
      ${code ? "" : `<div class="join"><input id="cd" maxlength="4" placeholder="${t("joinD")}" aria-label="${t("code")}" autocapitalize="characters" autocomplete="off"><button class="btn gold" data-go="code">${t("join")}</button></div>`}
      <div class="links"><button type="button" data-rules>${t("rules")}</button><button type="button" data-lang>${t("other")}</button></div>
    </form>`;
  show("home");
  $("home").onclick = (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    if (b.dataset.av) {
      myAvatar = b.dataset.av;
      document.querySelectorAll("[data-av]").forEach((x) => x.setAttribute("aria-pressed", x === b));
      document.querySelector("[data-faces]").innerHTML = avatarHtml(myAvatar);
    } else if ("faces" in b.dataset) { $("faces").hidden = !$("faces").hidden;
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
function paintLobby() {
  const mini = $("lobby").querySelector(".mini-felt"), mw = mini.clientWidth, mh = mini.clientHeight, mu = mh / 50;
  mini.classList.toggle("lit", paintTable(mini, { w: mw, h: mh, u: mu, centre: [mw / mu / 2, 22], axes: [mw / mu / 2 - 9, 14], lamp: [mw / mu / 2, 16], rail: 5.5, oval: 1 }));
}
function lobby() {
  const host = S.seats.find((s) => s?.host)?.name || "";
  const seat = (s, i) => {
    const face = s ? `<div class="face ${i % 2 ? "" : "us"} ${s.online ? "" : "off"}">${avatarHtml(s.avatar)}${s.host ? '<span class="crown">♛</span>' : ""}</div><div class="name">${esc(s.name)}</div>`
      : `<button class="face empty ${i % 2 ? "" : "us"}" data-act="sit" data-seat="${i}" aria-label="${t("sit")}">+</button>`;
    const b = [];
    if (i !== S.you && (!s || s.bot)) b.push(`<button class="chip" data-act="sit" data-seat="${i}">${t("sit")}</button>`);
    if (S.host && !s) b.push(`<button class="chip" data-act="addbot" data-seat="${i}">${t("bot")}</button>`);
    if (S.host && s && i !== S.you) b.push(`<button class="chip" data-act="kick" data-seat="${i}">${t("remove")}</button>`);
    return `<div class="place s${i}">${face}<div class="chips">${b.join("")}</div></div>`;
  };
  const full = S.seats.every(Boolean);
  $("lobby").innerHTML = `
    <div class="code"><small>${t("table")}</small><b>${S.code}</b><button class="btn gold" data-share>${t("share")}</button></div>
    <div class="square"><canvas class="mini-felt"></canvas>${S.seats.map(seat).join("")}</div>
    <div class="panel bar"><small>${t("partners")}${S.watching.length ? ` · ${t("watching")}: ${S.watching.map(esc).join(", ")}` : ""}</small>
    ${S.host ? `<div class="row"><label>${t("timer")} <select id="tm">${[0, 20, 30, 60].map((n) => `<option value="${n}" ${n === S.timer ? "selected" : ""}>${n ? t("sec", { n }) : t("off")}</option>`).join("")}</select></label>
      ${full ? "" : `<button class="btn blue" data-act="fill">${t("fill")}</button>`}<button class="btn gold" data-act="start" ${full ? "" : "disabled"}>${t("start")}</button></div>` : `<div>${t("waitHost", { n: esc(host) })}</div>`}
    <div class="links"><button data-rules>${t("rules")}</button><button data-lang>${t("other")}</button><button data-leave>${t("leave")}</button></div></div>`;
  show("lobby");
  paintLobby();
  if ($("tm")) $("tm").onchange = (e) => act("timer", { value: +e.target.value });
  $("lobby").onclick = (e) => {
    const d = e.target.closest("button")?.dataset;
    if (!d) return;
    if (d.act) act(d.act, d.seat ? { seat: +d.seat } : {});
    else if ("share" in d) share();
    else if ("rules" in d) rules();
    else if ("lang" in d) switchLang();
    else if ("leave" in d) leave();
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
  rules: '<svg viewBox="0 0 24 24"><path d="M6 3h9l4 4v14H6zM15 3v4h4M9 12h7M9 16h7"/></svg>',
  chat: '<svg viewBox="0 0 24 24"><path d="M4 5h16v11H11l-5 4v-4H4z"/></svg>',
  sound: '<svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9zM16.5 9a4 4 0 0 1 0 6M19 6.5a8 8 0 0 1 0 11"/></svg>',
  mute: '<svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9zM17 9l5 6M22 9l-5 6"/></svg>',
  flush: '<svg viewBox="0 0 24 24"><path d="M5 6l6-2 5 14-6 2zM12 4l6 1-2 9"/></svg>',
  reset: '<svg viewBox="0 0 24 24"><path d="M5 5v5h5M5.500 10a7 7 0 1 1-.5 4"/></svg>',
  bolt: '<svg viewBox="0 0 24 24"><path d="M13 3L5 14h6l-1 7 8-11h-6z"/></svg>',
  menu: '<svg viewBox="0 0 24 24"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
};
function waitingOn(i) {
  return S.phase === "play" ? S.turn === i : S.phase === "tribute" && S.tribute.some((x) => x.taker === i && x.back == null);
}
function seatHtml(i) {
  const s = S.seats[i], p = pos(i), turn = waitingOn(i), us = i % 2 === base() % 2;
  const role = S.you == null ? "" : `<span class="role">${p === 0 ? "" : t(us ? "partner" : "rival")}</span>`;
  const n = Math.min(s.count || 7, 7), held = p && !s.place ? `<div class="held">${[...Array(n)].map((_, k) => `<i class="back" style="rotate:${(k - (n - 1) / 2) * 13}deg"></i>`).join("")}</div>` : "";
  return `<div class="seat p${p} ${turn ? "turn" : ""}" data-s="${i}">${held}<div class="face ${us ? "us" : ""} ${s.online ? "" : "off"}">${avatarHtml(s.avatar)}${p ? role : ""}
    ${s.auto ? '<span class="robot">AUTO</span>' : ""}</div>
    <div class="plate"><span class="name">${esc(s.name)}</span>${s.place ? `<span class="badge place${s.place}">${TEXT[lang].places[s.place - 1]}</span>` : s.count && s.count <= 10 && p ? `<span class="left">${t("left", { n: s.count })}</span>` : ""}</div></div>`;
}
function draw() {
  const u = ours(0) ? 0 : 1, th = 1 - u;
  const lv = (team, c) => `<div class="lv ${c} ${S.declarer === team ? "on" : ""}"><span>${teamName(team)}</span><b>${rankName(S.levels[team])}</b></div>`;
  put("score", `<button data-t="menu" aria-label="${t("menu")}" title="${t("menu")}">${ICON.menu}</button>${lv(u, "u")}${lv(th, "t")}<button data-t="count" aria-label="${t("count")}" title="${t("count")}" aria-pressed="${showCounter}">${ICON.count}</button>`);
  put("tools", `<button data-t="rules" aria-label="${t("rules")}" title="${t("rules")}">${ICON.rules}</button><button data-t="sound" aria-label="${t("sound")}" title="${t("sound")}">${soundOn ? ICON.sound : ICON.mute}</button>`);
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

/* -------------------------------------------------------- cards in motion */
const still = matchMedia("(prefers-reduced-motion: reduce)");
let moving = false;                 // true while drawing a change that should be animated
/* Middle of an element in the table's own coordinates, also when it is turned. */
function spot(el) {
  const r = el.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
  return $("table").classList.contains("turned") ? [y, innerWidth - x] : [x, y];
}
const deck = () => [$("table").clientWidth / 2, $("table").clientHeight * .34];
const seatSpot = (p) => { const el = document.querySelector(p ? `.seat.p${p} .face` : "#mid .seat .face"); return el ? spot(el) : deck(); };
/* A hand moving a card: a soft start, then a long settle. */
const GLIDE = "cubic-bezier(.32, .06, .18, 1)";
/* Move elements from where they were to where they now lie. Each job is
   { el, from: [x, y], size, turn, at, delay }. Every position is read before
   anything moves, so the browser lays the page out once. */
function glide(jobs, ms) {
  const rest = jobs.map((j) => spot(j.el));
  jobs.forEach(({ el, from, size = 1, turn = 0, at: [ax, ay] = [0, 0], delay = 0, fade }, i) => {
    const [x, y] = rest[i], first = { offset: 0, translate: `${ax + from[0] - x}px ${ay + from[1] - y}px`, rotate: turn + "deg", scale: String(size) };
    el.animate([first, { offset: 1, translate: `${ax}px ${ay}px`, rotate: el.style.rotate || "0deg", scale: "1" }], { duration: ms, delay, easing: GLIDE, fill: "backwards" });
    if (fade) el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 110, delay, fill: "backwards" });
  });
}
/* A loose card that travels between two points and disappears. */
function send(html, from, to, { delay = 0, ms = 460, turn = 0, size = 1, end = size } = {}) {
  const d = document.createElement("div");
  d.innerHTML = html;
  const n = d.firstChild;
  n.classList.add("loose");
  $("fx").append(n);
  const w = n.offsetWidth / 2, h = n.offsetHeight / 2, at = ([x, y]) => `${x - w}px ${y - h}px`;
  n.animate([{ translate: at(from), rotate: "0deg", scale: String(size) }, { translate: at(to), rotate: turn + "deg", scale: String(end) }], { duration: ms, delay, easing: GLIDE, fill: "both" });
  n.animate([{ opacity: 0 }, { opacity: 1, offset: .08 }, { opacity: 1, offset: .8 }, { opacity: 0 }], { duration: ms, delay, fill: "both" });
  setTimeout(() => n.remove(), delay + ms + 40);       // a timer, so a paused screen leaves nothing behind
}
const BACK = '<div class="card"><i class="back"></i></div>';
function dealOut() {
  const from = deck(), step = 30, fly = 440, cards = [...document.querySelectorAll("#hand .card")];
  const pile = document.createElement("div");
  pile.className = "pile"; pile.innerHTML = BACK.repeat(6);
  $("fx").append(pile);
  pile.animate([{ opacity: 0, scale: ".9" }, { opacity: 1, scale: "1", offset: .1 }, { opacity: 1, offset: .88 }, { opacity: 0 }], { duration: step * 27 + 260, fill: "both" });
  setTimeout(() => pile.remove(), step * 27 + 300);
  glide(cards.map((el, i) => {
    const [ax, ay = 0] = el.style.translate.split(" ").map(parseFloat);
    return { el, from, at: [ax, ay], delay: 120 + i * step, size: .7, turn: (i % 5 - 2) * 4 };
  }), fly);
  cards.forEach((el, i) => {                             // face down until it lands, then turned over
    const back = document.createElement("i"), land = 120 + i * step + fly - 60;
    back.className = "back"; el.append(back);
    setTimeout(() => el.animate([{ scale: "1 1", easing: "ease-in" }, { scale: ".02 1", offset: .5, easing: "ease-out" }, { scale: "1 1" }], { duration: 260 }), land);
    setTimeout(() => back.remove(), land + 130);
  });
  for (let p = 1; p < 4; p++) for (let i = 0; i < 9; i++) send(BACK, from, seatSpot(p), { delay: 120 + (i * 3 + p) * step, turn: (p === 2 ? 0 : 90) + (i % 3 - 1) * 6, size: .8, end: .5 });
}

const playKey = {}, CLOCK = `<span class="clock">${prop(2)}<b></b></span>`;
function drawPlays() {
  const mineHidden = S.phase === "play" && S.turn === S.you;
  for (let p = 0; p < 4; p++) {
    let el = document.querySelector(".play" + p);
    if (!el) { el = document.createElement("div"); el.className = "play" + p; $("plays").append(el); }
    const x = S.table[(base() + p) % 4];
    const seat = (base() + p) % 4, wait = p && S.phase === "play" && S.turn === seat, clock = wait && S.timer && !S.seats[seat].bot && !S.seats[seat].auto;
    const key = wait ? (clock ? "clock" : "dots") : !x || S.phase === "tribute" || (p === 0 && mineHidden) ? "" : JSON.stringify([x, S.level, lang]);
    if (playKey[p] === key) continue;
    playKey[p] = key;
    if (moving && el.querySelector(".card")) {           // the old trick slides away
      const g = el.cloneNode(true);
      $("plays").append(g);
      g.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 240, easing: "ease-out", fill: "forwards" });
      setTimeout(() => g.remove(), 260);
    }
    el.innerHTML = !key ? "" : wait ? (clock ? CLOCK : '<span class="dots"><i></i><i></i><i></i></span>') : x === "pass" ? `<span class="passed">${t("passed")}</span>` : x.cards.map((c) => cardHtml(c, x.wild[c])).join("");
    el.classList.toggle("many", el.children.length > 6);
    if (!key || wait || x === "pass") { el.firstChild?.classList.add("in"); continue; }
    const cards = [...el.children], mine = p === 0 ? x.cards.map((c) => document.querySelector(`#hand [data-c="${c}"]`)) : [];
    cards.forEach((n, i) => { n.style.rotate = ((x.cards[i] * 37 + S.hand_no * 11) % 9 - 4) * .3 + "deg"; });
    if (!moving) continue;
    // Mine leave their places in the hand together and close up on the way. Others
    // come out of the player's hand as one packet that fans open as it lands.
    const out = p ? seatSpot(p) : null, grow = mine[0] ? mine[0].offsetWidth / cards[0].offsetWidth : 1;
    glide(cards.map((n, i) => (mine[i] ? { el: n, from: spot(mine[i]), size: grow, delay: Math.min(i, 7) * 8 }
      : { el: n, from: out || seatSpot(0), size: .55, turn: (i - (cards.length - 1) / 2) * 3, delay: Math.min(i, 7) * 10, fade: true })), mine[0] ? 420 : 460);
  }
}
function drawCentre() {
  let h = "";
  if (S.phase === "tribute") {
    h = `<div class="swap"><div class="lines">${S.tribute.map((x) => `<div class="line">${t("gives", { a: who(x.giver), b: who(x.taker) })} ${cardHtml(x.card)}${x.back == null ? "" : `${t("returns")} ${cardHtml(x.back)}`}</div>`).join("")}</div>
      <div>${S.returns?.length ? t("pick") : t("waitReturn")}</div></div>`;
  }
  put("centre", h);
}
function drawMid() {
  const mine = S.you != null, myTurn = mine && S.phase === "play" && S.turn === S.you, me = mine && S.seats[S.you];
  const clock = S.timer && !me?.auto ? CLOCK : "";
  const b = (a, cls, text, off) => `<button class="btn ${cls}" data-a="${a}" ${off ? "disabled" : ""}>${text}</button>`;
  let acts = "";
  if (mine && me.auto && !me.place) acts = `<span class="say">${t("auto")}</span>${b("back", "gold", t("back"))}`;
  else if (S.phase === "tribute" && S.returns?.length) acts = clock + b("giveback", "gold", t("giveback"), selected.size !== 1);
  else if (myTurn && !S.can) acts = `${clock}<span class="say">${t("cant")}</span>${b("pass", "gold", t("pass"))}`;
  else if (myTurn) acts = `${S.lead ? "" : b("pass", "dark", t("pass"))}${clock}${b("hint", "blue", t("hint"))}${b("play", "gold", t("play"), !selected.size)}`;
  else if (S.result && !$("modal").dataset.kind) acts = b("result", "gold", t(S.result.won ? "again" : "next"));
  put("acts", acts);
  const canSort = mine && S.hand.length > 1 && !S.result;
  const pill = (a, icon, text, off, cls = "") => `<button class="pill ${cls}" data-a="${a}" ${off ? "disabled" : ""}>${icon}<span>${text}</span></button>`;
  const sort = canSort ? pill("flush", ICON.flush, t("sf")) + pill("reset", ICON.reset, t("reset"), !stacks.length) + pill("group", ICON.bolt, t(selected.size ? "group" : "arrange"), false, "main") : "";
  if (put("mid", `${seatHtml(base())}<div class="sort">${sort}${pill("chat", ICON.chat, t("chat"), false)}</div>`)) bubbles.forEach(drawBubble);
  tickClock();
}

/* The hand: one column per rank, or one per combination once arranged. */
function columns(cards) {
  const have = new Set(cards);
  const own = stacks.map((g) => ({ ...g, cards: g.cards.filter((c) => have.has(c)) })).filter((g) => g.cards.length);
  const used = new Set(own.flatMap((g) => g.cards)), cols = new Map();
  for (const c of cards) {
    if (used.has(c)) continue;
    const r = rankOf(c);
    if (!cols.has(r)) cols.set(r, { cards: [] });
    cols.get(r).cards.push(c);
  }
  return [...own, ...cols.values()].map((g) => ({ ...g, tag: tagOf(g) }));
}
function tagOf(g) {
  const n = g.cards.length, whole = !g.size || g.size === n;
  if (g.type && whole) return tagText(g.type, n);
  const same = n >= 4 && g.cards.every((c) => rankOf(c) === rankOf(g.cards[0])) && rankOf(g.cards[0]) < 16;
  return same ? tagText("bomb", n) : "";
}
/* After a play or a tribute, does the arrangement need working out again? */
function stale() {
  const have = new Set(S.hand), placed = new Set(stacks.flatMap((g) => g.cards));
  return S.hand.length > 0 && !S.result && S.you != null && (S.hand.some((c) => !placed.has(c)) ||
    stacks.some((g) => { const n = g.cards.filter((c) => have.has(c)).length; return n && n < g.cards.length; }));
}
async function arrange() {
  if (arranging) return;
  arranging = true;
  const hand = S.hand, r = await act("arrange");
  arranging = false;
  if (!r || !S?.hand) return;
  if (S.hand.join() !== hand.join()) return arrange();     // cards changed meanwhile
  const down = (type) => ["straight", "sf", "tube", "plate"].includes(type);
  stacks = r.moves.map((m) => ({ type: m.type, size: m.cards.length, cards: down(m.type) ? m.cards.slice().reverse() : m.cards }));
  arranged = true; store.set("arranged", "1");
  saveStacks(); drawHand(); drawMid();
}
function drawHand() {
  const cards = S.mate || S.hand, el = $("hand"), look = !!S.mate;
  el.classList.toggle("look", look);
  for (const c of selected) if (!S.hand.includes(c)) selected.delete(c);
  const W = el.clientWidth, H = el.clientHeight, cols = columns(cards), n = cols.length;
  const tall = Math.max(1, ...cols.map((g) => g.cards.length));
  const cw = Math.min(U * 15.5, Math.max(U * 10.5, H / (1.36 + .43 * (tall - 1))), W / (n * .86 + .14)), step = Math.min(cw * .985, (W - cw) / Math.max(1, n - 1));
  const x0 = (W - cw - step * (n - 1)) / 2, bottom = H - cw * 1.36;
  const old = new Map([...el.querySelectorAll(".card")].map((x) => [+x.dataset.c, x]));
  let z = 0;
  cols.forEach((col, i) => {
    const dy = Math.min(cw * .5, bottom / Math.max(1, col.cards.length - 1));
    col.cards.forEach((c, j) => {
      const sig = S.level + lang, last = j === col.cards.length - 1;
      let x = old.get(c);
      old.delete(c);
      if (!x || x.dataset.sig !== sig) {
        x?.remove();
        const w = document.createElement("div");
        w.innerHTML = cardHtml(c, null, `data-c="${c}" data-sig="${sig}"`);
        x = w.firstChild;
        el.append(x);
      }
      const tag = !last ? "" : col.tag || (isWild(c) ? t("wildTag") : "");
      let g = x.querySelector(".tag");
      if (!tag) g?.remove();
      else {
        if (!g) { g = document.createElement("span"); x.append(g); }
        g.className = "tag" + (col.tag ? "" : " hot") + (lang === "en" && tag.length > 6 ? " long" : ""); g.textContent = tag;
      }
      const was = parseFloat(x.style.getPropertyValue("--cw"));
      if (moving && was && Math.abs(was - cw) > .5) x.animate([{ scale: String(was / cw), transformOrigin: "0 0" }, { scale: "1", transformOrigin: "0 0" }], { duration: 420, easing: GLIDE });
      x.style.setProperty("--cw", cw + "px");
      x.style.zIndex = ++z;
      x.style.translate = `${x0 + i * step}px ${bottom - dy * (col.cards.length - 1 - j)}px`;
      x.classList.toggle("on", selected.has(c));
      x.classList.toggle("no", S.phase === "tribute" && !!S.returns?.length && !S.returns.includes(c));
    });
  });
  old.forEach((x) => x.remove());
  let cap = el.querySelector(".cap");
  if (look && !cap) { cap = document.createElement("div"); cap.className = "cap say"; el.append(cap); }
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
/* A tap picks a whole arranged group first, then narrows to one card. */
function tap(c) {
  const g = arranged && S.phase === "play" ? stacks.find((x) => x.type && x.cards.includes(c)) : null;
  const group = g ? g.cards.filter((x) => S.hand.includes(x)) : [];
  if (group.length > 1) {
    const on = group.filter((x) => selected.has(x)).length;
    if (on === 0) group.forEach((x) => selected.add(x));
    else if (on === group.length) group.forEach((x) => x !== c && selected.delete(x));
    else if (selected.has(c)) selected.delete(c);
    else selected.add(c);
    sfx("tap"); drawHand(); drawMid();
  } else pick(c);
}
$("hand").addEventListener("pointerdown", (e) => {
  if (!S || S.mate || S.you == null || S.result) return;
  const c = cardAt(e);
  if (c == null) { selected.clear(); drawHand(); drawMid(); return; }
  drag = { on: !selected.has(c), seen: new Set(), from: c, moved: false };
});
addEventListener("pointermove", (e) => {
  if (!drag || !S || S.phase === "tribute") return;
  const c = cardAt(e);
  if (!drag.moved && (c === drag.from || c == null)) return;
  if (!drag.moved) { drag.moved = true; pick(drag.from); }
  pick(c);
});
addEventListener("pointerup", () => { if (drag && !drag.moved && S?.hand?.includes(drag.from)) tap(drag.from); drag = null; });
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
    modal("choose", `<h2>${t("which")}</h2><div class="row">${r.options.map((o) => `<button class="btn gold" data-as="${o}">${t(o)}: ${t(o + "D")}</button>`).join("")}</div>`);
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
    if (!selected.size) return arrange();
    const v = (c) => (rankOf(c) === S.level ? 15 : rankOf(c)), sel = [...selected].sort((a, b) => v(b) - v(a));
    stacks = stacks.map((g) => ({ ...g, cards: g.cards.filter((c) => !selected.has(c)) })).filter((g) => g.cards.length);
    stacks.unshift({ cards: sel });
    arranged = false; store.set("arranged", "0");
    saveStacks(); select([]);
  },
  reset() { stacks = []; arranged = false; store.set("arranged", "0"); saveStacks(); select([]); },
  chat: () => chat(),
};
const saveStacks = () => store.set("stacks", JSON.stringify({ key: room + handNo, stacks }));
$("mid").onclick = $("acts").onclick = (e) => { const a = e.target.closest("[data-a]"); if (a && !a.disabled) actions[a.dataset.a](); };
$("tools").onclick = $("score").onclick = (e) => {
  const k = e.target.closest("button")?.dataset.t;
  if (k === "count") { showCounter = !showCounter; store.set("counter", showCounter ? "1" : "0"); draw(); }
  if (k === "sound") { soundOn = !soundOn; store.set("sound", soundOn ? "1" : "0"); draw(); }
  if (k === "rules") rules();
  if (k === "menu") menu();
};
$("seats").onclick = (e) => {
  const i = +e.target.closest(".seat")?.dataset.s;
  if (S.you == null && S.seats[i]?.bot) modal("seat", `<h2>${who(i)}</h2><button class="btn gold" data-take="${i}">${t("takeSeat")}</button><button class="btn soft" data-x>${t("close")}</button>`);
};
addEventListener("keydown", (e) => {
  if (e.key === "Escape" && $("modal").dataset.kind && $("modal").dataset.kind !== "result") return closeModal();
  if (!S || $("table").hidden || $("modal").dataset.kind || e.target.matches("input,button") && e.key === "Enter") return;
  const k = e.key.toLowerCase(), b = (a) => document.querySelector(`#acts [data-a=${a}]:not(:disabled), #mid [data-a=${a}]:not(:disabled)`)?.click();
  if (k === "enter") b(S.phase === "tribute" ? "giveback" : "play");
  if (k === "p") b("pass");
  if (k === "h") b("hint");
  if (k === "g") b("group");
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
  if (d.m === "leave") leave();
};
const rules = () => modal("rules", `<h2>${t("rules")}</h2>${RULES[lang]}<button class="btn gold" data-x>${t("close")}</button>`);
function chat() {
  modal("chat", `<h2>${t("chat")}</h2><div class="phrases">${TEXT[lang].phrases.map((p, i) => `<button data-phrase="${i}">${p}</button>`).join("")}</div>
    <form><input maxlength="80" placeholder="${t("say")}" aria-label="${t("say")}"><button class="btn gold">${t("send")}</button></form><button class="btn soft" data-x>${t("close")}</button>`);
  $("modal").querySelector("form").onsubmit = (e) => {
    e.preventDefault();
    const text = e.target.querySelector("input").value.trim();
    if (text) act("chat", { text });
    closeModal();
  };
}
const menu = () => modal("menu", `<h2>${t("table")} ${S.code}</h2><button class="btn gold" data-m="share">${t("share")}</button><button class="btn soft" data-m="rules">${t("rules")}</button><button class="btn soft" data-m="lang">${t("other")}</button>
  ${S.host ? `<button class="btn soft" data-m="lobby">${t("endGame")}</button>` : ""}<button class="btn soft" data-m="leave">${t("quit")}</button><p>${S.you == null ? "" : t("quitAsk")}</p><button class="btn blue" data-x>${t("close")}</button>`);
function result() {
  const r = S.result;
  const title = r.won ? `${prop(1, "prize")}<h2 class="win">${S.you == null ? t("won", { a: teamName(r.team) }) : t(ours(r.team) ? "weMatch" : "theyMatch")}</h2>` : `<h2>${S.you == null ? t("handWon", { a: teamName(r.team) }) : t(ours(r.team) ? "weWin" : "theyWin")}</h2>`;
  const a = r.before[r.team], b = r.after[r.team];
  const note = r.won ? "" : `<p style="text-align:center">${a === 14 && b === 14 ? t("aceMiss") : a === b || r.dropped === r.team ? "" : t("up", { n: b - a, a: rankName(a), b: rankName(b) })}${r.dropped == null ? "" : `<br>${t("dropped", { a: teamName(r.dropped) })}`}</p>`;
  const rows = r.order.map((s, i) => `<div class="${s % 2 === base() % 2 ? "" : "t"}"><b>${TEXT[lang].places[i]}</b><span class="face ${s % 2 === base() % 2 ? "us" : ""}">${avatarHtml(S.seats[s].avatar)}</span><span>${who(s)}</span><span>${S.seats[s].ready ? "✓" : r.hands[s] ? t("left", { n: r.hands[s].length }) : ""}</span></div>`).join("");
  const mine = S.you != null && S.seats[S.you];
  const go = r.won ? (S.host ? `<button class="btn gold" data-m="lobby">${t("again")}</button>` : `<p>${t("waitLobby")}</p>`)
    : !mine ? "" : mine.ready ? `<button class="btn gold" disabled>${t("waiting")}</button>` : `<button class="btn gold" data-m="ready">${t("next")}</button>`;
  modal("result", `${title}${note}<div class="rank">${rows}</div><div class="row">${go}<button class="btn soft" data-x>${t("stay")}</button></div>`);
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
/* A cartoon bomb: lobbed from the player's seat, it bounces, swells and pops. */
const LOB = 620;
function bombs(seat, word) {
  const boom = () => {
    flash(`<div class="boom"><i class="star"></i><i class="star two"></i><i class="ring"></i><i class="blast"></i><b>${[...word].map((c, i) => `<span data-w="${c}" style="--i:${i}">${c === " " ? "&nbsp;" : c}</span>`).join("")}</b></div>`, 1700);
    sfx("bomb");
    if (still.matches) return;
    $("table").classList.add("shake"); setTimeout(() => $("table").classList.remove("shake"), 420);
  };
  if (still.matches || document.hidden) return boom();
  const [x0, y0] = seatSpot(pos(seat)), x1 = $("table").clientWidth / 2, y1 = $("table").clientHeight * .44, up = Math.min(y0, y1) - U * 16, half = LOB * .74;
  const d = document.createElement("div");
  d.className = "lob"; d.innerHTML = `<i class="shade"></i><div>${prop(4)}<i class="spark"></i></div>`;
  $("fx").append(d);
  const ball = d.lastChild, shade = d.firstChild, by = (n, k, ms, delay = 0, easing = "linear") => n.animate(k, { duration: ms, delay, easing, fill: "both" });
  by(d, [{ translate: `${x0}px 0` }, { translate: `${x1}px 0` }], half);
  // Height: up slowing down, down speeding up, then one small hop and a swell.
  ball.animate([
    { translate: `0 ${y0}px`, scale: ".35", rotate: x0 > x1 ? "200deg" : "-200deg", easing: "cubic-bezier(.2, .7, .5, 1)" },
    { translate: `0 ${up}px`, scale: ".95", offset: .34, easing: "cubic-bezier(.5, 0, .85, .4)" },
    { translate: `0 ${y1}px`, scale: "1 1", rotate: "0deg", offset: .72, easing: "ease-out" },
    { translate: `0 ${y1 + U}px`, scale: "1.28 .74", rotate: "0deg", offset: .79, easing: "ease-out" },
    { translate: `0 ${y1 - U * 2.5}px`, scale: ".9 1.14", rotate: "0deg", offset: .89, easing: "ease-in" },
    { translate: `0 ${y1}px`, scale: "1.42", rotate: "0deg" }], { duration: LOB, fill: "both" });
  by(shade, [{ translate: `0 ${y1}px`, opacity: 0, scale: ".3" }, { translate: `0 ${y1}px`, opacity: 1, scale: "1" }], half, 0, "ease-in");
  sfx("lob");
  setTimeout(() => { d.remove(); boom(); }, LOB);
}
function riches() {                 // a won match rains coins, in front of the result
  const d = document.createElement("div");
  d.className = "riches";
  d.innerHTML = [...Array(28)].map((_, i) => `<i class="prop" style="background-position:75% 0;left:${(i * 37) % 97}%;width:${5 + (i * 7) % 6}vmin;animation-delay:${(i * 113) % 1500}ms"></i>`).join("");
  document.body.append(d);
  setTimeout(() => d.remove(), 4200);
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
    sfx("play");
    if (big) bombs(e.seat, t(big));
  }
  if (e.kind === "pass") sfx("pass");
  if (e.kind === "finish") { note(`${who(e.seat)}: ${TEXT[lang].places[e.place - 1]}`); sfx("finish"); }
  if (e.kind === "first") note(t("first", { a: who(e.seat) }));
  if (e.kind === "inherit") note(t("inherit", { a: who(e.seat) }));
  if (e.kind === "resist") note(t("resist"));
  if (e.kind === "takeover") note(t("takeover", { a: who(e.seat) }));
  if (e.kind === "deal") sfx("deal");
  if ((e.kind === "tribute" || e.kind === "giveback") && !still.matches) { send(cardHtml(e.card), seatSpot(pos(e.from)), seatSpot(pos(e.to)), { ms: 950, size: 1, end: 1 }); sfx("play"); }
  if (e.kind === "handover" && e.won && (S.you == null || ours(e.team)) && !still.matches) setTimeout(riches, 900);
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
      lob: () => { tone(980, 0, .5, .05, "sine", 260); tone(150, .45, .1, .2, "triangle", 90); },
      tap: () => noise(0, .03, .15, 3000), play: () => noise(0, .09, .4, 2200), pass: () => tone(260, 0, .12, .06, "sine", 190),
      deal: () => { for (let i = 0; i < 27; i++) noise(.16 + i * .034, .035, .13, 2400 + (i * 317) % 900); }, turn: () => { tone(660, 0, .14); tone(880, .11, .2); },
      bomb: () => { noise(0, .7, .9, 700); tone(130, 0, .5, .4, "triangle", 38); }, finish: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, i * .09, .22)),
    })[kind]();
  } catch { /* no audio available */ }
}
function tickClock() {
  if (!S || S.left == null) return;
  const n = Math.max(0, Math.min(S.timer, Math.ceil((clockEnd - Date.now()) / 1000)));
  document.querySelectorAll(".clock").forEach((c) => { c.lastChild.textContent = n; c.classList.toggle("low", n <= 5); });
}
setInterval(tickClock, 250);

/* Phones held upright get the table turned sideways, like the mini program. */
let U = 4;
function resize() {
  const tb = $("table"), w = innerWidth, h = innerHeight, turned = !tb.hidden && w < h && w < 700 && navigator.maxTouchPoints > 0;
  const W = turned ? h : w, H = turned ? w : h;
  U = Math.min(H / 100, W / 178);
  tb.style.width = W + "px"; tb.style.height = H + "px";
  tb.style.setProperty("--u", U + "px");
  tb.style.setProperty("--hand", Math.min(H * .41, U * 50) + "px");
  tb.style.transform = turned ? `translateX(${w}px) rotate(90deg)` : "";
  tb.classList.toggle("turned", turned);
  document.body.classList.toggle("turned", turned);
  if (!$("lobby").hidden && S) paintLobby();
  if (tb.hidden) return;
  const cloth = $("cloth"), w0 = W / U, h0 = H / U;
  clearTimeout(resize.timer);
  const paint = () => {
    const ok = paintTable(cloth, { w: W, h: H, u: U, centre: [w0 / 2, h0 - 54.5], axes: [w0 * .62, 42], lamp: [w0 / 2, h0 * .36], rail: 7.4, emblem: [w0 / 2, h0 * .36, 17] });
    cloth.hidden = !ok; $("felt").hidden = ok;
  };
  cloth.dataset.key ? (resize.timer = setTimeout(paint, 120)) : paint();
  if (S?.hand) drawHand();
}
addEventListener("resize", resize);
new Image().src = "/blast.webp";                          // ready before the first bomb

/* ------------------------------------------------------------------ start */
document.documentElement.lang = lang;
(function start() {
  const code = (new URLSearchParams(location.search).get("room") || "").toUpperCase();
  home();
  if (code && code === store.get("room", "") && myName) enter(code).catch(() => { room = null; store.set("room", ""); });
})();
