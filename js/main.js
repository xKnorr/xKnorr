(() => {
  const $ = (id) => document.getElementById(id);

  const themeBtn = $("theme-btn");
  const initTheme = () => {
    const saved = localStorage.getItem("theme");
    const isLight = saved ? saved === "light" : window.matchMedia("(prefers-color-scheme: light)").matches;
    if (isLight) document.documentElement.setAttribute("data-theme", "light");
    updateThemeIcon(isLight);
  };

  const setTheme = (theme) => {
    if (theme === "light") {
      document.documentElement.setAttribute("data-theme", "light");
    } else {
      document.documentElement.removeAttribute("data-theme");
    }
    localStorage.setItem("theme", theme);
    updateThemeIcon(theme === "light");
  };

  const toggleTheme = () => {
    const isLight = document.documentElement.getAttribute("data-theme") === "light";
    setTheme(isLight ? "dark" : "light");
  };

  const updateThemeIcon = (isLight) => {
    if (!themeBtn) return;
    themeBtn.innerHTML = isLight
      ? `<svg viewBox="0 0 24 24"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path></svg>`
      : `<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="5"></circle><line x1="12" y1="1" x2="12" y2="3"></line><line x1="12" y1="21" x2="12" y2="23"></line><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line><line x1="1" y1="12" x2="3" y2="12"></line><line x1="21" y1="12" x2="23" y2="12"></line><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line></svg>`;
  };

  if (themeBtn) themeBtn.addEventListener("click", toggleTheme);
  initTheme();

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

  const initTypewriter = (titles) => {
    const el = $("typewriter-text");
    if (!el || !Array.isArray(titles) || !titles.length) return;

    let wordIdx = 0;
    let charIdx = 0;
    let isDeleting = false;

    const type = () => {
      const currentWord = titles[wordIdx];
      if (isDeleting) {
        el.textContent = currentWord.substring(0, charIdx - 1);
        charIdx--;
      } else {
        el.textContent = currentWord.substring(0, charIdx + 1);
        charIdx++;
      }

      let speed = isDeleting ? 40 : 80;

      if (!isDeleting && charIdx === currentWord.length) {
        speed = 2200;
        isDeleting = true;
      } else if (isDeleting && charIdx === 0) {
        isDeleting = false;
        wordIdx = (wordIdx + 1) % titles.length;
        speed = 400;
      }

      setTimeout(type, speed);
    };

    type();
  };

  const parseMarkdown = (text) => {
    if (!text) return "";
    let html = text
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");

    html = html.replace(/```([\s\S]*?)```/g, "<pre><code>$1</code></pre>");
    html = html.replace(/`([^`]+)`/g, "<code>$1</code>");
    html = html.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
    html = html.replace(/\*([^*]+)\*/g, "<em>$1</em>");
    html = html.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noreferrer">$1</a>');

    return html;
  };

  const initLanyard = async (discordId) => {
    const dot = $("status-dot");
    const activityBox = $("activity-box");
    if (!discordId || !dot) return;

    try {
      const res = await fetch(`https://api.lanyard.rest/v1/users/${discordId}`);
      if (!res.ok) return;
      const data = await res.json();
      if (!data.success || !data.data) return;

      const d = data.data;
      dot.className = `status-dot ${d.discord_status}`;
      dot.title = `Discord: ${d.discord_status.toUpperCase()}`;

      if (activityBox) {
        if (d.spotify) {
          activityBox.innerHTML = `
            <span class="activity-badge">
              <svg viewBox="0 0 24 24" fill="#1db954"><path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z"/></svg>
              Dinliyor: <b>${d.spotify.song}</b> — ${d.spotify.artist}
            </span>
          `;
        } else if (d.activities && d.activities.length) {
          const act = d.activities.find((a) => a.type !== 4) || d.activities[0];
          if (act) {
            activityBox.innerHTML = `
              <span class="activity-badge">
                <span>🎮</span> Oynuyor: <b>${act.name}</b>
              </span>
            `;
          }
        }
      }
    } catch (e) {}
  };

  const renderProfile = (data) => {
    document.title = data.siteTitle || "xKnorr";
    if ($("brand-name")) $("brand-name").textContent = data.heroTitle || "xKnorr";
    if ($("hero-title")) $("hero-title").textContent = data.heroTitle || "xKnorr";
    if ($("hero-bio")) $("hero-bio").textContent = data.heroBio || "";
    if ($("footer-text")) $("footer-text").textContent = data.footerText || "";

    const titles = data.titles && data.titles.length ? data.titles : [data.heroBio || "Developer & Owner"];
    initTypewriter(titles);

    const avatarBox = $("avatar-box");
    if (avatarBox) {
      const existingDot = $("status-dot");
      avatarBox.innerHTML = "";
      if (data.avatarUrl) {
        const img = document.createElement("img");
        img.src = data.avatarUrl;
        img.alt = data.heroTitle || "Avatar";
        img.className = "avatar-img";
        img.onerror = () => {
          avatarBox.innerHTML = `<div class="avatar-fallback">${(data.heroTitle || "K")[0]}</div>`;
          if (existingDot) avatarBox.appendChild(existingDot);
        };
        avatarBox.appendChild(img);
      } else {
        avatarBox.innerHTML = `<div class="avatar-fallback">${(data.heroTitle || "K")[0]}</div>`;
      }
      if (existingDot) avatarBox.appendChild(existingDot);
    }

    if (data.discordId) {
      initLanyard(data.discordId);
    }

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

    const skillsBox = $("skills-list");
    if (skillsBox && Array.isArray(data.skills)) {
      skillsBox.innerHTML = data.skills
        .map((s) => `<span class="skill-tag">${s}</span>`)
        .join("");
    }

    renderTimeline(data.timeline || []);
    renderContact(data);
  };

  const renderTimeline = (timeline) => {
    const list = $("timeline-list");
    const sec = $("zaman-cizelgesi");
    if (!list) return;

    if (!timeline.length) {
      if (sec) sec.style.display = "none";
      return;
    }
    if (sec) sec.style.display = "block";

    list.innerHTML = timeline.map((item) => `
      <div class="timeline-item">
        <div class="timeline-dot"></div>
        <span class="timeline-year">${item.year}</span>
        <h3 class="timeline-title">${item.title}</h3>
        <p class="timeline-desc">${item.description}</p>
      </div>
    `).join("");
  };

  const renderContact = (data) => {
    const emailEl = $("contact-email-text");
    const discordEl = $("contact-discord-text");

    if (emailEl) emailEl.textContent = data.socialLinks?.email || "iletisim@xknorr.dev";
    if (discordEl) discordEl.textContent = data.discordTag || "xknorr";
  };

  const setupCopyButtons = () => {
    document.querySelectorAll(".copy-btn").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const targetId = btn.dataset.target;
        const text = $(targetId)?.textContent || "";
        if (!text) return;

        try {
          await navigator.clipboard.writeText(text);
          const orig = btn.textContent;
          btn.textContent = "Kopyalandı!";
          btn.style.color = "var(--status-online)";
          setTimeout(() => {
            btn.textContent = orig;
            btn.style.color = "";
          }, 2000);
        } catch (e) {}
      });
    });

    $("contact-form")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const msg = $("contact-form-msg");
      if (msg) {
        msg.textContent = "Mesajınız alındı, teşekkürler!";
        msg.className = "alert visible success";
        $("contact-form").reset();
        setTimeout(() => {
          msg.className = "alert";
          msg.textContent = "";
        }, 4000);
      }
    });
  };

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
          <div class="card-desc">${parseMarkdown(p.summary)}</div>
        </div>
        ${p.url ? `
          <div class="card-actions">
            <a href="${p.url}" target="_blank" rel="noreferrer" class="btn-sm">Bağlantıyı Aç →</a>
          </div>
        ` : ""}
      </article>
    `).join("");
  };

  const initTerminal = () => {
    const overlay = $("terminal-overlay");
    const openBtn = $("term-toggle-btn");
    const closeBtn = $("term-close-btn");
    const input = $("terminal-input");
    const output = $("terminal-output");

    if (!overlay || !input || !output) return;

    const toggleTerminal = () => {
      const isOpen = overlay.classList.toggle("open");
      if (isOpen) {
        input.focus();
        if (!output.children.length) {
          printOutput("xKnorr Terminal Environment [v1.0.0]\nKomutları görmek için 'help' yazın.\n");
        }
      }
    };

    openBtn?.addEventListener("click", toggleTerminal);
    closeBtn?.addEventListener("click", toggleTerminal);

    overlay.addEventListener("click", (e) => {
      if (e.target === overlay) toggleTerminal();
    });

    window.addEventListener("keydown", (e) => {
      if ((e.ctrlKey || e.metaKey) && (e.key === "`" || e.key === "k")) {
        e.preventDefault();
        toggleTerminal();
      } else if (e.key === "Escape" && overlay.classList.contains("open")) {
        toggleTerminal();
      }
    });

    const printOutput = (text, isCmd = false) => {
      const line = document.createElement("div");
      line.className = "terminal-line";
      if (isCmd) {
        line.innerHTML = `<span class="terminal-prompt">xknorr@portfolio:~$</span> ${text}`;
      } else {
        line.innerHTML = text.replace(/\n/g, "<br>");
      }
      output.appendChild(line);
      output.parentElement.scrollTop = output.parentElement.scrollHeight;
    };

    input.addEventListener("keydown", (e) => {
      if (e.key !== "Enter") return;
      const cmd = input.value.trim();
      input.value = "";
      if (!cmd) return;

      printOutput(cmd, true);

      const parts = cmd.toLowerCase().split(/\s+/);
      const mainCmd = parts[0];

      switch (mainCmd) {
        case "help":
          printOutput(`Kullanılabilir Komutlar:
  about      : Hakkımda özet bilgi
  skills     : Kullandığım teknolojiler
  projects   : Açık kaynak projeler
  posts      : Son paylaşılan notlar
  timeline   : Zaman çizelgesi & deneyim
  contact    : İletişim bilgileri
  theme      : Temayı değiştir ('theme light' veya 'theme dark')
  clear      : Ekranı temizle
  sudo       : Özel yetki dene
  exit       : Terminali kapat`);
          break;

        case "about":
          printOutput(`${state.config?.heroTitle || "xKnorr"} — ${state.config?.heroBio || ""}`);
          break;

        case "skills":
          printOutput(`Teknolojiler: ${(state.config?.skills || []).join(", ")}`);
          break;

        case "projects":
          const repoNames = (state.repos.length ? state.repos : state.config?.featuredProjects || [])
            .map((r) => `• ${r.name}: ${r.description || ""}`)
            .join("\n");
          printOutput(repoNames || "Kayıtlı proje bulunamadı.");
          break;

        case "posts":
          const postTitles = (state.config?.posts || [])
            .map((p) => `• [${p.date || ""}] ${p.title}`)
            .join("\n");
          printOutput(postTitles || "Not bulunamadı.");
          break;

        case "timeline":
          const timeList = (state.config?.timeline || [])
            .map((t) => `[${t.year}] ${t.title}: ${t.description}`)
            .join("\n");
          printOutput(timeList || "Zaman çizelgesi boş.");
          break;

        case "contact":
          printOutput(`GitHub  : https://github.com/${state.config?.githubUsername || "xKnorr"}
E-Posta : ${state.config?.socialLinks?.email || "iletisim@xknorr.dev"}
Discord : ${state.config?.discordTag || "xknorr"}`);
          break;

        case "theme":
          if (parts[1] === "light" || parts[1] === "dark") {
            setTheme(parts[1]);
            printOutput(`Tema '${parts[1]}' olarak ayarlandı.`);
          } else {
            toggleTheme();
            printOutput("Tema değiştirildi.");
          }
          break;

        case "clear":
          output.innerHTML = "";
          break;

        case "sudo":
          printOutput("permission denied: Nice try! :)");
          break;

        case "exit":
          toggleTerminal();
          break;

        default:
          printOutput(`Komut bulunamadı: '${cmd}'. Yardım için 'help' yazın.`);
          break;
      }
    });
  };

  $("projects-search")?.addEventListener("input", renderRepos);
  $("posts-search")?.addEventListener("input", () => renderNotes(state.config?.posts));

  loadData().then((data) => {
    state.config = data;
    renderProfile(data);
    renderNotes(data.posts);
    setupCopyButtons();
    initTerminal();
    if (data.githubUsername) {
      loadRepos(data.githubUsername);
    }
  });
})();
