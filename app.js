// Halvern County — page behaviour
(function () {
  "use strict";

  /* clock */
  var clock = document.getElementById("clock");
  function tick() {
    if (!clock) return;
    var d = new Date();
    clock.textContent = String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0");
  }
  tick();
  setInterval(tick, 15000);

  /* night mode: 03:00, or ?night=1 */
  var force = /(^|[?&])night(=|&|$)/.test(location.search);
  if (force || new Date().getHours() === 3) document.body.classList.add("night");

  /* notice line rewrites itself when read */
  var swapLine = document.getElementById("swapLine");
  if (swapLine && "IntersectionObserver" in window) {
    var a = swapLine.dataset.a;
    var b = swapLine.dataset.b;
    var fired = false;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting && !fired) {
          fired = true;
          swapLine.style.opacity = "0";
          setTimeout(function () {
            swapLine.textContent = b;
            swapLine.classList.add("changed");
            swapLine.style.opacity = "1";
          }, 300);
        }
      });
    }, { threshold: 0.8 });
    io.observe(swapLine);
  }

  /* identification cards light up in sequence */
  var cards = Array.prototype.slice.call(document.querySelectorAll(".ident-card"));
  if (cards.length && "IntersectionObserver" in window) {
    cards.forEach(function (c, i) { c.style.transitionDelay = (i * 70) + "ms"; });
    var io2 = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) e.target.classList.add("lit");
      });
    }, { threshold: 0.35 });
    cards.forEach(function (c) { io2.observe(c); });
  } else {
    cards.forEach(function (c) { c.classList.add("lit"); });
  }

  /* site ID: five clicks reveals the supplemental note */
  var code = document.getElementById("siteCode");
  var hidden = document.getElementById("hiddenNotice");
  if (code && hidden) {
    var clicks = 0;
    code.addEventListener("click", function () {
      clicks += 1;
      if (clicks >= 5) hidden.classList.add("show");
    });
  }

  /* switchboard */
  var hot = document.querySelector(".contact b");
  if (hot) {
    hot.title = "Click to call";
    hot.addEventListener("click", function () {
      if (hot.dataset.tapped) return;
      hot.dataset.tapped = "1";
      var h = new Date().getHours();
      var night = h >= 22 || h < 4;
      hot.insertAdjacentHTML("afterend",
        "<small style='display:block;color:#c08a6a'>" +
        (night ? "The line is recording. It is not ringing in the building." : "Please call during office hours.") +
        "</small>");
    });
  }
})();
