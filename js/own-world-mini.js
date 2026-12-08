(function(){
  // Playable mini version of "CS61B: The Game" for the home-page panel —
  // per EJ's artifact-comment feedback: the real project is Java/StdDraw,
  // which can't run in a browser, so this is a from-scratch JS rewrite of
  // the same idea (non-overlapping rooms, corridors carved between them,
  // everything deterministic from a seed) scaled down to fit a small
  // in-page canvas rather than a literal line-for-line port of the
  // 80x40-tuned Java generator. The full write-up of the real project
  // lives on own-world.html and is untouched by this.

  var canvas = document.getElementById('own-world-canvas');
  var statusEl = document.getElementById('game-status');
  var seedLabel = document.getElementById('game-seed-label');
  var regenBtn = document.getElementById('game-regen');
  if (!canvas || !canvas.getContext) return;

  var ctx = canvas.getContext('2d');
  var COLS = 22, ROWS = 12, CELL = 42; // enlarged per EJ's feedback — was 22, then 30
  canvas.width = COLS * CELL;
  canvas.height = ROWS * CELL;

  var COLORS = {
    wall: '#D88080',
    floor: '#7FCB86',
    hall: '#5FE0D0',
    avatar: '#FFFFFF',
    coin: '#FFC84B',
    void: '#10131C'
  };

  // ---- seeded RNG (mulberry32) so a given seed always makes the same world ----
  function mulberry32(a) {
    return function() {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  var grid, avatar, coin, rand, seed, won;

  function randInt(max) { return Math.floor(rand() * max); }

  function emptyGrid() {
    var g = [];
    for (var y = 0; y < ROWS; y++) {
      var row = [];
      for (var x = 0; x < COLS; x++) row.push('void');
      g.push(row);
    }
    return g;
  }

  function overlaps(rooms, rx, ry, rw, rh) {
    for (var i = 0; i < rooms.length; i++) {
      var r = rooms[i];
      if (rx - 1 < r.x + r.w && rx + rw + 1 > r.x && ry - 1 < r.y + r.h && ry + rh + 1 > r.y) {
        return true;
      }
    }
    return false;
  }

  function carveRoom(g, r) {
    for (var y = r.y; y < r.y + r.h; y++) {
      for (var x = r.x; x < r.x + r.w; x++) g[y][x] = 'floor';
    }
  }

  function carveCorridor(g, x1, y1, x2, y2) {
    // L-shaped corridor: horizontal first, then vertical — simple and
    // always fully connects both endpoints, which is the one property
    // that actually matters for a world this small to feel fair.
    var x = x1, y = y1;
    while (x !== x2) {
      if (g[y][x] === 'void') g[y][x] = 'hall';
      x += x2 > x ? 1 : -1;
    }
    while (y !== y2) {
      if (g[y][x] === 'void') g[y][x] = 'hall';
      y += y2 > y ? 1 : -1;
    }
    if (g[y][x] === 'void') g[y][x] = 'hall';
  }

  function addWalls(g) {
    var dirs = [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];
    for (var y = 0; y < ROWS; y++) {
      for (var x = 0; x < COLS; x++) {
        if (g[y][x] !== 'void') continue;
        for (var i = 0; i < dirs.length; i++) {
          var nx = x + dirs[i][0], ny = y + dirs[i][1];
          if (nx >= 0 && nx < COLS && ny >= 0 && ny < ROWS && g[ny][nx] !== 'void' && g[ny][nx] !== 'wall') {
            g[y][x] = 'wall';
            break;
          }
        }
      }
    }
  }

  function generate(s) {
    seed = s;
    rand = mulberry32(seed);
    grid = emptyGrid();

    var roomCount = 4 + randInt(3); // 4-6 rooms
    var rooms = [];
    for (var i = 0; i < roomCount; i++) {
      var w = 3 + randInt(3), h = 2 + randInt(3);
      var attempts = 0, placed = false;
      while (attempts < 40 && !placed) {
        var rx = 1 + randInt(COLS - w - 2);
        var ry = 1 + randInt(ROWS - h - 2);
        if (!overlaps(rooms, rx, ry, w, h)) {
          var room = { x: rx, y: ry, w: w, h: h, cx: rx + Math.floor(w / 2), cy: ry + Math.floor(h / 2) };
          rooms.push(room);
          carveRoom(grid, room);
          placed = true;
        }
        attempts++;
      }
    }
    // connect rooms in placement order — guarantees every room is reachable
    for (var r = 1; r < rooms.length; r++) {
      carveCorridor(grid, rooms[r - 1].cx, rooms[r - 1].cy, rooms[r].cx, rooms[r].cy);
    }
    addWalls(grid);

    avatar = { x: rooms[0].cx, y: rooms[0].cy };
    var far = rooms[rooms.length - 1];
    coin = { x: far.cx, y: far.cy };
    won = false;

    if (seedLabel) seedLabel.textContent = 'seed ' + seed;
    if (statusEl) statusEl.textContent = 'Click the grid, then use WASD or the arrow keys — find the coin.';
    render();
  }

  function render() {
    ctx.fillStyle = COLORS.void;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    for (var y = 0; y < ROWS; y++) {
      for (var x = 0; x < COLS; x++) {
        var t = grid[y][x];
        if (t === 'void') continue;
        ctx.fillStyle = COLORS[t];
        ctx.fillRect(x * CELL, y * CELL, CELL - 1, CELL - 1);
      }
    }
    if (!won) {
      ctx.fillStyle = COLORS.coin;
      ctx.beginPath();
      ctx.arc(coin.x * CELL + CELL / 2, coin.y * CELL + CELL / 2, CELL / 3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = COLORS.avatar;
    ctx.beginPath();
    ctx.arc(avatar.x * CELL + CELL / 2, avatar.y * CELL + CELL / 2, CELL / 3, 0, Math.PI * 2);
    ctx.fill();
  }

  function canStand(x, y) {
    return x >= 0 && x < COLS && y >= 0 && y < ROWS && grid[y][x] !== 'void' && grid[y][x] !== 'wall';
  }

  function tryMove(dx, dy) {
    if (won) return;
    var nx = avatar.x + dx, ny = avatar.y + dy;
    if (!canStand(nx, ny)) return;
    avatar.x = nx; avatar.y = ny;
    if (avatar.x === coin.x && avatar.y === coin.y) {
      won = true;
      if (statusEl) statusEl.textContent = 'Found it! Press "New world" for another one.';
    }
    render();
  }

  var KEY_MOVES = {
    'w': [0, -1], 'arrowup': [0, -1],
    's': [0, 1], 'arrowdown': [0, 1],
    'a': [-1, 0], 'arrowleft': [-1, 0],
    'd': [1, 0], 'arrowright': [1, 0]
  };

  canvas.addEventListener('keydown', function(e) {
    var key = e.key.toLowerCase();
    var move = KEY_MOVES[key];
    if (!move) return;
    e.preventDefault(); // stop the page itself from scrolling on arrow keys
    tryMove(move[0], move[1]);
  });
  canvas.addEventListener('click', function(){ canvas.focus(); });

  if (regenBtn) {
    regenBtn.addEventListener('click', function(){
      generate(Math.floor(Math.random() * 1e9));
      canvas.focus();
    });
  }

  generate(Math.floor(Math.random() * 1e9));

  // Debug hook for automated QA (read-only view + the same move fn the
  // keyboard handler uses), no effect on normal page behavior.
  window.__OWN_WORLD_DEBUG__ = {
    get grid(){ return grid; },
    get avatar(){ return avatar; },
    get coin(){ return coin; },
    get won(){ return won; },
    move: tryMove
  };
})();
