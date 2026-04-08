-- ============================================
-- HarfTozu — Demo / Seed Data
-- Migration 004: Örnek Veri
-- ============================================

-- NOT: Bu dosya Supabase auth.users tablosuna doğrudan veri ekleyemez.
-- Demo profilleri manuel olarak oluşturulmalıdır.
-- Aşağıdaki veriler, auth üzerinden kullanıcı oluşturduktan sonra çalıştırılmalıdır.

-- Alternatif: Mock data olarak frontend'de kullanılacak JSON formatı.
-- Bu SQL, Supabase Dashboard SQL Editor'de çalıştırılabilir.

-- ==========================================
-- DEMO PROFİLLER (auth.users oluşturduktan sonra)
-- ==========================================
-- Bu UUID'ler placeholder'dır — gerçek auth.users ID'leri ile değiştirilmelidir.

-- INSERT INTO public.profiles (id, username, display_name, bio, avatar_url) VALUES
-- ('YAZAR_1_UUID', 'nazim', 'Nâzım Hikmet', 'Türk şiirinin devrimci sesi. Mavi gözlü dev.', ''),
-- ('YAZAR_2_UUID', 'cemal', 'Cemal Süreya', 'İkinci Yeni akımının kurucularından. Sevdanın şairi.', ''),
-- ('YAZAR_3_UUID', 'elif', 'Elif Şafak', 'Romanlarıyla dünyayı dolaşan hikâyeci. İstanbul ile Londra arası.', '');

-- ==========================================
-- DEMO ESERLER (Frontend Mock Data olarak da kullanılır)
-- ==========================================
-- Bu INSERT'ler, yukarıdaki profiller oluşturulduktan sonra çalıştırılabilir.

-- INSERT INTO public.posts (author_id, type, title, slug, content, excerpt, status, like_count, view_count, comment_count, tags) VALUES
--
-- -- Şiir 1
-- ('YAZAR_1_UUID', 'poem', 'Salkım Söğüdün Gölgesinde', 'salkim-sogudun-golgesinde',
--  'Gözlerin bal rengi,\nyüzün ay aydınlığında...\nSalkım söğüdün gölgesinde\nbekledim seni.\n\nRüzgâr esti, yapraklar düştü,\ngökyüzü morardı.\nBen hâlâ buradayım,\nsen hâlâ uzaklarda.',
--  'Gözlerin bal rengi, yüzün ay aydınlığında...',
--  'published', 42, 320, 8, ARRAY['aşk', 'doğa', 'hasret']),
--
-- -- Öykü 1
-- ('YAZAR_3_UUID', 'story', 'Mahalle Kahvesinin Son Misafiri', 'mahalle-kahvesinin-son-misafiri',
--  'Ahmet Efendi her sabah saat altıda kapıyı açardı. Elli yıldır aynı ritüel...',
--  'Elli yıllık kahvecinin son gününün hikâyesi.',
--  'published', 28, 190, 5, ARRAY['nostalji', 'istanbul', 'hikâye']),
--
-- -- Deneme 1
-- ('YAZAR_2_UUID', 'essay', 'Yalnızlığın Anatomisi', 'yalnizligin-anatomisi',
--  'Yalnızlık bir hastalık değildir. O bir keşiftir...',
--  'Modern çağda yalnızlık üzerine bir deneme.',
--  'published', 55, 410, 12, ARRAY['felsefe', 'yalnızlık', 'modern']),
--
-- -- Söz 1
-- ('YAZAR_2_UUID', 'quote', 'Sevda Üzerine', 'sevda-uzerine',
--  'Sevmek zor iştir, sevilmek de. Ama en zoru, sevdiğini bilmektir.',
--  'Sevmek zor iştir, sevilmek de.',
--  'published', 87, 560, 3, ARRAY['aşk', 'söz']);

-- ==========================================
-- NOT: Frontend'de mock data kullanılacak.
-- Gerçek Supabase bağlantısı kurulduktan sonra
-- bu veriler SQL Editor'den çalıştırılabilir.
-- ==========================================
