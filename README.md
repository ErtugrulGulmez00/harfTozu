# ✦ HarfTozu — Edebiyatın Dijital Evi

Wattpad'in topluluk ruhu ile Antoloji.com'un arşivsel ağırlığını birleştiren; şiir, öykü, deneme ve edebi söz odaklı hibrit bir edebiyat platformu.

## 🚀 Hızlı Başlangıç

### Yerel Geliştirme (Demo Modu)
Projeyi herhangi bir kurulum gerektirmeden çalıştırabilirsiniz:

```bash
# VS Code Live Server veya basit HTTP sunucu
npx serve .
# veya
python -m http.server 8000
```

> **Not**: `index.html`'i doğrudan dosya olarak (`file://`) açarsanız ES6 module import'ları çalışmaz. HTTP sunucu kullanmanız gerekir.

Demo modda tüm veriler JavaScript mock data olarak yüklenir. Supabase bağlantısı gerekmez.

---

## 📁 Klasör Yapısı

```
harfTozu/
├── index.html          # Ana keşfet sayfası
├── reader.html         # Okuma sayfası (detay)
├── profile.html        # Yazar profili
├── auth.html           # Giriş / Kayıt
├── css/
│   ├── base.css        # Temalar, tipografi, değişkenler
│   ├── components.css  # UI bileşenleri
│   ├── reader.css      # Okuma sayfası stilleri
│   └── animations.css  # Micro-animasyonlar
├── js/
│   ├── supabaseClient.js  # Supabase bağlantı
│   ├── apiService.js      # CRUD + mock data
│   ├── stateManager.js    # Reactive state
│   ├── themeManager.js    # 3 tema yönetimi
│   ├── authService.js     # Auth işlemleri
│   ├── readerView.js      # Okuma mantığı
│   ├── shareCard.js       # Canvas paylaşım kartı
│   ├── searchEngine.js    # Arama
│   └── app.js             # Bootstrap
├── supabase/migrations/
│   ├── 001_schema.sql      # Tablo şemaları
│   ├── 002_rls_policies.sql # Güvenlik kuralları
│   ├── 003_indexes.sql      # FTS + performans
│   └── 004_seed.sql         # Demo veri
└── assets/
```

---

## 🎨 Temalar

| Tema | Açıklama |
|------|----------|
| ☀️ Aydınlık | Temiz beyaz arka plan |
| 🌙 Karanlık | Göz yormayan koyu tema (varsayılan) |
| 📜 Papirüs | Kitap kağıdı hissi veren sepya ton |

Tema değiştirmek için navbar'daki tema butonuna tıklayın.

---

## 🗄️ Supabase Kurulum Rehberi

### 1. Supabase Projesi Oluşturma

1. [supabase.com](https://supabase.com) adresine gidin ve ücretsiz hesap oluşturun
2. **"New Project"** butonuna tıklayın
3. Organization seçin (yoksa oluşturun)
4. Proje bilgilerini girin:
   - **Name**: `harftozu`
   - **Database Password**: Güçlü bir şifre belirleyin (kaydedin!)
   - **Region**: `eu-central-1` (Frankfurt — Türkiye'ye yakın)
5. **"Create new project"** butonuna tıklayıp 1-2 dakika bekleyin

### 2. API Anahtarlarını Alma

1. Sol menüden **Settings > API** bölümüne gidin
2. Aşağıdaki bilgileri kopyalayın:
   - **Project URL**: `https://xxxxx.supabase.co`
   - **anon / public key**: `eyJhbGci...`

### 3. Anahtarları Projeye Ekleme

`js/supabaseClient.js` dosyasını açın ve değerleri güncelleyin:
```javascript
const SUPABASE_URL = 'https://YOUR-PROJECT-ID.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGci...YOUR-ANON-KEY';
```

### 4. Veritabanı Tablolarını Oluşturma

1. Supabase Dashboard'da **SQL Editor** bölümüne gidin
2. Sırasıyla aşağıdaki dosyaların içeriğini çalıştırın:
   - `supabase/migrations/001_schema.sql`
   - `supabase/migrations/002_rls_policies.sql`
   - `supabase/migrations/003_indexes.sql`
   - (İsteğe bağlı) `supabase/migrations/004_seed.sql`

### 5. Google OAuth Kurulumu (İsteğe Bağlı)

1. [Google Cloud Console](https://console.cloud.google.com/) → APIs & Services → Credentials
2. **OAuth 2.0 Client ID** oluşturun (Web application)
3. Redirect URI ekleyin: `https://YOUR-PROJECT-ID.supabase.co/auth/v1/callback`
4. Client ID ve Secret'ı kopyalayın
5. Supabase Dashboard → **Authentication > Providers > Google**
6. Enable edin, Client ID ve Secret'ı yapıştırın

---

## 📱 Sayfalar

| Sayfa | URL | Açıklama |
|-------|-----|----------|
| Ana Sayfa | `index.html` | Keşfet feed, kategori filtreleri, arama |
| Okuma | `reader.html?slug=...` | Distraction-free okuma deneyimi |
| Profil | `profile.html?user=...` | Yazar profili ve eserler |
| Giriş | `auth.html` | Email/şifre veya Google OAuth |

---

## ✨ Özellikler

- **3 Tema**: Light / Dark / Papyrus (Sepya)
- **Fluid Typography**: Her ekranda kusursuz okunabilirlik
- **Satır İçi Yorum**: Paragraf bazında yorum bırakma
- **Paylaşılabilir Kart**: Canvas API ile IG Story formatında kart
- **Full-Text Search**: PostgreSQL GIN indexli hızlı arama
- **Reactive State**: Sayfa yenilemeden senkron güncelleme
- **Mobile-First**: Tamamen responsive tasarım
- **API-First**: Supabase backend, Flutter'a hazır mimari

---

## 🛠️ Teknolojiler

- HTML5, CSS3 (Custom Properties, Clamp, Grid, Flexbox)
- Vanilla JavaScript (ES6 Modules)
- Supabase (PostgreSQL + Auth + Storage)
- Canvas API (Paylaşım kartları)
- Google Fonts (Noto Serif, Playfair Display, Inter)
