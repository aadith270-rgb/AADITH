(function () {
  "use strict";

  const STORAGE_KEY = "aadith_bootstrap_portfolio_v1";
  const baseConfig = structuredClone(window.PORTFOLIO_CONFIG);
  let state = loadState();
  let currentProjectFilter = "All";
  let currentGalleryFilter = "All";

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return structuredClone(baseConfig);
      return deepMerge(structuredClone(baseConfig), JSON.parse(raw));
    } catch {
      return structuredClone(baseConfig);
    }
  }

  function deepMerge(target, source) {
    if (!source || typeof source !== "object") return target;
    for (const key of Object.keys(source)) {
      if (
        source[key] &&
        typeof source[key] === "object" &&
        !Array.isArray(source[key]) &&
        target[key] &&
        typeof target[key] === "object"
      ) {
        deepMerge(target[key], source[key]);
      } else {
        target[key] = source[key];
      }
    }
    return target;
  }

  function saveState() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }

  function showToast(msg) {
    const toastEl = document.getElementById("liveToast");
    document.getElementById("toast-message").textContent = msg;
    const toast = bootstrap.Toast.getOrCreateInstance(toastEl, { delay: 2600 });
    toast.show();
  }

  function renderHeroAndAbout() {
    const id = state.identity;
    document.title = `${id.name} — ${id.heading}`;
    document.getElementById("nav-brand-mark").textContent = id.brandMark;
    document.getElementById("nav-brand-name").textContent = id.name;
    document.getElementById("footer-mark").textContent = id.brandMark;
    document.getElementById("footer-name").textContent = id.name;

    document.getElementById("hero-availability").textContent = id.availability;
    document.getElementById("hero-name").textContent = id.name;
    document.getElementById("hero-heading").textContent = id.heading;
    document.getElementById("hero-tagline").textContent = `"${id.tagline}"`;
    document.getElementById("hero-intro").textContent = id.heroIntro;
    document.getElementById("hero-location").textContent = id.location;

    const portrait = document.getElementById("hero-portrait");
    portrait.src = id.portraitSrc;
    portrait.alt = `Profile portrait of ${id.name}`;

    const rolesWrap = document.getElementById("hero-roles");
    rolesWrap.innerHTML = "";
    id.roles.forEach((role) => {
      const chip = document.createElement("span");
      chip.className = "role-chip";
      chip.textContent = role;
      rolesWrap.appendChild(chip);
    });

    document.getElementById("about-statement").textContent = state.about.statement;
    document.getElementById("about-description").textContent = state.about.description;

    const highlightsWrap = document.getElementById("about-highlights");
    highlightsWrap.innerHTML = "";
    state.about.highlights.forEach((h) => {
      const col = document.createElement("div");
      col.className = "col-sm-4";
      col.innerHTML = `
        <div class="stat-card h-100">
          <div class="stat-value"></div>
          <div class="small text-secondary mt-1"></div>
        </div>
      `;
      col.querySelector(".stat-value").textContent = h.value;
      col.querySelector(".text-secondary").textContent = h.label;
      highlightsWrap.appendChild(col);
    });
  }

  function renderSkills() {
    const grid = document.getElementById("skills-grid");
    grid.innerHTML = "";
    state.skills.forEach((skill) => {
      const col = document.createElement("div");
      col.className = "col-md-6 col-lg-4";

      const card = document.createElement("article");
      card.className = "glass-card skill-card";
      card.setAttribute("data-accent", skill.accent);

      const iconBox = document.createElement("div");
      iconBox.className = "skill-icon-box";
      const icon = document.createElement("i");
      icon.className = `bi ${skill.icon}`;
      iconBox.appendChild(icon);

      const title = document.createElement("h3");
      title.className = "h5 text-white mb-2";
      title.textContent = skill.title;

      const desc = document.createElement("p");
      desc.className = "small text-secondary mb-0";
      desc.textContent = skill.desc;

      card.append(iconBox, title, desc);
      col.appendChild(card);
      grid.appendChild(col);
    });
  }

  function renderProjects(filter = "All") {
    currentProjectFilter = filter;
    const grid = document.getElementById("featured-projects-grid");
    grid.innerHTML = "";

    const items =
      filter === "All"
        ? state.projects
        : state.projects.filter((p) => p.category === filter);

    items.forEach((project) => {
      const col = document.createElement("div");
      col.className = "col-md-6 col-lg-4 col-xl-3";

      const card = document.createElement("article");
      card.className = "glass-card project-card";

      const thumbWrap = document.createElement("div");
      thumbWrap.className = "project-thumb-wrap";

      const img = document.createElement("img");
      img.className = "project-thumb";
      img.src = project.thumbnail;
      img.alt = project.title;
      img.loading = "lazy";

      const idxBadge = document.createElement("span");
      idxBadge.className = "project-index-badge";
      idxBadge.textContent = project.id;

      const mediaBadge = document.createElement("span");
      mediaBadge.className = "project-media-badge";
      mediaBadge.textContent = project.mediaType;

      thumbWrap.append(img, idxBadge, mediaBadge);

      const body = document.createElement("div");
      body.className = "p-3 d-flex flex-column flex-grow-1";

      const tag = document.createElement("div");
      tag.className = "small text-accent-blue fw-semibold mb-1";
      tag.textContent = project.tag;

      const title = document.createElement("h3");
      title.className = "h6 text-white fw-semibold mb-2";
      title.textContent = project.title;

      const desc = document.createElement("p");
      desc.className = "small text-secondary flex-grow-1 mb-3";
      desc.textContent = project.description;

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "btn btn-glass-outline btn-sm w-100";
      btn.innerHTML = '<span>View Project</span><i class="bi bi-arrow-up-right ms-2"></i>';
      btn.addEventListener("click", () => openProjectModal(project));

      body.append(tag, title, desc, btn);
      card.append(thumbWrap, body);
      col.appendChild(card);
      grid.appendChild(col);
    });
  }

  function renderEducation() {
    const grid = document.getElementById("education-grid");
    grid.innerHTML = "";
    state.education.forEach((edu) => {
      const col = document.createElement("div");
      col.className = "col-lg-6";

      const card = document.createElement("article");
      card.className = "glass-card edu-card";

      const top = document.createElement("div");
      top.className = "d-flex flex-wrap justify-content-between align-items-center gap-2 mb-2";

      const period = document.createElement("span");
      period.className = "edu-period";
      period.textContent = edu.period;

      const badge = document.createElement("span");
      badge.className = "badge rounded-pill badge-rgb";
      badge.textContent = edu.badge;

      top.append(period, badge);

      const title = document.createElement("h3");
      title.className = "h4 text-white mb-1";
      title.textContent = edu.title;

      const inst = document.createElement("div");
      inst.className = "small text-accent-purple fw-medium mb-3";
      inst.textContent = edu.institution;

      const summary = document.createElement("p");
      summary.className = "small text-secondary mb-3";
      summary.textContent = edu.summary;

      const ul = document.createElement("ul");
      ul.className = "edu-list small";
      edu.projects.forEach((line) => {
        const li = document.createElement("li");
        li.textContent = line;
        ul.appendChild(li);
      });

      card.append(top, title, inst, summary, ul);
      col.appendChild(card);
      grid.appendChild(col);
    });
  }

  function renderGallery(filter = "All") {
    currentGalleryFilter = filter;
    const grid = document.getElementById("behance-gallery-grid");
    grid.innerHTML = "";

    const items =
      filter === "All"
        ? state.behanceGallery
        : state.behanceGallery.filter((g) => g.category === filter);

    items.forEach((item) => {
      const col = document.createElement("div");
      col.className = "col-md-6";

      const card = document.createElement("article");
      card.className = "behance-card";
      card.tabIndex = 0;

      const wrap = document.createElement("div");
      wrap.className = "behance-img-wrap";

      const img = document.createElement("img");
      img.className = "behance-img";
      img.src = item.thumbnail;
      img.alt = item.title;
      img.loading = "lazy";

      const overlay = document.createElement("div");
      overlay.className = "behance-overlay";

      const openChip = document.createElement("span");
      openChip.className = "behance-open-chip";
      openChip.innerHTML = '<i class="bi bi-eye me-1"></i>Open Case';

      const bottom = document.createElement("div");
      const cat = document.createElement("div");
      cat.className = "small text-accent-blue fw-semibold mb-1";
      cat.textContent = item.category;

      const titleRow = document.createElement("div");
      titleRow.className = "d-flex justify-content-between align-items-end gap-2";

      const title = document.createElement("h3");
      title.className = "h5 text-white mb-0";
      title.textContent = item.title;

      const stats = document.createElement("div");
      stats.className = "small text-light text-nowrap";
      stats.innerHTML = `<i class="bi bi-hand-thumbs-up me-1"></i>${item.stats.appreciations} &nbsp; <i class="bi bi-eye me-1"></i>${item.stats.views}`;

      titleRow.append(title, stats);
      bottom.append(cat, titleRow);
      overlay.append(openChip, bottom);
      wrap.append(img, overlay);
      card.appendChild(wrap);

      const openLinkedProject = () => {
        const match =
          state.projects.find((p) => p.id === item.projectId) || state.projects[0];
        openProjectModal(match);
      };

      card.addEventListener("click", openLinkedProject);
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openLinkedProject();
        }
      });

      col.appendChild(card);
      grid.appendChild(col);
    });
  }

  function renderContactChannels() {
    const c = state.contact;
    const container = document.getElementById("contact-cards");
    container.innerHTML = "";

    const channels = [
      {
        label: "Email",
        value: c.email,
        href: `mailto:${c.email}`,
        icon: "bi-envelope-fill text-danger",
      },
      {
        label: "Instagram",
        value: c.instagramHandle,
        href: c.instagramUrl,
        icon: "bi-instagram text-accent-purple",
        external: true,
      },
      {
        label: "Behance Profile",
        value: c.behanceHandle,
        href: c.behanceUrl,
        icon: "bi-behance text-accent-blue",
        external: true,
      },
      {
        label: "WhatsApp",
        value: c.whatsappDisplay,
        href: `https://wa.me/${c.whatsappNumber.replace(/\D/g, "")}`,
        icon: "bi-whatsapp text-success",
        external: true,
      },
    ];

    channels.forEach((ch) => {
      const a = document.createElement("a");
      a.className = "contact-channel-card";
      a.href = ch.href;
      if (ch.external) {
        a.target = "_blank";
        a.rel = "noopener noreferrer";
      }

      const iconWrap = document.createElement("span");
      iconWrap.className = "contact-channel-icon";
      const icon = document.createElement("i");
      icon.className = `bi ${ch.icon}`;
      iconWrap.appendChild(icon);

      const textWrap = document.createElement("div");
      const lbl = document.createElement("div");
      lbl.className = "small text-secondary";
      lbl.textContent = ch.label;

      const val = document.createElement("div");
      val.className = "fw-medium";
      val.textContent = ch.value;

      textWrap.append(lbl, val);
      a.append(iconWrap, textWrap);
      container.appendChild(a);
    });
  }

  function openProjectModal(project) {
    document.getElementById("modal-project-tag").textContent = `${project.id} • ${project.tag}`;
    document.getElementById("projectModalLabel").textContent = project.title;

    const img = document.getElementById("modal-project-img");
    img.src = project.thumbnail;
    img.alt = project.title;

    document.getElementById("modal-media-type").textContent = project.mediaType;
    document.getElementById("modal-project-desc").textContent = project.description;
    document.getElementById("modal-project-tools").textContent = project.tools;
    document.getElementById("modal-project-metrics").textContent = project.metrics;

    const delWrap = document.getElementById("modal-project-deliverables");
    delWrap.innerHTML = "";
    project.deliverables.forEach((d) => {
      const span = document.createElement("span");
      span.className = "role-chip";
      span.textContent = d;
      delWrap.appendChild(span);
    });

    const modalEl = document.getElementById("projectModal");
    bootstrap.Modal.getOrCreateInstance(modalEl).show();
  }

  function setupScrollReveal() {
    const els = document.querySelectorAll(".reveal");
    if (!("IntersectionObserver" in window)) {
      els.forEach((el) => el.classList.add("is-visible"));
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
      { threshold: 0.12 }
    );

    els.forEach((el) => observer.observe(el));
  }

  function bindEvents() {
    // Featured projects filter
    document.querySelectorAll("#project-filter-bar [data-filter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll("#project-filter-bar .btn-filter").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        renderProjects(btn.getAttribute("data-filter"));
      });
    });

    // Behance gallery filter
    document.querySelectorAll("#gallery-filter-bar [data-gallery-filter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll("#gallery-filter-bar .btn-filter").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        renderGallery(btn.getAttribute("data-gallery-filter"));
      });
    });

    // Contact form & copy email
    document.getElementById("copy-email-btn").addEventListener("click", () => {
      navigator.clipboard?.writeText(state.contact.email);
      showToast(`Copied ${state.contact.email}`);
    });

    document.getElementById("contact-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const name = document.getElementById("contact-name").value.trim();
      const email = document.getElementById("contact-email-input").value.trim();
      const service = document.getElementById("contact-service").value;
      const msg = document.getElementById("contact-message").value.trim();

      const subject = `Portfolio Inquiry: ${service} — ${name}`;
      const body = `Hi ${state.identity.name},\n\nFrom: ${name} (${email})\nProject Type: ${service}\n\n${msg}`;
      window.location.href = `mailto:${encodeURIComponent(state.contact.email)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      showToast("Opening your email app with the inquiry!");
      e.target.reset();
    });

    // Customize offcanvas
    const offcanvasEl = document.getElementById("customizeOffcanvas");
    const offcanvas = bootstrap.Offcanvas.getOrCreateInstance(offcanvasEl);

    document.getElementById("open-customize-btn").addEventListener("click", () => {
      document.getElementById("cfg-name").value = state.identity.name;
      document.getElementById("cfg-heading").value = state.identity.heading;
      document.getElementById("cfg-tagline").value = state.identity.tagline;
      document.getElementById("cfg-institute").value = state.education[0].institution;
      document.getElementById("cfg-email").value = state.contact.email;
      document.getElementById("cfg-instagram").value = state.contact.instagramHandle;
      document.getElementById("cfg-behance").value = state.contact.behanceHandle;
      document.getElementById("cfg-whatsapp").value = state.contact.whatsappDisplay;
      offcanvas.show();
    });

    document.getElementById("cfg-portrait").addEventListener("change", (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === "string") {
          state.identity.portraitSrc = reader.result;
          saveState();
          renderHeroAndAbout();
          showToast("Profile photo updated!");
        }
      };
      reader.readAsDataURL(file);
    });

    document.getElementById("customize-form").addEventListener("submit", (e) => {
      e.preventDefault();
      state.identity.name = document.getElementById("cfg-name").value.trim();
      state.identity.heading = document.getElementById("cfg-heading").value.trim();
      state.identity.tagline = document.getElementById("cfg-tagline").value.trim();
      state.education[0].institution = document.getElementById("cfg-institute").value.trim();
      state.contact.email = document.getElementById("cfg-email").value.trim();

      const ig = document.getElementById("cfg-instagram").value.trim();
      state.contact.instagramHandle = ig;
      state.contact.instagramUrl = `https://instagram.com/${ig.replace(/^@/, "")}`;

      const be = document.getElementById("cfg-behance").value.trim();
      state.contact.behanceHandle = be;
      state.contact.behanceUrl = be.startsWith("http") ? be : `https://${be}`;

      const wa = document.getElementById("cfg-whatsapp").value.trim();
      state.contact.whatsappDisplay = wa;
      state.contact.whatsappNumber = wa.replace(/\D/g, "");

      saveState();
      renderAll();
      offcanvas.hide();
      showToast("Portfolio details saved!");
    });

    document.getElementById("export-config-btn").addEventListener("click", () => {
      const blob = new Blob([`window.PORTFOLIO_CONFIG = ${JSON.stringify(state, null, 2)};\n`], {
        type: "application/javascript",
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "config.js";
      a.click();
      URL.revokeObjectURL(url);
      showToast("Downloaded updated config.js");
    });

    document.getElementById("reset-config-btn").addEventListener("click", () => {
      localStorage.removeItem(STORAGE_KEY);
      state = structuredClone(baseConfig);
      renderAll();
      offcanvas.hide();
      showToast("Reset to default portfolio settings");
    });
  }

  function renderAll() {
    renderHeroAndAbout();
    renderSkills();
    renderProjects(currentProjectFilter);
    renderEducation();
    renderGallery(currentGalleryFilter);
    renderContactChannels();
  }

  renderAll();
  bindEvents();
  setupScrollReveal();
})();
