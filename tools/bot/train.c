/* Learns by playing itself: every move is scored by how the hand ended.
   usage: train weights minutes threads lr eps [start-weights] */
#include "net.h"
#include <pthread.h>
#include <time.h>
#include <stdatomic.h>
static Net net, M, V; static double lr0 = 1e-3, eps0 = .02, limit = 60; static long step; static pthread_mutex_t mu = PTHREAD_MUTEX_INITIALIZER;
static _Atomic long hands, seen; static _Atomic double lossum; static volatile int stop; static double t0;
static double now(void) { struct timespec t; clock_gettime(CLOCK_MONOTONIC, &t); return t.tv_sec + t.tv_nsec * 1e-9; }
#define BATCH 256
static void backward(const Net *n, const Sample *s, Net *g, double *loss) {
  float acc[H1], h1[H1], h2[H2], d1[H1] = {0}; memcpy(acc, n->b1, sizeof acc); gather(n, acc, s->f, s->n);
  float o = forward(n, acc, h1, h2), e = o - s->y; *loss += e * e; g->b3 += e;
  for (int j = 0; j < H2; j++) { if (h2[j] <= 0) continue; g->w3[j] += e * h2[j]; float d = e * n->w3[j]; g->b2[j] += d; for (int i = 0; i < H1; i++) g->w2[j][i] += d * h1[i], d1[i] += d * n->w2[j][i]; }
  for (int i = 0; i < H1; i++) if (acc[i] <= 0) d1[i] = 0;
  for (int i = 0; i < H1; i++) g->b1[i] += d1[i];
  for (int k = 0; k < s->n; k++) { float *w = g->w1[s->f[k]]; for (int i = 0; i < H1; i++) w[i] += d1[i]; }
}
static void adam(const Net *gr, double lr) {
  pthread_mutex_lock(&mu); step++; const float *g = (const float *)gr; float *w = (float *)&net, *m = (float *)&M, *v = (float *)&V;
  float a = lr * sqrt(1 - pow(.999, step)) / (1 - pow(.9, step)), q = 1.f / BATCH;
  for (size_t i = 0; i < PARAMS; i++) { float x = g[i] * q; m[i] = .9f * m[i] + .1f * x; v[i] = .999f * v[i] + .001f * x * x; w[i] -= a * m[i] / (sqrtf(v[i]) + 1e-7f); }
  pthread_mutex_unlock(&mu);
}
static void *worker(void *arg) {
  Rng r = { 0x1234567 + 7919 * (uint64_t)(intptr_t)arg + (uint64_t)time(0) * 1000003 }; for (int i = 0; i < 20; i++) rnd(&r);
  int cap = 40000, n = 0; Sample *b = malloc(sizeof(Sample) * cap); Net *g = malloc(sizeof *g); Combo m[MAXM];
  while (!stop) {
    double f = (now() - t0) / limit, lr = lr0 * (f < .5 ? 1 : f > 1 ? .03 : pow(.03, (f - .5) * 2)), eps = eps0 * (f < .7 ? 1 : .4);
    for (n = 0; n < cap - 700 && !stop;) {
      Game q; start(&q, &r, below(&r, 5) > 0); int first = n, who[700], nm;
      for (;;) { int p = q.turn, i = think(&net, &q, m, &nm, &r, eps, &b[n], 0); if (b[n].n && n - first < 690) who[n++ - first] = p; if (act(&q, i < 0 ? 0 : &m[i])) break; }
      float y = score(&q) / 3.f; for (int i = first; i < n; i++) b[i].y = who[i-first] % 2 ? -y : y;
      atomic_fetch_add(&hands, 1);
    }
    for (int i = n - 1; i > 0; i--) { int j = below(&r, i + 1); Sample t = b[i]; b[i] = b[j]; b[j] = t; }
    double loss = 0;
    for (int i = 0; i + BATCH <= n && !stop; i += BATCH) { memset(g, 0, sizeof *g); for (int j = 0; j < BATCH; j++) backward(&net, &b[i+j], g, &loss); adam(g, lr); }
    atomic_fetch_add(&seen, n); double o = atomic_load(&lossum); while (!atomic_compare_exchange_weak(&lossum, &o, o + loss)) ;
  }
  return 0;
}
int main(int c, char **v) {
  tables(); planner_tables(); limit = atof(v[2]) * 60; int T = atoi(v[3]); lr0 = atof(v[4]); eps0 = atof(v[5]);
  if (c < 7 || !load(&net, v[6])) {
    Rng r = { 99 }; float *w = (float *)&net; for (size_t i = 0; i < PARAMS; i++) w[i] = 0;
    for (int i = 0; i < NF * H1; i++) ((float *)net.w1)[i] = ((rnd(&r) / 4294967296.0) - .5) * .2;
    for (int i = 0; i < H2 * H1; i++) ((float *)net.w2)[i] = ((rnd(&r) / 4294967296.0) - .5) * .25;
    for (int i = 0; i < H2; i++) net.w3[i] = ((rnd(&r) / 4294967296.0) - .5) * .25;
  }
  pthread_t th[32]; t0 = now(); for (intptr_t i = 0; i < T; i++) pthread_create(&th[i], 0, worker, (void *)i);
  double next = 60; static Net snap;
  while (now() - t0 < limit) {
    struct timespec d = { 1, 0 }; nanosleep(&d, 0);
    if (now() - t0 > next) {
      next += 60; memcpy(&snap, &net, sizeof net); save(&snap, v[1]); int s = 0, w = 0, N = 300;
      for (int i = 0; i < N; i++) { int a = duel(&snap, 0, 1000 + i, 1), b = -duel(0, &snap, 1000 + i, 1); s += a + b; w += (a > 0) + (b > 0); }
      long k = atomic_exchange(&seen, 0); double l = atomic_exchange(&lossum, 0);
      printf("%4.0f min  %8ld hands  loss %.4f  beats old bot %.1f%%  levels/hand %+.2f\n", (now() - t0) / 60, atomic_load(&hands), k ? l / k : 0, 50.0 * w / N, s / 2.0 / N); fflush(stdout);
    }
  }
  stop = 1; for (int i = 0; i < T; i++) pthread_join(th[i], 0); save(&net, v[1]); return 0;
}
