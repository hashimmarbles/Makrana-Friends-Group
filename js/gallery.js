(function () {
  "use strict";

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $all(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  /* ---------- Photo set, in page order ---------- */
  var items = $all(".gallery-item");

  /* WebP is about a third smaller at the same picture quality. Use it when the browser can read it. */
  function canUseWebp() {
    try {
      var c = document.createElement("canvas");
      return c.toDataURL("image/webp").indexOf("data:image/webp") === 0;
    } catch (err) {
      return false;
    }
  }
  var useWebp = canUseWebp();

  var photos = items.map(function (el) {
    return {
      src: (useWebp && el.getAttribute("data-webp")) || el.getAttribute("data-src"),
      caption: el.getAttribute("data-caption") || "Makrana Friends Group photo"
    };
  });

  /* ---------- Lightbox ---------- */
  var lightbox = $("#lightbox");
  var lbImg = $("#lbImg");
  var lbCaption = $("#lbCaption");
  var currentIndex = 0;

  function showPhoto(index) {
    if (!photos.length) return;
    currentIndex = (index + photos.length) % photos.length;
    var p = photos[currentIndex];
    lbImg.src = p.src;
    lbImg.alt = p.caption;
    lbCaption.textContent = p.caption + "  •  Photo " + (currentIndex + 1) + " of " + photos.length;
  }

  function openLightbox(index) {
    if (index < 0) return;
    showPhoto(index);
    lightbox.hidden = false;
    document.body.style.overflow = "hidden";
    $("#lbClose").focus();
  }

  function closeLightbox() {
    lightbox.hidden = true;
    document.body.style.overflow = "";
  }

  items.forEach(function (el, i) {
    el.addEventListener("click", function () { openLightbox(i); });
    el.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openLightbox(i);
      }
    });
  });

  if (lightbox) {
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
  }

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
  }

  /* ---------- Reveal on scroll ---------- */
  if ("IntersectionObserver" in window) {
    var targets = $all(".section-head, .gallery-year-head, .members-note");
    targets.forEach(function (el) { el.classList.add("reveal"); });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    targets.forEach(function (el) { io.observe(el); });
  }

  /* ---------- Footer year ---------- */
  var yearEl = $("#year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();
})();
