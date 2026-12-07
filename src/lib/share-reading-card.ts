import { THEME_LABELS } from '@/lib/utils';
import { catalogRepository } from '@/repositories/container';
import type { AppTheme, Reading } from '@/types/domain';

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new window.Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function wrapTextLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number
): string[] {
  const words = text.trim().split(/\s+/);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
      if (lines.length === maxLines) break;
    }
  }

  if (current && lines.length < maxLines) {
    lines.push(current);
  } else if (current && lines.length === maxLines) {
    const last = lines[maxLines - 1];
    lines[maxLines - 1] =
      last.length > 3 ? `${last.slice(0, last.length - 3)}...` : `${last}...`;
  }

  return lines;
}

export function formatReadingShareText(reading: Reading): string {
  const header = `✨ ARCANA — ${reading.spreadName} (${THEME_LABELS[reading.theme]})`;
  const who = reading.consultantName
    ? `\nConsulente: ${reading.consultantName}${
        reading.consultantSign ? ` (${reading.consultantSign})` : ''
      }`
    : '';
  const question = reading.question ? `\nPergunta: "${reading.question}"` : '';
  const cardsList = reading.cards
    .map(
      (c) =>
        `• ${c.positionOrder}. ${c.positionLabel}: ${c.cardName}${
          c.isReversed ? ' (Invertida)' : ''
        }`
    )
    .join('\n');
  const synthesis = `\n\nSíntese:\n${reading.synthesisText}`;

  return `${header}${who}${question}\n\nCartas:\n${cardsList}${synthesis}\n\n— Gerado em ARCANA • Oráculo da Lua`;
}

export async function generateShareReadingImage(
  reading: Reading,
  theme: AppTheme = 'default'
): Promise<Blob> {
  const W = 1080;
  const H = 1560;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas 2D indisponível neste navegador.');
  }

  const isRose = theme === 'rose';
  const palette = isRose
    ? {
        bg: '#0E090D',
        surface: '#181018',
        border: '#3B2135',
        accent: '#EC4899',
        soft: '#F472B6',
        glow: '#F9A8D4',
        glowRgba: 'rgba(236, 72, 153, 0.16)',
        text: '#F1F5F9',
        muted: '#C4A7BA',
      }
    : {
        bg: '#090B10',
        surface: '#111520',
        border: '#1E293B',
        accent: '#3B82F6',
        soft: '#60A5FA',
        glow: '#93C5FD',
        glowRgba: 'rgba(59, 130, 246, 0.16)',
        text: '#F1F5F9',
        muted: '#94A3B8',
      };

  // 1. Background + radial glow
  ctx.fillStyle = palette.bg;
  ctx.fillRect(0, 0, W, H);

  const grad = ctx.createRadialGradient(W / 2, 420, 40, W / 2, 420, 620);
  grad.addColorStop(0, palette.glowRgba);
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  // Subtle constellation stars
  const stars: Array<[number, number, number]> = [
    [130, 140, 2],
    [940, 180, 2.2],
    [220, 420, 1.5],
    [870, 540, 1.8],
    [140, 980, 1.6],
    [950, 1120, 2],
    [540, 105, 1.8],
  ];
  for (const [sx, sy, sr] of stars) {
    ctx.beginPath();
    ctx.arc(sx, sy, sr, 0, Math.PI * 2);
    ctx.fillStyle = palette.glow;
    ctx.globalAlpha = 0.45;
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Double geometric frame
  ctx.strokeStyle = palette.accent;
  ctx.globalAlpha = 0.45;
  ctx.lineWidth = 2;
  ctx.strokeRect(32, 32, W - 64, H - 64);
  ctx.globalAlpha = 0.22;
  ctx.lineWidth = 1;
  ctx.strokeRect(46, 46, W - 92, H - 92);
  ctx.globalAlpha = 1;

  // 2. Brand Header
  const logoImg = await loadImage('/images/arcana-logo.png');
  if (logoImg) {
    ctx.drawImage(logoImg, W / 2 - 116, 74, 54, 54);
  }
  ctx.fillStyle = palette.text;
  ctx.font = '600 34px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('ARCANA', W / 2 - 48, 112);

  ctx.textAlign = 'center';
  ctx.fillStyle = palette.soft;
  ctx.font = '500 18px system-ui, -apple-system, sans-serif';
  const metaLine = [
    THEME_LABELS[reading.theme].toUpperCase(),
    reading.localDateTimeLabel ?? '',
    reading.consultantName
      ? `PARA ${reading.consultantName.toUpperCase()}${
          reading.consultantSign ? ` • ${reading.consultantSign.toUpperCase()}` : ''
        }`
      : '',
  ]
    .filter(Boolean)
    .join('  •  ');
  ctx.fillText(metaLine, W / 2, 166);

  // Spread Title & Optional Question
  ctx.fillStyle = palette.text;
  ctx.font = '600 38px Georgia, serif';
  ctx.fillText(reading.spreadName, W / 2, 224);

  let cardsTopY = 270;
  if (reading.question) {
    ctx.fillStyle = palette.glow;
    ctx.font = 'italic 22px system-ui, -apple-system, sans-serif';
    const qLines = wrapTextLines(ctx, `“${reading.question}”`, W - 180, 2);
    qLines.forEach((line, i) => {
      ctx.fillText(line, W / 2, 266 + i * 30);
    });
    cardsTopY = 276 + qLines.length * 30 + 18;
  }

  // 3. Draw Cards Grid (up to 5 per row so 1, 3, 5, 7, 10 all look balanced)
  const cardImgs = await Promise.all(
    reading.cards.map((c) => {
      const url = c.imageUrl ?? catalogRepository.getCardById(c.cardId)?.imageUrl;
      return url ? loadImage(url) : Promise.resolve(null);
    })
  );

  const count = reading.cards.length;
  const cols = count === 1 ? 1 : count <= 3 ? count : count <= 6 ? 3 : 5;
  const rows = Math.ceil(count / cols);

  const maxGridHeight = 640;
  const gapX = count <= 3 ? 34 : 20;
  const gapY = 38;
  const rawCardW =
    count === 1 ? 260 : count <= 3 ? 210 : count <= 6 ? 190 : 155;
  const maxCardH = (maxGridHeight - (rows - 1) * gapY) / rows;
  const cardH = Math.min(Math.round(rawCardW * (12 / 7)), Math.floor(maxCardH));
  const cardW = Math.round(cardH * (7 / 12));

  let cursorY = cardsTopY;
  for (let r = 0; r < rows; r++) {
    const startIdx = r * cols;
    const rowItems = reading.cards.slice(startIdx, startIdx + cols);
    const rowWidth = rowItems.length * cardW + (rowItems.length - 1) * gapX;
    const startX = (W - rowWidth) / 2;

    rowItems.forEach((card, cIdx) => {
      const idx = startIdx + cIdx;
      const x = startX + cIdx * (cardW + gapX);
      const y = cursorY;

      // Card frame
      ctx.fillStyle = palette.bg;
      ctx.fillRect(x, y, cardW, cardH);
      ctx.strokeStyle = palette.accent;
      ctx.lineWidth = 2;
      ctx.strokeRect(x, y, cardW, cardH);

      const img = cardImgs[idx];
      if (img) {
        // Fit contain inside frame
        const pad = 4;
        const boxW = cardW - pad * 2;
        const boxH = cardH - pad * 2;
        const scale = Math.min(boxW / img.width, boxH / img.height);
        const drawW = img.width * scale;
        const drawH = img.height * scale;
        const drawX = x + (cardW - drawW) / 2;
        const drawY = y + (cardH - drawH) / 2;

        ctx.save();
        if (card.isReversed) {
          ctx.translate(x + cardW / 2, y + cardH / 2);
          ctx.rotate(Math.PI);
          ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
        } else {
          ctx.drawImage(img, drawX, drawY, drawW, drawH);
        }
        ctx.restore();
      }

      if (card.isReversed) {
        ctx.fillStyle = 'rgba(9, 11, 16, 0.88)';
        ctx.fillRect(x + cardW - 64, y + 6, 58, 22);
        ctx.fillStyle = '#A5B4FC';
        ctx.font = '600 12px system-ui, -apple-system, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('INV.', x + cardW - 35, y + 21);
      }

      // Card name + position caption below card
      ctx.textAlign = 'center';
      ctx.fillStyle = palette.text;
      ctx.font = count > 5 ? '600 14px Georgia, serif' : '600 16px Georgia, serif';
      ctx.fillText(card.cardName, x + cardW / 2, y + cardH + 20, cardW + 12);

      ctx.fillStyle = palette.soft;
      ctx.font = '500 13px system-ui, -apple-system, sans-serif';
      ctx.fillText(
        `${card.positionOrder}. ${card.positionLabel}`,
        x + cardW / 2,
        y + cardH + 38,
        cardW + 12
      );
    });

    cursorY += cardH + 56;
  }

  // 4. Synthesis Box
  const boxTop = Math.max(cursorY + 14, 980);
  const boxX = 72;
  const boxW = W - 144;
  const boxH = H - boxTop - 96;

  ctx.fillStyle = palette.surface;
  ctx.fillRect(boxX, boxTop, boxW, boxH);
  ctx.strokeStyle = palette.border;
  ctx.lineWidth = 2;
  ctx.strokeRect(boxX, boxTop, boxW, boxH);

  ctx.textAlign = 'left';
  ctx.fillStyle = palette.soft;
  ctx.font = '600 18px system-ui, -apple-system, sans-serif';
  ctx.fillText('SÍNTESE DA TIRAGEM', boxX + 34, boxTop + 44);

  ctx.fillStyle = palette.text;
  ctx.font = '400 22px system-ui, -apple-system, sans-serif';
  const maxSynLines = Math.max(4, Math.floor((boxH - 130) / 34));
  const synLines = wrapTextLines(ctx, reading.synthesisText, boxW - 68, maxSynLines);
  synLines.forEach((line, i) => {
    ctx.fillText(line, boxX + 34, boxTop + 86 + i * 34);
  });

  if (reading.combinations.length > 0 && boxTop + 86 + synLines.length * 34 + 54 < boxTop + boxH) {
    const comboY = boxTop + 86 + synLines.length * 34 + 26;
    ctx.fillStyle = palette.glow;
    ctx.font = '500 18px system-ui, -apple-system, sans-serif';
    const comboLines = wrapTextLines(ctx, reading.combinations[0], boxW - 68, 2);
    comboLines.forEach((line, i) => {
      ctx.fillText(line, boxX + 34, comboY + i * 26);
    });
  }

  // 5. Footer
  ctx.textAlign = 'center';
  ctx.fillStyle = palette.muted;
  ctx.font = '500 16px system-ui, -apple-system, sans-serif';
  ctx.fillText('ARCANA • Oráculo da Lua • Tarot Rider-Waite-Smith', W / 2, H - 56);

  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) {
        resolve(blob);
      } else {
        reject(new Error('Não foi possível gerar a imagem da tiragem.'));
      }
    }, 'image/png');
  });
}
