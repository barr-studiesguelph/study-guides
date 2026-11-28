// One gentle, one-time feedback reminder.
// Shows a small card on a visitor's 4th page view. Closing it or opening the
// survey hides it for good. If browser storage is blocked, it never shows.
(function () {
  var FORM = "https://docs.google.com/forms/d/e/1FAIpQLSeo9opbeghVZQBGIgcvZvCzqKQ3hyMv2AI00okYSayICoDnlw/viewform";
  var KEY = "studyhub-feedback-v1";
  function load() {
    try { return JSON.parse(localStorage.getItem(KEY) || "{}"); } catch (e) { return null; }
  }
  function save(s) {
    try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {}
  }
  function check() {
    var s = load();
    if (!s || s.done) return;
    s.views = (s.views || 0) + 1;
    save(s);
    if (s.views < 4 || document.getElementById("sh-feedback")) return;
    var card = document.createElement("aside");
    card.id = "sh-feedback";
    card.className = "sh-feedback";
    card.setAttribute("aria-label", "Feedback survey");
    card.innerHTML =
      '<button type="button" class="sh-feedback__close" aria-label="Close">&times;</button>' +
      "<p>Are these guides helping? Four quick questions, anonymous.</p>" +
      '<p class="sh-feedback__actions"><a href="' + FORM + '" target="_blank" rel="noopener">Give feedback</a>' +
      '<button type="button" class="sh-feedback__no">No thanks</button></p>';
    function finish() {
      s.done = true;
      save(s);
      if (card.parentNode) card.parentNode.removeChild(card);
    }
    card.querySelector("a").addEventListener("click", finish);
    card.querySelector(".sh-feedback__close").addEventListener("click", finish);
    card.querySelector(".sh-feedback__no").addEventListener("click", finish);
    document.body.appendChild(card);
  }
  if (typeof document$ !== "undefined") document$.subscribe(check);
  else check();
})();
