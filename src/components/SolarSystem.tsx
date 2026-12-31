import { useEffect, useRef } from 'react';
import type { KeyboardEvent, PointerEvent, RefObject } from 'react';
import { Code2, Network, ShieldCheck } from 'lucide-react';
import land from './land.json';

type SolarSystemProps = {
  focus: number;
  paused: boolean;
  onFocusChange: (index: number) => void;
  scrollProgress: RefObject<number>;
};

const domains = [
  { title: 'Réseaux', icon: Network, color: '#78ceff' },
  { title: 'Sécurité', icon: ShieldCheck, color: '#70efd2' },
  { title: 'Code', icon: Code2, color: '#c2b3ff' },
];

const radians = Math.PI / 180;
const tau = Math.PI * 2;
const clampPitch = (pitch: number) => Math.min(1.3, Math.max(-1.3, pitch));
function unit(lon: number, lat: number) {
  const ring = Math.cos(lat * radians);
  return [ring * Math.sin(lon * radians), -Math.sin(lat * radians), ring * Math.cos(lon * radians)];
}

// Natural Earth land mask, sampled at build time. Keep trigonometry out of the paint loop.
const dots = new Float32Array(land.length * 1.5);
for (let i = 0; i < land.length; i += 2) dots.set(unit(land[i], land[i + 1]), i * 1.5);
const cities = [
  [6.1, 45.9],
  [-73.6, 45.5],
  [139.7, 35.7],
  [103.8, 1.3],
  [-46.6, -23.5],
  [18.4, -33.9],
  [-122, 37.7],
  [55.2, 25.2],
  [151, -33],
  [0, 51.5],
  [36, -1],
  [-99, 19],
].map(([x, y]) => unit(x, y));
const routes = [
  [0, 1],
  [9, 4],
  [0, 7],
  [0, 5],
  [1, 6],
  [1, 11],
  [7, 2],
  [5, 4],
  [7, 3],
  [3, 8],
  [6, 2],
  [10, 7],
  [11, 4],
  [9, 10],
].map(([a, b]) => {
  const start = cities[a],
    end = cities[b];
  return Array.from({ length: 55 }, (_, step) => {
    const t = step / 54;
    const point = start.map((n, i) => n + (end[i] - n) * t);
    const scale = (1 + Math.sin(t * Math.PI) * 0.21) / Math.hypot(...point);
    return point.map((n) => n * scale);
  });
});

export function SolarSystem({ focus, paused, onFocusChange, scrollProgress }: SolarSystemProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const target = useRef({ yaw: -0.12, pitch: 0.43, drag: false, x: 0, y: 0 });
  const control = useRef({ focus, paused, wake: () => {} });
  useEffect(() => {
    Object.assign(control.current, { focus, paused });
    control.current.wake();
  }, [focus, paused]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const pref = matchMedia('(prefers-reduced-motion: reduce)');
    let width = 0,
      height = 0,
      radius = 0,
      frame = 0,
      last = 0,
      clock = 0;
    let visible = true,
      yaw = target.current.yaw,
      pitch = target.current.pitch;
    let ocean: CanvasGradient, halo: CanvasGradient;
    let modalOpen = false;
    const schedule = () => {
      if (!frame && visible && !document.hidden && !modalOpen) frame = requestAnimationFrame(paint);
    };
    control.current.wake = schedule;
    const stop = () => {
      cancelAnimationFrame(frame);
      frame = last = 0;
    };
    const resize = () => {
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      if (!width || !height) return;
      const ratio = Math.min(devicePixelRatio, 2);
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, canvas.width / 2, canvas.height / 2);
      radius = Math.min(width * 0.29, height * 0.37);
      ocean = ctx.createRadialGradient(-radius * 0.48, -radius * 0.68, 0, 0, 0, radius * 1.04);
      ocean.addColorStop(0, '#285989');
      ocean.addColorStop(0.7, '#102c51');
      ocean.addColorStop(0.94, '#081832');
      ocean.addColorStop(1, '#549ddd');
      halo = ctx.createRadialGradient(0, 0, radius * 0.98, 0, 0, radius * 1.37);
      halo.addColorStop(0, '#61bdff91');
      halo.addColorStop(0.24, '#308dff38');
      halo.addColorStop(1, '#308dff00');
      schedule();
    };
    const paint = (time: number) => {
      frame = 0;
      if (!visible || !width || !height || document.hidden) return;
      const { paused, focus } = control.current;
      const still = paused || pref.matches;
      const dt = last ? Math.min(time - last, 60) : 16;
      last = time;
      const motion = target.current;
      if (!still) {
        clock += dt / 1000;
        if (!motion.drag) motion.yaw += dt * 0.000061;
      }
      const ease = still ? 1 : 1 - Math.exp(-dt / (motion.drag ? 38 : 160));
      yaw += (motion.yaw - yaw) * ease;
      pitch += (motion.pitch - pitch) * ease;
      const angle = yaw + (still ? 0 : scrollProgress.current * 0.85);
      const c = Math.cos(angle),
        s = Math.sin(angle),
        cp = Math.cos(pitch),
        sp = Math.sin(pitch);
      const accent = domains[focus].color;
      const r = radius;
      ctx.clearRect(-width / 2 - 1, -height / 2 - 1, width + 2, height + 2);
      ctx.fillStyle = halo;
      ctx.fillRect(-width / 2, -height / 2, width, height);
      ctx.fillStyle = '#badcff';
      for (let i = 1; i < 110; i++) {
        const x = (((i * 73) % 113) / 113 - 0.5) * width,
          y = (((i * 43) % 127) / 127 - 0.5) * height;
        ctx.globalAlpha = 0.38 + 0.25 * Math.sin(i + clock);
        ctx.fillRect(x, y, i % 7 ? 1 : 2, i % 7 ? 1 : 2);
      }
      ctx.globalAlpha = 1;
      const orbit = (front: boolean) => {
        for (let i = 0; i < 3; i++) {
          const start = front ? 0 : Math.PI;
          const tilt = [0.34, -0.53, -0.13][i],
            a = r * (1.32 + 0.13 * i),
            b = r * (0.5 + 0.09 * i);
          ctx.beginPath();
          ctx.ellipse(0, 0, a, b, tilt, start, start + Math.PI);
          ctx.lineWidth = i === focus ? 1.4 : 0.85;
          ctx.strokeStyle = domains[i].color + (i === focus ? 'b8' : '61');
          ctx.stroke();
          const phase = (clock * (0.45 + i * 0.08) + i * 2.15 + 0.45) % tau;
          if (phase < Math.PI !== front) continue;
          ctx.save();
          ctx.rotate(tilt);
          ctx.beginPath();
          ctx.ellipse(0, 0, a, b, 0, phase - 0.33, phase);
          ctx.strokeStyle = domains[i].color;
          ctx.lineWidth = 2;
          ctx.stroke();
          const x = a * Math.cos(phase),
            y = b * Math.sin(phase);
          ctx.fillStyle = domains[i].color + '32';
          ctx.beginPath();
          ctx.arc(x, y, 10, 0, tau);
          ctx.fill();
          ctx.fillStyle = '#fff';
          ctx.beginPath();
          ctx.arc(x, y, 3.2, 0, tau);
          ctx.fill();
          ctx.restore();
        }
      };
      orbit(false);
      ctx.fillStyle = ocean;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, tau);
      ctx.fill();
      ctx.strokeStyle = accent;
      ctx.lineWidth = 1.3;
      ctx.stroke();
      ctx.fillStyle = accent;
      const side = Math.max(1.35, r * 0.013);
      ctx.beginPath();
      for (let i = 0; i < dots.length; i += 3) {
        const z = dots[i + 2] * c - dots[i] * s;
        if (z * cp - dots[i + 1] * sp < 0) continue;
        const x = (dots[i] * c + dots[i + 2] * s) * r,
          y = (dots[i + 1] * cp + z * sp) * r;
        ctx.rect(x, y, side, side);
      }
      ctx.fill();
      ctx.strokeStyle = '#d5efffa1';
      ctx.lineWidth = 0.95;
      routes.forEach((route, index) => {
        const position = ((clock * 0.31 + index * 0.329) % 1) * 54;
        let pen = false;
        ctx.beginPath();
        for (let i = 0; i < route.length; i++) {
          const [u, v, w] = route[i],
            z = w * c - u * s,
            x = (u * c + w * s) * r,
            y = (v * cp + z * sp) * r;
          if (z * cp - v * sp < 0 && x * x + y * y < r * r) {
            pen = false;
            continue;
          }
          if (pen) ctx.lineTo(x, y);
          else ctx.moveTo(x, y);
          pen = true;
          if (i === Math.floor(position)) {
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(x - 1.6, y - 1.6, 3.2, 3.2);
          }
        }
        ctx.stroke();
      });
      for (const [u, v, w] of cities) {
        const z = w * c - u * s;
        if (z * cp - v * sp < 0) continue;
        const x = (u * c + w * s) * r,
          y = (v * cp + z * sp) * r;
        ctx.fillStyle = '#baf5ff55';
        ctx.beginPath();
        ctx.arc(x, y, 7, 0, tau);
        ctx.fill();
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.arc(x, y, 2.7, 0, tau);
        ctx.fill();
      }
      orbit(true);
      if (!still) schedule();
    };
    const modalObserver = new MutationObserver(changeModal);
    function changeModal() {
      modalOpen = !!document.querySelector('dialog[open]');
      if (modalOpen) stop();
      else schedule();
    }
    const root = canvas.closest('.portfolio-site');
    if (root) modalObserver.observe(root, { childList: true });
    changeModal();
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);
    const visibility = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      visible ? schedule() : stop();
    });
    visibility.observe(canvas);
    const change = () => {
      stop();
      schedule();
    };
    pref.addEventListener('change', change);
    document.addEventListener('visibilitychange', change);
    resize();
    return () => {
      stop();
      control.current.wake = () => {};
      modalObserver.disconnect();
      resizeObserver.disconnect();
      visibility.disconnect();
      pref.removeEventListener('change', change);
      document.removeEventListener('visibilitychange', change);
    };
  }, [scrollProgress]);

  function down(event: PointerEvent<HTMLCanvasElement>) {
    if (!event.isPrimary || event.button !== 0) return;
    Object.assign(target.current, { drag: true, x: event.clientX, y: event.clientY });
    event.currentTarget.setPointerCapture(event.pointerId);
  }
  function move(event: PointerEvent<HTMLCanvasElement>) {
    const t = target.current;
    if (!t.drag || !event.isPrimary) return;
    t.yaw += (event.clientX - t.x) * 0.009;
    t.pitch = clampPitch(t.pitch + (event.clientY - t.y) * 0.007);
    t.x = event.clientX;
    t.y = event.clientY;
    control.current.wake();
  }
  const up = () => {
    target.current.drag = false;
  };
  function rotate(event: KeyboardEvent<HTMLCanvasElement>) {
    const pose = target.current;
    if (event.key === 'ArrowLeft') pose.yaw -= 0.24;
    else if (event.key === 'ArrowRight') pose.yaw += 0.24;
    else if (event.key === 'ArrowUp') pose.pitch = clampPitch(pose.pitch - 0.15);
    else if (event.key === 'ArrowDown') pose.pitch = clampPitch(pose.pitch + 0.15);
    else if (event.key === 'Home') {
      pose.yaw = -0.12;
      pose.pitch = 0.43;
    } else return;
    event.preventDefault();
    control.current.wake();
  }
  return (
    <div className="solar-stage">
      <canvas
        ref={canvasRef}
        tabIndex={0}
        role="img"
        aria-label="Globe interactif. Les flèches orientent la vue et la touche Début la réinitialise."
        onKeyDown={rotate}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
        onLostPointerCapture={up}
      />
      {domains.map(({ title, icon: Icon }, i) => (
        <button
          key={title}
          className="planet"
          type="button"
          aria-pressed={i === focus}
          onClick={() => onFocusChange(i)}
        >
          <Icon size={16} aria-hidden="true" />
          {title}
        </button>
      ))}
    </div>
  );
}
