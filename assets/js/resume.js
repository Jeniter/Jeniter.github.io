(function () {
  'use strict';

  // 经历内容。org 是左侧大标题，role 是职位，period 是起止时间，year 显示在右侧时间轴，
  // desc 是一句话介绍（最多两行），pts 是做了什么（名片式短句），
  // img 是卷筒上的卡片图片（assets/experience/ 里的文件名，没有就留空），bg 是图片没铺满时露出的底色。
  var ITEMS = [
    { org: '中南财经政法大学', role: '人工智能 + 会计 · 双学位', period: '2023.09 - 2027.06', year: '2023',
      img: '', bg: '#e9e5dc', desc: '', pts: [] },
    { org: 'Simen', role: '前端 · 测试 · 产品', period: '2025.10 起', year: '2025',
      img: 'simen.jpg', bg: '#efefef', desc: '面向普通人的桌面 Agent',
      pts: [
        '参与产品前端设计',
        '开展功能测试，反馈体验问题',
        '提出产品优化建议',
        '开发并上架飞书捷径，接入图片转 PDF、文案与视频生成等能力'
      ] },
    { org: 'OnlineClaw', role: '产品 · 测试', period: '2026 年初', year: '2026',
      img: 'onlineclaw.jpg', bg: '#6a6a73', desc: '对标 OpenClaw 的云端 Agent',
      pts: [
        '全量功能测试',
        '基于用户使用路径，迭代页面与产品架构',
        '产品上线并产生收入，后因大厂入局停止运营'
      ] },
    { org: 'ViceMe', role: '产品 · 增长', period: '至 2026.06', year: '2026',
      img: 'viceme.jpg', bg: '#f0f1ee', desc: '覆盖工作与生活的 AI 助手',
      pts: [
        '以产品经理视角完善产品',
        '按行业设计 Agent 使用场景，如房产中介、牙医',
        '在 Twitter、TikTok、Reddit 运营内容，获取用户',
        '对接海外博主，达成合作并推广产品'
      ] },
    { org: 'ViralKey', role: '产品 · 增长 · 小团队创业', period: '2026.07 - 2026.08', year: '2026',
      img: 'viralkey.jpg', bg: '#ecc5b9', desc: '面向海外市场的视频模板站',
      pts: [
        '用提示词工程制作视频音乐、音乐 MV 模板，涵盖 Y2K、美式街头、港风、日系、韩女风',
        '参与市场调研与竞品调研',
        '开展 SEO 调研，设计页面布局，布局关键词与长尾词',
        '联系海外网红合作，投放 Google、Meta 广告'
      ] },
    { org: 'OpenDev', role: 'COO · 黑客松生态运营 · 兼职', period: '2026.06 - 至今', year: '2026',
      img: 'opendev.jpg', bg: '#33292d', desc: '为国内大厂与企业提供 AI 算力',
      pts: [
        '对接黑客松活动，推动算力赞助合作并促成转化'
      ] },
    { org: '星穹方舟', role: '新媒体运营', period: '2026.09 - 2026.12', year: '2026',
      img: 'xingqiong.jpg', bg: '#f4f4f3', desc: 'AI 智能眼镜与智能戒指硬件公司',
      pts: [
        '发布帖子，招募用户，宣传公司',
        '对接工厂、技术与客户',
        '推动产品迭代'
      ] }
  ];

  // 联系方式：邮箱拆开存放再拼起来，避免被爬虫直接从页面源码里扫走
  var MAIL_USER = 'lohoangnam009';
  var MAIL_HOST = 'gmail.com';
  var WECHAT = 'yeeboo1823';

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
  var rdDesc = rd.querySelector('.rd__desc');
  var rdPts = rd.querySelector('.rd__pts');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function pad(v) { return (v < 10 ? '0' : '') + v; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  track.style.setProperty('--n', N);

  // 卡片和折痕
  var cards = [];
  var pleats = [];
  ITEMS.forEach(function (it) {
    var el = document.createElement('div');
    el.className = 'pc';
    el.style.setProperty('--bg', it.bg);
    el.setAttribute('aria-hidden', 'true');
    if (it.img) {
      var im = document.createElement('img');
      im.className = 'pc__img';
      im.src = 'assets/experience/' + it.img;
      im.alt = '';
      im.decoding = 'async';
      im.draggable = false;
      el.appendChild(im);
    }
    drum.appendChild(el);
    cards.push({ el: el, shown: true, w: 0 });
  });
  for (var j = 0; j < N - 1; j++) {
    var pair = [];
    for (var k = 0; k < 2; k++) {
      var pe = document.createElement('div');
      pe.className = 'pl';
      pe.setAttribute('aria-hidden', 'true');
      pe.style.setProperty('--bg', ITEMS[j + k].bg);
      drum.appendChild(pe);
      pair.push({ el: pe, shown: true, w: 0 });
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
  var CW = 190, CH = 230, PL = 50, R = 500, dAc = 0.46;
  var PW = 0.58;                                   // 折痕纸比卡片窄
  var wide = window.matchMedia('(max-width: 56rem)');

  function measure() {
    var r = scene.getBoundingClientRect();
    var asp = 0.6;                                   // 卡片高 / 宽：横版，贴近截图的比例
    var hFrac = wide.matches ? 0.62 : 0.36;
    CH = Math.min(r.height * hFrac, r.width * 0.86 * asp, 360);
    CW = CH / asp;
    PL = CH * 0.2;
    R = CH * 2.2;
    dAc = 2 * Math.asin(CH / (2 * R));
    drum.style.setProperty('--cw', CW + 'px');
    cards.forEach(function (c) { c.w = CW; c.el.style.width = CW + 'px'; c.el.style.height = CH + 'px'; });
    pleats.forEach(function (p) { p.forEach(function (q) { q.w = CW * PW; q.el.style.width = q.w + 'px'; q.el.style.height = PL + 'px'; }); });
  }

  function put(obj, A, B, baseLen, shade) {
    var dy = B.y - A.y;
    var dz = B.z - A.z;
    var a = Math.atan2(dz, dy);
    var len = Math.sqrt(dy * dy + dz * dz);
    obj.el.style.transform = 'translate3d(' + (-obj.w / 2).toFixed(2) + 'px,' + A.y.toFixed(2) + 'px,' + A.z.toFixed(2) + 'px) rotateX(' + a.toFixed(4) + 'rad) scaleY(' + (len / baseLen).toFixed(4) + ')';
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
    rdDesc.textContent = it.desc || '';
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
