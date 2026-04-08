// ============================================
// HarfTozu — API Service
// CRUD + Mock Data katmanı
// ============================================

import { getSupabase, IS_DEMO_MODE } from './supabaseClient.js';

// ============================================
// MOCK DATA (Demo modu için)
// ============================================
const MOCK_AUTHORS = [
  {
    id: 'author-1',
    username: 'nazim_hikmet',
    display_name: 'Nâzım Hikmet',
    bio: 'Türk şiirinin devrimci sesi. Mavi gözlü dev.',
    avatar_url: '',
    follower_count: 1240,
    following_count: 12,
    post_count: 86
  },
  {
    id: 'author-2',
    username: 'cemal_sureya',
    display_name: 'Cemal Süreya',
    bio: 'İkinci Yeni akımının kurucularından. Sevdanın şairi.',
    avatar_url: '',
    follower_count: 980,
    following_count: 34,
    post_count: 54
  },
  {
    id: 'author-3',
    username: 'elif_safak',
    display_name: 'Elif Şafak',
    bio: 'Romanlarıyla dünyayı dolaşan hikâyeci.',
    avatar_url: '',
    follower_count: 2100,
    following_count: 8,
    post_count: 23
  },
  {
    id: 'author-4',
    username: 'turgut_uyar',
    display_name: 'Turgut Uyar',
    bio: 'İkinci Yeni\'nin yıldızı. Toplumsaldan bireysele uzanan poetika.',
    avatar_url: '',
    follower_count: 670,
    following_count: 15,
    post_count: 48
  }
];

const MOCK_POSTS = [
  {
    id: 'post-1',
    author_id: 'author-1',
    type: 'poem',
    title: 'Salkım Söğüdün Gölgesinde',
    slug: 'salkim-sogudun-golgesinde',
    content: `Gözlerin bal rengi,
yüzün ay aydınlığında...
Salkım söğüdün gölgesinde
bekledim seni.

Rüzgâr esti, yapraklar düştü,
gökyüzü morardı.
Ben hâlâ buradayım,
sen hâlâ uzaklarda.

Bir kuş kondu dalıma,
şarkı söyledi bana.
Anlattı senin gülüşünü,
anlattı baharı, umutları.

Ve ben sustum,
dinledim rüzgârı.
Çünkü her esintide
senin sesin var.`,
    excerpt: 'Gözlerin bal rengi, yüzün ay aydınlığında...',
    cover_image_url: '',
    status: 'published',
    view_count: 1320,
    like_count: 247,
    comment_count: 18,
    bookmark_count: 45,
    reading_time_minutes: 1,
    is_chaptered: false,
    tags: ['aşk', 'doğa', 'hasret'],
    created_at: '2026-04-05T14:30:00Z',
    updated_at: '2026-04-05T14:30:00Z'
  },
  {
    id: 'post-2',
    author_id: 'author-2',
    type: 'poem',
    title: 'Üvercinka',
    slug: 'uvercinka',
    content: `Aşk gelince kapıya dayandı
el ense çekti gitti eskiler
soluk mavi bir gömlek vardı
önce o giyindi

Sonra çiçekler açtı
masanın üstündeki kâğıtlarda
mürekkep şişesinde
bir damla gözyaşı kaldı

Şehir maviydi artık
pencereler açıktı
dilin ucundaki kelimeler
kuşlar gibi uçuştu

Ve sessizlik
en güzel şiirdi
iki kalbin arasında.`,
    excerpt: 'Aşk gelince kapıya dayandı, el ense çekti gitti eskiler...',
    cover_image_url: '',
    status: 'published',
    view_count: 890,
    like_count: 186,
    comment_count: 12,
    bookmark_count: 38,
    reading_time_minutes: 1,
    is_chaptered: false,
    tags: ['aşk', 'şehir', 'İkinci Yeni'],
    created_at: '2026-04-04T10:15:00Z',
    updated_at: '2026-04-04T10:15:00Z'
  },
  {
    id: 'post-3',
    author_id: 'author-3',
    type: 'story',
    title: 'Mahalle Kahvesinin Son Misafiri',
    slug: 'mahalle-kahvesinin-son-misafiri',
    content: `Ahmet Efendi her sabah saat altıda kapıyı açardı. Elli yıldır aynı ritüel; önce ocağı yakardı, sonra bardakları dizardi tezgâhın üstüne. Her birinin yeri belliydi, tıpkı müşterilerinin masaları gibi.

Köşedeki masa Rıfkı Amca'nındı. Gazetesini okur, çayını yudumlar, ara sıra "dünya batıyor" der ve başını sallar. Pencere kenarı Öğretmen Neriman'ındı; emekli olalı on yıl olmuştu ama herkes ona hâlâ "öğretmenim" diyordu.

O sabah farklıydı. Takvim yaprakları Mart'ın son gününü gösteriyordu ve herkes biliyordu: Ahmet Efendi'nin kahvesi yarın kapanacaktı. Belediye "kentsel dönüşüm" diyordu; Ahmet Efendi ise sadece "kıyamet" diyordu.

Son müşteri saat dokuzda geldi. Genç bir adam, sırt çantası, dijital fotoğraf makinesi. "Bir Türk kahvesi alabilir miyim?" dedi. Ahmet Efendi gülümsedi — elli yıllık mesai hayatının son kahvesini pişirirken ellerinin titremesini sakladı.

Fincanı uzattı. Genç adam bir yudum aldı ve gözleri parladı. "Hayatımda içtiğim en iyi kahve" dedi.

Ahmet Efendi cevap vermedi. Sadece pencereden dışarı baktı, karşı kaldırımdaki yıkım ekibine. Sonra yavaşça, elli yılın tüm kahve kokusunu ciğerlerine çekti ve ocağı kapattı.`,
    excerpt: 'Elli yıllık kahvecinin son gününün hikâyesi. Ahmet Efendi her sabah saat altıda kapıyı açardı...',
    cover_image_url: '',
    status: 'published',
    view_count: 2150,
    like_count: 312,
    comment_count: 34,
    bookmark_count: 89,
    reading_time_minutes: 4,
    is_chaptered: false,
    tags: ['nostalji', 'istanbul', 'hikâye', 'kayıp'],
    created_at: '2026-04-03T18:00:00Z',
    updated_at: '2026-04-03T18:00:00Z'
  },
  {
    id: 'post-4',
    author_id: 'author-2',
    type: 'essay',
    title: 'Yalnızlığın Anatomisi',
    slug: 'yalnizligin-anatomisi',
    content: `Yalnızlık bir hastalık değildir. O bir keşiftir. Modern insan, kalabalıklar içinde kaybolurken, gerçek yalnızlığın tadını çoktan unutmuştur.

Antik Yunan'da "monachos" — yalnız yaşayan — bir erdemdi. Çölün ortasında, taş duvarlar arasında oturan keşişler yalnızlığı bir ibadet olarak yaşarlardı. Bugünse yalnızlık bir "sorun" olarak kodlanmış durumda. Sosyal medya çağında yalnız kalmak, sanki bir arıza, bir eksiklik.

Oysa yalnızlık sesin kesildiği yerde başlar. Ve o sessizlikte, insan ilk kez kendini duyar. Kendi düşüncelerinin, korkularının, umutlarının sesini. Bir odada tek başına oturup duvara bakabilmek — bu bir beceridir.

Pascal haklıydı: "İnsanlığın tüm sorunları, bir odada tek başına sessizce oturamamaktan kaynaklanır."

Belki de yapılacak en devrimci eylem, telefonu kapatmak ve pencereye oturup yağmuru izlemektir. Hiçbir şey yapmadan. Hiçbir yere gitmeden. Sadece var olarak.`,
    excerpt: 'Yalnızlık bir hastalık değildir. O bir keşiftir. Modern insan, kalabalıklar içinde kaybolurken...',
    cover_image_url: '',
    status: 'published',
    view_count: 3410,
    like_count: 455,
    comment_count: 42,
    bookmark_count: 156,
    reading_time_minutes: 3,
    is_chaptered: false,
    tags: ['felsefe', 'yalnızlık', 'modern', 'düşünce'],
    created_at: '2026-04-02T09:00:00Z',
    updated_at: '2026-04-02T09:00:00Z'
  },
  {
    id: 'post-5',
    author_id: 'author-2',
    type: 'quote',
    title: 'Sevda Üzerine',
    slug: 'sevda-uzerine',
    content: 'Sevmek zor iştir, sevilmek de. Ama en zoru, sevdiğini bilip de söyleyememektir. Kelimeler, duyguların gerisinde kalır her zaman.',
    excerpt: 'Sevmek zor iştir, sevilmek de.',
    cover_image_url: '',
    status: 'published',
    view_count: 5600,
    like_count: 872,
    comment_count: 23,
    bookmark_count: 234,
    reading_time_minutes: 1,
    is_chaptered: false,
    tags: ['aşk', 'söz', 'sevda'],
    created_at: '2026-04-01T16:00:00Z',
    updated_at: '2026-04-01T16:00:00Z'
  },
  {
    id: 'post-6',
    author_id: 'author-1',
    type: 'poem',
    title: 'Memleketimden İnsan Manzaraları',
    slug: 'memleketimden-insan-manzaralari',
    content: `Yollar uzar gider
tozlu toprak üstünde
bir çocuk koşar
güneşe doğru.

Anası bağırır arkasından
"gel buraya, gel!"
ama çocuk duymaz.
Rüzgâr saçlarını dağıtır.

Bu memleketin insanları
topraktan gelir, toprağa gider.
Aralarında gülerler
aralarında ağlarlar.

Ve akşamüstü
pencereler açılır
sokaklara yemek kokusu yayılır
çocuklar eve çağrılır.`,
    excerpt: 'Yollar uzar gider, tozlu toprak üstünde bir çocuk koşar...',
    cover_image_url: '',
    status: 'published',
    view_count: 1950,
    like_count: 334,
    comment_count: 21,
    bookmark_count: 67,
    reading_time_minutes: 2,
    is_chaptered: false,
    tags: ['memleket', 'insanlar', 'anadolu'],
    created_at: '2026-03-30T12:00:00Z',
    updated_at: '2026-03-30T12:00:00Z'
  },
  {
    id: 'post-7',
    author_id: 'author-4',
    type: 'poem',
    title: 'Göğe Bakma Durağı',
    slug: 'goge-bakma-duragi',
    content: `Bir durak var şehrin ucunda
adı "Göğe Bakma Durağı"
kimse inmez kimse binmez
sadece bakarlar yukarı.

Bulutlar geçer üstlerinden,
kuşlar çizer daireler.
İnsanlar bir an unutur
ceplerindeki telefonu.

Bir yaşlı adam gülümser
yanındaki çocuğa der ki:
"Gördün mü oğlum,
gökyüzü hâlâ bedava."`,
    excerpt: 'Bir durak var şehrin ucunda, adı "Göğe Bakma Durağı"...',
    cover_image_url: '',
    status: 'published',
    view_count: 780,
    like_count: 145,
    comment_count: 9,
    bookmark_count: 32,
    reading_time_minutes: 1,
    is_chaptered: false,
    tags: ['şehir', 'gökyüzü', 'modern'],
    created_at: '2026-03-28T20:00:00Z',
    updated_at: '2026-03-28T20:00:00Z'
  },
  {
    id: 'post-8',
    author_id: 'author-3',
    type: 'essay',
    title: 'İstanbul\'un Kedileri',
    slug: 'istanbulun-kedileri',
    content: `İstanbul'u tanımlamanın pek çok yolu var: Boğaz'ın iki yakası, bin yıllık surlar, minareler ve çatı katları. Ama bence İstanbul'u en iyi tanımlayan şey kedileridir.

Her sokak başında bir kedi vardır burada. Bazıları sarman, bazıları tekir, bazıları ise siyah beyaz tiyatro oyuncuları gibi. Hepsinin bir hikâyesi var, hepsinin bir esnaf dostu, bir mahalleli koruyucusu.

Balık pazarının kenarında oturan şişman tekir, tezgâhçıların en sadık müşterisidir. Paçayı yırtar her gün tam öğle vakti, gözleri yarı kapalı, bir kral edasıyla bekler payını.

İstanbul'un kedileri şehrin ruhudur aslında. Onlar olmadan bu şehir, ruhsuz bir beton yığını olurdu. Belki de bu yüzden, İstanbul'a ilk gelen turistlerin çoğu bir kediyle selfie çekerek başlar keşiflerine.`,
    excerpt: 'İstanbul\'u tanımlamanın pek çok yolu var. Ama bence en iyi tanımlayan şey kedileridir.',
    cover_image_url: '',
    status: 'published',
    view_count: 1680,
    like_count: 289,
    comment_count: 19,
    bookmark_count: 78,
    reading_time_minutes: 3,
    is_chaptered: false,
    tags: ['istanbul', 'kediler', 'şehir', 'deneme'],
    created_at: '2026-03-25T08:30:00Z',
    updated_at: '2026-03-25T08:30:00Z'
  },
  {
    id: 'post-9',
    author_id: 'author-4',
    type: 'quote',
    title: 'Zaman Üzerine',
    slug: 'zaman-uzerine',
    content: 'Zaman su gibidir, tutamazsın. Ama bir bardağa koyarsan, onunla çay demlenir. Mesele zamanı tutmak değil, ona anlam vermektir.',
    excerpt: 'Zaman su gibidir, tutamazsın.',
    cover_image_url: '',
    status: 'published',
    view_count: 3200,
    like_count: 567,
    comment_count: 14,
    bookmark_count: 123,
    reading_time_minutes: 1,
    is_chaptered: false,
    tags: ['zaman', 'felsefe', 'söz'],
    created_at: '2026-03-22T14:00:00Z',
    updated_at: '2026-03-22T14:00:00Z'
  },
  {
    id: 'post-10',
    author_id: 'author-1',
    type: 'story',
    title: 'Son Tramvay',
    slug: 'son-tramvay',
    content: `Saat gece on biri geçiyordu. Kadıköy-Moda tramvayının son seferi. Vagonda sadece üç kişi kalmıştı: emekli bir öğretmen, genç bir müzisyen ve yaşlı bir kadın.

Öğretmen camdaki yansımasına bakıyordu. Kırk yıl bu hatta binmişti. Öğrencileri büyümüş, torun sahibi olmuştu çoğu. Yarın emekli oluyordu ve bu son tramvay yolculuğuydu.

Müzisyen kulaklığını çıkardı. Gitar çantasını kucağına aldı ve usulca mırıldanmaya başladı. Tanıdık bir ezgi — herkesin bildiği, kimsenin adını hatırlamadığı türden.

Yaşlı kadın gülümsedi. "Bu şarkıyı kocam söylerdi" dedi sessizce.

Tramvay son durağa yanaştı. Üçü de indi.

Öğretmen sağa döndü, müzisyen sola, yaşlı kadın dümdüz yürüdü. Ve tramvay, boş vagonlarıyla garaja çekildi — elli yılın son gecesinde, sessizce.`,
    excerpt: 'Kadıköy-Moda tramvayının son seferi. Vagonda sadece üç kişi kalmıştı...',
    cover_image_url: '',
    status: 'published',
    view_count: 2890,
    like_count: 421,
    comment_count: 28,
    bookmark_count: 95,
    reading_time_minutes: 3,
    is_chaptered: false,
    tags: ['istanbul', 'nostalji', 'gece', 'hikâye'],
    created_at: '2026-03-20T22:00:00Z',
    updated_at: '2026-03-20T22:00:00Z'
  }
];

const MOCK_COMMENTS = [
  { id: 'c1', post_id: 'post-1', user_id: 'author-3', content: 'Bu dizelerdeki hasret duygusu yüreğe işliyor. Muhteşem.', paragraph_index: 0, parent_comment_id: null, created_at: '2026-04-05T18:30:00Z' },
  { id: 'c2', post_id: 'post-1', user_id: 'author-2', content: 'Salkım söğüt imgesi çok güçlü kullanılmış.', paragraph_index: 2, parent_comment_id: null, created_at: '2026-04-05T19:00:00Z' },
  { id: 'c3', post_id: 'post-3', user_id: 'author-1', content: 'Ahmet Efendi karakteri çok gerçekçi. Her mahallede bir tane var.', paragraph_index: 0, parent_comment_id: null, created_at: '2026-04-04T10:00:00Z' },
  { id: 'c4', post_id: 'post-4', user_id: 'author-4', content: 'Pascal alıntısı tam yerinde. Harika deneme.', paragraph_index: 3, parent_comment_id: null, created_at: '2026-04-03T15:00:00Z' },
  { id: 'c5', post_id: 'post-3', user_id: 'author-2', content: 'Son kahve sahnesi yürek burkuyor...', paragraph_index: 4, parent_comment_id: null, created_at: '2026-04-04T12:00:00Z' },
  { id: 'c6', post_id: 'post-5', user_id: 'author-1', content: 'Çok doğru söylemiş. Kelimeler gerçekten yetersiz kalır bazen.', paragraph_index: null, parent_comment_id: null, created_at: '2026-04-02T10:00:00Z' },
  { id: 'c7', post_id: 'post-10', user_id: 'author-3', content: 'Bu hikâyeyi okurken kendimi o tramvayda hissettim.', paragraph_index: null, parent_comment_id: null, created_at: '2026-03-21T11:00:00Z' },
  { id: 'c8', post_id: 'post-7', user_id: 'author-2', content: '"Gökyüzü hâlâ bedava" — ne güzel bir cümle!', paragraph_index: 2, parent_comment_id: null, created_at: '2026-03-29T08:00:00Z' },
];

// ============================================
// Yardımcı: Post'a yazar bilgisi ekle
// ============================================
function enrichPost(post) {
  const author = MOCK_AUTHORS.find(a => a.id === post.author_id);
  return {
    ...post,
    author: author || null
  };
}

// ============================================
// API SERVICE
// ============================================
export const apiService = {

  // ==========================================
  // POSTS
  // ==========================================

  /**
   * Eser listesi getir
   */
  async getPosts({ type = 'all', limit = 10, offset = 0, orderBy = 'created_at' } = {}) {
    if (IS_DEMO_MODE) {
      let filtered = MOCK_POSTS.filter(p => p.status === 'published');
      if (type !== 'all') {
        filtered = filtered.filter(p => p.type === type);
      }
      filtered.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
      const sliced = filtered.slice(offset, offset + limit);
      return {
        data: sliced.map(enrichPost),
        hasMore: offset + limit < filtered.length,
        total: filtered.length
      };
    }

    // Supabase query
    const supabase = getSupabase();
    let query = supabase
      .from('posts')
      .select('*, author:profiles!author_id(*)', { count: 'exact' })
      .eq('status', 'published')
      .order(orderBy, { ascending: false })
      .range(offset, offset + limit - 1);

    if (type !== 'all') {
      query = query.eq('type', type);
    }

    const { data, error, count } = await query;
    if (error) throw error;
    return {
      data: data || [],
      hasMore: offset + limit < count,
      total: count
    };
  },

  /**
   * Slug ile tekil eser getir
   */
  async getPostBySlug(slug) {
    if (IS_DEMO_MODE) {
      const post = MOCK_POSTS.find(p => p.slug === slug);
      if (!post) return null;
      return enrichPost(post);
    }

    const supabase = getSupabase();
    const { data, error } = await supabase
      .from('posts')
      .select('*, author:profiles!author_id(*)')
      .eq('slug', slug)
      .eq('status', 'published')
      .single();

    if (error) return null;
    return data;
  },

  /**
   * Trending eserler
   */
  async getTrendingPosts(limit = 5) {
    if (IS_DEMO_MODE) {
      // Mock trending: like_count'a göre sırala
      const sorted = [...MOCK_POSTS]
        .filter(p => p.status === 'published')
        .sort((a, b) => b.like_count - a.like_count)
        .slice(0, limit);
      return sorted.map(enrichPost);
    }

    const supabase = getSupabase();
    const { data, error } = await supabase.rpc('get_trending_posts', { result_limit: limit });
    if (error) throw error;
    return data || [];
  },

  // ==========================================
  // COMMENTS
  // ==========================================

  /**
   * Post yorumlarını getir
   */
  async getComments(postId, paragraphIndex = null) {
    if (IS_DEMO_MODE) {
      let comments = MOCK_COMMENTS.filter(c => c.post_id === postId);
      if (paragraphIndex !== null) {
        comments = comments.filter(c => c.paragraph_index === paragraphIndex);
      }
      // Yazar bilgisi ekle
      return comments.map(c => ({
        ...c,
        user: MOCK_AUTHORS.find(a => a.id === c.user_id) || { display_name: 'Anonim', username: 'anonim' }
      }));
    }

    const supabase = getSupabase();
    let query = supabase
      .from('comments')
      .select('*, user:profiles!user_id(*)')
      .eq('post_id', postId)
      .order('created_at', { ascending: true });

    if (paragraphIndex !== null) {
      query = query.eq('paragraph_index', paragraphIndex);
    }

    const { data, error } = await query;
    if (error) throw error;
    return data || [];
  },

  /**
   * Yorum sayılarını paragraf bazında getir
   */
  async getCommentCounts(postId) {
    if (IS_DEMO_MODE) {
      const counts = {};
      MOCK_COMMENTS
        .filter(c => c.post_id === postId && c.paragraph_index !== null)
        .forEach(c => {
          counts[c.paragraph_index] = (counts[c.paragraph_index] || 0) + 1;
        });
      return counts;
    }

    const supabase = getSupabase();
    const { data, error } = await supabase
      .from('comments')
      .select('paragraph_index')
      .eq('post_id', postId)
      .not('paragraph_index', 'is', null);

    if (error) throw error;
    const counts = {};
    (data || []).forEach(c => {
      counts[c.paragraph_index] = (counts[c.paragraph_index] || 0) + 1;
    });
    return counts;
  },

  /**
   * Yorum ekle
   */
  async addComment({ postId, content, paragraphIndex = null }) {
    if (IS_DEMO_MODE) {
      const newComment = {
        id: 'c-' + Date.now(),
        post_id: postId,
        user_id: 'demo-user',
        content,
        paragraph_index: paragraphIndex,
        parent_comment_id: null,
        created_at: new Date().toISOString(),
        user: { display_name: 'Misafir Okur', username: 'misafir' }
      };
      MOCK_COMMENTS.push(newComment);
      return newComment;
    }

    const supabase = getSupabase();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Giriş yapmalısınız');

    const { data, error } = await supabase
      .from('comments')
      .insert({ post_id: postId, user_id: user.id, content, paragraph_index: paragraphIndex })
      .select('*, user:profiles!user_id(*)')
      .single();

    if (error) throw error;
    return data;
  },

  // ==========================================
  // LIKES
  // ==========================================

  /**
   * Beğeni durumunu kontrol et
   */
  async checkLikeStatus(postId) {
    if (IS_DEMO_MODE) {
      return JSON.parse(localStorage.getItem(`like-${postId}`) || 'false');
    }

    const supabase = getSupabase();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return false;

    const { data } = await supabase
      .from('likes')
      .select('id')
      .eq('post_id', postId)
      .eq('user_id', user.id)
      .maybeSingle();

    return !!data;
  },

  /**
   * Beğeni toggle
   */
  async toggleLike(postId) {
    if (IS_DEMO_MODE) {
      const key = `like-${postId}`;
      const liked = !JSON.parse(localStorage.getItem(key) || 'false');
      localStorage.setItem(key, JSON.stringify(liked));

      // Mock like count güncelle
      const post = MOCK_POSTS.find(p => p.id === postId);
      if (post) {
        post.like_count += liked ? 1 : -1;
      }

      return { liked, likeCount: post?.like_count || 0 };
    }

    const supabase = getSupabase();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Giriş yapmalısınız');

    // Mevcut beğeniyi kontrol et
    const { data: existing } = await supabase
      .from('likes')
      .select('id')
      .eq('post_id', postId)
      .eq('user_id', user.id)
      .maybeSingle();

    if (existing) {
      await supabase.from('likes').delete().eq('id', existing.id);
      return { liked: false };
    } else {
      await supabase.from('likes').insert({ post_id: postId, user_id: user.id });
      return { liked: true };
    }
  },

  // ==========================================
  // BOOKMARKS
  // ==========================================

  async checkBookmarkStatus(postId) {
    if (IS_DEMO_MODE) {
      return JSON.parse(localStorage.getItem(`bookmark-${postId}`) || 'false');
    }

    const supabase = getSupabase();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return false;

    const { data } = await supabase
      .from('bookmarks')
      .select('id')
      .eq('post_id', postId)
      .eq('user_id', user.id)
      .maybeSingle();

    return !!data;
  },

  async toggleBookmark(postId) {
    if (IS_DEMO_MODE) {
      const key = `bookmark-${postId}`;
      const bookmarked = !JSON.parse(localStorage.getItem(key) || 'false');
      localStorage.setItem(key, JSON.stringify(bookmarked));
      return { bookmarked };
    }

    const supabase = getSupabase();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Giriş yapmalısınız');

    const { data: existing } = await supabase
      .from('bookmarks')
      .select('id')
      .eq('post_id', postId)
      .eq('user_id', user.id)
      .maybeSingle();

    if (existing) {
      await supabase.from('bookmarks').delete().eq('id', existing.id);
      return { bookmarked: false };
    } else {
      await supabase.from('bookmarks').insert({ post_id: postId, user_id: user.id });
      return { bookmarked: true };
    }
  },

  // ==========================================
  // SEARCH
  // ==========================================

  async searchPosts(query, limit = 20) {
    if (IS_DEMO_MODE) {
      const q = query.toLowerCase();
      const results = MOCK_POSTS
        .filter(p => p.status === 'published')
        .filter(p =>
          p.title.toLowerCase().includes(q) ||
          p.content.toLowerCase().includes(q) ||
          p.tags.some(t => t.toLowerCase().includes(q))
        )
        .map(enrichPost);
      return results;
    }

    const supabase = getSupabase();
    const { data, error } = await supabase.rpc('search_posts', {
      search_query: query,
      result_limit: limit
    });

    if (error) throw error;
    return data || [];
  },

  // ==========================================
  // PROFILES
  // ==========================================

  async getProfile(username) {
    if (IS_DEMO_MODE) {
      return MOCK_AUTHORS.find(a => a.username === username) || null;
    }

    const supabase = getSupabase();
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('username', username)
      .single();

    if (error) return null;
    return data;
  },

  async getAuthorPosts(authorId, limit = 20) {
    if (IS_DEMO_MODE) {
      return MOCK_POSTS
        .filter(p => p.author_id === authorId && p.status === 'published')
        .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
        .slice(0, limit)
        .map(enrichPost);
    }

    const supabase = getSupabase();
    const { data, error } = await supabase
      .from('posts')
      .select('*, author:profiles!author_id(*)')
      .eq('author_id', authorId)
      .eq('status', 'published')
      .order('created_at', { ascending: false })
      .limit(limit);

    if (error) throw error;
    return data || [];
  },

  // ==========================================
  // VIEW COUNT
  // ==========================================

  async incrementViewCount(postId) {
    if (IS_DEMO_MODE) {
      const post = MOCK_POSTS.find(p => p.id === postId);
      if (post) post.view_count++;
      return;
    }

    const supabase = getSupabase();
    await supabase.rpc('increment_view_count', { post_id: postId });
  }
};

export default apiService;
