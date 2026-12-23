(() => {
  "use strict";

  const root = document.documentElement;
  root.classList.add("has-js");

  // Sticky header shadow on scroll
  const header = document.querySelector("[data-header]");
  if (header) {
    const syncHeader = () => {
      header.classList.toggle("is-scrolled", window.scrollY > 12);
    };
    syncHeader();
    window.addEventListener("scroll", syncHeader, { passive: true });
  }

  // Mobile navigation drawer
  const navToggle = document.querySelector("[data-nav-toggle]");
  const mobileNav = document.querySelector("[data-mobile-nav]");

  if (navToggle && mobileNav) {
    const setNavOpen = (isOpen) => {
      navToggle.setAttribute("aria-expanded", String(isOpen));
      navToggle.setAttribute(
        "aria-label",
        isOpen ? "Close navigation menu" : "Open navigation menu"
      );
      mobileNav.hidden = !isOpen;
    };

    navToggle.addEventListener("click", () => {
      const currentlyOpen = navToggle.getAttribute("aria-expanded") === "true";
      setNavOpen(!currentlyOpen);
    });

    mobileNav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => setNavOpen(false));
    });

    document.addEventListener("keydown", (event) => {
      if (
        event.key === "Escape" &&
        navToggle.getAttribute("aria-expanded") === "true"
      ) {
        setNavOpen(false);
        navToggle.focus();
      }
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth > 820 && !mobileNav.hidden) {
        setNavOpen(false);
      }
    });
  }

  // Subtle scroll-triggered section reveal
  const revealTargets = document.querySelectorAll("[data-reveal]");
  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  if (revealTargets.length > 0) {
    if (prefersReducedMotion || !("IntersectionObserver" in window)) {
      revealTargets.forEach((el) => el.classList.add("is-visible"));
    } else {
      const observer = new IntersectionObserver(
        (entries, obs) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              obs.unobserve(entry.target);
            }
          });
        },
        {
          threshold: 0.14,
          rootMargin: "0px 0px -40px 0px",
        }
      );

      revealTargets.forEach((el) => observer.observe(el));
    }
  }

  // Contact inquiry form (opens pre-filled email client)
  const contactForm = document.querySelector("[data-contact-form]");
  const formStatus = document.querySelector("[data-form-status]");

  if (contactForm) {
    contactForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const formData = new FormData(contactForm);
      const name = String(formData.get("name") || "").trim();
      const phone = String(formData.get("phone") || "").trim();
      const subject = String(formData.get("subject") || "V MEDIA Inquiry").trim();
      const message = String(formData.get("message") || "").trim();

      const bodyLines = [
        `Name: ${name}`,
        phone ? `Mobile: ${phone}` : null,
        "",
        message,
      ].filter((line) => line !== null);

      const mailtoUrl = `mailto:business@vmediagroup.in?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(bodyLines.join("\n"))}`;

      if (formStatus) {
        formStatus.textContent = "Opening your email app to send your message to business@vmediagroup.in.";
        formStatus.hidden = false;
      }

      window.location.href = mailtoUrl;
    });
  }

  // Scroll-spy active navigation tab on single-page scroll
  const scrollSections = Array.from(
    document.querySelectorAll("[data-scroll-section]")
  );
  const navLinks = Array.from(
    document.querySelectorAll(".nav-link, .mobile-nav-link")
  );

  if (scrollSections.length > 0 && navLinks.length > 0) {
    const setActiveTab = (sectionId) => {
      navLinks.forEach((link) => {
        const href = link.getAttribute("href") || "";
        const isMatch = href === `#${sectionId}`;
        link.classList.toggle("is-active", isMatch);
        if (isMatch) {
          link.setAttribute("aria-current", "location");
        } else {
          link.removeAttribute("aria-current");
        }
      });
    };

    const updateActiveFromScroll = () => {
      const headerEl = document.querySelector("[data-header]");
      const offset = (headerEl ? headerEl.offsetHeight : 78) + 90;
      const scrollPos = window.scrollY + offset;

      let currentId = scrollSections[0].id;
      for (const section of scrollSections) {
        if (section.offsetTop <= scrollPos) {
          currentId = section.id;
        }
      }
      setActiveTab(currentId);
    };

    updateActiveFromScroll();
    window.addEventListener("scroll", updateActiveFromScroll, { passive: true });
  }

  // Luxury automotive red & black button interactions (magnetic hover + click ripple)
  const interactiveButtons = Array.from(
    document.querySelectorAll(".btn, .glow-btn, .social-profile-link, .social-tab")
  );
  const prefersReducedBtnMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;
  const supportsFineHover = window.matchMedia(
    "(hover: hover) and (pointer: fine)"
  ).matches;

  if (interactiveButtons.length > 0 && !prefersReducedBtnMotion) {
    interactiveButtons.forEach((button) => {
      if (supportsFineHover) {
        button.addEventListener("pointermove", (event) => {
          const rect = button.getBoundingClientRect();
          const relX = (event.clientX - rect.left) / rect.width - 0.5;
          const relY = (event.clientY - rect.top) / rect.height - 0.5;
          button.style.setProperty("--mag-x", `${(relX * 7).toFixed(2)}px`);
          button.style.setProperty("--mag-y", `${(relY * 5).toFixed(2)}px`);
        });

        const resetMagnet = () => {
          button.style.setProperty("--mag-x", "0px");
          button.style.setProperty("--mag-y", "0px");
        };

        button.addEventListener("pointerleave", resetMagnet);
        button.addEventListener("blur", resetMagnet);
      }

      button.addEventListener("pointerdown", (event) => {
        const rect = button.getBoundingClientRect();
        const size = Math.max(rect.width, rect.height) * 2.1;
        const ripple = document.createElement("span");
        ripple.className = "btn-ripple";
        ripple.setAttribute("aria-hidden", "true");
        ripple.style.width = `${size}px`;
        ripple.style.height = `${size}px`;
        ripple.style.left = `${event.clientX - rect.left}px`;
        ripple.style.top = `${event.clientY - rect.top}px`;

        const prevRipple = button.querySelector(".btn-ripple");
        if (prevRipple) prevRipple.remove();
        button.appendChild(ripple);
        ripple.addEventListener("animationend", () => ripple.remove(), { once: true });
      });
    });
  }

  // Animated rotating border light on cards
  const animatedBorderCards = Array.from(
    document.querySelectorAll(
      ".vm-card, .division-card, .pillar-card, .contact-card, .contact-social-card, .contact-map-card, .brand-carousel-card, .tp-carousel-card"
    )
  );

  if (animatedBorderCards.length > 0) {
    animatedBorderCards.forEach((card) => {
      if (!card.querySelector(".card-border-beam")) {
        const beam = document.createElement("span");
        beam.className = "card-border-beam";
        beam.setAttribute("aria-hidden", "true");
        card.appendChild(beam);
      }
      card.style.setProperty("--beam-play", "paused");
    });

    if ("IntersectionObserver" in window) {
      const borderObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            entry.target.style.setProperty(
              "--beam-play",
              entry.isIntersecting ? "running" : "paused"
            );
          });
        },
        { rootMargin: "100px" }
      );
      animatedBorderCards.forEach((card) => borderObserver.observe(card));
    } else {
      animatedBorderCards.forEach((card) =>
        card.style.setProperty("--beam-play", "running")
      );
    }
  }

  // Automatic six-brand logo carousel (Homepage)
  const brandCarousel = document.querySelector("[data-brand-carousel]");
  if (brandCarousel) {
    const slides = Array.from(
      brandCarousel.querySelectorAll("[data-carousel-slide]")
    );
    const dots = Array.from(
      brandCarousel.querySelectorAll("[data-carousel-dot]")
    );
    const counterEl = brandCarousel.querySelector("[data-carousel-counter]");
    const progressEl = brandCarousel.querySelector("[data-carousel-progress]");
    const prevBtn = brandCarousel.querySelector("[data-carousel-prev]");
    const nextBtn = brandCarousel.querySelector("[data-carousel-next]");
    const intervalMs = 3000;
    const totalSlides = slides.length;
    let activeIndex = 0;
    let autoTimer = null;

    brandCarousel.style.setProperty("--carousel-duration", `${intervalMs}ms`);

    const restartProgress = () => {
      if (!progressEl) return;
      progressEl.classList.remove("is-running");
      void progressEl.offsetWidth;
      progressEl.classList.add("is-running");
    };

    const scheduleNext = () => {
      window.clearTimeout(autoTimer);
      if (totalSlides < 2 || document.hidden) return;
      autoTimer = window.setTimeout(() => {
        goToSlide(activeIndex + 1, "next");
      }, intervalMs);
    };

    const updateUI = () => {
      dots.forEach((dot, idx) => {
        const isCurrent = idx === activeIndex;
        dot.classList.toggle("is-active", isCurrent);
        dot.setAttribute("aria-selected", String(isCurrent));
      });

      if (counterEl) {
        const currentLabel = String(activeIndex + 1).padStart(2, "0");
        const totalLabel = String(totalSlides).padStart(2, "0");
        counterEl.textContent = `${currentLabel} / ${totalLabel}`;
      }
    };

    const clearSlideClasses = (slide) => {
      slide.classList.remove(
        "is-active",
        "is-exit-left",
        "is-exit-right",
        "is-enter-left",
        "is-enter-right"
      );
    };

    const goToSlide = (nextIdx, explicitDirection) => {
      if (totalSlides === 0) return;
      const targetIndex = (nextIdx + totalSlides) % totalSlides;
      if (targetIndex === activeIndex && explicitDirection !== "init") {
        restartProgress();
        scheduleNext();
        return;
      }

      if (explicitDirection === "init") {
        slides.forEach((slide, idx) => {
          clearSlideClasses(slide);
          const isCurrent = idx === activeIndex;
          if (isCurrent) slide.classList.add("is-active");
          slide.setAttribute("aria-hidden", String(!isCurrent));
        });
        updateUI();
        restartProgress();
        scheduleNext();
        return;
      }

      const direction =
        explicitDirection || (targetIndex > activeIndex ? "next" : "prev");
      const currentSlide = slides[activeIndex];
      const nextSlide = slides[targetIndex];

      // Position incoming slide off-stage on the correct side before animating
      slides.forEach((slide) => {
        if (slide !== currentSlide && slide !== nextSlide) {
          clearSlideClasses(slide);
          slide.setAttribute("aria-hidden", "true");
        }
      });

      clearSlideClasses(nextSlide);
      nextSlide.classList.add(
        direction === "next" ? "is-enter-right" : "is-enter-left"
      );
      void nextSlide.offsetWidth;

      clearSlideClasses(currentSlide);
      currentSlide.classList.add(
        direction === "next" ? "is-exit-left" : "is-exit-right"
      );
      currentSlide.setAttribute("aria-hidden", "true");

      clearSlideClasses(nextSlide);
      nextSlide.classList.add("is-active");
      nextSlide.setAttribute("aria-hidden", "false");

      activeIndex = targetIndex;
      updateUI();
      restartProgress();
      scheduleNext();
    };

    dots.forEach((dot) => {
      dot.addEventListener("click", () => {
        const idx = Number(dot.getAttribute("data-carousel-dot"));
        if (!Number.isNaN(idx)) {
          goToSlide(idx, idx >= activeIndex ? "next" : "prev");
        }
      });
    });

    if (prevBtn) {
      prevBtn.addEventListener("click", () => goToSlide(activeIndex - 1, "prev"));
    }

    if (nextBtn) {
      nextBtn.addEventListener("click", () => goToSlide(activeIndex + 1, "next"));
    }

    brandCarousel.addEventListener("keydown", (event) => {
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        goToSlide(activeIndex - 1, "prev");
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        goToSlide(activeIndex + 1, "next");
      }
    });

    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        window.clearTimeout(autoTimer);
      } else {
        restartProgress();
        scheduleNext();
      }
    });

    goToSlide(0, "init");
  }

  // Enquiry modal dialog (sends pre-filled details to business@vmediagroup.in)
  const enquiryModal = document.querySelector("[data-enquiry-modal]");
  const enquiryTriggers = Array.from(
    document.querySelectorAll("[data-enquiry-open]")
  );

  if (enquiryModal && enquiryTriggers.length > 0) {
    const enquiryForm = enquiryModal.querySelector("[data-enquiry-form]");
    const enquiryError = enquiryModal.querySelector("[data-enquiry-error]");
    const enquiryStatus = enquiryModal.querySelector("[data-enquiry-status]");
    const enquiryStatusText = enquiryModal.querySelector(
      "[data-enquiry-status-text]"
    );
    const enquiryMailtoLink = enquiryModal.querySelector(
      "[data-enquiry-mailto]"
    );
    const enquiryCopyBtn = enquiryModal.querySelector("[data-enquiry-copy]");
    const closeTargets = Array.from(
      enquiryModal.querySelectorAll("[data-enquiry-close]")
    );
    const recipientEmail = "business@vmediagroup.in";
    let lastTrigger = null;
    let lastPlainSummary = "";

    const openEnquiry = (trigger) => {
      lastTrigger = trigger || document.activeElement;
      if (navToggle && mobileNav && !mobileNav.hidden) {
        navToggle.setAttribute("aria-expanded", "false");
        navToggle.setAttribute("aria-label", "Open navigation menu");
        mobileNav.hidden = true;
      }
      enquiryModal.hidden = false;
      document.body.classList.add("has-modal-open");
      const firstInput = enquiryModal.querySelector("input");
      if (firstInput) {
        window.setTimeout(() => firstInput.focus(), 40);
      }
    };

    const closeEnquiry = () => {
      if (enquiryModal.hidden) return;
      enquiryModal.hidden = true;
      document.body.classList.remove("has-modal-open");
      if (lastTrigger && typeof lastTrigger.focus === "function") {
        lastTrigger.focus();
      }
    };

    enquiryTriggers.forEach((btn) => {
      btn.addEventListener("click", () => openEnquiry(btn));
    });

    closeTargets.forEach((el) => {
      el.addEventListener("click", closeEnquiry);
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && !enquiryModal.hidden) {
        closeEnquiry();
      }
    });

    if (enquiryForm) {
      enquiryForm.addEventListener("submit", (event) => {
        event.preventDefault();

        const formData = new FormData(enquiryForm);
        const fullName = String(formData.get("fullName") || "").trim();
        const companyName = String(formData.get("companyName") || "").trim();
        const phone = String(formData.get("phone") || "").trim();
        const email = String(formData.get("email") || "").trim();
        const location = String(formData.get("location") || "").trim();
        const services = formData
          .getAll("services")
          .map((item) => String(item).trim())
          .filter(Boolean);

        const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
        let errorMessage = "";

        if (!fullName) {
          errorMessage = "Please enter your full name.";
        } else if (!phone) {
          errorMessage = "Please enter your phone number.";
        } else if (!email || !emailValid) {
          errorMessage = "Please enter a valid email address.";
        } else if (!location) {
          errorMessage = "Please enter your location.";
        } else if (services.length === 0) {
          errorMessage = "Please select at least one service you need.";
        }

        if (errorMessage) {
          if (enquiryError) {
            enquiryError.textContent = errorMessage;
            enquiryError.hidden = false;
          }
          if (enquiryStatus) enquiryStatus.hidden = true;
          return;
        }

        if (enquiryError) enquiryError.hidden = true;

        const subject = `New Enquiry — ${fullName} | V MEDIA`;
        const summaryLines = [
          "New Enquiry — V MEDIA",
          "----------------------",
          `Full Name: ${fullName}`,
          `Company Name: ${companyName || "Not provided"}`,
          `Location: ${location}`,
          `Phone Number: ${phone}`,
          `Email Address: ${email}`,
          `Services Needed: ${services.join(", ")}`,
        ];
        lastPlainSummary = summaryLines.join("\n");

        const mailtoUrl = `mailto:${recipientEmail}?subject=${encodeURIComponent(
          subject
        )}&body=${encodeURIComponent(lastPlainSummary)}`;

        if (enquiryMailtoLink) {
          enquiryMailtoLink.setAttribute("href", mailtoUrl);
        }
        if (enquiryStatusText) {
          enquiryStatusText.textContent = `Opening your email app with your enquiry pre-filled for ${recipientEmail}. Please press Send to complete your submission.`;
        }
        if (enquiryStatus) {
          enquiryStatus.hidden = false;
        }

        window.location.href = mailtoUrl;
      });
    }

    if (enquiryCopyBtn) {
      enquiryCopyBtn.addEventListener("click", async () => {
        if (!lastPlainSummary) return;
        try {
          await navigator.clipboard.writeText(lastPlainSummary);
          enquiryCopyBtn.textContent = "Copied!";
          window.setTimeout(() => {
            enquiryCopyBtn.textContent = "Copy details";
          }, 2200);
        } catch {
          enquiryCopyBtn.textContent = "Select & copy manually";
        }
      });
    }
  }

  // Ticket Pocket — Social media video carousels (YouTube, Instagram, Facebook)
  const videoCarousels = Array.from(
    document.querySelectorAll("[data-video-carousel]")
  );

  videoCarousels.forEach((carousel) => {
    const slides = Array.from(carousel.querySelectorAll("[data-vc-slide]"));
    const dots = Array.from(carousel.querySelectorAll("[data-vc-dot]"));
    const counterEl = carousel.querySelector("[data-vc-counter]");
    const progressEl = carousel.querySelector("[data-vc-progress]");
    const prevBtn = carousel.querySelector("[data-vc-prev]");
    const nextBtn = carousel.querySelector("[data-vc-next]");
    const toggleBtn = carousel.querySelector("[data-vc-toggle]");
    const intervalMs = 5000;
    const totalSlides = slides.length;
    let activeIndex = 0;
    let autoTimer = null;
    let isUserPaused = false;
    let hasEnteredViewport = !("IntersectionObserver" in window);

    carousel.style.setProperty("--carousel-duration", `${intervalMs}ms`);

    const isFileProtocol = window.location.protocol === "file:";
    const platform = carousel.getAttribute("data-video-carousel");

    // Avoid YouTube Error 153 when opened directly from disk (file:// sends no Referer)
    if (isFileProtocol && platform === "youtube") {
      slides.forEach((slide) => {
        const stage = slide.querySelector(".tp-yt-stage");
        const iframe = slide.querySelector("iframe[data-embed-src]");
        const watchLink = slide.querySelector(".tp-watch-btn");
        if (!stage || !iframe) return;
        const embedUrl = iframe.getAttribute("data-embed-src") || "";
        const idMatch = embedUrl.match(/\/embed\/([^?&/]+)/);
        const videoId = idMatch ? idMatch[1] : "";
        const targetHref = (watchLink && watchLink.getAttribute("href")) || `https://youtu.be/${videoId}`;
        const videoTitle = iframe.getAttribute("title") || "Ticket Pocket YouTube Video";

        const poster = document.createElement("a");
        poster.className = "tp-yt-poster";
        poster.href = targetHref;
        poster.target = "_blank";
        poster.rel = "noopener noreferrer";
        poster.setAttribute("aria-label", `Watch ${videoTitle} on YouTube`);

        const img = document.createElement("img");
        img.src = `https://i.ytimg.com/vi/${videoId}/maxresdefault.jpg`;
        img.alt = videoTitle;
        img.loading = "eager";
        img.addEventListener("error", () => {
          if (img.src.includes("maxresdefault")) {
            img.src = `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;
          }
        });

        const playBtn = document.createElement("span");
        playBtn.className = "tp-yt-play-btn";
        playBtn.setAttribute("aria-hidden", "true");
        playBtn.innerHTML = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5v13l11-6.5-11-6.5Z"/></svg>';

        const hint = document.createElement("span");
        hint.className = "tp-yt-poster-hint";
        hint.textContent = "Play on YouTube";

        poster.appendChild(img);
        poster.appendChild(playBtn);
        poster.appendChild(hint);
        stage.innerHTML = "";
        stage.appendChild(poster);
      });
    }

    const loadIframe = (slide) => {
      if (!slide) return;
      const iframe = slide.querySelector("iframe[data-embed-src]");
      if (iframe && !iframe.getAttribute("src")) {
        iframe.setAttribute("src", iframe.getAttribute("data-embed-src"));
      }
    };

    const unloadIframe = (slide) => {
      if (!slide) return;
      const iframe = slide.querySelector("iframe[data-embed-src]");
      if (iframe && iframe.getAttribute("src")) {
        iframe.removeAttribute("src");
      }
    };

    const restartProgress = () => {
      if (!progressEl) return;
      progressEl.classList.remove("is-running");
      if (isUserPaused) return;
      void progressEl.offsetWidth;
      progressEl.classList.add("is-running");
    };

    const scheduleNext = () => {
      window.clearTimeout(autoTimer);
      if (totalSlides < 2 || isUserPaused || document.hidden) return;
      autoTimer = window.setTimeout(() => {
        goToSlide(activeIndex + 1, "next");
      }, intervalMs);
    };

    const updateUI = () => {
      dots.forEach((dot, idx) => {
        const isCurrent = idx === activeIndex;
        dot.classList.toggle("is-active", isCurrent);
        dot.setAttribute("aria-selected", String(isCurrent));
      });
      if (counterEl) {
        counterEl.textContent = `${String(activeIndex + 1).padStart(2, "0")} / ${String(totalSlides).padStart(2, "0")}`;
      }
    };

    const clearSlideClasses = (slide) => {
      slide.classList.remove(
        "is-active",
        "is-exit-left",
        "is-exit-right",
        "is-enter-left",
        "is-enter-right"
      );
    };

    const goToSlide = (nextIdx, explicitDirection) => {
      if (totalSlides === 0) return;
      const targetIndex = (nextIdx + totalSlides) % totalSlides;

      if (explicitDirection === "init") {
        slides.forEach((slide, idx) => {
          clearSlideClasses(slide);
          const isCurrent = idx === activeIndex;
          if (isCurrent) {
            slide.classList.add("is-active");
            if (hasEnteredViewport) loadIframe(slide);
          }
          slide.setAttribute("aria-hidden", String(!isCurrent));
        });
        updateUI();
        restartProgress();
        scheduleNext();
        return;
      }

      if (targetIndex === activeIndex) {
        restartProgress();
        scheduleNext();
        return;
      }

      const direction =
        explicitDirection || (targetIndex > activeIndex ? "next" : "prev");
      const currentSlide = slides[activeIndex];
      const nextSlide = slides[targetIndex];

      slides.forEach((slide) => {
        if (slide !== currentSlide && slide !== nextSlide) {
          clearSlideClasses(slide);
          slide.setAttribute("aria-hidden", "true");
          unloadIframe(slide);
        }
      });

      if (hasEnteredViewport) loadIframe(nextSlide);

      clearSlideClasses(nextSlide);
      nextSlide.classList.add(
        direction === "next" ? "is-enter-right" : "is-enter-left"
      );
      void nextSlide.offsetWidth;

      clearSlideClasses(currentSlide);
      currentSlide.classList.add(
        direction === "next" ? "is-exit-left" : "is-exit-right"
      );
      currentSlide.setAttribute("aria-hidden", "true");

      clearSlideClasses(nextSlide);
      nextSlide.classList.add("is-active");
      nextSlide.setAttribute("aria-hidden", "false");

      // Stop playback inside outgoing iframe after slide animation finishes
      window.setTimeout(() => {
        if (currentSlide !== slides[activeIndex]) {
          unloadIframe(currentSlide);
        }
      }, 680);

      activeIndex = targetIndex;
      updateUI();
      restartProgress();
      scheduleNext();
    };

    dots.forEach((dot) => {
      dot.addEventListener("click", () => {
        const idx = Number(dot.getAttribute("data-vc-dot"));
        if (!Number.isNaN(idx)) {
          hasEnteredViewport = true;
          goToSlide(idx, idx >= activeIndex ? "next" : "prev");
        }
      });
    });

    if (prevBtn) {
      prevBtn.addEventListener("click", () => {
        hasEnteredViewport = true;
        goToSlide(activeIndex - 1, "prev");
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener("click", () => {
        hasEnteredViewport = true;
        goToSlide(activeIndex + 1, "next");
      });
    }

    if (toggleBtn) {
      toggleBtn.addEventListener("click", () => {
        isUserPaused = !isUserPaused;
        toggleBtn.setAttribute("aria-pressed", String(isUserPaused));
        toggleBtn.setAttribute(
          "aria-label",
          isUserPaused ? "Resume automatic sliding" : "Pause automatic sliding"
        );
        carousel.classList.toggle("is-paused", isUserPaused);
        if (isUserPaused) {
          window.clearTimeout(autoTimer);
        } else {
          restartProgress();
          scheduleNext();
        }
      });
    }

    if ("IntersectionObserver" in window) {
      const lazyObserver = new IntersectionObserver(
        (entries, obs) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              hasEnteredViewport = true;
              loadIframe(slides[activeIndex]);
              obs.unobserve(entry.target);
            }
          });
        },
        { rootMargin: "500px 0px" }
      );
      lazyObserver.observe(carousel);
    }

    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        window.clearTimeout(autoTimer);
      } else if (!isUserPaused) {
        restartProgress();
        scheduleNext();
      }
    });

    goToSlide(0, "init");
  });

  // Inline "Send a Message" Enquiry Form (closing section)
  const inlineEnquiryForm = document.querySelector("[data-inline-enquiry-form]");
  if (inlineEnquiryForm) {
    const inlineError = inlineEnquiryForm.querySelector("[data-inline-enquiry-error]");
    const inlineStatus = inlineEnquiryForm.querySelector("[data-inline-enquiry-status]");
    const inlineStatusText = inlineEnquiryForm.querySelector("[data-inline-enquiry-status-text]");
    const inlineMailtoLink = inlineEnquiryForm.querySelector("[data-inline-enquiry-mailto]");
    const inlineCopyBtn = inlineEnquiryForm.querySelector("[data-inline-enquiry-copy]");
    const recipientEmail = "business@vmediagroup.in";
    let lastInlineSummary = "";

    inlineEnquiryForm.addEventListener("submit", (event) => {
      event.preventDefault();

      const formData = new FormData(inlineEnquiryForm);
      const fullName = String(formData.get("fullName") || "").trim();
      const phone = String(formData.get("phone") || "").trim();
      const email = String(formData.get("email") || "").trim();
      const location = String(formData.get("location") || "").trim();
      const service = String(formData.get("service") || "").trim();
      const message = String(formData.get("message") || "").trim();

      const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
      let errorMessage = "";

      if (!fullName) {
        errorMessage = "Please enter your name.";
      } else if (!phone) {
        errorMessage = "Please enter your phone number.";
      } else if (!email || !emailValid) {
        errorMessage = "Please enter a valid email address.";
      } else if (!location) {
        errorMessage = "Please enter your location.";
      }

      if (errorMessage) {
        if (inlineError) {
          inlineError.textContent = errorMessage;
          inlineError.hidden = false;
        }
        if (inlineStatus) inlineStatus.hidden = true;
        return;
      }

      if (inlineError) inlineError.hidden = true;

      const subject = `New Enquiry — ${fullName} | V MEDIA`;
      const summaryLines = [
        "New Enquiry — V MEDIA",
        "----------------------",
        `Your Name: ${fullName}`,
        `Phone Number: ${phone}`,
        `Email Address: ${email}`,
        `Location: ${location}`,
        `Service Interested In: ${service || "General Enquiry"}`,
        `Project Details / Message: ${message || "Not provided"}`,
      ];
      lastInlineSummary = summaryLines.join("\n");

      const mailtoUrl = `mailto:${recipientEmail}?subject=${encodeURIComponent(
        subject
      )}&body=${encodeURIComponent(lastInlineSummary)}`;

      if (inlineMailtoLink) {
        inlineMailtoLink.setAttribute("href", mailtoUrl);
      }
      if (inlineStatusText) {
        inlineStatusText.textContent = `Opening your email app with your enquiry pre-filled for ${recipientEmail}. Please press Send to complete your submission.`;
      }
      if (inlineStatus) {
        inlineStatus.hidden = false;
      }

      window.location.href = mailtoUrl;
    });

    if (inlineCopyBtn) {
      inlineCopyBtn.addEventListener("click", async () => {
        if (!lastInlineSummary) return;
        try {
          await navigator.clipboard.writeText(lastInlineSummary);
          inlineCopyBtn.textContent = "Copied!";
          window.setTimeout(() => {
            inlineCopyBtn.textContent = "Copy details";
          }, 2200);
        } catch {
          inlineCopyBtn.textContent = "Select & copy manually";
        }
      });
    }
  }

  // Animated count-up stats (Homepage hero)
  const statsContainers = Array.from(
    document.querySelectorAll("[data-stats-counter]")
  );

  if (statsContainers.length > 0) {
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const animateCounters = (container) => {
      if (container.dataset.statsAnimated === "true") return;
      container.dataset.statsAnimated = "true";

      const counters = Array.from(
        container.querySelectorAll("[data-count-target]")
      );

      if (prefersReducedMotion || !window.requestAnimationFrame) {
        counters.forEach((el) => {
          el.textContent = el.getAttribute("data-count-target") || "0";
        });
        return;
      }

      const duration = 1800;

      counters.forEach((el, index) => {
        const target = Number.parseInt(
          el.getAttribute("data-count-target") || "0",
          10
        );
        if (!Number.isFinite(target) || target <= 0) return;

        el.textContent = "0";
        const delay = index * 120;

        window.setTimeout(() => {
          const startTime = performance.now();

          const tick = (now) => {
            const elapsed = now - startTime;
            const progress = Math.min(elapsed / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            const current = Math.round(eased * target);
            el.textContent = String(current);

            if (progress < 1) {
              window.requestAnimationFrame(tick);
            } else {
              el.textContent = String(target);
            }
          };

          window.requestAnimationFrame(tick);
        }, delay);
      });
    };

    if ("IntersectionObserver" in window && !prefersReducedMotion) {
      const statsObserver = new IntersectionObserver(
        (entries, obs) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              animateCounters(entry.target);
              obs.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.25 }
      );
      statsContainers.forEach((container) => statsObserver.observe(container));
    } else {
      statsContainers.forEach(animateCounters);
    }
  }

  // Footer copyright year
  const yearEl = document.querySelector("[data-year]");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
})();
