# Guan Dan 掼蛋

A browser version of the four-player card game Guan Dan. One person creates a
table and shares the link. Bots fill any empty seat, so it works with one, two,
three or four people.

The table is inspired by the DaGuanDan mini program: your hand is stacked in
columns by rank, you swipe to select, and phones held upright show the table
sideways. **Auto group** sorts your hand into the best straight flushes, bombs,
straights and full houses. The interface is in English and Chinese.

## Run it

You need Python 3.9 or later. There is nothing to install.

    python3 server.py

Open http://localhost:8000. Set `PORT` to use another port.

Run the tests with `python3 -m unittest discover tests`.

## Deploy to Render

[![Deploy to Render](https://render.com/images/deploy-to-render-button.svg)](https://render.com/deploy)

`render.yaml` describes the service. In Render, choose New > Blueprint and pick
this repository. On the free plan the server sleeps after 15 quiet minutes, and
the first visit after that takes about a minute. Tables are kept in memory, so a
restart, a sleep or a new deploy ends any match in progress.

## Rules used here

Local rules vary. This version plays:

- Bombs, weakest first: 4 of a kind, 5 of a kind, straight flush, 6 or more of a
  kind, four jokers.
- Partner finishes 2nd, 3rd or last: the winning team goes up 3, 2 or 1 levels.
- To win the match, a team must win a hand played at its own level A with
  neither partner last. Three misses at A send the team back to 2.
- Last place gives its highest card, except a wild, to first place. The card
  returned must be 10 or lower and not a level card. After a 1-2 finish both
  losers give. Holding both big jokers cancels the tribute.
- If a player goes out and nobody beats the last play, the partner leads.
- Remaining cards are shown once a player is down to ten.

If your turn timer runs out, or you lose your connection, a bot plays for you
until you come back. Reopen the same link in the same browser to get your seat.

## Files

| File | What it does |
| --- | --- |
| `engine.py` | Card combinations: recognise, compare, generate |
| `bot.py` | The bot player and the Hint button |
| `game.py` | Dealing, tribute, tricks, levels |
| `room.py` | Seats, timers, and what each player is allowed to see |
| `server.py` | Web server |
| `static/` | The page itself; `table.js` lights the felt and leather table on the GPU |
| `static/*.webp` | Characters, props, hero picture and explosion, rendered from original 3D models |
| `tools/art/` | The models and renderer behind those pictures: run `python3 tools/art/serve.py` |
