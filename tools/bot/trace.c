#include "net.h"
/* Prints every decision of a few self-played hands so Python can repeat them. */
int main(int c, char **v) {
  tables(); planner_tables(); static Net n; if (!load(&n, v[1])) return 1;
  for (int s = 0; s < atoi(v[2]); s++) {
    Rng r = { (s + 5) * 0x9E3779B97F4A7C15ULL }; for (int i = 0; i < 8; i++) rnd(&r);
    Game g; start(&g, &r, s % 4 > 0); Combo m[MAXM]; int k;
    for (;;) {
      float q = 99; int i = think(&n, &g, m, &k, 0, 0, 0, &q);
      printf("%d %d %d %d %d %d %d %d %.4f", g.lv, g.turn, g.has ? g.owner : -1, g.cur.type, g.cur.key, g.cur.tier, g.cur.n, g.nout, q);
      for (int j = 0; j < 4; j++) printf(" %d", j < g.nout ? g.out[j] : -1); for (int j = 0; j < 4; j++) printf(" %d", g.led[j]);
      for (int p = 0; p < 4; p++) { printf(" %d", g.hand[p].n); for (int j = 0; j < g.hand[p].n; j++) printf(" %d", g.hand[p].c[j]); }
      printf(" %d", i < 0 ? 0 : m[i].n); if (i >= 0) for (int j = 0; j < m[i].n; j++) printf(" %d", m[i].cards[j]); printf("\n");
      if (act(&g, i < 0 ? 0 : &m[i])) break;
    }
  }
}
