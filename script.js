document.addEventListener("DOMContentLoaded", () => {
  const filterButtons = [...document.querySelectorAll("[data-filter]")];
  const projectCards = [...document.querySelectorAll(".project-card")];
  const progressBar = document.getElementById("scrollProgress");
  const avatarPhoto = document.getElementById("profilePhoto");

  function showAvatarPhoto() {
    if (!avatarPhoto?.naturalWidth) return;
    avatarPhoto.closest(".avatar-mark__frame")?.classList.add("is-loaded");
    avatarPhoto.closest(".avatar-mark")?.classList.add("has-photo");
  }

  if (avatarPhoto) {
    avatarPhoto.addEventListener("load", showAvatarPhoto, { once: true });
    showAvatarPhoto();
  }

  let progressFrame = 0;
  function updateScrollProgress() {
    if (!progressBar) return;
    const scrollableHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = scrollableHeight > 0 ? window.scrollY / scrollableHeight : 0;
    progressBar.style.transform = `scaleX(${Math.min(1, Math.max(0, progress))})`;
    progressFrame = 0;
  }

  function requestProgressUpdate() {
    if (!progressFrame) progressFrame = window.requestAnimationFrame(updateScrollProgress);
  }

  window.addEventListener("scroll", requestProgressUpdate, { passive: true });
  window.addEventListener("resize", requestProgressUpdate);
  updateScrollProgress();

  const revealItems = [
    ...document.querySelectorAll(".about-card, .specialty-card, .section-heading, .project-card, .skills-panel, .featured-site__panel, .contact-panel, .footer"),
  ];
  revealItems.forEach((item, index) => {
    item.classList.add("reveal-item");
    if (item.matches(".project-card")) item.style.setProperty("--reveal-delay", `${(index % 3) * 65}ms`);
  });

  if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    document.body.classList.add("motion-ready");
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -35px 0px" }
    );
    revealItems.forEach((item) => revealObserver.observe(item));
  } else {
    revealItems.forEach((item) => item.classList.add("is-visible"));
  }

  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const selectedCategory = button.dataset.filter;

      filterButtons.forEach((filter) => {
        const isActive = filter === button;
        filter.classList.toggle("is-active", isActive);
        filter.setAttribute("aria-pressed", String(isActive));
      });

      projectCards.forEach((card) => {
        const shouldShow = selectedCategory === "all" || card.dataset.category === selectedCategory;
        card.classList.toggle("is-hidden", !shouldShow);
      });
    });
  });

  const dialog = document.getElementById("projectDialog");
  const dialogImage = document.getElementById("dialogImage");
  const dialogCategory = document.getElementById("dialogCategory");
  const dialogTitle = document.getElementById("dialogTitle");
  const dialogDescription = document.getElementById("dialogDescription");
  let lastProjectTrigger = null;

  projectCards.forEach((card) => {
    const trigger = card.querySelector("[data-project-trigger]");
    const image = card.querySelector(".project-card__image img");

    trigger.addEventListener("click", () => {
      lastProjectTrigger = trigger;
      dialogImage.src = image.src;
      dialogImage.alt = image.alt;
      dialogCategory.textContent = card.querySelector(".project-card__category").textContent;
      dialogTitle.textContent = card.querySelector("h3").textContent;
      dialogDescription.textContent = card.querySelector(".project-card__description").textContent;
      dialog.showModal();
    });
  });

  dialog.querySelector("[data-dialog-close]").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener("close", () => lastProjectTrigger?.focus());

  const navigationLinks = [...document.querySelectorAll(".hero-nav__link")];
  const sections = [...document.querySelectorAll("main section[id]")];

  function setCurrentSection(sectionId) {
    navigationLinks.forEach((link) => {
      const isCurrent = link.hash === `#${sectionId}`;
      link.classList.toggle("is-current", isCurrent);
      if (isCurrent) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    });
  }

  navigationLinks.forEach((link) => {
    link.addEventListener("click", () => setCurrentSection(link.hash.slice(1)));
  });

  if ("IntersectionObserver" in window) {
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        const visibleSection = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visibleSection) setCurrentSection(visibleSection.target.id);
      },
      { rootMargin: "-25% 0px -55% 0px", threshold: [0, 0.2, 0.5, 0.8] }
    );

    sections.forEach((section) => sectionObserver.observe(section));
  }

  const currentYear = document.getElementById("currentYear");
  if (currentYear) currentYear.textContent = String(new Date().getFullYear());
});
