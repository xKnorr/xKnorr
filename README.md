# xKnorr — Kişisel Web Sitesi

Sıfır harici bağımlılıkla (Vanilla JavaScript, HTML5 ve CSS3) geliştirilmiş, dinamik GitHub API entegrasyonu ve tarayıcı tabanlı yönetim paneli içeren kişisel portföy sitesi.

## Özellikler

- **Koyu / Açık Tema:** Sistem tercihine duyarlı, manuel değiştirilebilir ve kalıcı tema desteği.
- **Profil & Sosyal Bağlantılar:** GitHub profili, avatar, biyografi ve sosyal medya linkleri.
- **Yetenekler & Araçlar:** Panel üzerinden yönetilebilen teknoloji ve yetenek etiketleri.
- **GitHub Projeleri:** GitHub REST API üzerinden depoların çekilmesi, arama ve programlama diline göre filtreleme.
- **Notlar & Blog:** Etikete ve arama sorgusuna göre filtrelenebilen not/paylaşım alanı.
- **Admin Paneli (`admin.html`):**
  - **Varsayılan şifre:** `admin` (Panel içinden dilediğiniz zaman değiştirebilirsiniz).
  - Canlı önizleme, tek tıkla `site-data.json` indirme ve içe aktarma (import).

## Çalıştırma

Statik bir HTTP sunucusu ile çalıştırmak için:

```bash
# Python ile
python3 -m http.server 8000

# veya Node.js ile
npx serve .
```

Tarayıcıda `http://localhost:8000` adresini açabilirsiniz. Yönetim paneli için `http://localhost:8000/admin.html` (Şifre: `admin`).
