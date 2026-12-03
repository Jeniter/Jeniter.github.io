(function () {
  'use strict';

  // 照片放在 assets/photos/。halo 是切到这张时背后光晕的颜色；
  // pos 是两侧小卡片里取景的水平位置（0 到 100），让脸留在卡片里。
  var PHOTOS = [
    { src: 'assets/photos/01.jpg', halo: '#dde48b', pos: 35 },
    { src: 'assets/photos/02.jpg', halo: '#b78f6a', pos: 59 },
    { src: 'assets/photos/03.jpg', halo: '#c9a98e', pos: 93 },
    { src: 'assets/photos/04.jpg', halo: '#e6ac89', pos: 47 },
    { src: 'assets/photos/05.jpg', halo: '#94b464', pos: 39 },
    { src: 'assets/photos/06.jpg', halo: '#9fb1d1', pos: 49 },
    { src: 'assets/photos/07.jpg', halo: '#c0957b', pos: 52 },
    { src: 'assets/photos/08.jpg', halo: '#aeb464', pos: 72 },
    { src: 'assets/photos/09.jpg', halo: '#d1b69f', pos: 53 },
    { src: 'assets/photos/10.jpg', halo: '#c0b87d', pos: 59 },
    { src: 'assets/photos/11.jpg', halo: '#cd684b', pos: 86 },
    { src: 'assets/photos/12.jpg', halo: '#d2b09d', pos: 44 },
    { src: 'assets/photos/13.jpg', halo: '#bfa67a', pos: 50 },
    { src: 'assets/photos/14.jpg', halo: '#96b3cd', pos: 69 },
    { src: 'assets/photos/15.jpg', halo: '#b47e64', pos: 28 },
    { src: 'assets/photos/16.jpg', halo: '#b4a264', pos: 70 }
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
  var igMedia = document.getElementById('ig-media');
  var igCount = document.getElementById('ig-count');
  var igDots = document.getElementById('ig-dots');
  var igLike = document.getElementById('ig-like');
  var igLikes = document.getElementById('ig-likes');
  var capTitle = document.getElementById('cap-title');
  var capSub = document.getElementById('cap-sub');
  var capNum = document.getElementById('cap-num');
  var dots = [];
  var displace = document.querySelector('#liquid feDisplacementMap');
  var cards = [];
  var running = null;
  var dragged = false;
  var startX = null;

  function pad(v) { return (v < 10 ? '0' : '') + v; }

  // 一个照片图层 = 模糊放大的底 + 完整原图
  function setLayer(layer, src) {
    var imgs = layer.querySelectorAll('img');
    imgs[0].src = src;
    imgs[1].src = src;
  }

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
    igCount.textContent = (cur + 1) + '/' + n;
    rig.style.setProperty('--halo', p.halo);
    dots.forEach(function (d, i) {
      var k = Math.abs(i - cur);
      d.className = k === 0 ? 'is-on' : k === 1 ? '' : k === 2 ? 'is-near' : k === 3 ? 'is-far' : 'is-gone';
    });
    showLikes(false);
  }

  // 新照片从来向的一侧以圆盘漫开；边缘的起伏由 SVG 位移滤镜给出，振幅中间大、两头归零
  function reveal(src, side) {
    if (running) running.commit();
    if (reduce || !disc.animate) {
      setLayer(shot, src);
      return;
    }
    var at = side > 0 ? '100%' : '0%';
    var done = false;
    var raf = 0;
    setLayer(disc, src);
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
      setLayer(shot, src);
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
    img.style.objectPosition = (p.pos == null ? 50 : p.pos) + '% 50%';
    b.appendChild(img);
    b.addEventListener('click', function () {
      if (!dragged) goTo(i);
    });
    rig.insertBefore(b, phone);
    cards.push({ el: b, o: null });
  });

  PHOTOS.forEach(function () {
    var d = document.createElement('i');
    igDots.appendChild(d);
    dots.push(d);
  });

  // 点赞：每张照片各算各的，每个人对每张照片只能赞一次，赞过不能取消。
  // 赞过的记在这个浏览器里，用图片路径当 key，以后调整照片顺序也不会串。
  // 双击照片也算一次，并冒出一个大爱心（已经赞过的只冒爱心，不再加）。
  var LIKED_KEY = 'photowall-liked';
  var liked = {};
  try {
    localStorage.removeItem('photowall-likes');   // 旧版的总计数，不再使用
    var saved = JSON.parse(localStorage.getItem(LIKED_KEY));
    if (saved && typeof saved === 'object' && !Array.isArray(saved)) liked = saved;
  } catch (e) {}

  function showLikes(bump) {
    var on = !!liked[PHOTOS[cur].src];
    igLikes.textContent = on ? '1' : '0';       // 没有后端，每个访客只看得到自己这一票
    igLike.classList.toggle('is-liked', on);
    igLike.setAttribute('aria-pressed', on ? 'true' : 'false');
    if (!bump) return;
    igLikes.classList.remove('bump');
    igLike.classList.remove('pop');
    void igLikes.offsetWidth;
    igLikes.classList.add('bump');
    igLike.classList.add('pop');
  }
  function addLike() {
    var src = PHOTOS[cur].src;
    if (liked[src]) return;
    liked[src] = 1;
    try { localStorage.setItem(LIKED_KEY, JSON.stringify(liked)); } catch (e) {}
    showLikes(true);
  }
  igLike.addEventListener('click', addLike);
  igMedia.addEventListener('dblclick', function () {
    addLike();
    var h = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    h.setAttribute('viewBox', '0 0 24 24');
    h.setAttribute('class', 'burst');
    h.innerHTML = '<path d="M12 20.5s-7.5-4.6-9.2-9.3C1.6 7.9 3.6 4.5 7 4.5c2 0 3.5 1.1 5 3 1.5-1.9 3-3 5-3 3.4 0 5.4 3.4 4.2 6.7C19.5 15.9 12 20.5 12 20.5z"/>';
    igMedia.appendChild(h);
    setTimeout(function () { h.remove(); }, 900);
  });

  setLayer(shot, PHOTOS[0].src);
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
