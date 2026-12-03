(function () {
  'use strict';

  // 经历内容。org 是卡片和左侧的大标题，role 是职位，period 是起止时间，year 显示在卡片角上和右侧时间轴，
  // pts 是工作内容（几条都行，也可以没有），c1 / c2 是这张卡片的渐变色。
  var ITEMS = [
    { org: '中南财经政法大学', role: '人工智能 + 会计 · 双学位', period: '2023.09 - 2027.06', year: '2023', c1: '#5b5f6b', c2: '#9aa0ac',
      pts: [] },
    { org: '猴子说话 · Simen', role: '前端设计 · 产品测试 · 产品', period: '2025.10 起', year: '2025', c1: '#c8553d', c2: '#d9892b',
      pts: [
        'Simen 是给普通人用的桌面 Agent，像一个工作版的 Cursor，能帮你处理文件、图片这些日常操作。',
        '我做前端设计和产品测试，也从产品的角度想怎么让用户更愿意用它。',
        '我还单独做了飞书捷径：把外部 API 包装成在飞书里能直接调用的小工具，比如图片转 PDF、生成文案、生成视频，并自己上架。'
      ] },
    { org: '猴子说话 · OnlineClaw', role: '产品 · 测试', period: '2026 年初', year: '2026', c1: '#2f6f8f', c2: '#3fa7a7',
      pts: [
        '2026 年初 OpenClaw 很火，我们做了自己的版本 OnlineClaw：一个云端 Agent，可以接管你的电脑，处理一整套工作任务。',
        '我做全量测试，也做产品迭代：顺着用户的使用路径，优化产品的页面和整体架构。',
        'OnlineClaw 上线后赚到了一些钱。几个月后热度过去，大厂也下场了，我们就停掉了这个项目。'
      ] },
    { org: '猴子说话 · ViceMe', role: '产品与增长', period: '至 2026.06', year: '2026', c1: '#6a4fb3', c2: '#d06aa8',
      pts: [
        'ViceMe 是一个帮人打理工作和生活的 AI 助手。我们一个行业一个行业地挖，看这一行的人想让 Agent 替他做什么。',
        '比如房产中介：客户一进 App 看房，Agent 就主动联系，约看房时间，一路跟到成交。牙医也一样，病人想预约时，Agent 马上接手。',
        '我继续从产品经理的角度打磨 ViceMe；上线后在 Twitter、TikTok、Reddit 发内容拉用户，也去找海外网红谈合作宣传。'
      ] },
    { org: 'ViralKey', role: '产品 · 增长', period: '2026.07 - 2026.08', year: '2026', c1: '#b0414f', c2: '#e0825f',
      pts: [
        'ViralKey 是我和一个小团队从零做起的视频模板站。我们写了一整套提示词，做成视频音乐、音乐 MV 等类别的模板，每类下面还有 Y2K、美式街头、港风、日系、韩女风这些外国用户喜欢的预设风格。',
        '我从最早的市场调研、竞品调研开始参与。产品做出来以后，我做 SEO 调研，设计页面布局，在页面里埋关键词和长尾词，提高自然搜索排名。',
        '后期我联系海外网红合作推广，也投 Google 和 Meta 广告。'
      ] },
    { org: 'OpenDev', role: 'COO · 黑客松生态运营 · 兼职', period: '2026.06 - 至今', year: '2026', c1: '#2f7d57', c2: '#7fae45',
      pts: [
        'OpenDev 是一家算力公司，给国内的大厂和企业提供 AI 算力。',
        '我所在的部门赞助黑客松活动。我负责对接这些活动，推进算力赞助合作，带来转化。'
      ] },
    { org: '星穹方舟', role: '新媒体运营', period: '2026.09 - 2026.12', year: '2026', c1: '#2b4fb3', c2: '#5fa8e8',
      pts: [
        '星穹方舟做 AI 硬件，产品是智能眼镜和智能戒指。',
        '我做新媒体运营：发帖、招募用户、宣传公司。',
        '我也在产品和用户之间牵线：对接工厂、技术和客户，把反馈带回来，推动产品迭代。'
      ] }
  ];

  // 联系方式：邮箱拆开存放再拼起来，避免被爬虫直接从页面源码里扫走
  var MAIL_USER = 'lohoangnam009';
  var MAIL_HOST = 'gmail.com';
  var WECHAT = 'yeeboo1823';

  var STEP_VH = 0.42;                       // 与 CSS 里 .rtrack 的 42svh 保持一致
  var TH_CLOSED = 74 * Math.PI / 180;       // 静止时折痕合拢的角度
  var TH_OPEN = 5 * Math.PI / 180;          // 滚得快时折痕打开的角度

  var track = document.getElementById('rtrack');
  if (!track) return;

  var N = ITEMS.length;
  var pin = track.querySelector('.rpin');
  var scene = document.getElementById('rscene');
  var drum = document.getElementById('rdrum');
  var tl = document.getElementById('tl');
  var rd = document.getElementById('rd');
  var rdIdx = rd.querySelector('.rd__idx');
  var rdOrg = rd.querySelector('.rd__org');
  var rdRole = rd.querySelector('.rd__role');
  var rdPeriod = rd.querySelector('.rd__period');
  var rdPts = rd.querySelector('.rd__pts');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function pad(v) { return (v < 10 ? '0' : '') + v; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  track.style.setProperty('--n', N);

  // 吸附点：滚动停下后，浏览器会把页面吸到最近的一段经历上
  ITEMS.forEach(function (_, i) {
    var s = document.createElement('div');
    s.className = 'rsnap';
    s.setAttribute('aria-hidden', 'true');
    s.style.top = 'calc(' + i + ' * ' + (STEP_VH * 100) + 'svh)';
    track.appendChild(s);
  });

  // 卡片和折痕
  var cards = [];
  var pleats = [];
  ITEMS.forEach(function (it, i) {
    var el = document.createElement('div');
    el.className = 'pc';
    el.style.setProperty('--c1', it.c1);
    el.style.setProperty('--c2', it.c2);
    el.setAttribute('aria-hidden', 'true');
    var top = document.createElement('div');
    top.className = 'pc__top';
    var num = document.createElement('span');
    num.className = 'pc__num';
    num.textContent = pad(i + 1);
    var yr = document.createElement('span');
    yr.className = 'pc__year';
    yr.textContent = it.year;
    top.appendChild(num);
    top.appendChild(yr);
    var bot = document.createElement('div');
    var org = document.createElement('p');
    org.className = 'pc__org';
    org.textContent = it.org;
    var role = document.createElement('p');
    role.className = 'pc__role';
    role.textContent = it.role;
    bot.appendChild(org);
    bot.appendChild(role);
    el.appendChild(top);
    el.appendChild(bot);
    drum.appendChild(el);
    cards.push({ el: el, shown: true });
  });
  for (var j = 0; j < N - 1; j++) {
    var pair = [];
    for (var k = 0; k < 2; k++) {
      var pe = document.createElement('div');
      pe.className = 'pl';
      pe.setAttribute('aria-hidden', 'true');
      drum.appendChild(pe);
      pair.push({ el: pe, shown: true });
    }
    pleats.push(pair);
  }

  // 时间轴
  var tlItems = ITEMS.map(function (it, i) {
    var li = document.createElement('li');
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'tl__item';
    var n = document.createElement('span');
    n.className = 'tl__n';
    n.textContent = pad(i + 1);
    var nm = document.createElement('span');
    nm.className = 'tl__name';
    nm.textContent = it.org;
    var y = document.createElement('span');
    y.className = 'tl__y';
    y.textContent = it.year;
    b.appendChild(n);
    b.appendChild(nm);
    b.appendChild(y);
    b.addEventListener('click', function () { go(i); });
    li.appendChild(b);
    tl.appendChild(li);
    return b;
  });

  // ---------- 几何 ----------
  // 纸带绕在一个横轴的圆筒上。卡片是平的，两端都落在圆筒表面；
  // 相邻两张卡片之间是一道“屋脊”折痕：两块长 PL 的纸，从圆筒表面向外鼓起再落回去。
  var CW = 280, CH = 160, PL = 35, R = 350, dAc = 0.46;

  function measure() {
    var r = scene.getBoundingClientRect();
    CW = Math.min(r.width * 0.82, 300);
    CH = CW * 0.58;
    PL = CH * 0.22;
    R = CH * 2.2;
    dAc = 2 * Math.asin(CH / (2 * R));
    drum.style.setProperty('--cw', CW + 'px');
    cards.forEach(function (c) { c.el.style.width = CW + 'px'; c.el.style.height = CH + 'px'; });
    pleats.forEach(function (p) { p.forEach(function (q) { q.el.style.width = CW + 'px'; q.el.style.height = PL + 'px'; }); });
  }

  function put(obj, A, B, baseLen, shade) {
    var dy = B.y - A.y;
    var dz = B.z - A.z;
    var a = Math.atan2(dz, dy);
    var len = Math.sqrt(dy * dy + dz * dz);
    obj.el.style.transform = 'translate3d(' + (-CW / 2).toFixed(2) + 'px,' + A.y.toFixed(2) + 'px,' + A.z.toFixed(2) + 'px) rotateX(' + a.toFixed(4) + 'rad) scaleY(' + (len / baseLen).toFixed(4) + ')';
    obj.el.style.setProperty('--sh', shade.toFixed(3));
    return a;
  }

  // 假光源：从上方偏前照下来
  function lambert(a) { return Math.abs(Math.sin(a) * 0.45 + Math.cos(a) * 0.89); }

  function show(obj, on) {
    if (obj.shown === on) return;
    obj.shown = on;
    obj.el.style.display = on ? '' : 'none';
  }

  function pt(a) { return { y: R * Math.sin(a), z: R * Math.cos(a) - R }; }

  function render(pos, open) {
    var theta = TH_CLOSED + (TH_OPEN - TH_CLOSED) * open;
    var chord = 2 * PL * Math.cos(theta);
    var dAp = 2 * Math.asin(Math.min(1, chord / (2 * R)));
    var hf = PL * Math.sin(theta);
    var pitch = dAc + dAp;
    var i;

    for (i = 0; i < N; i++) {
      var ac = (i - pos) * pitch;
      var on = Math.abs(ac) < 1.25;
      show(cards[i], on);
      if (!on) continue;
      var a = put(cards[i], pt(ac - dAc / 2), pt(ac + dAc / 2), CH, 0);
      var sh = clamp((1 - lambert(a) / 0.89) * 0.55, 0, 0.6) + Math.min(Math.abs(ac), 1.2) * 0.1;
      cards[i].el.style.setProperty('--sh', sh.toFixed(3));
    }

    for (i = 0; i < N - 1; i++) {
      var aA = (i - pos) * pitch + dAc / 2;
      var aB = aA + dAp;
      var vis = Math.abs(aA) < 1.25;
      show(pleats[i][0], vis);
      show(pleats[i][1], vis);
      if (!vis) continue;
      var A = pt(aA);
      var B = pt(aB);
      var am = (aA + aB) / 2;
      var F = {
        y: (A.y + B.y) / 2 + Math.sin(am) * hf,
        z: (A.z + B.z) / 2 + Math.cos(am) * hf
      };
      var a1 = Math.atan2(F.z - A.z, F.y - A.y);
      var a2 = Math.atan2(B.z - F.z, B.y - F.y);
      var dim = Math.min(Math.abs(am), 1.2) * 0.1;
      put(pleats[i][0], A, F, PL, clamp((1 - lambert(a1) / 0.9) * 0.7, 0, 0.65) + dim);
      put(pleats[i][1], F, B, PL, clamp((1 - lambert(a2) / 0.9) * 0.7, 0, 0.65) + dim);
    }
  }

  // ---------- 内容 ----------
  var shownIdx = -1;
  function setDetail(i) {
    if (i === shownIdx) return;
    var first = shownIdx === -1;
    shownIdx = i;
    var it = ITEMS[i];
    rdIdx.textContent = pad(i + 1) + ' / ' + pad(N);
    rdOrg.textContent = it.org;
    rdRole.textContent = it.role;
    rdRole.hidden = !it.role;
    rdPeriod.textContent = it.period;
    rdPts.textContent = '';
    it.pts.forEach(function (t) {
      var li = document.createElement('li');
      li.textContent = t;
      rdPts.appendChild(li);
    });
    tlItems.forEach(function (b, k) {
      var on = k === i;
      b.classList.toggle('is-on', on);
      if (on) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current');
    });
    // 窄屏时时间轴是横排的，让当前项滚到可见处（只动时间轴本身，不带动整个页面）
    var cur = tlItems[i];
    if (tl.scrollWidth > tl.clientWidth + 1) {
      var want = cur.parentNode.offsetLeft - (tl.clientWidth - cur.offsetWidth) / 2;
      tl.scrollTo({ left: want, behavior: first || reduce ? 'auto' : 'smooth' });
    }
    if (!first && !reduce) {
      rd.classList.remove('is-in');
      void rd.offsetWidth;
      rd.classList.add('is-in');
    }
  }

  // ---------- 滚动驱动 ----------
  var target = 0;
  var pos = 0;
  var vs = 0;
  var open = 0;
  var last = 0;
  var raf = 0;
  var manual = 0;                 // 屏幕太矮、页面不固定时，靠这个手动切换

  function total() { return track.offsetHeight - pin.offsetHeight; }

  function readTarget() {
    var t = total();
    if (t < 2) { target = manual; return; }
    var p = clamp(-track.getBoundingClientRect().top / t, 0, 1);
    target = p * (N - 1);
  }

  function frame(now) {
    var dt = Math.min(0.05, (now - last) / 1000 || 0.016);
    last = now;
    var prev = pos;
    pos += (target - pos) * (1 - Math.exp(-dt / 0.085));
    // 滚得越快折痕开得越大；停下后折痕比打开时合得慢一点，更像纸
    vs += ((pos - prev) / dt - vs) * (1 - Math.exp(-dt / 0.08));
    var want = clamp(Math.abs(vs) / 2.2, 0, 1);
    open += (want - open) * (1 - Math.exp(-dt / (want > open ? 0.06 : 0.22)));
    render(pos, open);
    setDetail(clamp(Math.round(pos), 0, N - 1));
    if (Math.abs(target - pos) > 0.0005 || open > 0.004) {
      raf = requestAnimationFrame(frame);
    } else {
      pos = target; open = 0; vs = 0;
      render(pos, 0);
      setDetail(clamp(Math.round(pos), 0, N - 1));
      raf = 0;
    }
  }

  function kick() {
    readTarget();
    if (reduce) {
      pos = target; open = 0; vs = 0;
      render(pos, 0);
      setDetail(clamp(Math.round(pos), 0, N - 1));
      return;
    }
    if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); }
  }

  function go(i) {
    i = clamp(i, 0, N - 1);
    var t = total();
    if (t < 2) { manual = i; kick(); return; }
    var y = window.pageYOffset + track.getBoundingClientRect().top + (t / (N - 1)) * i;
    window.scrollTo({ top: Math.round(y), behavior: reduce ? 'auto' : 'smooth' });
  }

  window.addEventListener('scroll', kick, { passive: true });
  if ('ResizeObserver' in window) new ResizeObserver(function () { measure(); kick(); }).observe(scene);
  window.addEventListener('resize', function () { measure(); kick(); });

  // 键盘：焦点在卷筒上时，上下左右切换；到头了就放行，让页面照常滚动
  scene.addEventListener('keydown', function (e) {
    var cur = clamp(Math.round(target), 0, N - 1);
    var d = 0;
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight' || e.key === 'PageDown') d = 1;
    else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft' || e.key === 'PageUp') d = -1;
    else if (e.key === 'Home') d = -cur;
    else if (e.key === 'End') d = N - 1 - cur;
    if (!d || cur + d < 0 || cur + d > N - 1) return;
    e.preventDefault();
    go(cur + d);
  });

  // 鼠标拖动卷筒：拖多少，纸带就跟多少
  var drag = null;
  scene.addEventListener('pointerdown', function (e) {
    if (e.pointerType !== 'mouse' || e.button) return;
    drag = e.clientY;
    scene.setPointerCapture(e.pointerId);
    scene.classList.add('is-drag');
  });
  scene.addEventListener('pointermove', function (e) {
    if (drag === null) return;
    var dy = e.clientY - drag;
    drag = e.clientY;
    var t = total();
    if (t < 2) return;
    var perCard = t / (N - 1);
    var pitchPx = CH * 1.15;
    window.scrollBy({ top: -dy * (perCard / pitchPx), behavior: 'instant' });
  });
  function endDrag() { drag = null; scene.classList.remove('is-drag'); }
  scene.addEventListener('pointerup', endDrag);
  scene.addEventListener('pointercancel', endDrag);

  // ---------- 联系方式 ----------
  var mail = document.getElementById('r-mail');
  var wx = document.getElementById('r-wx');
  if (mail) {
    var addr = MAIL_USER + '@' + MAIL_HOST;
    mail.href = 'mailto:' + addr;
    mail.querySelector('small').textContent = addr;
  }
  if (wx) {
    var small = wx.querySelector('small');
    small.textContent = WECHAT;
    var timer = 0;
    wx.addEventListener('click', function () {
      function done(ok) {
        small.textContent = ok ? '已复制' : WECHAT;
        clearTimeout(timer);
        timer = setTimeout(function () { small.textContent = WECHAT; }, 1600);
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(WECHAT).then(function () { done(true); }, function () { done(false); });
      } else {
        done(false);
      }
    });
  }

  measure();
  readTarget();
  pos = target;
  render(pos, 0);
  setDetail(clamp(Math.round(pos), 0, N - 1));
})();
