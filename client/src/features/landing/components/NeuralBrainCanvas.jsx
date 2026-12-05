import { useEffect, useRef } from 'react';
import { useTheme } from '../../../context/ThemeContext.jsx';
import { createBrainTopology } from './neuralBrainGeometry';

const THEME_PALETTES = {
  dark: {
    coreGlowInner: 'rgba(239, 107, 34, 0.16)',
    coreGlowMid: 'rgba(239, 107, 34, 0.05)',
    coreGlowOuter: 'rgba(16, 24, 32, 0)',
    filamentRGB: '148, 163, 184',
    commissureRGB: '245, 131, 66',
    filamentAlphaBase: 0.12,
    filamentAlphaRange: 0.24,
    nodeRGB: '226, 232, 240',
    activeNodeRGB: '255, 247, 237',
    glowSpriteInner: 'rgba(239, 107, 34, 0.78)',
    glowSpriteMid: 'rgba(245, 131, 66, 0.26)',
    pulseTailRGB: '239, 107, 34',
    pulseHeadRGB: '255, 248, 235',
    particleWarmRGB: '245, 131, 66',
    particleNeutralRGB: '148, 163, 184',
  },
  light: {
    coreGlowInner: 'rgba(251, 146, 60, 0.14)',
    coreGlowMid: 'rgba(254, 215, 170, 0.08)',
    coreGlowOuter: 'rgba(245, 247, 249, 0)',
    filamentRGB: '71, 85, 105',
    commissureRGB: '194, 65, 12',
    filamentAlphaBase: 0.14,
    filamentAlphaRange: 0.28,
    nodeRGB: '51, 65, 80',
    activeNodeRGB: '194, 65, 12',
    glowSpriteInner: 'rgba(239, 107, 34, 0.72)',
    glowSpriteMid: 'rgba(234, 88, 12, 0.22)',
    pulseTailRGB: '217, 88, 20',
    pulseHeadRGB: '239, 107, 34',
    particleWarmRGB: '217, 88, 20',
    particleNeutralRGB: '100, 116, 139',
  },
};

function createGlowSprite(innerColor, midColor) {
  if (typeof document === 'undefined') return null;
  const sprite = document.createElement('canvas');
  sprite.width = 64;
  sprite.height = 64;
  const sctx = sprite.getContext?.('2d');
  if (!sctx) return null;

  const grad = sctx.createRadialGradient(32, 32, 1, 32, 32, 32);
  grad.addColorStop(0, innerColor);
  grad.addColorStop(0.35, midColor);
  grad.addColorStop(1, 'rgba(239, 107, 34, 0)');
  sctx.fillStyle = grad;
  sctx.fillRect(0, 0, 64, 64);
  return sprite;
}

/**
 * High-refresh, zero-dependency 3D Neural Brain Network rendered via perspective-projected
 * HTML5 2D Canvas with cached GPU-friendly glow sprites, responsive resize handling,
 * theme adaptation, visibility/offscreen pause, and prefers-reduced-motion fallback.
 */
export const NeuralBrainCanvas = ({ className = '' }) => {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const redrawRef = useRef(null);
  const { isDark } = useTheme();
  const isDarkRef = useRef(isDark);
  isDarkRef.current = isDark;

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return undefined;

    let ctx = null;
    try {
      ctx = canvas.getContext('2d', { alpha: true });
    } catch {
      ctx = null;
    }
    if (!ctx) return undefined;

    const topology = createBrainTopology();
    const { nodes, edges, signals, particles } = topology;

    const sprites = {
      dark: createGlowSprite(
        THEME_PALETTES.dark.glowSpriteInner,
        THEME_PALETTES.dark.glowSpriteMid
      ),
      light: createGlowSprite(
        THEME_PALETTES.light.glowSpriteInner,
        THEME_PALETTES.light.glowSpriteMid
      ),
    };

    // Pre-allocated typed buffers to avoid per-frame GC allocation
    const nLen = nodes.length;
    const pX = new Float32Array(nLen);
    const pY = new Float32Array(nLen);
    const pZ = new Float32Array(nLen);
    const pScale = new Float32Array(nLen);
    const nodeOrder = new Int32Array(nLen);
    for (let i = 0; i < nLen; i += 1) nodeOrder[i] = i;

    const eLen = edges.length;
    const ctrlX = new Float32Array(eLen);
    const ctrlY = new Float32Array(eLen);
    const edgeDepth = new Float32Array(eLen);
    const edgeOrder = new Int32Array(eLen);
    for (let i = 0; i < eLen; i += 1) edgeOrder[i] = i;

    let width = 560;
    let height = 420;
    let dpr = 1;

    const updateSize = () => {
      const rect = container.getBoundingClientRect();
      const nextW = Math.max(240, Math.round(rect.width || 560));
      const nextH = Math.max(220, Math.round(rect.height || 420));
      dpr = Math.min(window.devicePixelRatio || 1, 2);

      if (nextW !== width || nextH !== height || canvas.width !== Math.round(nextW * dpr)) {
        width = nextW;
        height = nextH;
        canvas.width = Math.round(width * dpr);
        canvas.height = Math.round(height * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
    };

    updateSize();

    let resizeObserver = null;
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(updateSize);
      resizeObserver.observe(container);
    } else {
      window.addEventListener('resize', updateSize);
    }

    const reducedMotion =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let isDocHidden = typeof document !== 'undefined' ? Boolean(document.hidden) : false;
    let isInViewport = true;
    let rafId = null;
    let lastTimestamp = 0;
    let simTime = 0;

    // Seed initial subtle glowing hubs on static/first frame
    nodes.forEach((n, idx) => {
      if (n.region === 'core' || idx % 13 === 0) n.excitation = 0.65;
    });

    const projectPoint = (
      x,
      y,
      z,
      yaw,
      pitch,
      roll,
      breath,
      focal,
      centerX,
      centerY,
      sizeScale
    ) => {
      // Scale organic breathing
      const bx = x * breath;
      const by = y * breath;
      const bz = z * breath;

      // 1. Yaw around Y axis
      const cy = Math.cos(yaw);
      const sy = Math.sin(yaw);
      const x1 = bx * cy - bz * sy;
      const z1 = bx * sy + bz * cy;

      // 2. Pitch around X axis
      const cp = Math.cos(pitch);
      const sp = Math.sin(pitch);
      const y2 = by * cp - z1 * sp;
      const z2 = by * sp + z1 * cp;

      // 3. Roll around Z axis
      const cr = Math.cos(roll);
      const sr = Math.sin(roll);
      const x3 = x1 * cr - y2 * sr;
      const y3 = x1 * sr + y2 * cr;

      const perspective = focal / (focal + z2 * sizeScale);
      return {
        sx: centerX + x3 * sizeScale * perspective,
        sy: centerY - y3 * sizeScale * perspective,
        sz: z2,
        scale: perspective,
      };
    };

    const drawFrame = (elapsedSec, dt) => {
      const palette = isDarkRef.current ? THEME_PALETTES.dark : THEME_PALETTES.light;
      const glowSprite = isDarkRef.current ? sprites.dark : sprites.light;

      ctx.clearRect(0, 0, width, height);

      const centerX = width * 0.5;
      const centerY = height * 0.5;
      const sizeScale = Math.min(width * 0.36, height * 0.46);
      const focal = Math.max(width, height) * 1.5;

      // 3/4 superior anterior-lateral start angle showcasing hemispheres, temporal lobe & cerebellum
      const yaw = -2.42 + elapsedSec * 0.14;
      const pitch = 0.2 + Math.sin(elapsedSec * 0.36) * 0.065;
      const roll = -0.04 + Math.cos(elapsedSec * 0.28) * 0.03;
      const breath = 1 + Math.sin(elapsedSec * 1.15) * 0.015;

      // Subtle atmospheric radial hub glow centered softly behind thalamus
      const bgRadius = sizeScale * 1.45;
      const bgGrad = ctx.createRadialGradient(
        centerX,
        centerY,
        sizeScale * 0.1,
        centerX,
        centerY,
        bgRadius
      );
      bgGrad.addColorStop(0, palette.coreGlowInner);
      bgGrad.addColorStop(0.55, palette.coreGlowMid);
      bgGrad.addColorStop(1, palette.coreGlowOuter);
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, width, height);

      // Update signal travel & node illumination decay
      if (dt > 0) {
        for (let i = 0; i < nLen; i += 1) {
          if (nodes[i].excitation > 0.005) {
            nodes[i].excitation *= Math.exp(-dt * 2.5);
          } else {
            nodes[i].excitation = 0;
          }
        }

        for (let s = 0; s < signals.length; s += 1) {
          const sig = signals[s];
          sig.progress += sig.speed * dt;
          if (sig.progress >= 1) {
            const currentEdge = edges[sig.edgeIdx];
            const arrivedNodeIdx = sig.direction > 0 ? currentEdge.b : currentEdge.a;
            const arrivedNode = nodes[arrivedNodeIdx];
            arrivedNode.excitation = 1;

            const choices = arrivedNode.outEdges;
            if (choices.length > 0) {
              const nextEdgeIdx = choices[(s + Math.floor(elapsedSec * 17)) % choices.length];
              const nextEdge = edges[nextEdgeIdx];
              sig.edgeIdx = nextEdgeIdx;
              sig.direction = nextEdge.a === arrivedNodeIdx ? 1 : -1;
            }
            sig.progress %= 1;
          }
        }
      }

      // Project all nodes & edge control points
      for (let i = 0; i < nLen; i += 1) {
        const node = nodes[i];
        const pt = projectPoint(
          node.x,
          node.y,
          node.z,
          yaw,
          pitch,
          roll,
          breath,
          focal,
          centerX,
          centerY,
          sizeScale
        );
        pX[i] = pt.sx;
        pY[i] = pt.sy;
        pZ[i] = pt.sz;
        pScale[i] = pt.scale;
      }

      for (let i = 0; i < eLen; i += 1) {
        const edge = edges[i];
        const c = projectPoint(
          edge.cx,
          edge.cy,
          edge.cz,
          yaw,
          pitch,
          roll,
          breath,
          focal,
          centerX,
          centerY,
          sizeScale
        );
        ctrlX[i] = c.sx;
        ctrlY[i] = c.sy;
        edgeDepth[i] = (pZ[edge.a] + pZ[edge.b]) * 0.5;
      }

      // Depth-sort edges & nodes (far to near)
      edgeOrder.sort((ia, ib) => edgeDepth[ib] - edgeDepth[ia]);
      nodeOrder.sort((ia, ib) => pZ[ib] - pZ[ia]);

      // 1. Render curved axon filaments
      ctx.lineCap = 'round';
      for (let k = 0; k < eLen; k += 1) {
        const eIdx = edgeOrder[k];
        const edge = edges[eIdx];
        const depthNorm = Math.max(0, Math.min(1, (1.25 - edgeDepth[eIdx]) / 2.5));
        const boost = Math.max(nodes[edge.a].excitation, nodes[edge.b].excitation) * 0.25;
        const alpha = palette.filamentAlphaBase + depthNorm * palette.filamentAlphaRange + boost;

        ctx.strokeStyle =
          edge.kind === 'commissure' || edge.kind === 'core'
            ? `rgba(${palette.commissureRGB}, ${Math.min(0.62, alpha * 1.35).toFixed(3)})`
            : `rgba(${palette.filamentRGB}, ${Math.min(0.58, alpha).toFixed(3)})`;
        ctx.lineWidth = edge.kind === 'commissure' ? 1.15 : 0.72 + depthNorm * 0.55;

        ctx.beginPath();
        ctx.moveTo(pX[edge.a], pY[edge.a]);
        ctx.quadraticCurveTo(ctrlX[eIdx], ctrlY[eIdx], pX[edge.b], pY[edge.b]);
        ctx.stroke();
      }

      // 2. Render traveling electrical action potential arcs & synapse heads
      for (let s = 0; s < signals.length; s += 1) {
        const sig = signals[s];
        const edge = edges[sig.edgeIdx];
        const x0 = sig.direction > 0 ? pX[edge.a] : pX[edge.b];
        const y0 = sig.direction > 0 ? pY[edge.a] : pY[edge.b];
        const x2 = sig.direction > 0 ? pX[edge.b] : pX[edge.a];
        const y2 = sig.direction > 0 ? pY[edge.b] : pY[edge.a];
        const cx = ctrlX[sig.edgeIdx];
        const cy = ctrlY[sig.edgeIdx];

        const tHead = sig.progress;
        const tTail = Math.max(0, tHead - 0.18);
        const depthNorm = Math.max(0.25, Math.min(1, (1.3 - edgeDepth[sig.edgeIdx]) / 2.4));

        // Sample quadratic bezier tail segment smoothly
        const steps = 4;
        ctx.beginPath();
        for (let st = 0; st <= steps; st += 1) {
          const t = tTail + ((tHead - tTail) * st) / steps;
          const inv = 1 - t;
          const bx = inv * inv * x0 + 2 * inv * t * cx + t * t * x2;
          const by = inv * inv * y0 + 2 * inv * t * cy + t * t * y2;
          if (st === 0) ctx.moveTo(bx, by);
          else ctx.lineTo(bx, by);
        }
        ctx.strokeStyle = `rgba(${palette.pulseTailRGB}, ${(0.72 * depthNorm).toFixed(3)})`;
        ctx.lineWidth = 1.65 * depthNorm;
        ctx.stroke();

        // Glowing synapse pulse head
        const invH = 1 - tHead;
        const hx = invH * invH * x0 + 2 * invH * tHead * cx + tHead * tHead * x2;
        const hy = invH * invH * y0 + 2 * invH * tHead * cy + tHead * tHead * y2;

        if (glowSprite) {
          const glowSize = 18 * depthNorm;
          ctx.drawImage(glowSprite, hx - glowSize * 0.5, hy - glowSize * 0.5, glowSize, glowSize);
        }

        ctx.fillStyle = `rgba(${palette.pulseHeadRGB}, ${(0.95 * depthNorm).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(hx, hy, 1.8 * depthNorm, 0, Math.PI * 2);
        ctx.fill();
      }

      // 3. Render depth-sorted cortical & core neural nodes
      for (let k = 0; k < nLen; k += 1) {
        const nIdx = nodeOrder[k];
        const node = nodes[nIdx];
        const sx = pX[nIdx];
        const sy = pY[nIdx];
        const depthNorm = Math.max(0, Math.min(1, (1.25 - pZ[nIdx]) / 2.5));
        const pulse = 0.5 + 0.5 * Math.sin(elapsedSec * 2.1 + node.phase);
        const excite = node.excitation;

        const baseRadius = (1.35 + depthNorm * 1.45) * node.radiusBias * pScale[nIdx];
        const finalRadius = baseRadius + excite * 1.45;

        if ((excite > 0.12 || node.region === 'core') && glowSprite) {
          const spriteSize = (15 + excite * 19) * (0.65 + depthNorm * 0.5);
          ctx.globalAlpha = Math.min(0.95, 0.25 + excite * 0.72);
          ctx.drawImage(
            glowSprite,
            sx - spriteSize * 0.5,
            sy - spriteSize * 0.5,
            spriteSize,
            spriteSize
          );
          ctx.globalAlpha = 1;
        }

        const fillAlpha = 0.38 + depthNorm * 0.52 + pulse * 0.08;
        ctx.fillStyle =
          excite > 0.25 || node.region === 'core'
            ? `rgba(${palette.activeNodeRGB}, ${Math.min(1, fillAlpha + excite * 0.4).toFixed(3)})`
            : `rgba(${palette.nodeRGB}, ${Math.min(0.92, fillAlpha).toFixed(3)})`;

        ctx.beginPath();
        ctx.arc(sx, sy, finalRadius, 0, Math.PI * 2);
        ctx.fill();
      }

      // 4. Render delicate organic surrounding particles
      for (let p = 0; p < particles.length; p += 1) {
        const pt = particles[p];
        const dx = pt.baseX + Math.sin(elapsedSec * pt.driftSpeed + pt.driftPhase) * 0.07;
        const dy = pt.baseY + Math.cos(elapsedSec * pt.driftSpeed * 0.8 + pt.driftPhase) * 0.06;
        const dz = pt.baseZ + Math.sin(elapsedSec * pt.driftSpeed * 0.65 - pt.driftPhase) * 0.07;

        const proj = projectPoint(
          dx,
          dy,
          dz,
          yaw * 0.72,
          pitch,
          roll,
          1,
          focal,
          centerX,
          centerY,
          sizeScale
        );
        const depthAlpha = Math.max(0.12, Math.min(0.62, (1.5 - proj.sz) / 3));

        ctx.fillStyle = pt.warm
          ? `rgba(${palette.particleWarmRGB}, ${depthAlpha.toFixed(3)})`
          : `rgba(${palette.particleNeutralRGB}, ${(depthAlpha * 0.75).toFixed(3)})`;

        ctx.beginPath();
        ctx.arc(proj.sx, proj.sy, pt.size * proj.scale, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const stopLoop = () => {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      lastTimestamp = 0;
    };

    const startLoop = () => {
      if (reducedMotion || isDocHidden || !isInViewport || rafId !== null) {
        if (reducedMotion) drawFrame(0, 0);
        return;
      }

      const tick = now => {
        if (isDocHidden || !isInViewport) {
          rafId = null;
          lastTimestamp = 0;
          return;
        }
        const dt = lastTimestamp ? Math.min(0.05, (now - lastTimestamp) / 1000) : 0.016;
        lastTimestamp = now;
        simTime += dt;
        drawFrame(simTime, dt);
        rafId = requestAnimationFrame(tick);
      };

      rafId = requestAnimationFrame(tick);
    };

    // Draw initial frame synchronously so SSR/JSDOM/first paint is populated cleanly
    redrawRef.current = () => drawFrame(simTime, 0);
    drawFrame(0, 0);
    if (!reducedMotion) startLoop();

    const handleVisibilityChange = () => {
      isDocHidden = Boolean(document.hidden);
      if (isDocHidden) stopLoop();
      else startLoop();
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    let observer = null;
    if (typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver(
        entries => {
          const entry = entries[0];
          isInViewport = Boolean(entry?.isIntersecting);
          if (isInViewport) startLoop();
          else stopLoop();
        },
        { threshold: 0.02 }
      );
      observer.observe(container);
    }

    return () => {
      redrawRef.current = null;
      stopLoop();
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      observer?.disconnect();
      resizeObserver?.disconnect();
      if (!resizeObserver) window.removeEventListener('resize', updateSize);
    };
  }, []);

  // Re-render immediate frame cleanly if theme flips while static under reduced motion
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.dataset.themeMode = isDark ? 'dark' : 'light';
    redrawRef.current?.();
  }, [isDark]);

  return (
    <div
      ref={containerRef}
      data-testid="neural-brain-network"
      role="img"
      aria-label="Animated 3D human neural brain network representing interconnected EngineerOS workflows"
      className={`relative w-full h-full flex items-center justify-center select-none ${className}`}
    >
      <canvas ref={canvasRef} className="w-full h-full block" />
    </div>
  );
};
