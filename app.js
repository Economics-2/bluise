/* Bluise Blog — মূল লজিক */
(function () {
  "use strict";

  var POSTS_PER_PAGE = 6;
  var state = { query: "", category: "সব", page: 1 };

  /* ---------- থিম ---------- */
  function initTheme() {
    var saved = null;
    try { saved = localStorage.getItem("bluise-theme"); } catch (e) {}
    if (saved) document.documentElement.setAttribute("data-theme", saved);
    var btn = document.getElementById("theme-toggle");
    if (btn) {
      updateThemeBtn(btn);
      btn.addEventListener("click", function () {
        var cur = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
        document.documentElement.setAttribute("data-theme", cur);
        try { localStorage.setItem("bluise-theme", cur); } catch (e) {}
        updateThemeBtn(btn);
      });
    }
  }
  function updateThemeBtn(btn) {
    var dark = document.documentElement.getAttribute("data-theme") === "dark";
    btn.textContent = dark ? "☀️ লাইট মোড" : "🌙 ডার্ক মোড";
  }

  /* ---------- হেল্পার ---------- */
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function fmtDate(iso) {
    var d = new Date(iso + "T00:00:00");
    if (isNaN(d)) return iso;
    return d.toLocaleDateString("bn-BD", { year: "numeric", month: "long", day: "numeric" });
  }
  function readingTime(body) {
    var words = body.trim().split(/\s+/).length;
    return Math.max(1, Math.round(words / 160));
  }
  function renderBody(body) {
    return body.split(/\n\n+/).map(function (p) {
      var html = esc(p).replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
      return "<p>" + html + "</p>";
    }).join("");
  }
  function sortedPosts() {
    return POSTS.slice().sort(function (a, b) { return b.date.localeCompare(a.date); });
  }
  function categories() {
    var seen = [], out = ["সব"];
    sortedPosts().forEach(function (p) {
      if (seen.indexOf(p.category) === -1) { seen.push(p.category); out.push(p.category); }
    });
    return out;
  }
  function filtered() {
    var q = state.query.trim().toLowerCase();
    return sortedPosts().filter(function (p) {
      var okCat = state.category === "সব" || p.category === state.category;
      if (!okCat) return false;
      if (!q) return true;
      var hay = (p.title + " " + p.excerpt + " " + p.body + " " + p.category + " " + (p.tags || []).join(" ")).toLowerCase();
      return hay.indexOf(q) !== -1;
    });
  }

  /* ---------- হোম পেজ ---------- */
  function cardHTML(p) {
    var tags = (p.tags || []).map(function (t) { return '<span class="tag">#' + esc(t) + "</span>"; }).join("");
    return '<article class="card">' +
      '<span class="cat-badge">' + esc(p.category) + "</span>" +
      '<h2><a href="post.html?slug=' + encodeURIComponent(p.slug) + '">' + esc(p.title) + "</a></h2>" +
      '<p class="excerpt">' + esc(p.excerpt) + "</p>" +
      '<div class="meta"><span>📅 ' + fmtDate(p.date) + "</span><span>⏱️ পড়তে " + readingTime(p.body) + " মিনিট</span></div>" +
      '<div class="tags">' + tags + "</div>" +
      '<a class="read-more" href="post.html?slug=' + encodeURIComponent(p.slug) + '">পুরোটা পড়ুন →</a>' +
      "</article>";
  }

  function renderHome() {
    var grid = document.getElementById("posts-grid");
    if (!grid) return;
    var list = filtered();
    var pages = Math.max(1, Math.ceil(list.length / POSTS_PER_PAGE));
    if (state.page > pages) state.page = pages;
    var start = (state.page - 1) * POSTS_PER_PAGE;
    var pageItems = list.slice(start, start + POSTS_PER_PAGE);

    grid.innerHTML = pageItems.length
      ? pageItems.map(cardHTML).join("")
      : '<div class="empty">কোনো পোস্ট পাওয়া যায়নি। অন্য শব্দ দিয়ে খুঁজে দেখুন।</div>';

    var count = document.getElementById("result-count");
    if (count) count.textContent = "মোট " + list.length + "টি পোস্ট" + (state.category !== "সব" ? " — ক্যাটাগরি: " + state.category : "");

    var pager = document.getElementById("pager");
    if (pager) {
      var html = '<button data-page="prev"' + (state.page === 1 ? " disabled" : "") + ">← আগের</button>";
      for (var i = 1; i <= pages; i++) {
        html += '<button data-page="' + i + '"' + (i === state.page ? ' class="active"' : "") + ">" + i + "</button>";
      }
      html += '<button data-page="next"' + (state.page === pages ? " disabled" : "") + ">পরের →</button>";
      pager.innerHTML = html;
      pager.querySelectorAll("button").forEach(function (b) {
        b.addEventListener("click", function () {
          var v = b.getAttribute("data-page");
          if (v === "prev") state.page--;
          else if (v === "next") state.page++;
          else state.page = parseInt(v, 10);
          renderHome();
          window.scrollTo({ top: 0, behavior: "smooth" });
        });
      });
    }
  }

  function initHome() {
    var chips = document.getElementById("cat-chips");
    if (chips) {
      chips.innerHTML = categories().map(function (c) {
        return '<button class="chip' + (c === state.category ? " active" : "") + '" data-cat="' + esc(c) + '">' + esc(c) + "</button>";
      }).join("");
      chips.querySelectorAll(".chip").forEach(function (b) {
        b.addEventListener("click", function () {
          state.category = b.getAttribute("data-cat");
          state.page = 1;
          chips.querySelectorAll(".chip").forEach(function (x) { x.classList.toggle("active", x === b); });
          renderHome();
        });
      });
    }
    var search = document.getElementById("search-input");
    if (search) {
      search.addEventListener("input", function () {
        state.query = search.value;
        state.page = 1;
        renderHome();
      });
    }
    renderHome();
  }

  /* ---------- একক পোস্ট পেজ ---------- */
  function initPost() {
    var holder = document.getElementById("post-holder");
    if (!holder) return;
    var slug = new URLSearchParams(window.location.search).get("slug");
    var list = sortedPosts();
    var idx = list.findIndex(function (p) { return p.slug === slug; });
    if (idx === -1) {
      holder.innerHTML = '<article class="post"><h1>পোস্ট পাওয়া যায়নি</h1><p>দুঃখিত, এই লিংকের পোস্টটি নেই। <a href="index.html">হোম পেজে ফিরুন</a></p></article>';
      return;
    }
    var p = list[idx];
    document.title = p.title + " — " + SITE.title;
    var tags = (p.tags || []).map(function (t) { return '<span class="tag">#' + esc(t) + "</span>"; }).join("");
    holder.innerHTML =
      '<article class="post">' +
      '<span class="cat-badge">' + esc(p.category) + "</span>" +
      "<h1>" + esc(p.title) + "</h1>" +
      '<div class="meta"><span>✍️ ' + esc(SITE.author) + "</span><span>📅 " + fmtDate(p.date) + "</span><span>⏱️ পড়তে " + readingTime(p.body) + " মিনিট</span></div>" +
      '<div class="body">' + renderBody(p.body) + "</div>" +
      '<div class="tags">' + tags + "</div>" +
      "</article>";

    var nav = document.getElementById("post-nav");
    if (nav) {
      var newer = list[idx - 1], older = list[idx + 1];
      nav.innerHTML =
        (newer ? '<a href="post.html?slug=' + encodeURIComponent(newer.slug) + '">← নতুন পোস্ট: ' + esc(newer.title) + "</a>" : "<span></span>") +
        (older ? '<a href="post.html?slug=' + encodeURIComponent(older.slug) + '">পুরোনো পোস্ট: ' + esc(older.title) + " →</a>" : "<span></span>");
    }
  }

  /* ---------- যোগাযোগ ফর্ম ---------- */
  function initContact() {
    var form = document.getElementById("contact-form");
    if (!form) return;
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var name = form.querySelector("[name=name]").value.trim();
      var subject = form.querySelector("[name=subject]").value.trim();
      var msg = form.querySelector("[name=message]").value.trim();
      var body = "নাম: " + name + "\n\n" + msg;
      window.location.href = "mailto:" + SITE.email +
        "?subject=" + encodeURIComponent(subject || "ব্লগ থেকে বার্তা") +
        "&body=" + encodeURIComponent(body);
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    initTheme();
    initHome();
    initPost();
    initContact();
  });
})();
