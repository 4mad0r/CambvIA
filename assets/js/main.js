"use strict";
(() => {
  // src/lib/consent.ts
  var STORAGE_KEY = "cambvia-consent-v1";
  var CONSENT_EVENT = "consent:change";
  function getConsent() {
    try {
      const value = localStorage.getItem(STORAGE_KEY);
      return value === "granted" || value === "denied" ? value : null;
    } catch {
      return null;
    }
  }
  function setConsent(state) {
    try {
      localStorage.setItem(STORAGE_KEY, state);
    } catch {
    }
    window.dispatchEvent(new CustomEvent(CONSENT_EVENT, { detail: state }));
  }
  function onConsentChange(callback) {
    window.addEventListener(CONSENT_EVENT, (e) => callback(e.detail));
  }
  function initCookieBanner() {
    const banner = document.getElementById("cookie-banner");
    if (!banner) return;
    if (getConsent() === null) banner.hidden = false;
    banner.querySelectorAll("[data-consent]").forEach((btn) => {
      btn.addEventListener("click", () => {
        setConsent(btn.dataset.consent === "granted" ? "granted" : "denied");
        banner.hidden = true;
      });
    });
    document.addEventListener("click", (e) => {
      if (e.target?.closest("[data-cookie-settings]")) {
        e.preventDefault();
        banner.hidden = false;
      }
    });
  }

  // src/lib/config.ts
  function getConfig() {
    const d = document.body.dataset;
    return {
      pixelId: d.pixelId?.trim() ?? "",
      youtubeId: d.youtubeId?.trim() ?? ""
    };
  }

  // src/lib/pixel.ts
  var loaded = false;
  function loadPixel(pixelId) {
    if (loaded) return;
    loaded = true;
    const fbq = function(...args) {
      if (fbq.callMethod) fbq.callMethod(...args);
      else fbq.queue.push(args);
    };
    fbq.push = fbq;
    fbq.loaded = true;
    fbq.version = "2.0";
    fbq.queue = [];
    window.fbq = fbq;
    window._fbq ?? (window._fbq = fbq);
    const script = document.createElement("script");
    script.async = true;
    script.src = "https://connect.facebook.net/en_US/fbevents.js";
    document.head.appendChild(script);
    fbq("init", pixelId);
    fbq("track", "PageView");
  }
  function initPixel() {
    const { pixelId } = getConfig();
    if (!pixelId) return;
    if (getConsent() === "granted") loadPixel(pixelId);
    onConsentChange((state) => {
      if (state === "granted") loadPixel(pixelId);
      else if (loaded) window.location.reload();
    });
  }
  function track(event, params) {
    window.fbq?.("track", event, params);
  }
  function trackCustom(event, params) {
    window.fbq?.("trackCustom", event, params);
  }

  // src/lib/calendly.ts
  function initCalendly() {
    document.addEventListener("click", (e) => {
      if (e.target?.closest("[data-calendly-popup]")) trackCustom("CalendlyPopupOpen");
    });
    window.addEventListener("message", (e) => {
      if (e.origin !== "https://calendly.com") return;
      const name = e.data?.event;
      if (name === "calendly.date_and_time_selected") trackCustom("CalendlyDateSelected");
      if (name === "calendly.event_scheduled") track("Schedule");
    });
  }

  // src/lib/video.ts
  function initVideo() {
    const videoId = getConfig().youtubeId;
    document.querySelectorAll("[data-video]").forEach((btn) => {
      const id = btn.dataset.video || videoId;
      if (!id) return;
      const thumb = btn.querySelector("[data-video-thumb]");
      if (thumb) {
        thumb.src = `https://i.ytimg.com/vi/${id}/maxresdefault.jpg`;
        thumb.hidden = false;
      }
      btn.addEventListener(
        "click",
        () => {
          trackCustom("VideoPlay");
          const iframe = document.createElement("iframe");
          iframe.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&modestbranding=1`;
          iframe.title = btn.getAttribute("aria-label") ?? "V\xEDdeo";
          iframe.allow = "accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen";
          iframe.allowFullscreen = true;
          iframe.className = "absolute inset-0 size-full";
          btn.replaceWith(iframe);
        },
        { once: true }
      );
    });
  }

  // src/lib/ui.ts
  function initMobileMenu() {
    const toggle = document.querySelector("[data-menu-toggle]");
    const menu = document.getElementById("mobile-menu");
    if (!toggle || !menu) return;
    const setOpen = (open) => {
      toggle.setAttribute("aria-expanded", String(open));
      menu.hidden = !open;
    };
    toggle.addEventListener("click", () => setOpen(toggle.getAttribute("aria-expanded") !== "true"));
    menu.addEventListener("click", (e) => {
      if (e.target.closest("a")) setOpen(false);
    });
  }
  function initYear() {
    const year = String((/* @__PURE__ */ new Date()).getFullYear());
    document.querySelectorAll("[data-year]").forEach((el) => el.textContent = year);
  }
  function initReveal() {
    const els = document.querySelectorAll("[data-reveal]");
    if (!("IntersectionObserver" in window)) {
      els.forEach((el) => el.classList.add("is-visible"));
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      },
      { threshold: 0.15 }
    );
    els.forEach((el) => observer.observe(el));
  }
  function initStickyCta() {
    const bar = document.getElementById("sticky-cta");
    const hero = document.getElementById("hero");
    const booking = document.getElementById("reservar");
    if (!bar || !hero || !booking) return;
    let pastHero = false;
    let atBooking = false;
    const update = () => bar.classList.toggle("is-visible", pastHero && !atBooking);
    new IntersectionObserver(([e]) => {
      pastHero = !e.isIntersecting;
      update();
    }).observe(hero);
    new IntersectionObserver(([e]) => {
      atBooking = e.isIntersecting;
      update();
    }).observe(booking);
  }

  // src/main.ts
  initCookieBanner();
  initPixel();
  initCalendly();
  initVideo();
  initMobileMenu();
  initYear();
  initReveal();
  initStickyCta();
})();
//# sourceMappingURL=main.js.map
