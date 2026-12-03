(function () {
  'use strict';

  // 照片放在 assets/photos/，在这里改 title（标题）、sub（副标题，可留空）、halo（切到这张时的光晕色）。
  // halo 是切到这张照片时背后光晕的颜色，取照片里的主色就行。
  var PHOTOS = [
    { src: 'assets/photos/01.jpg', title: '照片 01', sub: '', halo: '#b4ae64' },
    { src: 'assets/photos/02.jpg', title: '照片 02', sub: '', halo: '#b46467' },
    { src: 'assets/photos/03.jpg', title: '照片 03', sub: '', halo: '#b9a06e' },
    { src: 'assets/photos/04.jpg', title: '照片 04', sub: '', halo: '#edaf82' },
    { src: 'assets/photos/05.jpg', title: '照片 05', sub: '', halo: '#a2b464' },
    { src: 'assets/photos/06.jpg', title: '照片 06', sub: '', halo: '#9bb3d4' },
    { src: 'assets/photos/07.jpg', title: '照片 07', sub: '', halo: '#c47f7d' },
    { src: 'assets/photos/08.jpg', title: '照片 08', sub: '', halo: '#abba5f' },
    { src: 'assets/photos/09.jpg', title: '照片 09', sub: '', halo: '#d1b49e' },
    { src: 'assets/photos/10.jpg', title: '照片 10', sub: '', halo: '#acb464' },
    { src: 'assets/photos/11.jpg', title: '照片 11', sub: '', halo: '#cf6449' },
    { src: 'assets/photos/12.jpg', title: '照片 12', sub: '', halo: '#d8ad97' },
    { src: 'assets/photos/13.jpg', title: '照片 13', sub: '', halo: '#c6ab88' },
    { src: 'assets/photos/14.jpg', title: '照片 14', sub: '', halo: '#98b5ce' },
    { src: 'assets/photos/15.jpg', title: '照片 15', sub: '', halo: '#638db5' },
    { src: 'assets/photos/16.jpg', title: '照片 16', sub: '', halo: '#ceac9a' }
  ];

  var DURATION = 950;
  var DRAG_STEP = 48;

  var rig = document.getElementById('rig');
  if (!rig || PHOTOS.length < 2) return;

  var n = PHOTOS.length;
  var cur = 0;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var phone = rig.querySelector('.phone');
  var shot = rig.querySelector('.shot');
  var disc = rig.querySelector('.disc');
  var wrap = rig.querySelector('.disc-wrap');
  var statusTime = rig.querySelector('.status');
  var capTitle = document.getElementById('cap-title');
  var capSub = document.getElementById('cap-sub');
  var capNum = document.getElementById('cap-num');
  var displace = document.querySelector('#liquid feDisplacementMap');
  var cards = [];
  var running = null;
  var dragged = false;
  var startX = null;

  function pad(v) { return (v < 10 ? '0' : '') + v; }

  // 第 i 张相对当前这张的位置：负数在左，正数在右。
  // 张数为偶数时正好在对面的那张，沿用它上一次所在的一侧，这样它只是原地淡出。
  function offset(i, prev) {
    var o = (((i - cur) % n) + n) % n;
    if (o > n / 2) return o - n;
    if (o === n / 2 && prev !== null && prev < 0) return -o;
    return o;
  }

  function layout() {
    cards.forEach(function (c, i) {
      var o = offset(i, c.o);
      var jump = c.o !== null && Math.abs(o - c.o) > n / 2;
      if (jump) c.el.style.transition = 'none';
      c.el.dataset.o = o;
      if (jump) {
        void c.el.offsetWidth;
        c.el.style.transition = '';
      }
      c.o = o;
      var show = o !== 0 && Math.abs(o) <= 3;
      c.el.tabIndex = show ? 0 : -1;
      c.el.setAttribute('aria-hidden', show ? 'false' : 'true');
    });
  }

  function caption() {
    var p = PHOTOS[cur];
    capTitle.textContent = p.title;
    capSub.textContent = p.sub || '';
    capNum.textContent = pad(cur + 1) + ' / ' + pad(n);
    rig.style.setProperty('--halo', p.halo);
  }

  // 新照片从来向的一侧以圆盘漫开；边缘的起伏由 SVG 位移滤镜给出，振幅中间大、两头归零
  function reveal(src, side) {
    if (running) running.commit();
    if (reduce || !disc.animate) {
      shot.src = src;
      return;
    }
    var at = side > 0 ? '100%' : '0%';
    var done = false;
    var raf = 0;
    disc.src = src;
    wrap.classList.add('is-liquid');

    var anim = disc.animate(
      [
        { clipPath: 'circle(0% at ' + at + ' 62%)' },
        { clipPath: 'circle(115% at ' + at + ' 62%)' }
      ],
      { duration: DURATION, easing: 'cubic-bezier(.65, 0, .2, 1)', fill: 'forwards' }
    );

    function wobble() {
      if (done) return;
      var t = Math.min(1, (anim.currentTime || 0) / DURATION);
      if (displace) displace.setAttribute('scale', (16 * Math.sin(Math.PI * t)).toFixed(2));
      raf = requestAnimationFrame(wobble);
    }
    wobble();

    function commit() {
      if (done) return;
      done = true;
      cancelAnimationFrame(raf);
      shot.src = src;
      anim.cancel();
      wrap.classList.remove('is-liquid');
      if (displace) displace.setAttribute('scale', '0');
      running = null;
    }
    anim.onfinish = commit;
    running = { commit: commit };
  }

  function goTo(next) {
    next = ((next % n) + n) % n;
    if (next === cur) return;
    var o = (((next - cur) % n) + n) % n;
    var side = o > n / 2 ? -1 : 1;
    cur = next;
    layout();
    caption();
    reveal(PHOTOS[cur].src, side);
  }

  function step(d) { goTo(cur + d); }

  // 卡片
  PHOTOS.forEach(function (p, i) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'card';
    b.setAttribute('aria-label', '查看：' + p.title);
    var img = new Image();
    img.src = p.src;
    img.alt = '';
    img.draggable = false;
    b.appendChild(img);
    b.addEventListener('click', function () {
      if (!dragged) goTo(i);
    });
    rig.insertBefore(b, phone);
    cards.push({ el: b, o: null });
  });

  shot.src = PHOTOS[0].src;
  layout();
  caption();

  // 状态栏时间
  function tick() {
    var d = new Date();
    statusTime.textContent = pad(d.getHours()) + ':' + pad(d.getMinutes());
  }
  tick();
  setInterval(tick, 30000);

  // 控制：按钮、键盘、拖动
  document.getElementById('cap-prev').addEventListener('click', function () { step(-1); });
  document.getElementById('cap-next').addEventListener('click', function () { step(1); });

  rig.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowRight') { step(1); e.preventDefault(); }
    else if (e.key === 'ArrowLeft') { step(-1); e.preventDefault(); }
    else if (e.key === 'Home') { goTo(0); e.preventDefault(); }
    else if (e.key === 'End') { goTo(n - 1); e.preventDefault(); }
  });

  rig.addEventListener('pointerdown', function (e) {
    if (e.button) return;
    startX = e.clientX;
    dragged = false;
  });
  window.addEventListener('pointerup', function (e) {
    if (startX === null) return;
    var dx = e.clientX - startX;
    startX = null;
    dragged = Math.abs(dx) > 6;
    if (Math.abs(dx) > DRAG_STEP) step(dx < 0 ? 1 : -1);
    setTimeout(function () { dragged = false; }, 0);
  });
  window.addEventListener('pointercancel', function () { startX = null; });
})();
