(function () {
  "use strict";

  /* ---------- Data ---------- */
  var members = [
    { name: "Dinesh Kumar", role: "Treasurer", highlight: true },
    { name: "Meghraj Mali", role: "Event Promotor", highlight: true, photo: "assets/img/meghraj.jpg" },
    { name: "Sarwan Singh", role: "Place Planner", highlight: true },
    { name: "Omji Chaudhary", role: "Tea Department", highlight: true },
    { name: "Vishal Mundra", role: "Grocery Department", highlight: true },
    { name: "Advocate Sajid", role: "Legal Department", highlight: true },
    { name: "Daulat Ram Godara", role: "Administrator", highlight: true },
    { name: "Abdul Gaffar", role: "Administrator", highlight: true },
    { name: "Tikam Chand", role: "Kitchen Department", highlight: true },
    { name: "Omprakash", role: "Member" },
    { name: "Abdul Rahman", role: "Commentor", highlight: true },
    { name: "Sikander Rander", role: "Media Coordinator", highlight: true },
    { name: "Jay Singh", role: "Member" },
    { name: "Bajrang Singh", role: "Member" }
  ];

  var gallery = {
    jan2026: { label: "January 2026", count: 13 },
    dec2024: { label: "December 2024", count: 15 },
    dec2023: { label: "December 2023", count: 6 }
  };

  /* ---------- Helpers ---------- */
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $all(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function pad(n) { return String(n).padStart(2, "0"); }
  function initials(name) {
    var parts = name.replace(/^Advocate\s+/i, "").split(/\s+/);
    return (parts[0][0] + (parts[1] ? parts[1][0] : "")).toUpperCase();
  }
  function esc(str) {
    return String(str).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  /* ---------- Members grid ---------- */
  var membersGrid = $("#membersGrid");
  if (membersGrid) {
    membersGrid.innerHTML = members.map(function (m, i) {
      var avatar = m.photo
        ? '<span class="avatar"><img src="' + m.photo + '" alt="' + esc(m.name) + '" loading="lazy" /></span>'
        : '<span class="avatar" style="background: linear-gradient(140deg, hsl(' + ((i * 47 + 160) % 360) + ', 38%, 24%), hsl(' + ((i * 47 + 190) % 360) + ', 42%, 38%))">' + initials(m.name) + "</span>";
      return (
        '<article class="member-card">' + avatar +
        '<div><h4>' + esc(m.name) + '</h4><p class="role' + (m.highlight ? " highlight" : "") + '">' + esc(m.role) + "</p></div></article>"
      );
    }).join("");
  }

  /* ---------- Gallery ---------- */
  var galleryEl = $("#gallery");
  var photos = [];
  Object.keys(gallery).forEach(function (key) {
    for (var i = 1; i <= gallery[key].count; i++) {
      photos.push({
        src: "assets/img/gallery/" + key + "-" + pad(i) + ".jpg",
        group: key,
        label: gallery[key].label,
        alt: "Makrana Friends Group " + gallery[key].label + " gathering, photo " + i
      });
    }
  });

  function renderGallery(filter) {
    var list = filter === "all" ? photos : photos.filter(function (p) { return p.group === filter; });
    if (!galleryEl) return;
    galleryEl.innerHTML = list.map(function (p, idx) {
      return (
        '<figure class="gallery-item" data-src="' + p.src + '" data-caption="' + esc(p.alt) + '" style="animation-delay:' + (idx % 8) * 40 + 'ms" tabindex="0" role="button" aria-label="Open photo: ' + esc(p.alt) + '">' +
        '<img src="' + p.src.replace('/gallery/', '/gallery/sm/') + '" srcset="' +
        p.src.replace('/gallery/', '/gallery/sm/') + ' 360w, ' + p.src + ' 640w" ' +
        'sizes="(max-width: 640px) 46vw, (max-width: 1024px) 31vw, 24vw" ' +
        'alt="' + esc(p.alt) + '" loading="lazy" decoding="async" />' +
        '<span class="g-tag">' + p.label + "</span></figure>"
      );
    }).join("");
    currentList = list;
    bindGalleryItems();
  }

  var currentList = [];
  var currentIndex = 0;

  function bindGalleryItems() {
    $all(".gallery-item", galleryEl).forEach(function (el) {
      var src = el.getAttribute("data-src");
      el.addEventListener("click", function () {
        openLightbox(photos.findIndex(function (p) { return p.src === src; }));
      });
      el.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openLightbox(photos.findIndex(function (p) { return p.src === src; }));
        }
      });
    });
  }

  $all(".filter").forEach(function (btn) {
    btn.addEventListener("click", function () {
      $all(".filter").forEach(function (b) {
        b.classList.remove("is-active");
        b.setAttribute("aria-selected", "false");
      });
      btn.classList.add("is-active");
      btn.setAttribute("aria-selected", "true");
      renderGallery(btn.getAttribute("data-filter"));
    });
  });
  renderGallery("all");

  /* ---------- Lightbox ---------- */
  var lightbox = $("#lightbox");
  var lbImg = $("#lbImg");
  var lbCaption = $("#lbCaption");

  function showPhoto(index) {
    if (!photos.length) return;
    currentIndex = (index + photos.length) % photos.length;
    var p = photos[currentIndex];
    lbImg.src = p.src;
    lbImg.alt = p.alt;
    lbCaption.textContent = p.label + "  •  Photo " + (currentIndex + 1) + " of " + photos.length;
  }
  function openLightbox(index) {
    if (index < 0) return;
    showPhoto(index);
    lightbox.hidden = false;
    document.body.style.overflow = "hidden";
  }
  function closeLightbox() {
    lightbox.hidden = true;
    document.body.style.overflow = "";
  }
  $("#lbClose").addEventListener("click", closeLightbox);
  $("#lbPrev").addEventListener("click", function () { showPhoto(currentIndex - 1); });
  $("#lbNext").addEventListener("click", function () { showPhoto(currentIndex + 1); });
  lightbox.addEventListener("click", function (e) { if (e.target === lightbox) closeLightbox(); });
  document.addEventListener("keydown", function (e) {
    if (lightbox.hidden) return;
    if (e.key === "Escape") closeLightbox();
    if (e.key === "ArrowLeft") showPhoto(currentIndex - 1);
    if (e.key === "ArrowRight") showPhoto(currentIndex + 1);
  });

  /* ---------- Countdown to 27 Dec 2026, 10:00 AM IST ---------- */
  var target = new Date("2026-12-27T10:00:00+05:30").getTime();
  var cdDays = $("#cdDays"), cdHours = $("#cdHours"), cdMins = $("#cdMins"), cdSecs = $("#cdSecs");
  function tick() {
    var diff = target - Date.now();
    if (diff <= 0) {
      cdDays.textContent = "00"; cdHours.textContent = "00"; cdMins.textContent = "00"; cdSecs.textContent = "00";
      var label = $(".countdown-label");
      if (label) label.textContent = "The get together is on. See you there!";
      return;
    }
    var days = Math.floor(diff / 86400000);
    var hours = Math.floor((diff % 86400000) / 3600000);
    var mins = Math.floor((diff % 3600000) / 60000);
    var secs = Math.floor((diff % 60000) / 1000);
    cdDays.textContent = pad(days); cdHours.textContent = pad(hours); cdMins.textContent = pad(mins); cdSecs.textContent = pad(secs);
  }
  tick();
  setInterval(tick, 1000);

  /* ---------- Header + back to top + nav ---------- */
  var header = $("#siteHeader");
  var floatTop = $("#floatTop");
  function onScroll() {
    var y = window.scrollY;
    if (header) header.classList.toggle("scrolled", y > 12);
    if (floatTop) floatTop.classList.toggle("show", y > 500);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
  if (floatTop) floatTop.addEventListener("click", function () { window.scrollTo({ top: 0, behavior: "smooth" }); });

  var navToggle = $("#navToggle");
  var nav = $("#nav");
  if (navToggle && nav) {
    navToggle.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      navToggle.classList.toggle("open", open);
      navToggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    $all("a", nav).forEach(function (a) {
      a.addEventListener("click", function () {
        nav.classList.remove("open");
        navToggle.classList.remove("open");
        navToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  /* ---------- Reveal on scroll ---------- */
  if ("IntersectionObserver" in window) {
    var revealTargets = $all(".section-head, .team-card, .event-card, .about-visual, .about-copy, .upcoming-copy, .upcoming-side, .pledge-copy, .pledge-form, .contact-card, .map-card, .members-note");
    revealTargets.forEach(function (el) { el.classList.add("reveal"); });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealTargets.forEach(function (el) { io.observe(el); });
  }

  /* ---------- Pledge form ---------- */
  var form = $("#pledgeForm");
  if (form) {
    var errorEl = $("#formError");
    var okEl = $("#pledgeOk");
    var okText = $("#pledgeOkText");
    var nameInput = $("#pName");
    var phoneInput = $("#pPhone");
    var agree = $("#pAgree");
    var submitBtn = $("#pledgeSubmit");
    var submitLabel = submitBtn ? submitBtn.textContent : "";
    var ENDPOINT = "https://api.web3forms.com/submit";

    function saveLocally(entry) {
      try {
        var saved = JSON.parse(localStorage.getItem("mfgPledges") || "[]");
        saved.push(entry);
        localStorage.setItem("mfgPledges", JSON.stringify(saved));
      } catch (err) { /* storage can be blocked; the form still confirms */ }
    }

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      errorEl.textContent = "";
      nameInput.classList.remove("invalid");
      phoneInput.classList.remove("invalid");

      var name = nameInput.value.trim();
      var phone = phoneInput.value.replace(/\D/g, "");
      if (name.length < 2) {
        errorEl.textContent = "Please write your full name.";
        nameInput.classList.add("invalid");
        nameInput.focus();
        return;
      }
      if (!/^[6-9]\d{9}$/.test(phone)) {
        errorEl.textContent = "Please write a valid 10 digit mobile number.";
        phoneInput.classList.add("invalid");
        phoneInput.focus();
        return;
      }
      if (!agree.checked) {
        errorEl.textContent = "Please tick the pledge box to sign in.";
        agree.focus();
        return;
      }

      var entry = {
        name: name,
        phone: phone,
        city: $("#pCity").value.trim(),
        duty: $("#pDuty").value,
        event: "Makrana Friends Group get together, 27 December 2026",
        date: new Date().toISOString()
      };

      var cfg = window.MFG_CONFIG || {};
      var key = (cfg.web3formsKey || "").trim();
      var hasKey = key && key.indexOf("PASTE-") !== 0;

      function done() {
        okText.textContent = name + ", your sign-in is received. " +
          (entry.duty ? "Duty: " + entry.duty + ". " : "") +
          "The co-ordinator will call you on " + phone + ".";
        okEl.hidden = false;
        form.reset();
        if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = submitLabel; }
        okEl.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }

      function fail(message) {
        saveLocally(entry);
        errorEl.textContent = message + " Your entry is saved on this device. Please also call +91-9602023501.";
        if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = submitLabel; }
      }

      if (!hasKey) {
        fail("The sign-in email is not set up yet.");
        return;
      }

      if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = "Sending…"; }

      fetch(ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          access_key: key,
          subject: "Pledge sign-in: " + name + " (" + entry.duty + ")",
          from_name: "Makrana Friends Group website",
          replyto: "contact@socialpress.in",
          name: name,
          phone: phone,
          city: entry.city || "-",
          duty: entry.duty,
          event: entry.event,
          signed_at: new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata" }) + " IST"
        })
      })
        .then(function (res) { return res.json().catch(function () { return {}; }); })
        .then(function (data) {
          if (data && data.success) {
            saveLocally(entry);
            done();
          } else {
            fail("The sign-in could not be sent.");
          }
        })
        .catch(function () {
          fail("The sign-in could not be sent. Check your internet connection.");
        });
    });
  }

  /* ---------- Footer year ---------- */
  var yearEl = $("#year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();
})();
