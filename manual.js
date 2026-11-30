// 伪人防护手册 —— 滚动侵蚀
(function () {
  "use strict";

  var doc = document.documentElement;
  var mRead = document.getElementById("mRead");
  var mSim = document.getElementById("mSim");
  var mAuthor = document.getElementById("mAuthor");
  var mEcho = document.getElementById("mEcho");

  var targets = Array.prototype.slice.call(document.querySelectorAll("[data-erode]"));
  targets.forEach(function (el) {
    el.dataset.original = el.textContent.trim();
    el.dataset.done = "";
  });

  var ECHOES = ["", "附近有脚步声", "有人在看这一页", "它读得比你快", "你不必再往下", "已经太晚了"];

  var lastP = -1;
  var ticking = false;

  function progress() {
    var h = doc.scrollHeight - window.innerHeight;
    return h > 0 ? Math.min(1, Math.max(0, window.scrollY / h)) : 0;
  }

  function apply() {
    ticking = false;
    var p = progress();
    if (Math.abs(p - lastP) < 0.0015) return;
    lastP = p;

    document.body.style.setProperty("--p", p.toFixed(4));

    // 计量
    if (mRead) mRead.textContent = Math.round(p * 100) + "%";
    if (mSim) mSim.textContent = (0.04 + p * 0.94).toFixed(2);
    if (mAuthor) {
      mAuthor.textContent = p > 0.62 ? "乙" : (p > 0.5 ? "县警长办公室（存疑）" : "县警长办公室");
    }
    if (mEcho) {
      var idx = Math.min(ECHOES.length - 1, Math.floor(p * ECHOES.length));
      mEcho.textContent = p > 0.35 ? ECHOES[idx] : "";
    }

    // 逐行改写
    targets.forEach(function (el) {
      var at = parseFloat(el.dataset.at || "1");
      if (p >= at && !el.dataset.done) {
        el.dataset.done = "1";
        el.classList.add("glitching");
        setTimeout(function () {
          el.textContent = el.dataset.text;
          setTimeout(function () { el.classList.remove("glitching"); }, 420);
        }, 120);
      }
    });
  }

  function onScroll() {
    if (ticking) return;
    ticking = true;
    setTimeout(function () {
      ticking = false;
      apply();
    }, 60);
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  apply();
})();
