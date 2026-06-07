// Renders NEKOT legal pages from window.LEGAL with a language switcher.
(function () {
  "use strict";
  var L = window.LEGAL || {};
  var SUPPORTED = ["en", "uk", "ru", "ja", "zh-Hans", "es", "hi"];

  function pickLang() {
    var url = new URLSearchParams(location.search).get("lang");
    var stored = localStorage.getItem("nekot.lang");
    var nav = (navigator.language || "en");
    var navBase = nav.toLowerCase().indexOf("zh") === 0 ? "zh-Hans" : nav.slice(0, 2);
    var candidates = [url, stored, navBase, "en"];
    for (var i = 0; i < candidates.length; i++) {
      if (candidates[i] && L[candidates[i]]) return candidates[i];
    }
    return "en";
  }

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  function render(lang) {
    var d = L[lang] || L.en;
    document.documentElement.lang = lang;
    document.documentElement.dir = (d._meta && d._meta.dir) || "ltr";

    var page = document.body.getAttribute("data-page");
    var root = document.getElementById("app");
    root.innerHTML = "";

    // header
    var header = el("header", "site");
    var brand = el("div", "brand");
    var logo = el("img", "logo");
    logo.src = "assets/cat.png";
    logo.alt = "NEKOT";
    var btext = el("div");
    btext.appendChild(el("h1", null, d.brand));
    btext.appendChild(el("p", "tag", d.tagline));
    brand.appendChild(logo); brand.appendChild(btext);
    header.appendChild(brand);

    var right = el("div");
    var nav = el("nav", "top");
    [["index.html", d.nav.home, "home"], ["privacy.html", d.nav.privacy, "privacy"], ["terms.html", d.nav.terms, "terms"]]
      .forEach(function (n) {
        var a = el("a", page === n[2] ? "active" : null, n[1]);
        a.href = n[0] + "?lang=" + encodeURIComponent(lang);
        nav.appendChild(a);
      });
    right.appendChild(nav);

    var sel = el("select", "langpick");
    SUPPORTED.forEach(function (code) {
      if (!L[code]) return;
      var o = el("option", null, (L[code]._meta && L[code]._meta.langName) || code);
      o.value = code; if (code === lang) o.selected = true;
      sel.appendChild(o);
    });
    sel.addEventListener("change", function () {
      localStorage.setItem("nekot.lang", sel.value);
      var u = new URL(location.href); u.searchParams.set("lang", sel.value); location.href = u.toString();
    });
    right.appendChild(sel);
    header.appendChild(right);
    root.appendChild(header);

    var main = el("div");
    if (page === "home") {
      main.appendChild(el("h2", "page-title", d.home.title));
      main.appendChild(el("p", "intro", d.home.intro));
      var cards = el("div", "cards");
      [["privacy.html", d.nav.privacy, d.home.privacyCard], ["terms.html", d.nav.terms, d.home.termsCard]]
        .forEach(function (c) {
          var a = el("a", "card"); a.href = c[0] + "?lang=" + encodeURIComponent(lang);
          a.appendChild(el("h3", null, c[1])); a.appendChild(el("p", null, c[2]));
          cards.appendChild(a);
        });
      main.appendChild(cards);
    } else {
      var sec = d[page];
      main.appendChild(el("h2", "page-title", sec.title));
      main.appendChild(el("p", "updated", d.updated));
      main.appendChild(el("p", "intro", sec.intro));
      sec.sections.forEach(function (s) {
        var b = el("section", "block");
        b.appendChild(el("h3", null, s.h));
        b.appendChild(el("p", null, s.p));
        main.appendChild(b);
      });
    }
    root.appendChild(main);

    var footer = el("footer", "site");
    footer.appendChild(el("div", null, d.footer.copyright));
    footer.appendChild(el("div", null, d.footer.support));
    root.appendChild(footer);
  }

  render(pickLang());
})();
