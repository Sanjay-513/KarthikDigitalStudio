(() => {
  const STUDIO_ADDRESS = "Karthik Digital Studio, Shop No: 1, 214, Walajabad Rd, Vandalur, Tamil Nadu 600048";

  // Helper: Copy text with fallback for file:// or restricted clipboard contexts
  async function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
    const helper = document.createElement("textarea");
    helper.value = text;
    helper.setAttribute("readonly", "");
    helper.style.position = "fixed";
    helper.style.opacity = "0";
    document.body.appendChild(helper);
    helper.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(helper);
    if (!ok) {
      throw new Error("Copy failed");
    }
    return true;
  }

  // 1. Live Vandalur (IST) Opening Hours Status
  function updateStudioHoursStatus() {
    const dot = document.getElementById("live-status-dot");
    const utilityText = document.getElementById("live-status-text");
    const statusPill = document.getElementById("hours-status-pill");
    const hoursRows = document.querySelectorAll("#hours-list li");

    // Compute current day & time in Asia/Kolkata
    const now = new Date();
    const istParts = new Intl.DateTimeFormat("en-US", {
      timeZone: "Asia/Kolkata",
      weekday: "short",
      hour: "numeric",
      minute: "numeric",
      hour12: false,
    }).formatToParts(now);

    const partMap = {};
    istParts.forEach((part) => {
      partMap[part.type] = part.value;
    });

    const dayIndexMap = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
    const dayIdx = dayIndexMap[partMap.weekday] ?? now.getDay();
    const hour = Number(partMap.hour) % 24;
    const minute = Number(partMap.minute);
    const totalMinutes = hour * 60 + minute;

    const isSunday = dayIdx === 0;
    const openMinutes = isSunday ? 11 * 60 : 10 * 60;
    const closeMinutes = isSunday ? 18 * 60 : 21 * 60;
    const todayHoursLabel = isSunday ? "11:00 AM – 6:00 PM" : "10:00 AM – 9:00 PM";
    const isOpen = totalMinutes >= openMinutes && totalMinutes < closeMinutes;

    if (dot) {
      dot.classList.toggle("is-open", isOpen);
      dot.classList.toggle("is-closed", !isOpen);
    }

    if (utilityText) {
      utilityText.textContent = isOpen
        ? `Open Now in Vandalur · Today: ${todayHoursLabel}`
        : `Currently Closed · Today's Hours: ${todayHoursLabel}`;
    }

    if (statusPill) {
      statusPill.textContent = isOpen ? "Open Now" : "Closed Now";
      statusPill.classList.toggle("is-open", isOpen);
      statusPill.classList.toggle("is-closed", !isOpen);
    }

    hoursRows.forEach((row) => {
      const days = (row.dataset.days || "").split(",").map(Number);
      row.classList.toggle("is-today", days.includes(dayIdx));
    });
  }

  // 2. Mobile Navigation Drawer
  function initMobileMenu() {
    const toggle = document.getElementById("menu-toggle");
    const drawer = document.getElementById("mobile-drawer");
    if (!toggle || !drawer) return;

    function setDrawer(open) {
      toggle.setAttribute("aria-expanded", String(open));
      drawer.hidden = !open;
    }

    toggle.addEventListener("click", () => {
      const currentlyOpen = toggle.getAttribute("aria-expanded") === "true";
      setDrawer(!currentlyOpen);
    });

    drawer.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => setDrawer(false));
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && !drawer.hidden) {
        setDrawer(false);
        toggle.focus();
      }
    });
  }

  // 3. Portfolio Filter Tabs
  function initGalleryFilters() {
    const buttons = document.querySelectorAll(".filter-btn");
    const cards = document.querySelectorAll(".gallery-card");
    if (!buttons.length || !cards.length) return;

    buttons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const filter = btn.dataset.filter;
        buttons.forEach((b) => {
          const active = b === btn;
          b.classList.toggle("active", active);
          b.setAttribute("aria-selected", String(active));
        });

        cards.forEach((card) => {
          const categories = (card.dataset.category || "").split(/\s+/);
          const match = filter === "all" || categories.includes(filter);
          card.classList.toggle("is-hidden", !match);
          if (match) {
            card.classList.add("is-visible");
          }
        });
      });
    });
  }

  // 4. Lightbox Modal
  function initLightbox() {
    const lightbox = document.getElementById("lightbox");
    const img = document.getElementById("lightbox-img");
    const title = document.getElementById("lightbox-title");
    const caption = document.getElementById("lightbox-caption");
    if (!lightbox || !img || !title || !caption) return;

    let lastTrigger = null;

    function openLightbox(trigger) {
      lastTrigger = trigger;
      const thumb = trigger.querySelector("img");
      img.src = trigger.dataset.full || (thumb ? thumb.src : "");
      img.alt = thumb ? thumb.alt : "";
      title.textContent = trigger.dataset.title || "";
      caption.textContent = trigger.dataset.caption || "";
      lightbox.hidden = false;
      lightbox.setAttribute("aria-hidden", "false");
      document.body.style.overflow = "hidden";
      const closeBtn = lightbox.querySelector(".lightbox-close");
      if (closeBtn) closeBtn.focus();
    }

    function closeLightbox() {
      lightbox.hidden = true;
      lightbox.setAttribute("aria-hidden", "true");
      document.body.style.overflow = "";
      if (lastTrigger) lastTrigger.focus();
    }

    document.querySelectorAll(".gallery-trigger").forEach((trigger) => {
      trigger.addEventListener("click", () => openLightbox(trigger));
    });

    lightbox.querySelectorAll("[data-close-lightbox]").forEach((el) => {
      el.addEventListener("click", closeLightbox);
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && !lightbox.hidden) {
        closeLightbox();
      }
    });
  }

  // 5. Copy Studio Address
  function initCopyAddress() {
    const btn = document.getElementById("copy-address-btn");
    const feedback = document.getElementById("copy-feedback");
    if (!btn || !feedback) return;

    btn.addEventListener("click", async () => {
      try {
        await copyText(STUDIO_ADDRESS);
        feedback.textContent = "Address copied to clipboard.";
      } catch {
        feedback.textContent = "Unable to copy automatically — please select the address above.";
      }
      setTimeout(() => {
        feedback.textContent = "";
      }, 3500);
    });
  }

  // 6. Booking Inquiry Form
  function initBookingForm() {
    const form = document.getElementById("booking-form");
    const successBox = document.getElementById("form-success");
    const errorEl = document.getElementById("form-error");
    const summaryEl = document.getElementById("inquiry-summary");
    const summaryNameEl = document.getElementById("summary-name");
    const copySummaryBtn = document.getElementById("copy-inquiry-btn");
    const copySummaryFeedback = document.getElementById("inquiry-copy-feedback");
    const resetBtn = document.getElementById("reset-form-btn");
    const dateInput = document.getElementById("event-date");

    if (!form || !successBox || !errorEl || !summaryEl || !summaryNameEl) return;

    // Prevent past dates in IST
    if (dateInput) {
      const istDate = new Intl.DateTimeFormat("en-CA", {
        timeZone: "Asia/Kolkata",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
      }).format(new Date());
      dateInput.min = istDate;
    }

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      errorEl.hidden = true;
      errorEl.textContent = "";

      const name = form.name.value.trim();
      const phone = form.phone.value.trim();
      const service = form.service.value.trim();
      const date = form.date.value.trim();
      const location = form.location.value.trim();
      const notes = form.notes.value.trim();

      if (!name) {
        errorEl.textContent = "Please enter your name.";
        errorEl.hidden = false;
        form.name.focus();
        return;
      }

      if (!phone || phone.replace(/\D/g, "").length < 7) {
        errorEl.textContent = "Please enter a valid phone or WhatsApp number.";
        errorEl.hidden = false;
        form.phone.focus();
        return;
      }

      if (!service) {
        errorEl.textContent = "Please select the service you are looking for.";
        errorEl.hidden = false;
        form.service.focus();
        return;
      }

      const lines = [
        "Booking Inquiry — Karthik Digital Studio",
        `Name: ${name}`,
        `Phone/WhatsApp: ${phone}`,
        `Service: ${service}`,
        `Preferred Date: ${date || "Flexible / To be discussed"}`,
        `Venue / Area: ${location || "Not specified"}`,
        `Details: ${notes || "No additional notes"}`,
      ];

      summaryNameEl.textContent = name;
      summaryEl.textContent = lines.join("\n");
      form.hidden = true;
      successBox.hidden = false;
    });

    if (copySummaryBtn && copySummaryFeedback) {
      copySummaryBtn.addEventListener("click", async () => {
        try {
          await copyText(summaryEl.textContent);
          copySummaryFeedback.textContent = "Inquiry summary copied to clipboard.";
        } catch {
          copySummaryFeedback.textContent = "Copy failed — please select the text manually.";
        }
        setTimeout(() => {
          copySummaryFeedback.textContent = "";
        }, 3500);
      });
    }

    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        form.reset();
        errorEl.hidden = true;
        successBox.hidden = true;
        form.hidden = false;
      });
    }
  }

  // 7. Scroll Reveal
  function initScrollReveal() {
    const items = document.querySelectorAll(".reveal");
    if (!items.length) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion || !("IntersectionObserver" in window)) {
      items.forEach((el) => el.classList.add("is-visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -24px 0px" }
    );

    items.forEach((el) => observer.observe(el));
  }

  // 8. Footer Year
  function initFooterYear() {
    const yearEl = document.getElementById("current-year");
    if (yearEl) {
      yearEl.textContent = String(new Date().getFullYear());
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    updateStudioHoursStatus();
    initMobileMenu();
    initGalleryFilters();
    initLightbox();
    initCopyAddress();
    initBookingForm();
    initScrollReveal();
    initFooterYear();
  });
})();
