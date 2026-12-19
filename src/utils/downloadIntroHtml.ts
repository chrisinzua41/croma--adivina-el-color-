function triggerBlobDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

async function recordCanvasFallbackVideo(): Promise<void> {
  const canvas = document.createElement('canvas');
  canvas.width = 1280;
  canvas.height = 720;
  const ctx = canvas.getContext('2d');
  if (!ctx || typeof MediaRecorder === 'undefined') {
    throw new Error('Video export unavailable');
  }

  const mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp9')
    ? 'video/webm;codecs=vp9'
    : 'video/webm';

  const stream = canvas.captureStream(60);
  const recorder = new MediaRecorder(stream, { mimeType });
  const chunks: BlobPart[] = [];
  recorder.ondataavailable = (event) => {
    if (event.data.size > 0) chunks.push(event.data);
  };

  const swatches = ['#4285F4', '#EA4335', '#FBBC05', '#34A853'];
  const googleLetters = [
    { ch: 'G', color: '#4285F4' },
    { ch: 'o', color: '#EA4335' },
    { ch: 'o', color: '#FBBC05' },
    { ch: 'g', color: '#4285F4' },
    { ch: 'l', color: '#34A853' },
    { ch: 'e', color: '#EA4335' },
  ];

  const durationMs = 4200;
  const startedAt = performance.now();

  await new Promise<void>((resolve) => {
    recorder.onstop = () => {
      const blob = new Blob(chunks, { type: 'video/webm' });
      triggerBlobDownload(blob, 'intro-google-croma.webm');
      resolve();
    };

    recorder.start();

    const drawFrame = (now: number) => {
      const t = Math.min(1, (now - startedAt) / durationMs);
      const sec = t * 4.2;

      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // 4 swatches
      swatches.forEach((hex, idx) => {
        const start = 0.05 + idx * 0.09;
        const p = Math.max(0, Math.min(1, (sec - start) / 0.45));
        const x = 402 + idx * 124;
        const y = 180 + (1 - p) * 20;
        ctx.save();
        ctx.globalAlpha = p;
        ctx.fillStyle = hex;
        ctx.beginPath();
        ctx.roundRect(x, y, 106, 68, 14);
        ctx.fill();
        ctx.fillStyle = '#5A6270';
        ctx.font = '600 14px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(hex, x + 53, 270);
        ctx.restore();
      });

      // Wordmark
      const wp = Math.max(0, Math.min(1, (sec - 0.4) / 0.5));
      ctx.save();
      ctx.globalAlpha = wp;
      ctx.font = '700 88px sans-serif';
      ctx.textBaseline = 'alphabetic';
      const baseY = 400 + (1 - wp) * 18;
      let cursorX = 325;
      googleLetters.forEach((g) => {
        ctx.fillStyle = g.color;
        ctx.textAlign = 'left';
        ctx.fillText(g.ch, cursorX, baseY);
        cursorX += ctx.measureText(g.ch).width;
      });
      ctx.fillStyle = '#9AA0A6';
      ctx.font = '500 62px sans-serif';
      ctx.fillText('×', cursorX + 26, baseY - 8);
      cursorX += ctx.measureText('×').width + 52;
      ctx.fillStyle = '#121417';
      ctx.font = '700 88px sans-serif';
      ctx.fillText('croma', cursorX, baseY);
      ctx.restore();

      // Credit
      const cp = Math.max(0, Math.min(1, (sec - 0.85) / 0.4));
      ctx.save();
      ctx.globalAlpha = cp;
      ctx.fillStyle = '#121417';
      ctx.font = '700 24px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Creado por Chris', canvas.width / 2, 470 + (1 - cp) * 14);
      ctx.fillStyle = '#5A6270';
      ctx.font = '400 16px sans-serif';
      ctx.fillText(
        'Entrena tu precisión cromática en HEX, RGB y HSL',
        canvas.width / 2,
        508 + (1 - cp) * 12
      );
      ctx.restore();

      // Progress bar
      ctx.fillStyle = '#121417';
      ctx.fillRect(0, canvas.height - 6, canvas.width * t, 6);

      if (t < 1) {
        requestAnimationFrame(drawFrame);
      } else {
        recorder.stop();
      }
    };

    requestAnimationFrame(drawFrame);
  });
}

export async function downloadIntroVideo(): Promise<void> {
  if (typeof window !== 'undefined' && window.location.protocol !== 'file:') {
    const candidates = [
      '/assets/aistudio/intro-google-croma__1__6ec7aa37.mp4',
      '/intro-google-croma.mp4',
    ];
    for (const src of candidates) {
      try {
        const response = await fetch(src);
        if (response.ok) {
          const blob = await response.blob();
          triggerBlobDownload(blob, 'intro-google-croma.mp4');
          return;
        }
      } catch {
        // Try next candidate
      }
    }
  }

  await recordCanvasFallbackVideo();
}
