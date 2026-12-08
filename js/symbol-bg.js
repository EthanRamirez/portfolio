(function(){
  // Moving symbol background for the home page — per EJ's artifact-comment
  // feedback, builds a randomized tile from the icon-doodle atlas instead
  // of just repeating the atlas image as-is, so each column of the
  // background gets a shuffled icon rather than the same fixed order
  // (crown, dollar, necktie, smiley, seven) repeating every tile.
  var el = document.querySelector('.symbol-bg');
  if (!el || !window.EMOTION_ICONS_DATA_URI) return;

  var ICON_COUNT = 5; // how many distinct icons are laid out in the atlas
  var COLS = 5;        // tile width, in icon cells
  var ROWS = 4;        // tile height, in icon cells — more rows = more
                        // vertical variety before the tile repeats
  var CELL = 92;        // px per cell — matches the original single-row tile

  var img = new Image();
  img.onload = function(){
    var iconW = img.naturalWidth / ICON_COUNT;
    var iconH = img.naturalHeight;

    var canvas = document.createElement('canvas');
    canvas.width = COLS * CELL;
    canvas.height = ROWS * CELL;
    var ctx = canvas.getContext('2d');

    // Fisher-Yates — just a cosmetic shuffle for a background tile, no
    // determinism needed, a fresh random order each page load is fine.
    function shuffledIndices(n){
      var arr = [];
      for (var i = 0; i < n; i++) arr.push(i);
      for (var i = arr.length - 1; i > 0; i--){
        var j = Math.floor(Math.random() * (i + 1));
        var t = arr[i]; arr[i] = arr[j]; arr[j] = t;
      }
      return arr;
    }

    for (var row = 0; row < ROWS; row++){
      var order = shuffledIndices(ICON_COUNT); // independent shuffle per row
      for (var col = 0; col < COLS; col++){
        var icon = order[col % order.length];
        ctx.drawImage(
          img,
          icon * iconW, 0, iconW, iconH,
          col * CELL, row * CELL, CELL, CELL
        );
      }
    }

    el.style.backgroundImage = 'url(' + canvas.toDataURL('image/png') + ')';
  };
  img.src = window.EMOTION_ICONS_DATA_URI;
})();
