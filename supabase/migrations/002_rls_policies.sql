-- ============================================
-- HarfTozu — Row Level Security Policies
-- Migration 002: RLS Politikaları
-- ============================================

-- ==========================================
-- PROFILES
-- ==========================================
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Herkes profilleri okuyabilir
CREATE POLICY "Profiles: herkes okuyabilir"
  ON public.profiles FOR SELECT
  USING (true);

-- Sadece kendi profilini güncelleyebilir
CREATE POLICY "Profiles: sadece kendi profilini güncelleyebilir"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- Profil trigger ile otomatik oluşturulur, manuel insert yok
-- Ama Supabase trigger SECURITY DEFINER ile çalıştığı için sorun yok

-- ==========================================
-- POSTS
-- ==========================================
ALTER TABLE public.posts ENABLE ROW LEVEL SECURITY;

-- Yayınlanmış eserler herkes tarafından okunabilir
CREATE POLICY "Posts: yayınlanmış eserleri herkes okuyabilir"
  ON public.posts FOR SELECT
  USING (
    status = 'published'
    OR author_id = auth.uid()  -- Yazar kendi taslak/arşivlenmiş eserlerini görebilir
  );

-- Giriş yapmış kullanıcılar eser ekleyebilir
CREATE POLICY "Posts: giriş yapmış kullanıcılar oluşturabilir"
  ON public.posts FOR INSERT
  WITH CHECK (auth.uid() = author_id);

-- Yazar sadece kendi eserlerini düzenleyebilir
CREATE POLICY "Posts: yazar sadece kendi eserlerini düzenleyebilir"
  ON public.posts FOR UPDATE
  USING (auth.uid() = author_id)
  WITH CHECK (auth.uid() = author_id);

-- Yazar sadece kendi eserlerini silebilir
CREATE POLICY "Posts: yazar sadece kendi eserlerini silebilir"
  ON public.posts FOR DELETE
  USING (auth.uid() = author_id);

-- ==========================================
-- CHAPTERS
-- ==========================================
ALTER TABLE public.chapters ENABLE ROW LEVEL SECURITY;

-- Post'un durumuna bağlı okuma izni
CREATE POLICY "Chapters: eser yayınlanmışsa herkes okuyabilir"
  ON public.chapters FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.posts
      WHERE posts.id = chapters.post_id
      AND (posts.status = 'published' OR posts.author_id = auth.uid())
    )
  );

-- Yazar kendi öyküsüne bölüm ekleyebilir
CREATE POLICY "Chapters: yazar kendi eserine bölüm ekleyebilir"
  ON public.chapters FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.posts
      WHERE posts.id = chapters.post_id
      AND posts.author_id = auth.uid()
    )
  );

-- Yazar kendi bölümlerini düzenleyebilir
CREATE POLICY "Chapters: yazar kendi bölümlerini düzenleyebilir"
  ON public.chapters FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM public.posts
      WHERE posts.id = chapters.post_id
      AND posts.author_id = auth.uid()
    )
  );

-- Yazar kendi bölümlerini silebilir
CREATE POLICY "Chapters: yazar kendi bölümlerini silebilir"
  ON public.chapters FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM public.posts
      WHERE posts.id = chapters.post_id
      AND posts.author_id = auth.uid()
    )
  );

-- ==========================================
-- COMMENTS
-- ==========================================
ALTER TABLE public.comments ENABLE ROW LEVEL SECURITY;

-- Herkes yorumları okuyabilir
CREATE POLICY "Comments: herkes okuyabilir"
  ON public.comments FOR SELECT
  USING (true);

-- Giriş yapmış kullanıcılar yorum yazabilir
CREATE POLICY "Comments: giriş yapmış kullanıcı yorum yazabilir"
  ON public.comments FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Kullanıcı sadece kendi yorumunu düzenleyebilir
CREATE POLICY "Comments: sadece kendi yorumunu düzenleyebilir"
  ON public.comments FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Kullanıcı sadece kendi yorumunu silebilir (veya eser yazarı)
CREATE POLICY "Comments: kendi yorumunu veya eser yazarı silebilir"
  ON public.comments FOR DELETE
  USING (
    auth.uid() = user_id
    OR EXISTS (
      SELECT 1 FROM public.posts
      WHERE posts.id = comments.post_id
      AND posts.author_id = auth.uid()
    )
  );

-- ==========================================
-- LIKES
-- ==========================================
ALTER TABLE public.likes ENABLE ROW LEVEL SECURITY;

-- Herkes beğenileri görebilir
CREATE POLICY "Likes: herkes görebilir"
  ON public.likes FOR SELECT
  USING (true);

-- Kullanıcı sadece kendi adına beğenebilir
CREATE POLICY "Likes: sadece kendi adına beğenebilir"
  ON public.likes FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Kullanıcı sadece kendi beğenisini kaldırabilir
CREATE POLICY "Likes: sadece kendi beğenisini kaldırabilir"
  ON public.likes FOR DELETE
  USING (auth.uid() = user_id);

-- ==========================================
-- BOOKMARKS
-- ==========================================
ALTER TABLE public.bookmarks ENABLE ROW LEVEL SECURITY;

-- Kullanıcı sadece kendi yer imlerini görebilir
CREATE POLICY "Bookmarks: sadece kendi yer imlerini görebilir"
  ON public.bookmarks FOR SELECT
  USING (auth.uid() = user_id);

-- Kullanıcı yer imi ekleyebilir
CREATE POLICY "Bookmarks: kullanıcı yer imi ekleyebilir"
  ON public.bookmarks FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Kullanıcı kendi yer imini silebilir
CREATE POLICY "Bookmarks: kullanıcı kendi yer imini silebilir"
  ON public.bookmarks FOR DELETE
  USING (auth.uid() = user_id);

-- ==========================================
-- FOLLOWS
-- ==========================================
ALTER TABLE public.follows ENABLE ROW LEVEL SECURITY;

-- Herkes takip listelerini görebilir
CREATE POLICY "Follows: herkes görebilir"
  ON public.follows FOR SELECT
  USING (true);

-- Kullanıcı sadece kendi adına takip edebilir
CREATE POLICY "Follows: sadece kendi adına takip edebilir"
  ON public.follows FOR INSERT
  WITH CHECK (auth.uid() = follower_id);

-- Kullanıcı sadece kendi takibini bırakabilir
CREATE POLICY "Follows: sadece kendi takibini bırakabilir"
  ON public.follows FOR DELETE
  USING (auth.uid() = follower_id);
