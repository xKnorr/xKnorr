(() => {
  const $ = (id) => document.getElementById(id);

  // Theme
  const themeBtn = $("theme-btn");
  const initTheme = () => {
    const saved = localStorage.getItem("theme");
    const isLight = saved ? saved === "light" : window.matchMedia("(prefers-color-scheme: light)").matches;
    if (isLight) document.documentElement.setAttribute("data-theme", "light");
    updateThemeIcon(isLight);
  };

  const toggleTheme = () => {
    const isLight = document.documentElement.getAttribute("data-theme") === "light";
    const next = isLight ? "dark" : "light";
    if (next === "light") {
      document.documentElement.setAttribute("data-theme", "light");
    } else {
      document.documentElement.removeAttribute("data-theme");
    }
    localStorage.setItem("theme", next);
    updateThemeIcon(next === "light");
  };

  const updateThemeIcon = (isLight) => {
    if (!themeBtn) return;
    themeBtn.innerHTML = isLight
      ? `<svg viewBox="0 0 24 24"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path></svg>`
      : `<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="5"></circle><line x1="12" y1="1" x2="12" y2="3"></line><line x1="12" y1="21" x2="12" y2="23"></line><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line><line x1="1" y1="12" x2="3" y2="12"></line><line x1="21" y1="12" x2="23" y2="12"></line><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line></svg>`;
  };

  if (themeBtn) themeBtn.addEventListener("click", toggleTheme);
  initTheme();

  // Data Loading
  let state = {
    config: null,
    repos: [],
    activeLang: "ALL",
    activeTag: "ALL"
  };

  const loadData = async () => {
    const preview = localStorage.getItem("site_preview_data");
    if (preview) {
      try {
        return JSON.parse(preview);
      } catch (e) {}
    }
    const res = await fetch("data/site-data.json", { cache: "no-store" });
    return await res.json();
  };

  // Profile & Hero
  const renderProfile = (data) => {
    document.title = data.siteTitle || "xKnorr";
    if ($("brand-name")) $("brand-name").textContent = data.heroTitle || "xKnorr";
    if ($("hero-title")) $("hero-title").textContent = data.heroTitle || "xKnorr";
    if ($("hero-bio")) $("hero-bio").textContent = data.heroBio || "";
    if ($("footer-text")) $("footer-text").textContent = data.footerText || "";

    // Avatar
    const avatarBox = $("avatar-box");
    if (avatarBox) {
      avatarBox.innerHTML = "";
      if (data.avatarUrl) {
        const img = document.createElement("img");
        img.src = data.avatarUrl;
        img.alt = data.heroTitle || "Avatar";
        img.className = "avatar-img";
        img.onerror = () => {
          avatarBox.innerHTML = `<div class="avatar-fallback">${(data.heroTitle || "K")[0]}</div>`;
        };
        avatarBox.appendChild(img);
      } else {
        avatarBox.innerHTML = `<div class="avatar-fallback">${(data.heroTitle || "K")[0]}</div>`;
      }
    }

    // Socials
    const socialBox = $("social-links");
    if (socialBox) {
      socialBox.innerHTML = "";
      const links = data.socialLinks || {};
      if (!links.github && data.githubUsername) {
        links.github = `https://github.com/${data.githubUsername}`;
      }

      const icons = {
        github: `<svg viewBox="0 0 24 24"><path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z"/></svg>`,
        linkedin: `<svg viewBox="0 0 24 24"><path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/></svg>`,
        twitter: `<svg viewBox="0 0 24 24"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>`,
        email: `<svg viewBox="0 0 24 24"><path d="M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z"/></svg>`
      };

      Object.entries(links).forEach(([key, url]) => {
        if (!url || !url.trim()) return;
        const a = document.createElement("a");
        a.className = "social-link";
        a.href = key === "email" && !url.startsWith("mailto:") ? `mailto:${url}` : url;
        if (key !== "email") {
          a.target = "_blank";
          a.rel = "noreferrer";
        }
        a.innerHTML = `${icons[key] || ""} <span>${key === "twitter" ? "X" : key.toUpperCase()}</span>`;
        socialBox.appendChild(a);
      });
    }

    // Skills
    const skillsBox = $("skills-list");
    if (skillsBox && Array.isArray(data.skills)) {
      skillsBox.innerHTML = data.skills
        .map((s) => `<span class="skill-tag">${s}</span>`)
        .join("");
    }
  };

  // Repos
  const loadRepos = async (username) => {
    if (!username) return;
    const status = $("projects-status");
    const cacheKey = `gh_${username}`;
    const cached = sessionStorage.getItem(cacheKey);

    if (cached) {
      try {
        state.repos = JSON.parse(cached);
        renderRepoFilters();
        renderRepos();
        return;
      } catch (e) {}
    }

    try {
      const res = await fetch(`https://api.github.com/users/${encodeURIComponent(username)}/repos?sort=updated&per_page=30`);
      if (!res.ok) throw new Error();
      const data = await res.json();
      state.repos = data.filter((r) => !r.fork);
      if (state.repos.length === 0) state.repos = data;
      sessionStorage.setItem(cacheKey, JSON.stringify(state.repos));
      renderRepoFilters();
      renderRepos();
    } catch {
      if (status) status.textContent = "Projeler alınamadı.";
    }
  };

  const renderRepoFilters = () => {
    const box = $("repo-filters");
    if (!box) return;
    const langs = Array.from(new Set(state.repos.map((r) => r.language).filter(Boolean))).sort();
    if (langs.length <= 1) {
      box.style.display = "none";
      return;
    }
    box.style.display = "flex";
    box.innerHTML = `<button type="button" class="filter-btn ${state.activeLang === "ALL" ? "active" : ""}" data-lang="ALL">Tümü</button>` +
      langs.map((l) => `<button type="button" class="filter-btn ${state.activeLang === l ? "active" : ""}" data-lang="${l}">${l}</button>`).join("");

    box.querySelectorAll(".filter-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.activeLang = btn.dataset.lang;
        renderRepoFilters();
        renderRepos();
      });
    });
  };

  const renderRepos = () => {
    const list = $("projects-list");
    const q = ($("projects-search")?.value || "").toLowerCase().trim();
    if (!list) return;

    let items = state.repos;

    // Eğer GitHub'da henüz repo yoksa featuredProjects listesinden faydalan
    if (items.length === 0 && state.config?.featuredProjects?.length) {
      items = state.config.featuredProjects.map((p) => ({
        name: p.name,
        description: p.description,
        language: p.language,
        html_url: p.url,
        homepage: p.homepage,
        stargazers_count: 0,
        forks_count: 0
      }));
    }

    const filtered = items.filter((r) => {
      const matchLang = state.activeLang === "ALL" || r.language === state.activeLang;
      const matchQ = !q || r.name.toLowerCase().includes(q) || (r.description && r.description.toLowerCase().includes(q));
      return matchLang && matchQ;
    });

    if (filtered.length === 0) {
      list.innerHTML = `<div class="empty-state">Gösterilecek proje bulunamadı.</div>`;
      return;
    }

    list.innerHTML = filtered.map((r) => `
      <article class="card">
        <div class="card-top">
          <div class="card-row">
            <h3 class="card-title">${r.name}</h3>
            ${r.language ? `<span class="badge">${r.language}</span>` : ""}
          </div>
          <p class="card-desc">${r.description || "Açıklama bulunmuyor."}</p>
          <div class="card-meta">
            ${r.stargazers_count ? `<span>★ ${r.stargazers_count}</span>` : ""}
            ${r.forks_count ? `<span>⑂ ${r.forks_count}</span>` : ""}
          </div>
        </div>
        <div class="card-actions">
          ${r.html_url ? `<a href="${r.html_url}" target="_blank" rel="noreferrer" class="btn-sm">GitHub</a>` : ""}
          ${r.homepage ? `<a href="${r.homepage}" target="_blank" rel="noreferrer" class="btn-sm primary">Canlı Demo</a>` : ""}
        </div>
      </article>
    `).join("");
  };

  // Notes
  const renderNotes = (posts) => {
    const list = $("posts-list");
    const filterBox = $("posts-filters");
    const q = ($("posts-search")?.value || "").toLowerCase().trim();
    if (!list) return;

    const items = [...(posts || [])].sort((a, b) => String(b.date || "").localeCompare(String(a.date || "")));

    if (filterBox) {
      const tags = Array.from(new Set(items.map((p) => p.tag).filter(Boolean))).sort();
      if (tags.length > 1) {
        filterBox.style.display = "flex";
        filterBox.innerHTML = `<button type="button" class="filter-btn ${state.activeTag === "ALL" ? "active" : ""}" data-tag="ALL">Tümü</button>` +
          tags.map((t) => `<button type="button" class="filter-btn ${state.activeTag === t ? "active" : ""}" data-tag="${t}">${t}</button>`).join("");

        filterBox.querySelectorAll(".filter-btn").forEach((btn) => {
          btn.addEventListener("click", () => {
            state.activeTag = btn.dataset.tag;
            renderNotes(posts);
          });
        });
      } else {
        filterBox.style.display = "none";
      }
    }

    const filtered = items.filter((p) => {
      const matchTag = state.activeTag === "ALL" || p.tag === state.activeTag;
      const matchQ = !q || p.title.toLowerCase().includes(q) || (p.summary && p.summary.toLowerCase().includes(q));
      return matchTag && matchQ;
    });

    if (filtered.length === 0) {
      list.innerHTML = `<div class="empty-state">Henüz paylaşılan bir not bulunmuyor.</div>`;
      return;
    }

    list.innerHTML = filtered.map((p) => `
      <article class="card">
        <div class="card-top">
          <div class="card-row">
            ${p.tag ? `<span class="badge">${p.tag}</span>` : "<span></span>"}
            <span class="card-meta">${p.date || ""}</span>
          </div>
          <h3 class="card-title">${p.title}</h3>
          <p class="card-desc">${p.summary}</p>
        </div>
        ${p.url ? `
          <div class="card-actions">
            <a href="${p.url}" target="_blank" rel="noreferrer" class="btn-sm">Bağlantıyı Aç →</a>
          </div>
        ` : ""}
      </article>
    `).join("");
  };

  // Search Listeners
  $("projects-search")?.addEventListener("input", renderRepos);
  $("posts-search")?.addEventListener("input", () => renderNotes(state.config?.posts));

  // Init
  loadData().then((data) => {
    state.config = data;
    renderProfile(data);
    renderNotes(data.posts);
    if (data.githubUsername) {
      loadRepos(data.githubUsername);
    }
  });
})();
