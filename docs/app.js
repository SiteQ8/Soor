/*
  The language switch. Arabic is the default. The choice is remembered on this
  device only, and every part of the page that draws its own text listens for
  the soor:lang event to draw it again in the new language.
*/
(function () {
  "use strict";

  var root = document.documentElement;
  var btn = document.getElementById("lang");
  if (!btn) return;
  var titles = { ar: document.title, en: root.getAttribute("data-title-en") || document.title };

  var about = Array.prototype.slice.call(document.querySelectorAll('a[href="about/"]'));

  function setLang(next) {
    root.lang = next;
    root.dir = next === "ar" ? "rtl" : "ltr";
    document.title = titles[next];
    btn.textContent = next === "ar" ? "English" : "العربية";
    btn.lang = next === "ar" ? "en" : "ar";
    about.forEach(function (a) { a.setAttribute("href", next === "ar" ? "about/" : "about/en/"); });
    try { localStorage.setItem("soor.lang", next); } catch (e) {}
    document.dispatchEvent(new CustomEvent("soor:lang", { detail: next }));
  }

  btn.addEventListener("click", function () {
    setLang(root.lang === "en" ? "ar" : "en");
  });

  try {
    var saved = localStorage.getItem("soor.lang");
    if ((saved === "ar" || saved === "en") && saved !== root.lang) setLang(saved);
  } catch (e) {}
})();
