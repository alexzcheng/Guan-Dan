/* Guan Dan in C: the rules, move list and hand planner of engine.py and bot.py,
   kept in step with them so that a network trained here plays the same there. */
#include <stdint.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <math.h>

enum { SINGLE, PAIR, TRIPLE, FULL, STRAIGHT, TUBE, PLATE, BOMB, SF, JOKERS };
#define SMALLJ 16
#define BIGJ 17
typedef unsigned __int128 Set;
typedef struct { int8_t type, key, n, nw; int16_t tier; uint8_t cards[10]; } Combo;   /* tier: twice engine.py's */
typedef struct { uint8_t c[28]; int n; } Hand;

static uint8_t RK[108], ST[108];
static void tables(void) {
  for (int c = 0; c < 108; c++) { int k = c % 54; RK[c] = k < 52 ? k / 4 + 2 : k == 52 ? SMALLJ : BIGJ; ST[c] = k < 52 ? k % 4 : 9; }
}
static inline int wild(int c, int lv) { return RK[c] == lv && ST[c] == 1; }
static inline int val(int r, int lv) { return r == lv ? 15 : r; }
static inline int nat(int r) { return r == 1 ? 14 : r; }
static inline Set bit(int c) { return (Set)1 << c; }
static Set setof(const uint8_t *c, int n) { Set s = 0; for (int i = 0; i < n; i++) s |= bit(c[i]); return s; }

typedef struct { uint64_t s; } Rng;
static inline uint32_t rnd(Rng *r) { r->s ^= r->s << 13; r->s ^= r->s >> 7; r->s ^= r->s << 17; return (uint32_t)(r->s * 0x2545F4914F6CDD1DULL >> 32); }
static inline int below(Rng *r, int n) { return (int)(((uint64_t)rnd(r) * n) >> 32); }

static void sort_hand(Hand *h, int lv) {
  for (int i = 1; i < h->n; i++) {
    uint8_t c = h->c[i]; int k = val(RK[c], lv) * 1000 - (ST[c] > 3 ? 0 : ST[c]) * 200 - c, j = i;
    for (; j && val(RK[h->c[j-1]], lv) * 1000 - (ST[h->c[j-1]] > 3 ? 0 : ST[h->c[j-1]]) * 200 - h->c[j-1] < k; j--) h->c[j] = h->c[j-1];
    h->c[j] = c;
  }
}
static void drop(Hand *h, const uint8_t *c, int n) {
  Set s = setof(c, n); int k = 0;
  for (int i = 0; i < h->n; i++) if (!(s & bit(h->c[i]))) h->c[k++] = h->c[i];
  h->n = k;
}
static inline int beats(const Combo *a, const Combo *b) {
  if (!b) return 1;
  if (a->tier != b->tier) return a->tier > b->tier;
  return a->type == b->type && a->key > b->key;
}
/* Highest run of `len` ranks holding every natural rank in `mask` (bits 1..14; the ace sets bit 14). */
static int top_start(int mask, int len) {
  for (int s = 15 - len; s > 0; s--) { int m = 0; for (int r = s; r < s + len; r++) m |= 1 << nat(r); if (!(mask & ~m)) return s; }
  return 0;
}

/* ------------------------------------------------------------- straight flushes */
static int flushes(const Hand *h, int lv, Combo *out) {
  int16_t by[4][18]; memset(by, -1, sizeof by); uint8_t w[2]; int W = 0, n = 0; Set seen[48];
  for (int i = 0; i < h->n; i++) { int c = h->c[i]; if (wild(c, lv)) w[W++] = c; else if (RK[c] < SMALLJ && by[ST[c]][RK[c]] < 0) by[ST[c]][RK[c]] = c; }
  for (int s = 0; s < 4; s++) for (int st = 10; st > 0; st--) {
    Combo c = { SF, 0, 0, 0, 11, {0} }; int mask = 0;
    for (int r = st; r < st + 5; r++) { int x = by[s][nat(r)]; if (x >= 0) { c.cards[c.n++] = x; mask |= 1 << nat(r); } }
    int miss = 5 - c.n; if (miss > W) continue;
    for (int i = 0; i < miss; i++) c.cards[c.n++] = w[i];
    c.nw = miss; Set k = setof(c.cards, 5); int dup = 0;
    for (int i = 0; i < n; i++) dup |= seen[i] == k;
    if (dup) continue;
    seen[n] = k; c.key = top_start(mask, 5) + 4; out[n++] = c;
  }
  for (int i = 1; i < n; i++) { Combo c = out[i]; int k = c.nw * 100 - c.key, j = i; for (; j && out[j-1].nw * 100 - out[j-1].key > k; j--) out[j] = out[j-1]; out[j] = c; }
  return n;
}

/* ---------------------------------------------------------------------- moves */
typedef struct { Combo *out; Set *seen; int n; const Combo *cur; } List;
static void add(List *l, Combo *c) {
  if (!beats(c, l->cur)) return;
  Set k = setof(c->cards, c->n);
  for (int i = 0; i < l->n; i++) if (l->seen[i] == k) return;
  l->seen[l->n] = k; l->out[l->n++] = *c;
}
#define MAXM 400
static int generate(const Hand *h, int lv, const Combo *cur, Combo *out) {
  Set seen[MAXM]; List l = { out, seen, 0, cur };
  uint8_t g[18][8], w[2]; int cn[18] = {0}, W = 0;
  Combo sf[48]; int nsf = flushes(h, lv, sf); Set keep = 0;
  for (int i = 0; i < nsf; i++) if (!sf[i].nw) keep |= setof(sf[i].cards, 5);
  for (int i = 0; i < h->n; i++) { int c = h->c[i]; if (wild(c, lv)) w[W++] = c; else g[RK[c]][cn[RK[c]]++] = c; }
  for (int r = 2; r < 18; r++) for (int i = 1; i < cn[r]; i++) {
    int c = g[r][i], k = (keep & bit(c) ? 200 : 0) + c, j = i;
    for (; j && (keep & bit(g[r][j-1]) ? 200 : 0) + g[r][j-1] > k; j--) g[r][j] = g[r][j-1];
    g[r][j] = c;
  }
  int lead = !cur, want = cur && !cur->tier ? cur->type : -1, norm[20], nn = 0;
  for (int r = 2; r < 15; r++) if (cn[r]) norm[nn++] = r;
  if (W && !cn[lv]) norm[nn++] = lv;
  int plainn = nn; for (int r = SMALLJ; r <= BIGJ; r++) if (cn[r]) norm[nn++] = r;
#define GROUP(t, r, k) { int nt = cn[r] < (k) ? cn[r] : (k), nd = (k) - nt; if (nd <= W && !(nd && (r) >= SMALLJ)) { \
    Combo c = { t, val(r, lv), k, nd, (t) == BOMB ? 2 * (k) : 0, {0} }; memcpy(c.cards, g[r], nt); memcpy(c.cards + nt, w, nd); add(&l, &c); } }
  for (int i = 0; i < nn; i++) {
    int r = norm[i], c = cn[r];
    if ((lead || want == SINGLE) && c) GROUP(SINGLE, r, 1)
    if ((lead || want == PAIR) && c + W >= 2 && (r < SMALLJ || c == 2)) GROUP(PAIR, r, 2)
    if ((lead || want == TRIPLE) && r < SMALLJ && c + W >= 3) GROUP(TRIPLE, r, 3)
    if (r < SMALLJ) {
      for (int k = c > 4 ? c : 4; k <= c + W; k++) GROUP(BOMB, r, k)
      for (int k = 4; k < c; k++) GROUP(BOMB, r, k)
    }
  }
  if ((lead || want == SINGLE) && W && !cn[lv]) { Combo c = { SINGLE, 15, 1, 1, 0, { w[0] } }; add(&l, &c); }
  if (lead || want == FULL) for (int i = 0; i < plainn; i++) {
    int t = norm[i], ct = cn[t]; if (ct + W < 3) continue;
    int nt = ct < 3 ? ct : 3, uw = 3 - nt, lw = W - uw, np = 0; struct { double k; int p, m; } ps[16];
    for (int j = 0; j < nn; j++) {
      int p = norm[j], cp = cn[p]; if (p == t) continue; double k; int m;
      if (cp >= 2) { k = cp - 2 + val(p, lv) / 10.0; m = 2; } else if (cp == 1 && p < SMALLJ && lw) { k = 3 + p / 10.0; m = 1; } else continue;
      int q = np++; for (; q && ps[q-1].k > k; q--) ps[q] = ps[q-1];
      ps[q].k = k; ps[q].p = p; ps[q].m = m;
    }
    for (int j = 0; j < np && j < 3; j++) {
      int p = ps[j].p, m = ps[j].m; Combo c = { FULL, val(t, lv), 5, uw + 2 - m, 0, {0} };
      memcpy(c.cards, g[t], nt); memcpy(c.cards + nt, w, uw); memcpy(c.cards + 3, g[p], m); if (m == 1) c.cards[4] = w[uw];
      if (p < SMALLJ && nt <= 2 && val(p, lv) > c.key) c.key = val(p, lv);      /* the wild may read better on the pair */
      add(&l, &c);
    }
  }
  static const int RL[3] = { 5, 3, 2 }, RE[3] = { 1, 2, 3 };
  for (int t = 0; t < 3; t++) {
    int len = RL[t], each = RE[t]; if (!(lead || want == STRAIGHT + t)) continue;
    for (int st = 1; st < 16 - len; st++) {
      int need = 0, mask = 0; for (int r = st; r < st + len; r++) { int k = cn[nat(r)]; if (k < each) need += each - k; }
      if (need > W) continue;
      Combo c = { STRAIGHT + t, 0, 0, need, 0, {0} };
      for (int r = st; r < st + len; r++) { int q = nat(r), k = cn[q] < each ? cn[q] : each; if (k) mask |= 1 << q; memcpy(c.cards + c.n, g[q], k); c.n += k; }
      if (each == 1) {
        int same = 1; for (int i = 1; i < c.n; i++) same &= ST[c.cards[i]] == ST[c.cards[0]];
        if (same) {
          int ok = 0;
          for (int i = 0; i < c.n && !ok; i++) { int q = RK[c.cards[i]]; for (int j = 0; j < cn[q]; j++) if (ST[g[q][j]] != ST[c.cards[i]]) { c.cards[i] = g[q][j]; ok = 1; break; } }
          if (!ok) continue;
        }
      }
      memcpy(c.cards + c.n, w, need); c.n += need; c.key = top_start(mask, len) + len - 1; add(&l, &c);
    }
  }
  for (int i = 0; i < nsf; i++) add(&l, &sf[i]);
  if (cn[SMALLJ] == 2 && cn[BIGJ] == 2) { Combo c = { JOKERS, 99, 4, 0, 200, { g[17][0], g[17][1], g[16][0], g[16][1] } }; add(&l, &c); }
  return l.n;
}

/* -------------------------------------------------------------------- planner */
static double cS[18], cP[18], cT[18];
typedef struct { int8_t type, top, len, each, r[5]; double cost; } Run;
static Run RUN[35];
static void planner_tables(void) {
  for (int i = 0; i < 18; i++) cS[i] = cP[i] = 1, cT[i] = .92;
  double s[] = { .95, .9, .8, .6, .4, .15, -.1 }, p[] = { .95, .85, .7, .45, .25, .05, -.15 }, t[] = { .85, .75, .6, .4, .2 };
  for (int i = 0; i < 7; i++) cS[11+i] = s[i], cP[11+i] = p[i]; for (int i = 0; i < 5; i++) cT[11+i] = t[i];
  int n = 0; int L[] = { 5, 3, 2 }, M[] = { 10, 12, 13 }; double C[] = { .93, .85, .75 };
  for (int k = 0; k < 3; k++) for (int st = 1; st <= M[k]; st++) { Run *r = &RUN[n++]; r->type = STRAIGHT + k; r->len = L[k]; r->top = st + L[k] - 1; r->each = k + 1; r->cost = C[k]; for (int i = 0; i < L[k]; i++) r->r[i] = nat(st + i); }
}
static inline double bombc(int n) { return -.8 - .3 * (n - 4); }
static double leaf(const int8_t *cn, int lv, int wilds) {
  double total = 0; int8_t c3[18] = {0}, c2[18] = {0}, c1[18] = {0}; int nt = 0, np = 0, ns = 0, bombs = 0;
  for (int r = 2; r < 15; r++) { int c = cn[r]; if (!c) continue; int v = val(r, lv); if (c >= 4) total += bombc(c), bombs++; else if (c == 3) c3[v]++, nt++; else if (c == 2) c2[v]++, np++; else c1[v]++, ns++; }
  while (wilds--) {
    int v = 17;
    if (nt) { while (!c3[v]) v--; c3[v]--; nt--; total += bombc(4); bombs++; }
    else if (bombs) total -= .3;
    else if (np) { while (!c2[v]) v--; c2[v]--; np--; c3[v]++; nt++; }
    else if (ns) { while (!c1[v]) v--; c1[v]--; ns--; c2[v]++; np++; }
    else total += cS[15];
  }
  int freep = nt;
  for (int v = 2; v < 16; v++) { total += c3[v] * cT[v] + c1[v] * cS[v]; for (int k = c2[v]; k; k--) if (freep) freep--; else total += cP[v]; }
  return total;
}
typedef struct { double cost; int8_t n, run[3]; } Split;
static Split split(const int8_t *cn, int lv, int wilds, int first, int depth) {
  Split best = { leaf(cn, lv, wilds), 0, {0} };
  if (!depth) return best;
  for (int i = first; i < 35; i++) {
    const Run *u = &RUN[i]; int ok = 1; for (int j = 0; j < u->len; j++) ok &= cn[u->r[j]] >= u->each;
    if (!ok) continue;
    int8_t c[18]; memcpy(c, cn, 18); for (int j = 0; j < u->len; j++) c[u->r[j]] -= u->each;
    Split s = split(c, lv, wilds, i, depth - 1); double t = s.cost + u->cost - .02 * (u->top > 10 ? u->top - 10 : 0);
    if (t < best.cost - 1e-9) { best.cost = t; best.n = s.n + 1; best.run[0] = i; for (int k = 0; k < s.n; k++) best.run[k+1] = s.run[k]; }
  }
  return best;
}
typedef struct { uint64_t key; Split s; } SplitSlot;
static __thread SplitSlot *scache;
static Split tail(const int8_t *cn, int lv, int wilds) {
  if (!scache) scache = calloc(1 << 16, sizeof *scache);
  uint64_t k = (uint64_t)lv << 56 | (uint64_t)(wilds + 1) << 60; for (int r = 2; r < 15; r++) k |= (uint64_t)cn[r] << 4 * (r - 2);
  SplitSlot *e = &scache[(k * 0x9E3779B97F4A7C15ULL) >> 48];
  if (e->key != k) { e->key = k; e->s = split(cn, lv, wilds, 0, 3); }
  return e->s;
}
typedef struct { double cost; int nf; Combo f[2]; Split s; } Plan;
static Plan plan(const Hand *h, int lv) {
  int8_t cn[18] = {0}; int W = 0, s = 0, b = 0;
  for (int i = 0; i < h->n; i++) { int c = h->c[i]; if (RK[c] == SMALLJ) s++; else if (RK[c] == BIGJ) b++; else if (wild(c, lv)) W++; else cn[RK[c]]++; }
  double base = s == 2 && b == 2 ? -2 : (s ? (s == 2 ? cP : cS)[SMALLJ] : 0) + (b ? (b == 2 ? cP : cS)[BIGJ] : 0);
  Plan best; best.nf = 0; best.s = tail(cn, lv, W); best.cost = best.s.cost;
  Combo f[48]; int n = flushes(h, lv, f); if (n > 8) n = 8;
  for (int i = 0; i < n; i++) {
    int8_t a[18]; memcpy(a, cn, 18); for (int k = 0; k < 5 - f[i].nw; k++) a[RK[f[i].cards[k]]]--;
    Split t = tail(a, lv, W - f[i].nw);
    if (t.cost - 1.15 < best.cost) { best.cost = t.cost - 1.15; best.nf = 1; best.f[0] = f[i]; best.s = t; }
    Set u = setof(f[i].cards, 5);
    for (int j = i + 1; j < n; j++) {
      if (u & setof(f[j].cards, 5)) continue;
      int8_t d[18]; memcpy(d, a, 18); for (int k = 0; k < 5 - f[j].nw; k++) d[RK[f[j].cards[k]]]--;
      t = tail(d, lv, W - f[i].nw - f[j].nw);
      if (t.cost - 2.3 < best.cost) { best.cost = t.cost - 2.3; best.nf = 2; best.f[0] = f[i]; best.f[1] = f[j]; best.s = t; }
    }
  }
  best.cost += base; return best;
}
static double hand_cost(const Hand *h, int lv) { return h->n ? plan(h, lv).cost : -5; }

/* The planned split as combos. */
static int groups(const Hand *hand, int lv, Combo *out, double *cost) {
  if (!hand->n) { if (cost) *cost = -5; return 0; }
  Plan p = plan(hand, lv); if (cost) *cost = p.cost;
  Hand h = *hand; int n = 0;
  for (int i = 0; i < p.nf; i++) { out[n++] = p.f[i]; drop(&h, p.f[i].cards, 5); }
  for (int i = 0; i < p.s.n; i++) {
    const Run *u = &RUN[p.s.run[i]]; Combo c = { u->type, u->top, 0, 0, 0, {0} };
    for (int j = 0; j < u->len; j++) { int k = 0; for (int q = 0; q < h.n && k < u->each; q++) if (RK[h.c[q]] == u->r[j] && !wild(h.c[q], lv)) c.cards[c.n++] = h.c[q], k++; }
    if (u->type == STRAIGHT) { int same = 1; for (int q = 1; q < 5; q++) same &= ST[c.cards[q]] == ST[c.cards[0]]; if (same) c.type = SF, c.tier = 11; }
    out[n++] = c; drop(&h, c.cards, c.n);
  }
  uint8_t by[18][10], w[2], order[18]; int cn[18] = {0}, W = 0, no = 0, s = 0, b = 0;
  for (int i = 0; i < h.n; i++) s += RK[h.c[i]] == SMALLJ, b += RK[h.c[i]] == BIGJ;
  int four = s == 2 && b == 2; Combo jk = { JOKERS, 99, 0, 0, 200, {0} };
  for (int i = 0; i < h.n; i++) {
    int c = h.c[i], r = RK[c]; if (r >= SMALLJ && four) { jk.cards[jk.n++] = c; continue; }
    if (wild(c, lv)) { w[W++] = c; continue; }
    if (!cn[r]) order[no++] = r; by[r][cn[r]++] = c;
  }
  if (four) out[n++] = jk;
  int8_t nw[18] = {0};
  for (int i = 0; i < W; i++) {
    int r = 0;
#define PICK(k) if (!r) for (int j = 0; j < no; j++) { int q = order[j]; if (cn[q] == (k) && q < SMALLJ && (!r || val(q, lv) > val(r, lv))) r = q; }
    PICK(3) if (!r) for (int j = 0; j < no; j++) if (cn[order[j]] >= 4) { r = order[j]; break; }
    PICK(2) PICK(1)
    if (!r) { r = lv; if (!cn[r]) order[no++] = r; }
    by[r][cn[r]++] = w[i]; nw[r]++;
  }
  int tr[8], pr[14], nt = 0, np = 0;
  for (int j = 0; j < no; j++) { int r = order[j]; int *a = cn[r] == 3 ? tr : cn[r] == 2 ? pr : 0; if (!a) continue; int *k = cn[r] == 3 ? &nt : &np, q = (*k)++; for (; q && val(a[q-1], lv) > val(r, lv); q--) a[q] = a[q-1]; a[q] = r; }
  for (int i = 0; i < nt; i++) {
    int r = tr[i]; Combo c = { i < np ? FULL : TRIPLE, val(r, lv), 3, nw[r], 0, {0} }; memcpy(c.cards, by[r], 3); cn[r] = 0;
    if (i < np) {
      int q = pr[i]; memcpy(c.cards + 3, by[q], 2); c.n = 5; c.nw += nw[q]; cn[q] = 0;
      if (nw[r] && q < SMALLJ && val(q, lv) > c.key) c.key = val(q, lv);
    }
    out[n++] = c;
  }
  for (int j = 0; j < no; j++) { int r = order[j], k = cn[r]; if (!k) continue; Combo c = { k == 1 ? SINGLE : k == 2 ? PAIR : BOMB, val(r, lv), k, nw[r], k > 3 ? 2 * k : 0, {0} }; memcpy(c.cards, by[r], k); out[n++] = c; }
  return n;
}

/* ------------------------------------------------------------- the old bot */
static int old_lead(const Hand *h, int lv, int partner, const int *foes, int nf, int danger, Combo *pick) {
  Combo g[28]; int n = groups(h, lv, g, 0), np = 0, bl = -1, bh = -1;
  for (int i = 0; i < n; i++) { if (!g[i].tier) { np++; continue; } int k = g[i].tier * 100 + g[i].key; if (bl < 0 || k < g[bl].tier * 100 + g[bl].key) bl = i; if (bh < 0 || k >= g[bh].tier * 100 + g[bh].key) bh = i; }
  if (!np) { *pick = g[bl]; return 1; }
  if (np == 1 && bl >= 0) { *pick = g[bh]; return 1; }
  double bs = 1e9; int bi = -1;
  for (int i = 0; i < n; i++) {
    if (g[i].tier) continue; int k = g[i].n, wt = g[i].key, in = 0; for (int j = 0; j < nf; j++) in |= foes[j] == k;
    double s = wt - .7 * k; if (in) { if (wt < 15) s += 14 - 1.5 * wt; s += 12; } else if (danger <= 4 && k > danger) s -= 5;
    if (partner == k && danger > 2) s -= 6 + (wt < 10);
    if (s < bs) bs = s, bi = i;
  }
  if (danger == 1 && g[bi].type == SINGLE) for (int i = 0, m = -1; i < n; i++) if (g[i].type == SINGLE && g[i].key > m) m = g[i].key, bi = i;
  *pick = g[bi]; return 1;
}
static int old_choose(const Hand *h, int lv, const Combo *cur, int mate, const int *counts, Combo *pick) {
  Combo m[MAXM]; int n = generate(h, lv, cur, m);
  for (int i = 0; i < n; i++) if (m[i].n == h->n) { *pick = m[i]; return 1; }
  int nxt = counts[0], partner = counts[1], prev = counts[2], foes[2], nf = 0; if (nxt) foes[nf++] = nxt; if (prev) foes[nf++] = prev;
  int danger = 27; for (int i = 0; i < nf; i++) if (foes[i] < danger) danger = foes[i];
  if (!cur) return old_lead(h, lv, partner, foes, nf, danger, pick);
  double base = hand_cost(h, lv), bs = 0; int bi = -1;
  for (int i = 0; i < n; i++) {
    if (mate && m[i].tier) continue;
    Hand l = *h; drop(&l, m[i].cards, m[i].n); Combo g[28]; double s = base - hand_cost(&l, lv) + .15; int turns = l.n <= 12 ? groups(&l, lv, g, 0) : 9;
    if (turns <= 1) s += 2; else if (turns == 2) s += .5;
    if (mate) { s -= .55 + .05 * (cur->key > 9 ? cur->key - 9 : 0); if (partner <= 6) s -= .8; if (nxt && nxt <= 3 && cur->key < 12 && m[i].key >= 14) s += .9; }
    else { s += danger <= 2 ? 1.6 : danger <= 5 ? .9 : danger <= 10 ? .4 : 0; if (m[i].tier && danger > 10) s -= cur->tier || cur->key >= 14 ? .25 : .5; }
    s -= m[i].tier ? .03 * m[i].tier / 2 : .01 * m[i].key;
    if (s > bs) bs = s, bi = i;
  }
  if (bi < 0) return 0;
  *pick = m[bi]; return 1;
}
