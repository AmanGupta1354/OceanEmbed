import {
  HERO_SCROLL_FRACTION,
  PARTICLE_COLORS,
  PARTICLE_COUNT,
  PARTICLE_CURL_GAIN,
  PARTICLE_CURL_SCALE,
  PARTICLE_CURL_SPEED,
  PARTICLE_DAMPING,
  PARTICLE_DISPERSE_MAX,
  PARTICLE_DISPERSE_MIN,
  PARTICLE_FONT_PX,
  PARTICLE_GRID_H,
  PARTICLE_GRID_W,
  PARTICLE_MAX_WIDTH_PX,
  PARTICLE_REPEL_FORCE,
  PARTICLE_REPEL_RADIUS,
  PARTICLE_SIZE_PX,
  PARTICLE_SPRING,
  PARTICLE_TEXT,
  PARTICLE_WIDTH_RATIO,
} from '../../lib/constants.js';
import { clamp, mulberry32, noise3 } from '../../lib/noise.js';

const TEXT_CANVAS_W = 1800;
const TEXT_CANVAS_H = 360;
const MAX_DT = 1 / 30;
const CURL_EPS = 0.35;

function rasteriseText(rand) {
  const c = document.createElement('canvas');
  c.width = TEXT_CANVAS_W;
  c.height = TEXT_CANVAS_H;
  const g = c.getContext('2d', { willReadFrequently: true });
  g.fillStyle = '#fff';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.font = `600 ${PARTICLE_FONT_PX}px "IBM Plex Sans", sans-serif`;
  g.fillText(PARTICLE_TEXT, TEXT_CANVAS_W / 2, TEXT_CANVAS_H / 2);
  const width = g.measureText(PARTICLE_TEXT).width;
  const data = g.getImageData(0, 0, TEXT_CANVAS_W, TEXT_CANVAS_H).data;
  const lit = [];
  for (let y = 0; y < TEXT_CANVAS_H; y += 1) {
    for (let x = 0; x < TEXT_CANVAS_W; x += 1) {
      if (data[(y * TEXT_CANVAS_W + x) * 4 + 3] > 128) lit.push(x, y);
    }
  }
  const total = lit.length / 2;
  const pts = new Float32Array(PARTICLE_COUNT * 2);
  for (let i = 0; i < PARTICLE_COUNT; i += 1) {
    const k = Math.floor(rand() * total) * 2;
    pts[i * 2] = lit[k] - TEXT_CANVAS_W / 2 + (rand() - 0.5);
    pts[i * 2 + 1] = -(lit[k + 1] - TEXT_CANVAS_H / 2) + (rand() - 0.5);
  }
  return { pts, width };
}

export function startParticles(THREE, host, { animate }) {
  const renderer = new THREE.WebGLRenderer({ antialias: false, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.domElement.setAttribute('aria-hidden', 'true');
  renderer.domElement.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;';
  host.appendChild(renderer.domElement);
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, -10, 10);

  const rand = mulberry32(1993);
  const { pts, width: textWidth } = rasteriseText(rand);
  const n = PARTICLE_COUNT;
  const home = new Float32Array(n * 2);
  const pos = new Float32Array(n * 2);
  const vel = new Float32Array(n * 2);
  const disperse = new Float32Array(n * 2);
  const positions = new Float32Array(n * 3);
  const colors = new Float32Array(n * 3);
  const palette = PARTICLE_COLORS.map((h) => new THREE.Color(h));
  for (let i = 0; i < n; i += 1) {
    const ang = rand() * Math.PI * 2;
    const dist = PARTICLE_DISPERSE_MIN + rand() * (PARTICLE_DISPERSE_MAX - PARTICLE_DISPERSE_MIN);
    disperse[i * 2] = Math.cos(ang) * dist;
    disperse[i * 2 + 1] = Math.sin(ang) * dist;
    const col = palette[Math.floor(rand() * palette.length)];
    colors[i * 3] = col.r;
    colors[i * 3 + 1] = col.g;
    colors[i * 3 + 2] = col.b;
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  const material = new THREE.PointsMaterial({ size: PARTICLE_SIZE_PX, vertexColors: true, transparent: true, depthWrite: false, sizeAttenuation: false });
  const points = new THREE.Points(geometry, material);
  points.frustumCulled = false;
  scene.add(points);

  let w = 1;
  let h = 1;
  const mouse = { x: -1e5, y: -1e5 };
  let scrollP = 0;
  let visible = true;
  let raf = 0;
  let last = performance.now();
  const gridW = PARTICLE_GRID_W;
  const gridH = PARTICLE_GRID_H;
  const curl = new Float32Array(gridW * gridH * 2);

  const layout = () => {
    w = host.clientWidth || 1;
    h = host.clientHeight || 1;
    renderer.setSize(w, h, false);
    camera.left = -w / 2;
    camera.right = w / 2;
    camera.top = h / 2;
    camera.bottom = -h / 2;
    camera.updateProjectionMatrix();
    const scale = Math.min(PARTICLE_MAX_WIDTH_PX, w * PARTICLE_WIDTH_RATIO) / textWidth;
    const yShift = h * 0.06;
    for (let i = 0; i < n; i += 1) {
      home[i * 2] = pts[i * 2] * scale;
      home[i * 2 + 1] = pts[i * 2 + 1] * scale + yShift;
      if (!animate || pos[i * 2] === 0) {
        pos[i * 2] = home[i * 2];
        pos[i * 2 + 1] = home[i * 2 + 1];
      }
    }
  };

  const updateCurl = (t) => {
    for (let gy = 0; gy < gridH; gy += 1) {
      for (let gx = 0; gx < gridW; gx += 1) {
        const x = ((gx / (gridW - 1)) - 0.5) * w;
        const y = ((gy / (gridH - 1)) - 0.5) * h;
        const s = PARTICLE_CURL_SCALE;
        const f = (px, py) => noise3(px / s, py / s, t * PARTICLE_CURL_SPEED, 5);
        const dx = (f(x + CURL_EPS * s * 0.1, y) - f(x - CURL_EPS * s * 0.1, y)) / (CURL_EPS * 0.2);
        const dy = (f(x, y + CURL_EPS * s * 0.1) - f(x, y - CURL_EPS * s * 0.1)) / (CURL_EPS * 0.2);
        const k = (gy * gridW + gx) * 2;
        curl[k] = dy;
        curl[k + 1] = -dx;
      }
    }
  };

  const write = () => {
    for (let i = 0; i < n; i += 1) {
      positions[i * 3] = pos[i * 2];
      positions[i * 3 + 1] = pos[i * 2 + 1];
    }
    geometry.attributes.position.needsUpdate = true;
    material.opacity = 1 - 0.85 * scrollP;
    renderer.render(scene, camera);
  };

  const step = (now) => {
    const dt = Math.min(MAX_DT, (now - last) / 1000);
    last = now;
    if (visible && animate) {
      updateCurl(now / 1000);
      const r2 = PARTICLE_REPEL_RADIUS * PARTICLE_REPEL_RADIUS;
      for (let i = 0; i < n; i += 1) {
        const x = pos[i * 2];
        const y = pos[i * 2 + 1];
        const tx = home[i * 2] + disperse[i * 2] * scrollP;
        const ty = home[i * 2 + 1] + disperse[i * 2 + 1] * scrollP;
        let ax = (tx - x) * PARTICLE_SPRING - vel[i * 2] * PARTICLE_DAMPING;
        let ay = (ty - y) * PARTICLE_SPRING - vel[i * 2 + 1] * PARTICLE_DAMPING;
        const gx = clamp(((x / w + 0.5) * (gridW - 1)), 0, gridW - 1.001);
        const gy = clamp(((y / h + 0.5) * (gridH - 1)), 0, gridH - 1.001);
        const ix = Math.floor(gx);
        const iy = Math.floor(gy);
        const fx = gx - ix;
        const fy = gy - iy;
        const at = (cx, cy, c) => curl[(cy * gridW + cx) * 2 + c];
        const cxv = (at(ix, iy, 0) * (1 - fx) + at(ix + 1, iy, 0) * fx) * (1 - fy) + (at(ix, iy + 1, 0) * (1 - fx) + at(ix + 1, iy + 1, 0) * fx) * fy;
        const cyv = (at(ix, iy, 1) * (1 - fx) + at(ix + 1, iy, 1) * fx) * (1 - fy) + (at(ix, iy + 1, 1) * (1 - fx) + at(ix + 1, iy + 1, 1) * fx) * fy;
        ax += cxv * PARTICLE_CURL_GAIN;
        ay += cyv * PARTICLE_CURL_GAIN;
        const mx = x - mouse.x;
        const my = y - mouse.y;
        const d2 = mx * mx + my * my;
        if (d2 < r2) {
          const d = Math.sqrt(d2) + 0.001;
          const f = (1 - d / PARTICLE_REPEL_RADIUS) * PARTICLE_REPEL_FORCE;
          ax += (mx / d) * f;
          ay += (my / d) * f;
        }
        vel[i * 2] += ax * dt;
        vel[i * 2 + 1] += ay * dt;
        pos[i * 2] += vel[i * 2] * dt;
        pos[i * 2 + 1] += vel[i * 2 + 1] * dt;
      }
      write();
    }
    raf = requestAnimationFrame(step);
  };

  const onMove = (e) => {
    const rect = host.getBoundingClientRect();
    mouse.x = e.clientX - rect.left - w / 2;
    mouse.y = -(e.clientY - rect.top - h / 2);
  };
  const onLeave = () => {
    mouse.x = -1e5;
    mouse.y = -1e5;
  };
  const onScroll = () => {
    scrollP = clamp(window.scrollY / (host.clientHeight * HERO_SCROLL_FRACTION), 0, 1);
  };
  const ro = new ResizeObserver(() => {
    layout();
    if (!animate) write();
  });
  const io = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
  });
  ro.observe(host);
  io.observe(host);
  layout();
  write();
  if (animate) {
    window.addEventListener('pointermove', onMove);
    document.addEventListener('pointerleave', onLeave);
    window.addEventListener('scroll', onScroll, { passive: true });
    raf = requestAnimationFrame(step);
  }
  return () => {
    cancelAnimationFrame(raf);
    ro.disconnect();
    io.disconnect();
    window.removeEventListener('pointermove', onMove);
    document.removeEventListener('pointerleave', onLeave);
    window.removeEventListener('scroll', onScroll);
    geometry.dispose();
    material.dispose();
    renderer.dispose();
    renderer.domElement.remove();
  };
}
