-- ============================================
-- HarfTozu — Full-Text Search & Performance
-- Migration 003: GIN Indexler
-- ============================================

-- ==========================================
-- FULL-TEXT SEARCH (Türkçe)
-- ==========================================

-- Not: PostgreSQL'de 'turkish' text search config yoksa 'simple' kullanılır.
-- Supabase'de özel bir Türkçe dictionary kurulabilir.
-- Genel amaçlı 'simple' config ile başlıyoruz.

-- tsvector kolonu — başlık (A ağırlığı) + içerik (B ağırlığı)
ALTER TABLE public.posts
  ADD COLUMN IF NOT EXISTS fts tsvector
  GENERATED ALWAYS AS (
    setweight(to_tsvector('simple', COALESCE(title, '')), 'A') ||
    setweight(to_tsvector('simple', COALESCE(excerpt, '')), 'B') ||
    setweight(to_tsvector('simple', COALESCE(content, '')), 'C')
  ) STORED;

-- GIN Index — hızlı full-text arama
CREATE INDEX IF NOT EXISTS idx_posts_fts ON public.posts USING GIN (fts);

-- ==========================================
-- FULL-TEXT SEARCH FONKSİYONU
-- ==========================================

-- Arama fonksiyonu — RPC ile çağrılabilir
CREATE OR REPLACE FUNCTION public.search_posts(
  search_query TEXT,
  result_limit INT DEFAULT 20,
  result_offset INT DEFAULT 0
)
RETURNS TABLE (
  id UUID,
  title TEXT,
  slug TEXT,
  type post_type,
  excerpt TEXT,
  author_id UUID,
  author_username TEXT,
  author_display_name TEXT,
  author_avatar_url TEXT,
  like_count INT,
  comment_count INT,
  view_count INT,
  created_at TIMESTAMPTZ,
  rank REAL
) AS $$
BEGIN
  RETURN QUERY
  SELECT
    p.id,
    p.title,
    p.slug,
    p.type,
    p.excerpt,
    p.author_id,
    pr.username AS author_username,
    pr.display_name AS author_display_name,
    pr.avatar_url AS author_avatar_url,
    p.like_count,
    p.comment_count,
    p.view_count,
    p.created_at,
    ts_rank(p.fts, plainto_tsquery('simple', search_query)) AS rank
  FROM public.posts p
  JOIN public.profiles pr ON p.author_id = pr.id
  WHERE p.status = 'published'
    AND p.fts @@ plainto_tsquery('simple', search_query)
  ORDER BY rank DESC, p.created_at DESC
  LIMIT result_limit
  OFFSET result_offset;
END;
$$ LANGUAGE plpgsql STABLE;

-- ==========================================
-- TRENDING POSTS FONKSİYONU
-- ==========================================

-- Son 7 gündeki popüler eserler (beğeni + yorum + görüntülenme ağırlıklı)
CREATE OR REPLACE FUNCTION public.get_trending_posts(
  result_limit INT DEFAULT 10
)
RETURNS TABLE (
  id UUID,
  title TEXT,
  slug TEXT,
  type post_type,
  excerpt TEXT,
  cover_image_url TEXT,
  author_id UUID,
  author_username TEXT,
  author_display_name TEXT,
  author_avatar_url TEXT,
  like_count INT,
  comment_count INT,
  view_count INT,
  created_at TIMESTAMPTZ,
  trending_score REAL
) AS $$
BEGIN
  RETURN QUERY
  SELECT
    p.id,
    p.title,
    p.slug,
    p.type,
    p.excerpt,
    p.cover_image_url,
    p.author_id,
    pr.username AS author_username,
    pr.display_name AS author_display_name,
    pr.avatar_url AS author_avatar_url,
    p.like_count,
    p.comment_count,
    p.view_count,
    p.created_at,
    (
      (p.like_count * 3.0) +
      (p.comment_count * 5.0) +
      (p.view_count * 0.5) +
      -- Yenilik bonusu (son 24 saat: +20, son 3 gün: +10, son 7 gün: +5)
      CASE
        WHEN p.created_at > NOW() - INTERVAL '1 day' THEN 20
        WHEN p.created_at > NOW() - INTERVAL '3 days' THEN 10
        WHEN p.created_at > NOW() - INTERVAL '7 days' THEN 5
        ELSE 0
      END
    )::REAL AS trending_score
  FROM public.posts p
  JOIN public.profiles pr ON p.author_id = pr.id
  WHERE p.status = 'published'
    AND p.created_at > NOW() - INTERVAL '30 days'
  ORDER BY trending_score DESC
  LIMIT result_limit;
END;
$$ LANGUAGE plpgsql STABLE;

-- ==========================================
-- VIEW COUNT INCREMENT FONKSİYONU
-- ==========================================
CREATE OR REPLACE FUNCTION public.increment_view_count(post_id UUID)
RETURNS VOID AS $$
BEGIN
  UPDATE public.posts
  SET view_count = view_count + 1
  WHERE id = post_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ==========================================
-- TAGS INDEX (Array üzerinde GIN)
-- ==========================================
CREATE INDEX IF NOT EXISTS idx_posts_tags ON public.posts USING GIN (tags);

-- ==========================================
-- EK PERFORMANS INDEXLERİ
-- ==========================================

-- Comments: Post bazlı yorum sayısı
CREATE INDEX IF NOT EXISTS idx_comments_post_count
  ON public.comments(post_id)
  WHERE parent_comment_id IS NULL;

-- Likes: Kullanıcının belirli bir postu beğenip beğenmediğini hızlı kontrol
CREATE INDEX IF NOT EXISTS idx_likes_user_post
  ON public.likes(user_id, post_id);

-- Bookmarks: Kullanıcının belirli bir postu kaydetip kaydetmediğini kontrol
CREATE INDEX IF NOT EXISTS idx_bookmarks_user_post
  ON public.bookmarks(user_id, post_id);
