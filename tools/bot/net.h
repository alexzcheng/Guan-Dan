/* What the network sees, and the network itself. Mirrored in bot.py. */
#include "gd.h"
#ifndef H1
#define H1 128
#endif
#ifndef H2
#define H2 64
#endif
enum { S_LEVEL = 0, S_UNSEEN = 13, S_ULEVEL = 78, S_UTOP = 83, S_COUNTS = 89, S_REL = 134, S_TYPE = 138, S_KEY = 148, S_SIZE = 164,
       S_OUT = 168, S_LED = 173, S_BOMBS = 194, S_END = 198,
       A_HAND = 198, A_LEVEL = 263, A_TOP = 267, A_LEFT = 273, A_TYPE = 301, A_KEY = 312, A_SIZE = 328, A_WILD = 332,
       A_TURNS = 334, A_GROUPS = 349, A_COST = 395, A_SURE = 419, A_LOSE = 424, A_UNBEAT = 433, A_TOPBOMB = 434, A_HIGHER = 435, NF = 439 };

typedef struct {
  Hand hand[4]; int lv, turn, owner, has; Combo cur; int out[4], nout; int8_t gone[18]; int gonew; int8_t led[4];
} Game;
typedef struct { int8_t cn[18]; int w; } Unseen;

static int bucket(int n) { return n <= 10 ? n : n <= 13 ? 11 : n <= 17 ? 12 : n <= 22 ? 13 : 14; }
static Unseen unseen(const Game *g, int p) {
  Unseen u; u.w = 2 - g->gonew;
  for (int r = 2; r < 18; r++) u.cn[r] = (r >= SMALLJ ? 2 : r == 15 ? 0 : r == g->lv ? 6 : 8) - g->gone[r];
  for (int i = 0; i < g->hand[p].n; i++) { int c = g->hand[p].c[i]; if (wild(c, g->lv)) u.w--; else u.cn[RK[c]]--; }
  return u;
}
/* Could the cards still out hold something of the same type that is higher? */
static int beatable(int type, int key, const Unseen *u, int lv) {
  if (type == SINGLE) { if (key < 15 && u->w) return 1; for (int r = 2; r < 18; r++) if (u->cn[r] && val(r, lv) > key) return 1; return 0; }
  if (type == PAIR) { if (key < 15 && (u->w == 2)) return 1; for (int r = 2; r < 18; r++) if (val(r, lv) > key && u->cn[r] && u->cn[r] + (r < SMALLJ ? u->w : 0) >= 2) return 1; return 0; }
  if (type == TRIPLE || type == FULL) { for (int r = 2; r < 15; r++) if (val(r, lv) > key && u->cn[r] + u->w >= 3) return 1; return 0; }
  int len = type == STRAIGHT ? 5 : type == TUBE ? 3 : 2, each = type == STRAIGHT ? 1 : type == TUBE ? 2 : 3;
  for (int top = key + 1; top < 15; top++) { int need = 0; for (int r = top - len + 1; r <= top; r++) { int k = u->cn[nat(r)]; if (k < each) need += each - k; } if (need <= u->w) return 1; }
  return 0;
}
static int bigger_bomb(const Combo *c, const Unseen *u, int lv) {
  if (c->type == JOKERS) return 0;
  if (u->cn[SMALLJ] == 2 && u->cn[BIGJ] == 2) return 1;
  for (int r = 2; r < 15; r++) { int n = u->cn[r] + u->w; if (n >= 4 && (2 * n > c->tier || (c->type == BOMB && 2 * n == c->tier && val(r, lv) > c->key))) return 1; }
  return 0;
}
static int higher(const Combo *c, const Unseen *u, int lv) {
  int n = 0; if (c->type > FULL) return 0;
  if (c->type == SINGLE) { for (int r = 2; r < 18; r++) if (val(r, lv) > c->key) n += u->cn[r]; return n + (c->key < 15 ? u->w : 0); }
  int k = c->type == PAIR ? 2 : 3; for (int r = 2; r < (k == 2 ? 18 : 15); r++) n += val(r, lv) > c->key && u->cn[r] >= k; return n;
}
#define THERMO(at, v, n) for (int _i = 0; _i < (n) && _i < (v); _i++) f[k++] = (at) + _i;

static int state_feats(const Game *g, int p, const Unseen *u, uint16_t *f) {
  int k = 0, lv = g->lv; f[k++] = S_LEVEL + lv - 2;
  static const int T[] = { 1, 2, 3, 4, 6 }, B[] = { 1, 2, 4, 7 }; int nb = 0;
  for (int r = 2; r < 15; r++) { for (int i = 0; i < 5 && u->cn[r] >= T[i]; i++) f[k++] = S_UNSEEN + 5 * (r - 2) + i; nb += u->cn[r] >= 4; }
  THERMO(S_ULEVEL, u->cn[lv], 5) THERMO(S_UTOP, u->w, 2) THERMO(S_UTOP + 2, u->cn[SMALLJ], 2) THERMO(S_UTOP + 4, u->cn[BIGJ], 2)
  for (int i = 1; i < 4; i++) f[k++] = S_COUNTS + 15 * (i - 1) + bucket(g->hand[(p + i) % 4].n);
  if (!g->has) f[k++] = S_REL;
  else {
    f[k++] = S_REL + (g->owner - p + 4) % 4; f[k++] = S_TYPE + g->cur.type;
    if (g->cur.type != JOKERS) f[k++] = S_KEY + g->cur.key - 2;
    if (g->cur.type == BOMB) f[k++] = S_SIZE + (g->cur.n > 7 ? 3 : g->cur.n - 4);
  }
  for (int i = 0; i < g->nout; i++) { int o = (g->out[i] - p + 4) % 4; f[k++] = S_OUT + (o == 2 ? (i ? 1 : 0) : o == 1 ? 2 : 3); if (!i && o != 2) f[k++] = S_OUT + 4; }
  for (int i = 1; i < 4; i++) { int t = g->led[(p + i) % 4]; if (t >= 0) f[k++] = S_LED + 7 * (i - 1) + t; }
  for (int i = 0; i < 4 && nb >= B[i]; i++) f[k++] = S_BOMBS + i;
  return k;
}
typedef struct { Set key; int lv; float cost; int8_t n, t[28], key_[28]; int8_t size[28]; } PlanSlot;
static __thread PlanSlot *pcache;
static const PlanSlot *summary(const Hand *h, int lv) {
  if (!pcache) pcache = calloc(1 << 13, sizeof *pcache);
  Set s = setof(h->c, h->n); uint64_t q = ((uint64_t)s ^ (uint64_t)(s >> 54) * 0x9E3779B97F4A7C15ULL) * 0xD6E8FEB86659FD93ULL + lv; PlanSlot *e = &pcache[(q ^ q >> 32) & 8191];
  if (e->key != s || e->lv != lv) { Combo g[28]; double c; e->key = s; e->lv = lv; e->n = groups(h, lv, g, &c); e->cost = c; for (int i = 0; i < e->n; i++) e->t[i] = g[i].type, e->key_[i] = g[i].key, e->size[i] = g[i].n; }
  return e;
}
/* The hand as it would be after the move, and the move itself (0 = pass). */
static int move_feats(const Game *g, const Hand *l, const Combo *m, const Unseen *u, uint16_t *f) {
  int k = 0, lv = g->lv, W = 0; int8_t cn[18] = {0};
  for (int i = 0; i < l->n; i++) if (wild(l->c[i], lv)) W++; else cn[RK[l->c[i]]]++;
  for (int r = 2; r < 15; r++) THERMO(A_HAND + 5 * (r - 2), cn[r], 5)
  THERMO(A_LEVEL, cn[lv], 4) THERMO(A_TOP, W, 2) THERMO(A_TOP + 2, cn[SMALLJ], 2) THERMO(A_TOP + 4, cn[BIGJ], 2)
  f[k++] = A_LEFT + l->n;
  if (!m) f[k++] = A_TYPE + 10;
  else {
    f[k++] = A_TYPE + m->type; if (m->type != JOKERS) f[k++] = A_KEY + m->key - 2;
    if (m->type == BOMB) f[k++] = A_SIZE + (m->n > 7 ? 3 : m->n - 4);
    THERMO(A_WILD, m->nw, 2)
    if (m->tier) { if (!bigger_bomb(m, u, lv)) f[k++] = A_TOPBOMB; }
    else { if (!beatable(m->type, m->key, u, lv)) f[k++] = A_UNBEAT; int n = higher(m, u, lv); static const int T[] = { 1, 2, 4, 8 }; for (int i = 0; i < 4 && n >= T[i]; i++) f[k++] = A_HIGHER + i; }
  }
  const PlanSlot *s = summary(l, lv); int q[18] = {0}, sure = 0, lose = 0;
  f[k++] = A_TURNS + (s->n > 14 ? 14 : s->n);
  for (int i = 0; i < s->n; i++) {
    int t = s->t[i], v = s->key_[i];
    if (t < BOMB) { if (beatable(t, v, u, lv)) lose++; else sure++; }
    q[t == SINGLE || t == PAIR ? 3 * t + (v <= 10 ? 0 : v < 15 ? 1 : 2) : t == TRIPLE || t == FULL ? 6 + (v >= 12) : t == BOMB ? (s->size[i] == 4 ? 12 : s->size[i] == 5 ? 13 : 15) : t == SF ? 14 : t == JOKERS ? 16 : 5 + t]++;
    if (t == FULL) q[8]++;
  }
  static const int N[] = { 5, 4, 3, 4, 3, 2, 3, 2, 3, 3, 2, 2, 3, 2, 2, 2, 1 }; int at = A_GROUPS;
  for (int i = 0; i < 17; i++) { THERMO(at, q[i], N[i]) at += N[i]; }
  int c = (int)floor((s->cost + 6) / .75); f[k++] = A_COST + (c < 0 ? 0 : c > 23 ? 23 : c);
  THERMO(A_SURE, sure, 5) f[k++] = A_LOSE + (lose > 8 ? 8 : lose);
  return k;
}

typedef struct { float w1[NF][H1], b1[H1], w2[H2][H1], b2[H2], w3[H2], b3; } Net;
#define PARAMS (sizeof(Net) / sizeof(float))
static float forward(const Net *n, const float *acc, float *h1, float *h2) {
  for (int i = 0; i < H1; i++) h1[i] = acc[i] > 0 ? acc[i] : 0;
  float o = n->b3;
  for (int j = 0; j < H2; j++) { float s = n->b2[j]; for (int i = 0; i < H1; i++) s += n->w2[j][i] * h1[i]; h2[j] = s > 0 ? s : 0; o += h2[j] * n->w3[j]; }
  return o;
}
static void gather(const Net *n, float *acc, const uint16_t *f, int k) { for (int i = 0; i < k; i++) { const float *w = n->w1[f[i]]; for (int j = 0; j < H1; j++) acc[j] += w[j]; } }

/* ------------------------------------------------------------------- a hand */
static void start(Game *g, Rng *r, int tribute) {
  uint8_t d[108]; for (int i = 0; i < 108; i++) d[i] = i; for (int i = 107; i; i--) { int j = below(r, i + 1); uint8_t t = d[i]; d[i] = d[j]; d[j] = t; }
  memset(g, 0, sizeof *g); g->lv = 2 + below(r, 13); memset(g->led, -1, 4);
  for (int s = 0; s < 4; s++) { g->hand[s].n = 27; for (int i = 0; i < 27; i++) g->hand[s].c[i] = d[s + 4 * i]; sort_hand(&g->hand[s], g->lv); }
  g->turn = below(r, 4); if (!tribute) return;
  int o[4] = { 0, 1, 2, 3 }; for (int i = 3; i; i--) { int j = below(r, i + 1), t = o[i]; o[i] = o[j]; o[j] = t; }
  int dbl = (o[0] - o[1]) % 2 == 0, giv[2] = { dbl ? o[2] : o[3], o[3] }, ng = dbl ? 2 : 1, bigs = 0, tak[2] = { o[0], o[1] }; uint8_t gift[2];
  for (int i = 0; i < ng; i++) { Hand *h = &g->hand[giv[i]]; int b = -1; for (int j = 0; j < h->n; j++) { bigs += RK[h->c[j]] == BIGJ; if (!wild(h->c[j], g->lv) && (b < 0 || val(RK[h->c[j]], g->lv) > val(RK[h->c[b]], g->lv))) b = j; } gift[i] = h->c[b]; }
  if (bigs == 2) { g->turn = o[0]; return; }
  if (dbl) { int a = val(RK[gift[0]], g->lv), b = val(RK[gift[1]], g->lv); int first = a == b ? (o[0] + 1) % 4 == giv[0] ? 0 : 1 : a > b ? 0 : 1; if (first) { int t = giv[0]; giv[0] = giv[1]; giv[1] = t; uint8_t c = gift[0]; gift[0] = gift[1]; gift[1] = c; } }
  for (int i = 0; i < ng; i++) {
    Hand *a = &g->hand[giv[i]], *b = &g->hand[tak[i]]; drop(a, &gift[i], 1); double best = 1e9; int bi = -1, low = 99;
    for (int j = 0; j < b->n; j++) if (val(RK[b->c[j]], g->lv) < low) low = val(RK[b->c[j]], g->lv);
    b->c[b->n++] = gift[i]; sort_hand(b, g->lv);
    for (int j = b->n - 1; j >= 0; j--) { int c = b->c[j], q = RK[c]; if (c == gift[i] || (q > 10 || q == g->lv) != (low > 10)) continue; if (j < b->n - 1 && RK[b->c[j+1]] == q) continue; Hand l = *b; drop(&l, &b->c[j], 1); double x = hand_cost(&l, g->lv); if (x < best - 1e-6) best = x, bi = c; }
    if (bi < 0) bi = b->c[b->n - 1] == gift[i] ? b->c[b->n - 2] : b->c[b->n - 1];
    uint8_t back = bi; drop(b, &back, 1); a->c[a->n++] = back; sort_hand(a, g->lv);
  }
  g->turn = giv[0];
}
static int isout(const Game *g, int s) { return !g->hand[s].n; }
/* Apply a move (0 = pass). Returns 1 when the hand is over. */
static int act(Game *g, const Combo *m) {
  int s = g->turn;
  if (m) {
    if (!g->has) g->led[s] = m->tier ? -1 : m->type;
    for (int i = 0; i < m->n; i++) if (wild(m->cards[i], g->lv)) g->gonew++; else g->gone[RK[m->cards[i]]]++;
    drop(&g->hand[s], m->cards, m->n); g->cur = *m; g->owner = s; g->has = 1;
    if (!g->hand[s].n) { g->out[g->nout++] = s; if (g->nout == 3 || (g->nout == 2 && (g->out[0] + g->out[1]) % 2 == 0)) return 1; }
  }
  for (int t = s;;) {
    t = (t + 1) % 4;
    if (t == g->owner) { if (isout(g, t)) t = (t + 2) % 4; g->has = 0; g->turn = t; return 0; }
    if (!isout(g, t)) { g->turn = t; return 0; }
  }
}
/* Levels won by seats 0 and 2 (negative when 1 and 3 won them). */
static int score(const Game *g) {
  int h = g->out[0], place = 4; for (int i = 1; i < g->nout; i++) if (g->out[i] == (h + 2) % 4) place = i + 1;
  return (place == 2 ? 3 : place == 3 ? 2 : 1) * (h % 2 ? -1 : 1);
}
typedef struct { uint16_t f[170]; int16_t n; float y; } Sample;
/* The network's move for the player to act: index into m, or -1 to pass. */
static int think(const Net *net, const Game *g, Combo *m, int *nm, Rng *r, float eps, Sample *keep, float *value) {
  int p = g->turn; const Hand *h = &g->hand[p]; int n = generate(h, g->lv, g->has ? &g->cur : 0, m); *nm = n;
  if (keep) keep->n = 0;
  for (int i = 0; i < n; i++) if (m[i].n == h->n) return i;
  if (!n) return -1;
  Unseen u = unseen(g, p); uint16_t f[170]; int k = state_feats(g, p, &u, f); float base[H1], a[H1], h1[H1], h2[H2]; memcpy(base, net->b1, sizeof base); gather(net, base, f, k);
  int from = g->has ? -1 : 0, best = from, bk = 0; float bv = -1e9; uint16_t bf[170];
  int forced = r && eps > 0 && rnd(r) < eps * 4294967296.0 ? from + below(r, n - from) : -2;
  for (int i = from; i < n; i++) {
    if (forced != -2 && i != forced) continue;
    Hand l = *h; if (i >= 0) drop(&l, m[i].cards, m[i].n);
    int q = move_feats(g, &l, i < 0 ? 0 : &m[i], &u, f + k); memcpy(a, base, sizeof a); gather(net, a, f + k, q); float v = forward(net, a, h1, h2);
    if (v > bv) { bv = v; best = i; if (keep) { bk = q; memcpy(bf, f + k, 2 * q); } }
  }
  if (value) *value = bv;
  if (keep) { memcpy(keep->f, f, 2 * k); memcpy(keep->f + k, bf, 2 * bk); keep->n = k + bk; }
  return best;
}
static int load(Net *n, const char *path) { FILE *f = fopen(path, "rb"); if (!f) return 0; int ok = fread(n, sizeof *n, 1, f) == 1; fclose(f); return ok; }
static void save(const Net *n, const char *path) { char t[512]; snprintf(t, 512, "%s.tmp", path); FILE *f = fopen(t, "wb"); fwrite(n, sizeof *n, 1, f); fclose(f); rename(t, path); }
/* One hand between two sides; brain 0 = the old bot. Same deal can be replayed with the seats swapped. */
static int duel(const Net *even, const Net *odd, uint64_t seed, int tribute) {
  Rng r = { seed * 0x9E3779B97F4A7C15ULL + 1 }; for (int i = 0; i < 8; i++) rnd(&r);
  Game g; start(&g, &r, tribute); Combo m[MAXM], pick;
  for (;;) {
    const Net *b = g.turn % 2 ? odd : even; const Combo *c = 0; int n;
    if (b) { int i = think(b, &g, m, &n, 0, 0, 0, 0); c = i < 0 ? 0 : &m[i]; }
    else { int p = g.turn, k[3]; for (int i = 0; i < 3; i++) k[i] = g.hand[(p + 1 + i) % 4].n; if (old_choose(&g.hand[p], g.lv, g.has ? &g.cur : 0, g.has && (g.owner - p) % 2 == 0, k, &pick)) c = &pick; }
    if (act(&g, c)) return score(&g);
  }
}
