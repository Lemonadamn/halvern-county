// 伪人防护手册 —— 滚动侵蚀 + 伪人鉴定测试
(function () {
  "use strict";

  var doc = document.documentElement;
  var mRead = document.getElementById("mRead");
  var mSim = document.getElementById("mSim");
  var mAuthor = document.getElementById("mAuthor");
  var mEcho = document.getElementById("mEcho");

  var targets = Array.prototype.slice.call(document.querySelectorAll("[data-erode]"));
  targets.forEach(function (el) { el.dataset.done = ""; });

  var ECHOES = ["", "附近有脚步声", "有人在看这一页", "它读得比你快", "你不必再往下", "已经太晚了"];
  var erosionBoost = 0;          // 测试进行到雪花时提前的进度
  var lastP = -1;
  var ticking = false;

  function rawProgress() {
    var h = doc.scrollHeight - window.innerHeight;
    return h > 0 ? Math.min(1, Math.max(0, window.scrollY / h)) : 0;
  }

  function apply() {
    ticking = false;
    var p = Math.min(1, rawProgress() + erosionBoost);
    if (Math.abs(p - lastP) < 0.0015) return;
    lastP = p;

    document.body.style.setProperty("--p", p.toFixed(4));
    if (mRead) mRead.textContent = Math.round(p * 100) + "%";
    if (mSim) mSim.textContent = (0.04 + p * 0.94).toFixed(2);
    if (mAuthor) mAuthor.textContent = p > 0.62 ? "乙" : (p > 0.5 ? "县警长办公室（存疑）" : "县警长办公室");
    if (mEcho) {
      var idx = Math.min(ECHOES.length - 1, Math.floor(p * ECHOES.length));
      mEcho.textContent = p > 0.35 ? ECHOES[idx] : "";
    }

    targets.forEach(function (el) {
      var at = parseFloat(el.dataset.at || "1");
      if (p >= at && !el.dataset.done) {
        el.dataset.done = "1";
        var txt = el.dataset.text;
        if (!txt) return;
        el.classList.add("glitching");
        setTimeout(function () {
          el.textContent = txt;
          setTimeout(function () { el.classList.remove("glitching"); }, 420);
        }, 120);
      }
    });
  }

  function onScroll() {
    if (ticking) return;
    ticking = true;
    setTimeout(apply, 60);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  apply();

  /* ── 伪人鉴定测试 ─────────────────────────────── */
  var btnStart = document.getElementById("testStart");
  var btnStop = document.getElementById("testStop");
  var frameImg = document.getElementById("frameImg");
  var frameCap = document.getElementById("frameCap");
  var frameNo = document.getElementById("frameNo");
  var note = document.getElementById("testNote");
  var screenEl = document.getElementById("screen");
  if (!btnStart || !frameImg) return;

  var FRAMES = [
    { src: "img/t1-open.png", cap: "第一型 · 邪恶二重生", ms: 3200 },
    { src: "img/t1-1.png", cap: "第一型 · 哪一个是本人", ms: 4200 },
    { src: "img/t1-2.png", cap: "第一型 · 哪一个是本人", ms: 4200 },
    { src: "img/snow.png", cap: "第二型 · 无图像", ms: 5200, snow: true },
    { src: "img/t3-open.png", cap: "第三型", ms: 3200 },
    { src: "img/t3-1.png", cap: "第三型 · 哪一个是本人", ms: 4200 },
    { src: "img/t3-2.png", cap: "第三型 · 哪一个是本人", ms: 4200 },
    { src: "img/end.png", cap: "测试结束", ms: 0 }
  ];

  var audio = null;
  var stopFlag = false;
  var idx = 0;

  function startNoise() {
    try {
      var Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      var ctx = new Ctx();
      var len = ctx.sampleRate * 2;
      var buf = ctx.createBuffer(1, len, ctx.sampleRate);
      var data = buf.getChannelData(0);
      for (var i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * 0.6;

      var src = ctx.createBufferSource();
      src.buffer = buf;
      src.loop = true;

      var lp = ctx.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.value = 1800;

      var hp = ctx.createBiquadFilter();
      hp.type = "highpass";
      hp.frequency.value = 220;

      var gain = ctx.createGain();
      gain.gain.value = 0.0001;

      src.connect(hp).connect(lp).connect(gain).connect(ctx.destination);
      src.start();

      audio = { ctx: ctx, gain: gain, src: src };
    } catch (e) { /* 静默失败 */ }
  }

  function setGain(v, sec) {
    if (!audio) return;
    var t = audio.ctx.currentTime;
    audio.gain.gain.cancelScheduledValues(t);
    audio.gain.gain.setTargetAtTime(v, t, sec || 0.35);
  }

  function stopNoise() {
    if (!audio) return;
    try {
      setGain(0.0001, 0.2);
      setTimeout(function () {
        try { audio.src.stop(); audio.ctx.close(); } catch (e) {}
        audio = null;
      }, 600);
    } catch (e) { audio = null; }
  }

  function showFrame(i) {
    var f = FRAMES[i];
    frameImg.src = f.src;
    frameImg.hidden = false;
    frameCap.textContent = f.cap;
    frameNo.textContent = String(i).padStart(2, "0") + " / 08";
    screenEl.classList.toggle("is-snow", !!f.snow);

    if (f.snow) {
      // 雪花 = 第二型，侵蚀从此开始（提前）
      document.body.classList.add("snowed");
      erosionBoost = Math.max(erosionBoost, 0.12);
      lastP = -1;
      apply();
      setGain(0.085, 0.5);
    } else {
      setGain(i === 0 ? 0.018 : 0.014, 0.5);
    }
  }

  function advance() {
    if (stopFlag) return;
    idx += 1;
    if (idx >= FRAMES.length) { finish(); return; }
    showFrame(idx);
    var f = FRAMES[idx];
    if (f.ms > 0) setTimeout(advance, f.ms);
    else finish();
  }

  function finish() {
    stopFlag = true;
    btnStart.disabled = false;
    btnStart.textContent = "重新测试";
    btnStop.disabled = true;
    stopNoise();
    if (note) {
      note.textContent = "测试结束。您已通过。多出来的那一位，已被登记。";
    }
  }

  btnStart.addEventListener("click", function () {
    stopFlag = false;
    idx = 0;
    btnStart.disabled = true;
    btnStart.textContent = "测试中…";
    btnStop.disabled = false;
    if (note) note.textContent = "";
    startNoise();
    showFrame(0);
    setTimeout(function () {
      setGain(0.016, 0.6);
      setTimeout(advance, FRAMES[0].ms);
    }, 60);
  });

  btnStop.addEventListener("click", function () {
    stopFlag = true;
    btnStart.disabled = false;
    btnStart.textContent = "重新测试";
    btnStop.disabled = true;
    stopNoise();
    if (note) note.textContent = "测试已中止。中止本身记为一次异常。";
  });
})();
