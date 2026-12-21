'use client';

import { useEffect, useRef, useState } from 'react';
import { PlayIcon, PauseIcon } from '@heroicons/react/24/solid';
import { useLanguage } from './LanguageProvider';
import { getTranslations } from '../lib/i18n';
import SectionLines from './SectionLines';

export default function ShowreelStage() {
  const { lang } = useLanguage();
  const t = getTranslations(lang).showreel;
  const chapters = t.chapters;
  const sectionRef = useRef<HTMLElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const progressFillRef = useRef<HTMLDivElement>(null);

  const [isPlaying, setIsPlaying] = useState(true);
  const [activeChapter, setActiveChapter] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const progressRef = useRef(0);
  const scrollBoostRef = useRef(0);
  const isPlayingRef = useRef(true);
  const isInViewRef = useRef(false);

  useEffect(() => {
    isPlayingRef.current = isPlaying;
  }, [isPlaying]);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setRevealed(true);
      isInViewRef.current = true;
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        isInViewRef.current = entry.isIntersecting;
        if (entry.isIntersecting) {
          setRevealed(true);
        }
      },
      { rootMargin: '180px 0px', threshold: 0.01 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const section = sectionRef.current;
    if (!canvas) return;
    const context = canvas.getContext('2d');
    if (!context) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let animId = 0;
    let lastTs = performance.now();
    let lastReportedChapter = -1;
    let drawnOnce = false;
    let activeLoop = false;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const wrapLines = (text: string, maxWidth: number): string[] => {
      const words = text.split(' ');
      const lines: string[] = [];
      let current = '';
      for (const word of words) {
        const candidate = current ? `${current} ${word}` : word;
        if (context.measureText(candidate).width <= maxWidth) {
          current = candidate;
        } else {
          if (current) lines.push(current);
          current = word;
        }
      }
      if (current) lines.push(current);
      return lines;
    };

    const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
    const lerp = (a: number, b: number, t: number) => a + (b - a) * clamp01(t);
    const easeOutCubic = (t: number) => 1 - Math.pow(1 - clamp01(t), 3);

    resize();
    window.addEventListener('resize', resize);

    const drawScene = (now: number) => {
      const rawDt = Number.isFinite(now) ? (now - lastTs) / 1000 : 0;
      const dt = Math.max(0, Math.min(0.05, rawDt));
      lastTs = Number.isFinite(now) ? now : performance.now();

      if (isPlayingRef.current && !prefersReduced && isInViewRef.current) {
        progressRef.current = (((progressRef.current + dt * 0.068) % 1) + 1) % 1;
      }

      const boost = Number.isFinite(scrollBoostRef.current) ? Math.max(0, scrollBoostRef.current) : 0;
      const combined = (((progressRef.current + boost * 0.28) % 1) + 1) % 1;
      const scaled = combined * chapters.length;
      const chapterIdx = Math.max(0, Math.min(chapters.length - 1, Math.floor(scaled)));
      const chapterProgress = scaled - chapterIdx;
      const chapter = chapters[chapterIdx] || chapters[0];

      if (chapterIdx !== lastReportedChapter) {
        lastReportedChapter = chapterIdx;
        setActiveChapter(chapterIdx);
      }

      if (progressFillRef.current) {
        progressFillRef.current.style.transform = `scaleX(${combined})`;
      }

      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (w < 2 || h < 2) {
        if (isInViewRef.current) {
          animId = requestAnimationFrame(drawScene);
        } else {
          activeLoop = false;
        }
        return;
      }
      drawnOnce = true;

      const isCompact = w < 560;
      context.clearRect(0, 0, w, h);

      // Chapter ambient glow
      const glowColors = [
        'rgba(37, 99, 235, 0.28)',
        'rgba(96, 165, 250, 0.24)',
        'rgba(16, 185, 129, 0.22)',
        'rgba(59, 130, 246, 0.26)',
      ];
      const bgGrad = context.createRadialGradient(
        w * (0.48 + Math.sin(combined * Math.PI * 2) * 0.1),
        h * 0.48,
        18,
        w * 0.5,
        h * 0.5,
        Math.max(2, Math.max(w, h) * 0.78)
      );
      bgGrad.addColorStop(0, glowColors[chapterIdx]);
      bgGrad.addColorStop(0.55, 'rgba(13, 18, 30, 0.72)');
      bgGrad.addColorStop(1, 'rgba(9, 11, 16, 1)');
      context.fillStyle = bgGrad;
      context.fillRect(0, 0, w, h);

      // Subtle architectural grid
      context.strokeStyle = 'rgba(255, 255, 255, 0.035)';
      context.lineWidth = 1;
      const step = isCompact ? 34 : 44;
      const gridShiftX = (combined * step * 2) % step;
      for (let x = -step + gridShiftX; x < w + step; x += step) {
        context.beginPath();
        context.moveTo(x, 0);
        context.lineTo(x, h);
        context.stroke();
      }
      for (let y = 0; y < h; y += step) {
        context.beginPath();
        context.moveTo(0, y);
        context.lineTo(w, y);
        context.stroke();
      }

      // Host website wireframe backdrop
      const sitePadX = isCompact ? 12 : Math.max(36, w * 0.08);
      const sitePadY = isCompact ? 60 : 64;
      const siteW = Math.max(120, w - sitePadX * 2);
      const siteH = Math.max(120, h - sitePadY - (isCompact ? 16 : 28));
      const siteParallaxY = Math.sin(combined * Math.PI * 2) * 3;

      context.save();
      context.translate(0, siteParallaxY);
      context.fillStyle = 'rgba(14, 18, 28, 0.55)';
      context.strokeStyle = 'rgba(255, 255, 255, 0.08)';
      context.lineWidth = 1;
      context.beginPath();
      context.roundRect(sitePadX, sitePadY, siteW, siteH, 14);
      context.fill();
      context.stroke();

      // Browser top bar inside host wireframe
      const barH = 28;
      context.fillStyle = 'rgba(255, 255, 255, 0.03)';
      context.beginPath();
      context.roundRect(sitePadX, sitePadY, siteW, barH, [14, 14, 0, 0]);
      context.fill();

      // Browser dots + host URL hint
      const dotY = sitePadY + 14;
      ['rgba(255,255,255,0.22)', 'rgba(255,255,255,0.14)', 'rgba(255,255,255,0.14)'].forEach((c, i) => {
        context.fillStyle = c;
        context.beginPath();
        context.arc(sitePadX + 16 + i * 11, dotY, 3, 0, Math.PI * 2);
        context.fill();
      });

      context.fillStyle = 'rgba(255, 255, 255, 0.34)';
      context.font = '500 10px ui-monospace, monospace';
      context.fillText(t.canvas.hostUrl, sitePadX + 54, dotY + 3.5);

      // Skeleton website content blocks in the background
      const skelX = sitePadX + (isCompact ? 16 : 28);
      const skelY = sitePadY + barH + (isCompact ? 14 : 22);
      const skelW = siteW - (isCompact ? 32 : 56);

      // Host nav skeleton
      context.fillStyle = 'rgba(255, 255, 255, 0.045)';
      context.beginPath();
      context.roundRect(skelX, skelY, 82, 10, 5);
      context.fill();
      if (!isCompact) {
        context.beginPath();
        context.roundRect(skelX + skelW - 140, skelY + 1, 140, 8, 4);
        context.fill();
      }

      // Host hero & columns skeleton
      context.fillStyle = 'rgba(255, 255, 255, 0.035)';
      context.beginPath();
      context.roundRect(skelX, skelY + 28, Math.min(skelW * 0.55, 280), 18, 6);
      context.roundRect(skelX, skelY + 54, Math.min(skelW * 0.38, 190), 10, 5);
      context.fill();

      const colGap = 14;
      const colW = (skelW - colGap * 2) / 3;
      const colY = skelY + 80;
      const colH = Math.max(24, siteH - 132);
      if (!isCompact && colH > 30) {
        context.fillStyle = 'rgba(255, 255, 255, 0.025)';
        for (let c = 0; c < 3; c++) {
          context.beginPath();
          context.roundRect(skelX + c * (colW + colGap), colY, colW, colH, 10);
          context.fill();
        }
      }
      context.restore();

      const cx = w * 0.5;
      const safeTop = sitePadY + (isCompact ? 28 : 30);
      const cy = isCompact ? safeTop + (h - safeTop - 16) * 0.48 : h * 0.52;

      // Scene-specific backdrop animation
      if (chapterIdx === 0) {
        // SCENE 01: Shadow DOM Isolation — Host CSS waves deflecting off protective shield ring
        const shieldR = Math.max(40, Math.min(w, h) * (isCompact ? 0.34 : 0.32));

        // Protective Shadow DOM ring
        context.save();
        context.translate(cx, cy);
        context.rotate(chapterProgress * Math.PI * 0.8);
        context.strokeStyle = 'rgba(59, 130, 246, 0.55)';
        context.setLineDash([10, 8]);
        context.lineWidth = 2;
        context.beginPath();
        context.arc(0, 0, shieldR, 0, Math.PI * 2);
        context.stroke();
        context.setLineDash([]);

        // Subtle inner seal glow
        context.strokeStyle = 'rgba(147, 197, 253, 0.2)';
        context.lineWidth = 1;
        context.beginPath();
        context.arc(0, 0, shieldR - 10, 0, Math.PI * 2);
        context.stroke();
        context.restore();

        // Host CSS interference nodes approaching from outer edges and bouncing back
        const hostCssTags = [
          { label: '* { color: red }', angle: -2.55 },
          { label: 'button { all: unset }', angle: -0.58 },
          { label: '.card { margin: 99px }', angle: 2.52 },
          { label: 'z-index: 1 !important', angle: 0.56 },
        ];

        hostCssTags.forEach((tag, i) => {
          const wave = (chapterProgress * 1.4 + i * 0.25) % 1;
          // Approaches shieldR + 18, then cleanly deflects outward
          const distOffset = wave < 0.5 ? lerp(110, 18, wave * 2) : lerp(18, 125, (wave - 0.5) * 2);
          const r = shieldR + distOffset;
          const tx = cx + Math.cos(tag.angle) * r;
          const ty = cy + Math.sin(tag.angle) * r * 0.72;

          // Deflection spark when touching shield boundary
          if (Math.abs(wave - 0.5) < 0.14) {
            const sparkAlpha = 1 - Math.abs(wave - 0.5) / 0.14;
            const ix = cx + Math.cos(tag.angle) * shieldR;
            const iy = cy + Math.sin(tag.angle) * shieldR * 0.72;
            context.fillStyle = `rgba(96, 165, 250, ${sparkAlpha * 0.75})`;
            context.beginPath();
            context.arc(ix, iy, 5 + sparkAlpha * 6, 0, Math.PI * 2);
            context.fill();
          }

          if (!isCompact || i < 2) {
            context.save();
            context.font = '600 10px ui-monospace, monospace';
            const textW = context.measureText(tag.label).width + 16;
            const bx = Math.max(sitePadX + 10, Math.min(w - sitePadX - textW - 10, tx - textW / 2));
            const by = Math.max(sitePadY + 34, Math.min(h - 36, ty - 11));

            context.fillStyle = 'rgba(239, 68, 68, 0.14)';
            context.strokeStyle = 'rgba(248, 113, 113, 0.42)';
            context.lineWidth = 1;
            context.beginPath();
            context.roundRect(bx, by, textW, 22, 6);
            context.fill();
            context.stroke();

            context.fillStyle = 'rgba(252, 165, 165, 0.92)';
            context.fillText(tag.label, bx + 8, by + 14.5);
            context.restore();
          }
        });
      } else if (chapterIdx === 1) {
        // SCENE 02: BITV 2.0 Kontrast-Engine — Contrast meter & WCAG AAA calibration backdrop
        if (!isCompact) {
          const leftMeterX = sitePadX + 26;
          const rightMeterX = w - sitePadX - 166;
          const meterY = cy - 42;

          // Left contrast readout
          context.save();
          context.fillStyle = 'rgba(16, 185, 129, 0.12)';
          context.strokeStyle = 'rgba(52, 211, 153, 0.38)';
          context.lineWidth = 1;
          context.beginPath();
          context.roundRect(leftMeterX, meterY, 140, 84, 10);
          context.fill();
          context.stroke();

          context.fillStyle = '#6ee7b7';
          context.font = '700 10px ui-monospace, monospace';
          context.fillText('BITV 2.0 · WCAG AAA', leftMeterX + 12, meterY + 22);
          context.fillStyle = '#ffffff';
          context.font = '700 22px system-ui, -apple-system, sans-serif';
          context.fillText('17.74 : 1', leftMeterX + 12, meterY + 50);
          context.fillStyle = 'rgba(255,255,255,0.68)';
          context.font = '500 10px ui-monospace, monospace';
          context.fillText(t.canvas.contrastOk, leftMeterX + 12, meterY + 70);

          // Right keyboard accessibility readout
          context.fillStyle = 'rgba(59, 130, 246, 0.14)';
          context.strokeStyle = 'rgba(96, 165, 250, 0.38)';
          context.beginPath();
          context.roundRect(rightMeterX, meterY, 140, 84, 10);
          context.fill();
          context.stroke();

          context.fillStyle = '#93c5fd';
          context.font = '700 10px ui-monospace, monospace';
          context.fillText(t.canvas.keyboardFocus, rightMeterX + 12, meterY + 22);
          context.fillStyle = '#ffffff';
          context.font = '700 18px system-ui, -apple-system, sans-serif';
          context.fillText('Tab ⇥ 100%', rightMeterX + 12, meterY + 49);
          context.fillStyle = 'rgba(255,255,255,0.68)';
          context.font = '500 10px ui-monospace, monospace';
          context.fillText(t.canvas.autoFixActive, rightMeterX + 12, meterY + 70);
          context.restore();
        }
      } else if (chapterIdx === 2) {
        // SCENE 03: 0 ms Defer & Consent Mode v2 — Script lanes blocked until consent granted
        const granted = chapterProgress >= 0.48;
        const gateX = w * 0.24;
        const lanes = [
          { name: 'gtag.js (Analytics)', y: cy - 58 },
          { name: 'ads_storage (Ads)', y: cy },
          { name: 'pixel.js (Tracking)', y: cy + 58 },
        ];

        context.save();
        // Vertical 0 ms Defer gate line on left side
        if (!isCompact) {
          context.strokeStyle = granted ? 'rgba(52, 211, 153, 0.55)' : 'rgba(245, 158, 11, 0.55)';
          context.lineWidth = 2;
          context.setLineDash([5, 5]);
          context.beginPath();
          context.moveTo(gateX, cy - 86);
          context.lineTo(gateX, cy + 86);
          context.stroke();
          context.setLineDash([]);

          context.fillStyle = granted ? '#6ee7b7' : '#fcd34d';
          context.font = '700 10px ui-monospace, monospace';
          context.fillText(granted ? t.canvas.gateGranted : t.canvas.deferGate, gateX - 42, cy - 96);

          lanes.forEach((lane, idx) => {
            // Left track leading into gate
            context.strokeStyle = 'rgba(255, 255, 255, 0.14)';
            context.lineWidth = 1.5;
            context.beginPath();
            context.moveTo(sitePadX + 20, lane.y);
            context.lineTo(gateX, lane.y);
            context.stroke();

            // Right track from gate toward right edge (dim if blocked, glowing emerald if granted)
            context.strokeStyle = granted ? 'rgba(52, 211, 153, 0.45)' : 'rgba(255, 255, 255, 0.05)';
            context.beginPath();
            context.moveTo(gateX, lane.y);
            context.lineTo(w - sitePadX - 24, lane.y);
            context.stroke();

            // Moving packet dot
            const packetT = granted
              ? ((chapterProgress - 0.48) * 1.9 + idx * 0.22) % 1
              : Math.min(0.92, (chapterProgress / 0.48 + idx * 0.18) % 0.92);
            const dotX = granted
              ? lerp(gateX, w - sitePadX - 30, packetT)
              : lerp(sitePadX + 24, gateX - 8, packetT);

            context.fillStyle = granted ? '#34d399' : '#fbbf24';
            context.beginPath();
            context.arc(dotX, lane.y, 4.5, 0, Math.PI * 2);
            context.fill();

            // Lane label
            context.fillStyle = granted ? 'rgba(167, 243, 208, 0.9)' : 'rgba(255, 255, 255, 0.55)';
            context.font = '600 10px ui-monospace, monospace';
            context.fillText(
              `${lane.name} · ${granted ? t.canvas.active : t.canvas.blocked}`,
              sitePadX + 24,
              lane.y - 8
            );
          });
        }
        context.restore();
      } else {
        // SCENE 04: DSGVO Art. 7 Float-Widerruf — Floating reopen shield button in corner with sonar rings
        const floatX = sitePadX + (isCompact ? 34 : 52);
        const floatY = sitePadY + siteH - (isCompact ? 30 : 38);
        const pulse = (chapterProgress * 2.2) % 1;

        context.save();
        // Expanding sonar rings around the floating cookie shield button
        for (let r = 0; r < 2; r++) {
          const p = (pulse + r * 0.5) % 1;
          const radius = Math.max(1, 18 + p * 34);
          context.strokeStyle = `rgba(96, 165, 250, ${(1 - p) * 0.55})`;
          context.lineWidth = 1.5;
          context.beginPath();
          context.arc(floatX, floatY, radius, 0, Math.PI * 2);
          context.stroke();
        }

        // Floating Cookie Button pill
        const btnW = isCompact ? 136 : 164;
        const btnH = 34;
        context.fillStyle = '#0f172a';
        context.strokeStyle = '#60a5fa';
        context.lineWidth = 1.5;
        context.beginPath();
        context.roundRect(floatX - 18, floatY - btnH / 2, btnW, btnH, 999);
        context.fill();
        context.stroke();

        // Mini shield icon circle
        context.fillStyle = '#3b82f6';
        context.beginPath();
        context.arc(floatX, floatY, 9, 0, Math.PI * 2);
        context.fill();

        context.fillStyle = '#ffffff';
        context.font = '600 11px system-ui, -apple-system, sans-serif';
        context.fillText(t.canvas.floatBtn, floatX + 16, floatY + 4);

        // Annotation arrow/label next to float button
        if (!isCompact) {
          context.fillStyle = '#93c5fd';
          context.font = '600 10px ui-monospace, monospace';
          context.fillText(t.canvas.floatNote, floatX + btnW - 4, floatY + 4);
        }
        context.restore();
      }

      // Center live banner preview card
      let cardScale = 1;
      let cardAlpha = 1;
      let cardTargetX = cx;
      let cardTargetY = cy + Math.sin(combined * Math.PI * 4) * 4;

      if (chapterIdx === 3) {
        // In Scene 04, banner saves & minimizes smoothly toward the Float button, then reopens
        if (chapterProgress > 0.36 && chapterProgress < 0.78) {
          const shrinkT = easeOutCubic((chapterProgress - 0.36) / 0.25);
          cardScale = lerp(1, 0.32, shrinkT);
          cardAlpha = lerp(1, 0.08, shrinkT);
          cardTargetX = lerp(cx, sitePadX + 90, shrinkT);
          cardTargetY = lerp(cy, sitePadY + siteH - 42, shrinkT);
        } else if (chapterProgress >= 0.78) {
          const reopenT = easeOutCubic((chapterProgress - 0.78) / 0.18);
          cardScale = lerp(0.32, 1, reopenT);
          cardAlpha = lerp(0.08, 1, reopenT);
          cardTargetX = lerp(sitePadX + 90, cx, reopenT);
          cardTargetY = lerp(sitePadY + siteH - 42, cy, reopenT);
        }
      }

      const cardW = Math.min(w * (isCompact ? 0.88 : 0.56), 440);
      const pad = isCompact ? 16 : 24;
      const eyebrowYOffset = isCompact ? 24 : 32;
      const titleYOffset = isCompact ? 46 : 58;
      const subtitleStartOffset = isCompact ? 68 : 84;
      const lineStep = isCompact ? 16 : 19;
      const btnH = isCompact ? 32 : 36;

      // Measure wrapped subtitle lines BEFORE computing card height so buttons never overlap text
      context.font = `400 ${isCompact ? 11.5 : 13}px system-ui, -apple-system, sans-serif`;
      const subtitleLines = wrapLines(chapter.subtitle, cardW - pad * 2).slice(0, 3);
      const subtitleEndOffset = subtitleStartOffset + Math.max(1, subtitleLines.length) * lineStep;
      const cardH = Math.max(isCompact ? 178 : 206, subtitleEndOffset + 14 + btnH + pad);

      context.save();
      context.globalAlpha = cardAlpha;
      context.translate(cardTargetX, cardTargetY);
      context.scale(cardScale, cardScale);

      const cardX = -cardW / 2;
      const cardY = -cardH / 2;

      // Soft elevation shadow
      context.shadowColor = 'rgba(0, 0, 0, 0.55)';
      context.shadowBlur = 32;
      context.shadowOffsetY = 14;

      const isLightTheme = chapterIdx === 1;
      context.fillStyle = isLightTheme ? 'rgba(255, 255, 255, 0.98)' : 'rgba(13, 18, 29, 0.95)';
      context.strokeStyle = isLightTheme ? 'rgba(15, 17, 21, 0.16)' : 'rgba(147, 197, 253, 0.3)';
      context.lineWidth = 1.5;
      context.beginPath();
      context.roundRect(cardX, cardY, cardW, cardH, 16);
      context.fill();
      context.shadowBlur = 0;
      context.shadowOffsetY = 0;
      context.stroke();

      const fg = isLightTheme ? '#0f1115' : '#ffffff';
      const muted = isLightTheme ? 'rgba(15, 17, 21, 0.72)' : 'rgba(255, 255, 255, 0.74)';

      // Card eyebrow
      context.fillStyle = isLightTheme ? '#1d4ed8' : '#60a5fa';
      context.font = `600 ${isCompact ? 9.5 : 11}px ui-monospace, monospace`;
      context.fillText(`SCENE ${chapter.code} · ${t.canvas.sceneBadge}`, cardX + pad, cardY + eyebrowYOffset);

      // Card headline
      context.fillStyle = fg;
      context.font = `700 ${isCompact ? 15 : 19}px system-ui, -apple-system, sans-serif`;
      context.fillText(chapter.title, cardX + pad, cardY + titleYOffset);

      // Wrapped multi-line subtitle (no truncation!)
      context.fillStyle = muted;
      context.font = `400 ${isCompact ? 11.5 : 13}px system-ui, -apple-system, sans-serif`;
      subtitleLines.forEach((line, idx) => {
        context.fillText(line, cardX + pad, cardY + subtitleStartOffset + idx * lineStep);
      });

      // Equal-weight action buttons cleanly anchored to bottom of card
      const btnY = cardY + cardH - pad - btnH;
      const btnGap = isCompact ? 8 : 10;
      const btnW = (cardW - pad * 2 - btnGap) / 2;
      const leftBtnX = cardX + pad;
      const rightBtnX = leftBtnX + btnW + btnGap;

      // Reject button
      context.fillStyle = isLightTheme ? '#0f1115' : 'rgba(255, 255, 255, 0.12)';
      context.beginPath();
      context.roundRect(leftBtnX, btnY, btnW, btnH, 9);
      context.fill();

      // Accept button (pulses subtly when granted in Scene 03)
      const acceptPulse = chapterIdx === 2 && chapterProgress >= 0.45 && chapterProgress <= 0.62;
      context.fillStyle = isLightTheme ? '#1d4ed8' : acceptPulse ? '#34d399' : '#ffffff';
      context.beginPath();
      context.roundRect(rightBtnX, btnY, btnW, btnH, 9);
      context.fill();

      // Animated WCAG focus ring in Scene 02
      if (chapterIdx === 1) {
        const focusRight = Math.floor(chapterProgress * 3) % 2 === 1;
        const fx = focusRight ? rightBtnX : leftBtnX;
        context.strokeStyle = '#2563eb';
        context.lineWidth = 2.5;
        context.beginPath();
        context.roundRect(fx - 3, btnY - 3, btnW + 6, btnH + 6, 11);
        context.stroke();
      }

      context.font = `600 ${isCompact ? 10.5 : 12}px system-ui, -apple-system, sans-serif`;
      context.textAlign = 'center';
      context.fillStyle = '#ffffff';
      context.fillText(t.canvas.rejectAll, leftBtnX + btnW / 2, btnY + btnH / 2 + 4);

      context.fillStyle = isLightTheme ? '#ffffff' : '#0b0d12';
      context.fillText(t.canvas.acceptAll, rightBtnX + btnW / 2, btnY + btnH / 2 + 4);
      context.textAlign = 'left';

      context.restore();

      if (isInViewRef.current && !prefersReduced) {
        animId = requestAnimationFrame(drawScene);
      } else {
        activeLoop = false;
      }
    };

    const startLoop = () => {
      if (activeLoop && isInViewRef.current) return;
      activeLoop = true;
      lastTs = performance.now();
      cancelAnimationFrame(animId);
      animId = requestAnimationFrame(drawScene);
    };

    if (!drawnOnce) {
      animId = requestAnimationFrame(drawScene);
    }

    let observer: IntersectionObserver | null = null;
    if (section && typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          if (!entry) return;
          isInViewRef.current = entry.isIntersecting;
          if (entry.isIntersecting) {
            startLoop();
          } else {
            activeLoop = false;
            cancelAnimationFrame(animId);
          }
        },
        { rootMargin: '180px 0px', threshold: 0.01 }
      );
      observer.observe(section);
    } else {
      isInViewRef.current = true;
      startLoop();
    }

    return () => {
      activeLoop = false;
      cancelAnimationFrame(animId);
      observer?.disconnect();
      window.removeEventListener('resize', resize);
    };
  }, [chapters, t.canvas]);

  const jumpToChapter = (idx: number) => {
    progressRef.current = idx / chapters.length + 0.03;
    scrollBoostRef.current = 0;
    setActiveChapter(idx);
  };

  return (
    <section
      ref={sectionRef}
      id="showreel"
      aria-label={t.sectionAria}
      className="scroll-mt-20 relative overflow-hidden bg-[#f0f3f8] px-4 py-12 text-[#090b10] dark:bg-[#090b10] dark:text-white sm:px-8 sm:py-20"
    >
      {/* Subtle Stripe-style GPU-composited aurora backdrop in dark mode */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 hidden overflow-hidden dark:block">
        <div
          className="cs-stripe-orb-a absolute -top-28 left-[-6%] h-[360px] w-[440px] rounded-full blur-3xl will-change-transform"
          style={{
            background:
              'radial-gradient(circle, rgba(37, 99, 235, 0.2) 0%, rgba(56, 189, 248, 0.06) 48%, transparent 74%)',
          }}
        />
        <div
          className="cs-stripe-orb-b absolute -bottom-28 right-[-6%] h-[340px] w-[420px] rounded-full blur-3xl will-change-transform"
          style={{
            background:
              'radial-gradient(circle, rgba(99, 102, 241, 0.16) 0%, rgba(37, 99, 235, 0.06) 50%, transparent 74%)',
          }}
        />
      </div>

      <SectionLines variant="showreel" />

      <div className="relative mx-auto max-w-7xl">
        <div className={`mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end cs-reveal ${revealed ? 'is-revealed' : ''}`}>
          <div>
            <p className="showreel-head-item font-mono text-xs uppercase tracking-[0.18em] text-[#1d4ed8] dark:text-[#93c5fd]">
              {t.eyebrow}
            </p>
            <h2 className="showreel-head-item mt-2 font-display text-2xl font-bold tracking-tight text-[#090b10] dark:text-white sm:text-5xl">
              {t.headline}
            </h2>
          </div>
          <p className="showreel-head-item font-mono text-xs text-[#4b5563] dark:text-white/60 tabular-nums">
            {chapters[activeChapter].time} / 00:16 · 60 FPS
          </p>
        </div>

        {/* Widescreen Cinema Showreel Frame */}
        <div className="[perspective:1200px]">
          <div
            ref={frameRef}
            className={`relative overflow-hidden rounded-3xl border border-[#090b10]/14 bg-[#0b0d12] shadow-[0_28px_80px_-22px_rgba(9,11,16,0.35)] will-change-transform dark:border-white/15 dark:shadow-[0_32px_90px_-20px_rgba(0,0,0,0.85)] cs-reveal ${revealed ? 'is-revealed' : ''}`}
          >
            <div className="relative aspect-[4/4.3] min-h-[340px] w-full sm:aspect-[16/8.2] sm:min-h-[420px]">
              <canvas ref={canvasRef} className="block h-full w-full" aria-hidden="true" />

              {/* Top Overlay Controls */}
              <div className="absolute inset-x-3 top-3 flex items-center justify-between gap-2 sm:inset-x-6 sm:top-6 sm:gap-3">
                <div className="inline-flex min-w-0 max-w-[64%] items-center gap-2 rounded-full border border-white/15 bg-[#090b10]/80 px-3 py-1.5 backdrop-blur-md sm:max-w-none sm:px-3.5">
                  <span className="shrink-0 font-mono text-xs font-semibold text-[#60a5fa]">
                    {chapters[activeChapter].code}
                  </span>
                  <span className="truncate text-xs font-medium text-white/90 sm:text-sm">
                    {chapters[activeChapter].title}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => setIsPlaying((p) => !p)}
                  aria-label={isPlaying ? t.pauseAria : t.playAria}
                  className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border border-white/15 bg-[#090b10]/85 px-3.5 text-xs font-semibold text-white backdrop-blur-md transition-colors hover:bg-white hover:text-[#090b10] sm:h-10 sm:gap-2 sm:px-4"
                >
                  {isPlaying ? (
                    <>
                      <PauseIcon className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{t.pause}</span>
                    </>
                  ) : (
                    <>
                      <PlayIcon className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{t.play}</span>
                    </>
                  )}
                </button>
              </div>

              {/* Bottom Progress Scrub Bar */}
              <div className="absolute inset-x-0 bottom-0 h-1 bg-white/12">
                <div
                  ref={progressFillRef}
                  className="h-full origin-left bg-[#3b82f6]"
                  style={{ transform: 'scaleX(0)' }}
                />
              </div>
            </div>

            {/* Chapter Navigation Strip */}
            <div className="showreel-chapters-grid grid grid-cols-2 border-t border-white/10 bg-[#0d1017] sm:grid-cols-4">
              {chapters.map((ch, idx) => {
                const active = activeChapter === idx;
                return (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => jumpToChapter(idx)}
                    className={`showreel-chapter flex flex-col items-start gap-1 border-white/10 px-4 py-3.5 text-left transition-colors [&:nth-child(odd)]:border-r [&:nth-child(n+3)]:border-t sm:px-6 sm:py-4 sm:[&:nth-child(odd)]:border-r-0 sm:[&:nth-child(n+3)]:border-t-0 sm:border-l sm:first:border-l-0 ${
                      active ? 'bg-white/[0.06]' : 'hover:bg-white/[0.03]'
                    }`}
                  >
                    <span
                      className={`font-mono text-xs font-bold tabular-nums ${
                        active ? 'text-[#60a5fa]' : 'text-white/45'
                      }`}
                    >
                      {ch.code} · {ch.time}
                    </span>
                    <span
                      className={`text-sm font-semibold ${
                        active ? 'text-white' : 'text-white/70'
                      }`}
                    >
                      {ch.title}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
