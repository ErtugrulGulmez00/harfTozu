// ============================================
// HarfTozu — Share Card (Canvas API)
// Instagram Story formatı paylaşılabilir kart
// ============================================

export const shareCard = {
  /**
   * Seçili metin veya tüm içerik ile kart oluştur
   * @param {Object} options
   * @param {string} options.text - Paylaşılacak metin
   * @param {string} options.author - Yazar adı
   * @param {string} options.type - Eser tipi
   * @param {string} options.title - Eser başlığı
   * @returns {HTMLCanvasElement}
   */
  create({ text, author, type = 'poem', title = '' }) {
    const canvas = document.createElement('canvas');
    // IG Story: 1080x1920
    canvas.width = 1080;
    canvas.height = 1920;
    const ctx = canvas.getContext('2d');

    // Arka plan gradient
    const gradients = {
      poem: ['#1a0533', '#2d1b69', '#1a0533'],
      story: ['#0d1b2a', '#1b2838', '#0d1b2a'],
      essay: ['#1a1a2e', '#16213e', '#1a1a2e'],
      quote: ['#2d1810', '#3d2317', '#2d1810']
    };
    const colors = gradients[type] || gradients.poem;
    const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
    grad.addColorStop(0, colors[0]);
    grad.addColorStop(0.5, colors[1]);
    grad.addColorStop(1, colors[2]);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Dekoratif daireler
    ctx.globalAlpha = 0.05;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(100, 300, 200, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(980, 1600, 300, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;

    // Üst tırnak işareti
    ctx.fillStyle = 'rgba(255,255,255,0.1)';
    ctx.font = 'bold 200px "Playfair Display", Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('"', 540, 400);

    // Ana metin
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'italic 42px "Noto Serif", Georgia, serif';
    ctx.textAlign = 'center';
    const maxWidth = 880;
    const lineHeight = 64;
    const lines = this._wrapText(ctx, text, maxWidth);
    const startY = Math.max(540, 960 - (lines.length * lineHeight) / 2);

    lines.forEach((line, i) => {
      if (i < 20) { // Maks 20 satır
        ctx.fillText(line, 540, startY + i * lineHeight);
      }
    });

    // Ayırıcı çizgi
    const divY = startY + lines.length * lineHeight + 60;
    ctx.strokeStyle = 'rgba(255,255,255,0.3)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(440, divY);
    ctx.lineTo(640, divY);
    ctx.stroke();

    // Yazar adı
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.font = '500 32px "Inter", sans-serif';
    ctx.fillText(`— ${author}`, 540, divY + 60);

    // Eser başlığı
    if (title) {
      ctx.fillStyle = 'rgba(255,255,255,0.5)';
      ctx.font = '28px "Inter", sans-serif';
      ctx.fillText(title, 540, divY + 110);
    }

    // HarfTozu watermark
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.font = 'bold 28px "Playfair Display", Georgia, serif';
    ctx.fillText('✦ HarfTozu', 540, 1820);
    ctx.fillStyle = 'rgba(255,255,255,0.2)';
    ctx.font = '20px "Inter", sans-serif';
    ctx.fillText('harftozu.com', 540, 1860);

    return canvas;
  },

  /**
   * Metni satırlara böl (word-wrap)
   */
  _wrapText(ctx, text, maxWidth) {
    const lines = [];
    // Satır sonlarını koru
    const rawLines = text.split('\n');
    rawLines.forEach(rawLine => {
      if (rawLine.trim() === '') {
        lines.push('');
        return;
      }
      const words = rawLine.split(' ');
      let currentLine = '';
      words.forEach(word => {
        const test = currentLine ? currentLine + ' ' + word : word;
        if (ctx.measureText(test).width > maxWidth) {
          lines.push(currentLine);
          currentLine = word;
        } else {
          currentLine = test;
        }
      });
      if (currentLine) lines.push(currentLine);
    });
    return lines;
  },

  /**
   * Kartı blob olarak al
   */
  async toBlob(canvas) {
    return new Promise(resolve => {
      canvas.toBlob(resolve, 'image/png', 1.0);
    });
  },

  /**
   * Kartı indir
   */
  async download(canvas, filename = 'harftozu-paylasim.png') {
    const blob = await this.toBlob(canvas);
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  },

  /**
   * Web Share API ile paylaş
   */
  async share(canvas, title = 'HarfTozu') {
    if (!navigator.canShare) {
      // Fallback: download
      await this.download(canvas);
      return;
    }
    const blob = await this.toBlob(canvas);
    const file = new File([blob], 'harftozu.png', { type: 'image/png' });
    try {
      await navigator.share({ title, files: [file] });
    } catch {
      await this.download(canvas);
    }
  }
};

export default shareCard;
