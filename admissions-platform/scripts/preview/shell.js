(function () {
  "use strict";
  var root = document.getElementById("pv-root");
  var bar = document.getElementById("pv-bar");
  var tag = document.getElementById("pv-tag");
  var note = document.getElementById("pv-note");
  var toastEl = document.getElementById("pv-toast");
  var backBtn = document.getElementById("pv-back");
  var select = document.getElementById("pv-pages");
  var langBtns = bar.querySelectorAll("#pv-lang button");
  var LOCALES = ["en", "zh", "ko"];
  var ROLE_NAMES = { student: "student", parent: "parent", mentor: "mentor" };
  var SIGN_OUT = /^(Sign out|退出登录|로그아웃)$/;
  var DASHBOARD_LABEL = { en: "Dashboard", zh: "我的面板", ko: "대시보드" };
  var data = null;
  var state = { key: "/en", role: "", stack: [] };
  var toastTimer = 0;

  var MENU = [
    ["Public site", [
      ["Home", ""], ["Founders", "/founders"], ["Services", "/services"], ["Pricing", "/pricing"],
      ["College explorer", "/colleges"], ["A college page: Cornell", "/colleges/cornell"], ["Compare colleges", "/colleges/compare"],
      ["Book the free first session", "/book"], ["Free planning tools", "/tools"], ["Readiness check", "/tools/readiness"],
      ["Timeline planner", "/tools/timeline"], ["Score planner", "/tools/score-planner"], ["Application checklist", "/tools/checklist"], ["Guides", "/resources"],
      ["For parents", "/parents"], ["For students", "/students"], ["International families", "/international"],
      ["How it works", "/how-it-works"], ["Our methodology", "/methodology"], ["About", "/about"], ["FAQ", "/faq"],
      ["Contact", "/contact"], ["Sign in", "/login"], ["Create an account", "/signup"], ["Where the college data comes from", "/data-methodology"],
      ["Photo credits", "/photo-credits"]
    ]],
    ["Sample dashboards (invented data)", [
      ["Student dashboard", "role:student:/dashboard"], ["Parent dashboard", "role:parent:/dashboard"],
      ["Mentor dashboard", "role:mentor:/dashboard"], ["Mentor: availability", "role:mentor:/dashboard/availability"],
      ["Administrator", "role:mentor:/dashboard/admin"]
    ]]
  ];

  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.hidden = true; }, 3800);
  }

  function locale() { return state.key.split("/")[1] || "en"; }

  /** Finds the stored page for an address, following redirects and trying the current sample account first. */
  function resolve(key) {
    var k = key;
    for (var i = 0; i < 6; i++) {
      if (state.role) {
        if (data.pages[state.role + "|" + k]) return { id: state.role + "|" + k, key: k };
        if (data.aliases[state.role + "|" + k]) { k = data.aliases[state.role + "|" + k]; continue; }
      }
      if (data.pages["|" + k]) return { id: "|" + k, key: k };
      if (data.aliases["|" + k]) { k = data.aliases["|" + k]; continue; }
      var q = k.indexOf("?");
      if (q > -1) { k = k.slice(0, q); continue; }
      return null;
    }
    return null;
  }

  function sync() {
    backBtn.disabled = state.stack.length === 0;
    var l = locale();
    for (var i = 0; i < langBtns.length; i++) langBtns[i].setAttribute("aria-pressed", String(langBtns[i].getAttribute("data-l") === l));
    tag.textContent = state.role ? "Sample " + ROLE_NAMES[state.role] + " signed in" : "Offline preview";
  }

  /** Starts the real interactive components (map, tabs, tools) inside the page that was just shown. */
  function mountIslands() {
    if (!data || !window.__pvIslands) return;
    try { window.__pvIslands.mount(root); } catch { /* the page still reads without them */ }
  }
  window.__pvPath = function () { return state.key; };
  window.__pvSignedIn = function () { return !!state.role; };
  window.__pvImage = function (src) {
    var i = data && data.srcMap ? data.srcMap[src] : undefined;
    return i === undefined ? src : data.images[i];
  };

  function render(hit, hash, y) {
    var p = data.pages[hit.id];
    if (window.__pvIslands) { try { window.__pvIslands.unmount(); } catch { /* nothing mounted */ } }
    root.innerHTML = p.h.replace(/__PVIMG_(\d+)__/g, function (_, i) { return data.images[+i]; });
    document.documentElement.lang = p.l;
    document.documentElement.className = p.hc;
    document.body.className = p.bc;
    document.title = (p.t ? p.t + " · " : "") + "offline preview";
    state.key = hit.key;
    // The live site swaps "Sign in" for "Dashboard" in the browser once someone is signed in. Do the same here.
    if (state.role) {
      var l = locale();
      var links = root.querySelectorAll('header a[href="/' + l + '/login"]');
      for (var i = 0; i < links.length; i++) {
        links[i].setAttribute("href", "/" + l + "/dashboard");
        links[i].textContent = DASHBOARD_LABEL[l] || DASHBOARD_LABEL.en;
      }
    }
    mountIslands();
    var target = hash ? document.getElementById(hash) : null;
    if (target) target.scrollIntoView();
    else window.scrollTo(0, y || 0);
    sync();
  }

  function go(raw, push) {
    if (!data) return toast("The other pages are still loading. Try again in a moment.");
    var h = raw.indexOf("#");
    var hash = h > -1 ? raw.slice(h + 1) : "";
    var key = h > -1 ? raw.slice(0, h) : raw;
    var q = key.indexOf("?");
    var path = (q > -1 ? key.slice(0, q) : key).replace(/\/+$/, "");
    var search = q > -1 ? key.slice(q) : "";
    if (path === "") path = "/" + locale();
    var parts = path.split("/");
    if (LOCALES.indexOf(parts[1]) === -1) return toast("That address is not part of this offline preview.");
    // A signed-in sample account goes to its dashboard, as the real site does; a signed-out visitor is asked to sign in.
    if (state.role && /^(login|signup)$/.test(parts[2] || "") && parts.length === 3) { path = "/" + parts[1] + "/dashboard"; search = ""; }
    if (!state.role && parts[2] === "dashboard") { path = "/" + parts[1] + "/login"; search = ""; }
    var hit = resolve(path + search);
    if (!hit) return toast("That page is not part of this offline preview.");
    if (hit.key === state.key && hit.id === (state.role && data.pages[state.role + "|" + state.key] ? state.role : "") + "|" + state.key) {
      var same = hash ? document.getElementById(hash) : null;
      if (same) same.scrollIntoView(); else window.scrollTo(0, 0);
      return;
    }
    if (push) state.stack.push({ key: state.key, role: state.role, y: window.scrollY });
    render(hit, hash, 0);
  }

  document.addEventListener("click", function (e) {
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var t = e.target;
    if (!t.closest || bar.contains(t)) return;
    var a = t.closest("a[href]");
    if (a) {
      var raw = a.getAttribute("href");
      if (raw.charAt(0) === "#") {
        var el = document.getElementById(raw.slice(1));
        e.preventDefault();
        if (el) { el.scrollIntoView(); if (el.focus) el.focus({ preventScroll: true }); }
        return;
      }
      if (/^[a-z][a-z0-9+.-]*:/i.test(raw) || raw.slice(0, 2) === "//") {
        a.target = "_blank";
        a.rel = "noopener noreferrer";
        return;
      }
      e.preventDefault();
      if (/^\/api\//.test(raw)) return toast("Downloads need the running app.");
      go(raw, true);
      return;
    }
    // Inside a live component, the component itself answers the click.
    if (t.closest("[data-island]")) return;
    var b = t.closest("button, [role=button]");
    if (!b) return;
    if (b.type === "submit" && b.form) {
      // Answer here rather than waiting for the submit event: some viewers block form submission outright.
      e.preventDefault();
      return handleForm(b.form);
    }
    if (b.closest("header") && b.hasAttribute("aria-expanded")) {
      select.focus();
      try { select.showPicker(); } catch { /* not supported everywhere */ }
      return toast("In this preview, use the page list in the bar at the bottom.");
    }
    toast("This control needs the running app. Links, the homepage tools, the college explorer and the planning tools work here.");
  }, true);

  function handleForm(f) {
    if (state.role && SIGN_OUT.test((f.textContent || "").trim())) {
      var l = locale();
      state.stack.push({ key: state.key, role: state.role, y: window.scrollY });
      state.role = "";
      var home = resolve("/" + l);
      if (home) render(home, "", 0);
      return toast("Signed out of the sample account.");
    }
    if (/\/login(\?|$)/.test(state.key)) return toast("Sign-in needs the running app. Choose a sample dashboard from the page list below.");
    toast("Forms, booking and payments need the running app.");
  }

  document.addEventListener("submit", function (e) {
    if (bar.contains(e.target) || e.target.closest("[data-island]")) return;
    e.preventDefault();
    handleForm(e.target);
  }, true);

  document.addEventListener("change", function (e) {
    if (bar.contains(e.target) || e.target.closest("[data-island]")) return;
    var t = e.target;
    if (t.tagName === "SELECT" || t.type === "checkbox" || t.type === "radio" || t.type === "range") toast("Filters and calculators need the running app.");
  }, true);

  backBtn.addEventListener("click", function () {
    var prev = state.stack.pop();
    if (!prev) return;
    state.role = prev.role;
    var hit = resolve(prev.key);
    if (hit) render(hit, "", prev.y);
    sync();
  });

  select.addEventListener("change", function () {
    var v = select.value;
    select.selectedIndex = 0;
    if (v === "") return;
    var l = locale();
    var m = /^role:([a-z]+):(.*)$/.exec(v);
    if (m) {
      state.stack.push({ key: state.key, role: state.role, y: window.scrollY });
      state.role = m[1];
      var hit = resolve("/" + l + m[2]) || resolve("/en" + m[2]);
      if (hit) render(hit, "", 0);
      return;
    }
    go("/" + l + v.slice(1), true);
  });

  for (var i = 0; i < langBtns.length; i++) {
    langBtns[i].addEventListener("click", function () {
      if (!data) return toast("The other pages are still loading. Try again in a moment.");
      var l = this.getAttribute("data-l");
      var rest = state.key.replace(/^\/[a-z]{2}/, "");
      var hit = resolve("/" + l + rest) || resolve("/" + l);
      if (!hit) return;
      state.stack.push({ key: state.key, role: state.role, y: window.scrollY });
      render(hit, "", 0);
    });
  }

  function ready() {
    select.innerHTML = "";
    var first = document.createElement("option");
    first.value = "";
    first.textContent = "Go to page…";
    select.appendChild(first);
    MENU.forEach(function (group) {
      var og = document.createElement("optgroup");
      og.label = group[0];
      group[1].forEach(function (item) {
        var m = /^role:([a-z]+):(.*)$/.exec(item[1]);
        var exists = m ? data.pages[m[1] + "|/en" + m[2]] : data.pages["|/en" + item[1]] || data.aliases["|/en" + item[1]];
        if (!exists) return;
        var o = document.createElement("option");
        o.value = m ? item[1] : "p" + item[1];
        o.textContent = item[0];
        og.appendChild(o);
      });
      if (og.children.length) select.appendChild(og);
    });
    select.disabled = false;
    mountIslands();
    sync();
  }

  function fail() {
    select.innerHTML = '<option value="">Unavailable here</option>';
    note.textContent = "This viewer cannot open the other pages. Download the file and open it in a browser.";
    note.style.display = "block";
  }

  sync();
  try {
    var b64 = document.getElementById("pv-data").textContent.replace(/\s+/g, "");
    var bin = atob(b64);
    var bytes = new Uint8Array(bin.length);
    for (var j = 0; j < bin.length; j++) bytes[j] = bin.charCodeAt(j);
    if (typeof DecompressionStream === "undefined") return fail();
    new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream("gzip"))).text()
      .then(function (text) { data = JSON.parse(text); ready(); })
      .catch(fail);
  } catch {
    fail();
  }
})();
