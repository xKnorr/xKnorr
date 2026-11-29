# Personal-Website • xKnorr

> [English](#english) • [Türkçe](#türkçe)

---

<a name="english"></a>
## English

A lightweight, zero-dependency, modern developer portfolio and blog built with vanilla web technologies (HTML5, CSS3, and ES6+ JavaScript). It features real-time GitHub repository fetching, a browser-based client-side admin panel, command palette, interactive terminal, and native bilingual (English & Turkish) support.

### ✨ Highlights & Features

- **🌐 Native Bilingual Support (EN / TR):** Instant language switching for all UI elements, bio, typewriter roles, timeline milestones, and article summaries.
- **⌨️ Command Palette (`⌘K` / `Ctrl + K`):** Quick keyboard navigation and actions inspired by Linear and Raycast.
- **💻 Interactive Terminal & Matrix Mode:**
  - Built-in command line interface with commands: `help`, `about`, `skills`, `projects`, `posts`, `timeline`, `contact`, `theme`, `matrix`, `cls`, `exit`.
  - Matrix digital rain stream and Konami Code easter egg (`↑ ↑ ↓ ↓ ← → ← → B A`).
- **🎧 Live Discord & Spotify Presence:** Real-time online/idle/dnd status dot and currently playing Spotify track powered by the Lanyard API.
- **📦 Dynamic Projects & Custom Showcase:** Automatically fetches public repositories via GitHub REST API, with fallback and custom featured projects managed through the admin panel.
- **📝 Technical Notes & Micro-Blog:**
  - Category tags and live search filter.
  - Markdown code formatting (`code` and code blocks).
  - One-click clap / reaction counter.
- **🌓 Dark & Light Theme:** Persistent theme toggle with zero flash of unstyled content (FOUC).
- **⚙️ Client-Side Admin Dashboard (`admin.html`):**
  - Protected with client-side SHA-256 hash authentication (Default password: `admin`, customizable inside).
  - Live preview and single-click `site-data.json` export / import.
  - Manage personal info, bilingual bio/titles, timeline milestones, custom projects, and notes.

### 📁 Project Structure

```
Personal-Website/
├── index.html            # Main portfolio and blog entry
├── admin.html            # Client-side management panel
├── css/
│   └── style.css         # Modern, custom CSS (zero framework dependencies)
├── js/
│   ├── main.js           # Portfolio logic (i18n, terminal, palette, APIs)
│   └── admin.js          # Admin panel operations and data management
└── data/
    └── site-data.json    # Static database for site configuration & content
```

### 🚀 Getting Started

To run the project locally using a static HTTP server:

```bash
# Using Python
python3 -m http.server 8000

# Or using Node.js / npx
npx serve .
```

Visit `http://localhost:8000` in your browser. Access the management dashboard at `http://localhost:8000/admin.html` (Default password: `admin`).

### 🌐 Deploying to GitHub Pages

1. Push your repository to GitHub (`xKnorr/Personal-Website`).
2. Navigate to your repository **Settings** > **Pages**.
3. Under **Branch**, select `main` and root (`/`) directory, then click **Save**.
4. Your portfolio will be live at `https://xknorr.github.io/Personal-Website/`.

---

<a name="türkçe"></a>
## Türkçe

Sıfır harici kütüphane ve bağımlılıkla (saf HTML5, CSS3 ve modern Vanilla JavaScript) geliştirilmiş, dinamik GitHub API entegrasyonu, tarayıcı içi yönetim paneli, interaktif terminal, komut paleti ve çift dil (Türkçe & İngilizce) desteği barındıran kişisel geliştirici portföyü.

### ✨ Temel Özellikler

- **🌐 Türkçe & İngilizce Çift Dil Desteği:** Tek tıkla tüm arayüzü, biyografiyi, daktilo unvanlarını, zaman çizelgesini ve blog notlarını iki dilde görüntüleme.
- **⌨️ Komut Paleti (`⌘K` / `Ctrl + K`):** Raycast ve Linear tarzı klavye odaklı hızlı gezinme ve kısayol menüsü.
- **💻 İnteraktif Terminal & Matrix Modu:**
  - `help`, `about`, `skills`, `projects`, `posts`, `timeline`, `contact`, `theme`, `matrix`, `clear`, `sudo`, `exit` komutları.
  - Yeşil Matrix yağmuru ve Konami kodu (`↑ ↑ ↓ ↓ ← → ← → B A`) kutlama animasyonu.
- **🎧 Canlı Discord Durumu & Spotify:** Lanyard API ile avatarda anlık Discord çevrim içi durumu ve Spotify'da çalan şarkı göstergesi.
- **📦 Dinamik GitHub ve Özel Proje Vitrini:** GitHub REST API üzerinden depoları otomatik listeleme ve admin panelinden özel vitrin projesi ekleyebilme.
- **📝 Notlar & Blog:**
  - Etiket ve anlık arama filtresi.
  - Markdown kod blokları desteği.
  - Tek tıkla alkış / beğeni reaksiyonu.
- **🌓 Koyu & Aydınlık Tema:** Kalıcı ve titreme (FOUC) önleyici tema yöneticisi.
- **⚙️ Tarayıcı Tabanlı Admin Paneli (`admin.html`):**
  - SHA-256 ile korunan şifreli giriş (Varsayılan şifre: `admin`, panelden değiştirilebilir).
  - Canlı önizleme, tek tıkla `site-data.json` indirme ve içe aktarma.
  - Profil, biyografi, zaman çizelgesi, özel projeler ve notları kolayca yönetebilme.

### 🚀 Yerel Çalıştırma

Projeyi statik bir yerel sunucu ile başlatmak için:

```bash
# Python ile
python3 -m http.server 8000

# veya Node.js ile
npx serve .
```

Tarayıcınızda `http://localhost:8000` adresini açın. Yönetim paneli için `http://localhost:8000/admin.html` (Varsayılan şifre: `admin`).

---

### 📄 Lisans
Bu proje açık kaynaklıdır ve serbestçe geliştirilebilir.
Telif Hakkı © 2026 [xKnorr](https://github.com/xKnorr).
