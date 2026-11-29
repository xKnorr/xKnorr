(() => {
  const $ = (id) => document.getElementById(id);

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

  const KEYS = {
    hash: "admin_pwd_hash",
    auth: "admin_auth",
    preview: "site_preview_data"
  };

  const DEFAULT_HASH = "8c6976e5b5410415bde908bd4dee15dfb167a9c873fc4bb8a81f6f2ab448a918";

  let editingId = null;

  const notify = (id, text, type = "info") => {
    const el = $(id);
    if (!el) return;
    el.textContent = text;
    el.className = `alert visible ${type}`;
    setTimeout(() => {
      if (el.textContent === text) {
        el.className = "alert";
        el.textContent = "";
      }
    }, 4500);
  };

  const sha256 = async (str) => {
    const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(str));
    return Array.from(new Uint8Array(buf))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
  };

  const getSavedHash = () => localStorage.getItem(KEYS.hash) || DEFAULT_HASH;

  const showView = (view) => {
    $("login-view").hidden = view !== "login";
    $("dashboard-view").hidden = view !== "dashboard";
    $("logout-btn").hidden = view !== "dashboard";
  };

  const getData = async () => {
    const preview = localStorage.getItem(KEYS.preview);
    if (preview) {
      try {
        return JSON.parse(preview);
      } catch (e) {}
    }
    try {
      const res = await fetch("data/site-data.json", { cache: "no-store" });
      if (res.ok) return await res.json();
    } catch (e) {}
    return {};
  };

  const refreshUI = async () => {
    const data = await getData();
    const social = data.socialLinks || {};

    $("input-site-title").value = data.siteTitle || "";
    $("input-hero-title").value = data.heroTitle || "";
    $("input-hero-bio").value = data.heroBio || "";
    $("input-hero-bio-en").value = data.heroBio_en || "";
    $("input-titles").value = Array.isArray(data.titles) ? data.titles.join(", ") : "";
    $("input-titles-en").value = Array.isArray(data.titles_en) ? data.titles_en.join(", ") : "";
    $("input-avatar-url").value = data.avatarUrl || "";
    $("input-footer-text").value = data.footerText || "";

    $("input-discord-id").value = data.discordId || "";
    $("input-discord-tag").value = data.discordTag || "";

    $("input-github-user").value = data.githubUsername || "";
    $("input-social-linkedin").value = social.linkedin || "";
    $("input-social-twitter").value = social.twitter || "";
    $("input-social-email").value = social.email || "";
    $("input-skills").value = Array.isArray(data.skills) ? data.skills.join(", ") : "";

    $("json-output").value = JSON.stringify(data, null, 2);
    renderPosts(data.posts || []);
    renderFeaturedAdmin(data.featuredProjects || []);
    renderTimelineAdmin(data.timeline || []);
  };

  const renderFeaturedAdmin = (items) => {
    const list = $("admin-featured-list");
    if (!list) return;

    if (!items.length) {
      list.innerHTML = `<div class="empty-state">Henüz eklenmiş özel proje yok.</div>`;
      return;
    }

    list.innerHTML = items.map((p, idx) => `
      <div class="featured-admin-card">
        <div>
          <h4 class="featured-admin-title">${p.name} ${p.language ? `(${p.language})` : ""}</h4>
          <p class="featured-admin-desc">${p.description || ""}</p>
        </div>
        <button type="button" class="btn-sm del-feat-btn" data-idx="${idx}">Sil</button>
      </div>
    `).join("");

    list.querySelectorAll(".del-feat-btn").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const data = await getData();
        const targetIdx = parseInt(btn.dataset.idx, 10);
        data.featuredProjects = (data.featuredProjects || []).filter((_, i) => i !== targetIdx);
        localStorage.setItem(KEYS.preview, JSON.stringify(data));
        await refreshUI();
        notify("feat-msg", "Özel proje silindi.", "success");
      });
    });
  };

  $("featured-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const name = $("feat-name").value.trim();
    const lang = $("feat-lang").value.trim();
    const desc = $("feat-desc").value.trim();
    const descEn = $("feat-desc-en").value.trim();
    const url = $("feat-url").value.trim();
    const demo = $("feat-demo").value.trim();
    if (!name || !desc) return;

    const data = await getData();
    const feat = data.featuredProjects || [];
    feat.unshift({
      name,
      description: desc,
      description_en: descEn,
      language: lang,
      url,
      homepage: demo
    });

    data.featuredProjects = feat;
    localStorage.setItem(KEYS.preview, JSON.stringify(data));
    $("featured-form").reset();
    await refreshUI();
    notify("feat-msg", "Özel proje eklendi.", "success");
  });

  const renderTimelineAdmin = (items) => {
    const list = $("admin-timeline-list");
    if (!list) return;

    if (!items.length) {
      list.innerHTML = `<div class="empty-state">Henüz eklenmiş aşama yok.</div>`;
      return;
    }

    list.innerHTML = items.map((t) => `
      <div class="timeline-admin-card">
        <div>
          <span class="timeline-admin-year">${t.year}</span>
          <h4 class="timeline-admin-title">${t.title} ${t.title_en ? ` / ${t.title_en}` : ""}</h4>
          <p class="timeline-admin-desc">${t.description}</p>
        </div>
        <button type="button" class="btn-sm del-time-btn" data-id="${t.id}">Sil</button>
      </div>
    `).join("");

    list.querySelectorAll(".del-time-btn").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const data = await getData();
        data.timeline = (data.timeline || []).filter((x) => x.id !== btn.dataset.id);
        localStorage.setItem(KEYS.preview, JSON.stringify(data));
        await refreshUI();
        notify("time-msg", "Aşama silindi.", "success");
      });
    });
  };

  $("timeline-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const year = $("time-year").value.trim();
    const title = $("time-title").value.trim();
    const titleEn = $("time-title-en").value.trim();
    const desc = $("time-desc").value.trim();
    const descEn = $("time-desc-en").value.trim();
    if (!year || !title) return;

    const data = await getData();
    const timeline = data.timeline || [];
    timeline.unshift({
      id: `time-${Date.now()}`,
      year,
      title,
      title_en: titleEn,
      description: desc,
      description_en: descEn
    });

    data.timeline = timeline;
    localStorage.setItem(KEYS.preview, JSON.stringify(data));
    $("timeline-form").reset();
    await refreshUI();
    notify("time-msg", "Yeni aşama eklendi.", "success");
  });

  const renderPosts = (posts) => {
    const list = $("admin-posts-list");
    if (!list) return;

    if (!posts.length) {
      list.innerHTML = `<div class="empty-state">Henüz not bulunmuyor.</div>`;
      return;
    }

    list.innerHTML = posts.map((p) => `
      <article class="card">
        <div class="card-top">
          <div class="card-row">
            <span class="badge">${p.tag || "Not"}</span>
            <span class="card-meta">${p.date || ""}</span>
          </div>
          <h3 class="card-title">${p.title}</h3>
          <p class="card-desc">${p.summary}</p>
        </div>
        <div class="card-actions">
          <button type="button" class="btn-sm edit-btn" data-id="${p.id}">Düzenle</button>
          <button type="button" class="btn-sm del-btn" data-id="${p.id}" style="color:#f87171;">Sil</button>
        </div>
      </article>
    `).join("");

    list.querySelectorAll(".edit-btn").forEach((b) => {
      b.addEventListener("click", () => {
        const post = posts.find((x) => x.id === b.dataset.id);
        if (post) startEdit(post);
      });
    });

    list.querySelectorAll(".del-btn").forEach((b) => {
      b.addEventListener("click", () => deletePost(b.dataset.id));
    });
  };

  const startEdit = (p) => {
    editingId = p.id;
    $("post-title").value = p.title || "";
    $("post-title-en").value = p.title_en || "";
    $("post-tag").value = p.tag || "";
    $("post-tag-en").value = p.tag_en || "";
    $("post-date").value = p.date || "";
    $("post-url").value = p.url || "";
    $("post-summary").value = p.summary || "";
    $("post-summary-en").value = p.summary_en || "";

    $("post-submit-btn").textContent = "Güncelle";
    $("cancel-edit-btn").hidden = false;
    notify("post-msg", `"${p.title}" düzenleniyor.`, "info");
  };

  const resetPostForm = () => {
    editingId = null;
    $("post-form").reset();
    $("post-title-en").value = "";
    $("post-tag-en").value = "";
    $("post-summary-en").value = "";
    $("post-date").value = new Date().toISOString().split("T")[0];
    $("post-submit-btn").textContent = "Not Ekle";
    $("cancel-edit-btn").hidden = true;
  };

  const deletePost = async (id) => {
    const data = await getData();
    data.posts = (data.posts || []).filter((p) => p.id !== id);
    localStorage.setItem(KEYS.preview, JSON.stringify(data));
    if (editingId === id) resetPostForm();
    await refreshUI();
    notify("post-msg", "Not silindi.", "success");
  };

  const init = async () => {
    const today = new Date().toISOString().split("T")[0];
    if ($("post-date")) $("post-date").value = today;

    const isAuthed = sessionStorage.getItem(KEYS.auth) === "true";
    if (!isAuthed) {
      showView("login");
      return;
    }
    showView("dashboard");
    await refreshUI();
  };

  $("login-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const pass = $("login-password").value;
    const inputHash = await sha256(pass);
    const targetHash = getSavedHash();

    if (inputHash === targetHash) {
      sessionStorage.setItem(KEYS.auth, "true");
      $("login-password").value = "";
      showView("dashboard");
      await refreshUI();
    } else {
      notify("login-msg", "Hatalı şifre. Varsayılan şifre: admin", "error");
    }
  });

  $("logout-btn")?.addEventListener("click", () => {
    sessionStorage.removeItem(KEYS.auth);
    showView("login");
  });

  $("settings-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const data = await getData();
    const ghUser = $("input-github-user").value.trim();

    const updated = {
      ...data,
      siteTitle: $("input-site-title").value.trim(),
      heroTitle: $("input-hero-title").value.trim(),
      heroBio: $("input-hero-bio").value.trim(),
      heroBio_en: $("input-hero-bio-en").value.trim(),
      titles: $("input-titles").value.split(",").map((s) => s.trim()).filter(Boolean),
      titles_en: $("input-titles-en").value.split(",").map((s) => s.trim()).filter(Boolean),
      avatarUrl: $("input-avatar-url").value.trim(),
      discordId: $("input-discord-id").value.trim(),
      discordTag: $("input-discord-tag").value.trim(),
      githubUsername: ghUser,
      socialLinks: {
        github: ghUser ? `https://github.com/${ghUser}` : "",
        linkedin: $("input-social-linkedin").value.trim(),
        twitter: $("input-social-twitter").value.trim(),
        email: $("input-social-email").value.trim()
      },
      skills: $("input-skills").value.split(",").map((s) => s.trim()).filter(Boolean),
      footerText: $("input-footer-text").value.trim()
    };

    localStorage.setItem(KEYS.preview, JSON.stringify(updated));
    await refreshUI();
    notify("save-msg", "Ayarlar kaydedildi (önizleme aktif).", "success");
  });

  $("reset-preview-btn")?.addEventListener("click", async () => {
    localStorage.removeItem(KEYS.preview);
    resetPostForm();
    await refreshUI();
    notify("save-msg", "Önizleme sıfırlandı, orijinal JSON verileri devrede.", "info");
  });

  $("post-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const title = $("post-title").value.trim();
    const titleEn = $("post-title-en").value.trim();
    const summary = $("post-summary").value.trim();
    const summaryEn = $("post-summary-en").value.trim();
    const tag = $("post-tag").value.trim() || "Not";
    const tagEn = $("post-tag-en").value.trim() || "Note";
    if (!title || !summary) return;

    const data = await getData();
    const posts = data.posts || [];

    const item = {
      id: editingId || `post-${Date.now()}`,
      title,
      title_en: titleEn,
      tag,
      tag_en: tagEn,
      date: $("post-date").value || new Date().toISOString().split("T")[0],
      summary,
      summary_en: summaryEn
    };
    const url = $("post-url").value.trim();
    if (url) item.url = url;

    if (editingId) {
      data.posts = posts.map((p) => (p.id === editingId ? item : p));
    } else {
      data.posts = [item, ...posts];
    }

    localStorage.setItem(KEYS.preview, JSON.stringify(data));
    resetPostForm();
    await refreshUI();
    notify("post-msg", editingId ? "Not güncellendi." : "Yeni not eklendi.", "success");
  });

  $("cancel-edit-btn")?.addEventListener("click", resetPostForm);

  $("download-json-btn")?.addEventListener("click", () => {
    const blob = new Blob([$("json-output").value], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "site-data.json";
    a.click();
    URL.revokeObjectURL(url);
    notify("save-msg", "site-data.json indirildi.", "success");
  });

  $("copy-json-btn")?.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText($("json-output").value);
      notify("save-msg", "JSON panoya kopyalandı.", "success");
    } catch {
      $("json-output").select();
      document.execCommand("copy");
      notify("save-msg", "JSON kopyalandı.", "success");
    }
  });

  $("import-json-file")?.addEventListener("change", (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async (evt) => {
      try {
        const json = JSON.parse(evt.target.result);
        localStorage.setItem(KEYS.preview, JSON.stringify(json));
        await refreshUI();
        notify("save-msg", `${file.name} yüklendi.`, "success");
      } catch {
        notify("save-msg", "Geçersiz JSON dosyası.", "error");
      }
    };
    reader.readAsText(file);
  });

  $("change-pwd-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const curr = $("curr-pwd").value;
    const next = $("new-pwd").value;
    const currHash = await sha256(curr);
    const targetHash = getSavedHash();

    if (currHash !== targetHash) {
      notify("pwd-msg", "Mevcut şifre hatalı.", "error");
      return;
    }
    const nextHash = await sha256(next);
    localStorage.setItem(KEYS.hash, nextHash);
    $("change-pwd-form").reset();
    notify("pwd-msg", "Şifreniz başarıyla güncellendi!", "success");
  });

  init();
})();
