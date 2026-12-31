import { useEffect, useRef } from 'react';
import type { CSSProperties, KeyboardEvent, PointerEvent, RefObject } from 'react';

type SolarSystemProps = {
  focus: number;
  onFocusChange: (index: number) => void;
  scrollProgress: RefObject<number>;
};

const domains = [
  { label: 'RÉSEAUX', name: 'Réseaux', color: '#82c4ff', phase: -0.5, radius: 0.73, inclination: -0.14 },
  { label: 'CYBER', name: 'Cybersécurité', color: '#77d5fa', phase: 2.45, radius: 0.90, inclination: 0.24 },
  { label: 'CODE', name: 'Développement', color: '#b7caff', phase: 4.12, radius: 1.08, inclination: -0.24 },
];

type Point3 = { x: number; y: number; z: number };
type Projected = { x: number; y: number; depth: number; scale: number };
type Label = { x: number; y: number; width: number; height: number };
const tau = Math.PI * 2;
const clamp = (n: number, min: number, max: number) => Math.max(min, Math.min(max, n));

function orbitPoint(radius: number, angle: number, inclination: number): Point3 {
  const x = Math.cos(angle) * radius;
  const plane = Math.sin(angle) * radius;
  return { x, y: plane * Math.sin(inclination), z: plane * Math.cos(inclination) };
}

/** Keep interactive labels clear of the star and of one another while still
 * tethering them visually to the real 3D orbital positions. */
function placeLabels(points: Projected[], dimensions: { width: number; height: number }[], cx: number, cy: number, w: number, h: number, core: number): Label[] {
  const labels = points.map((point, index) => {
    const { width, height } = dimensions[index];
    const angle = Math.atan2(point.y - cy, point.x - cx);
    const minDistance = core + Math.hypot(width / 2, height / 2) + 10;
    const distance = Math.max(minDistance, Math.hypot(point.x - cx, point.y - cy) + 12);
    return { x: cx + Math.cos(angle) * distance, y: cy + Math.sin(angle) * distance, width, height };
  });

  const constrain = (label: Label) => {
    label.x = clamp(label.x, label.width / 2 + 5, w - label.width / 2 - 5);
    label.y = clamp(label.y, label.height / 2 + 5, h - label.height / 2 - 5);
  };
  const clearsCore = (label: Label) => Math.abs(label.x - cx) >= core + label.width / 2 + 6
    || Math.abs(label.y - cy) >= core + label.height / 2 + 6;
  const overlaps = (a: Label, b: Label) => Math.abs(a.x - b.x) < (a.width + b.width) / 2 + 8
    && Math.abs(a.y - b.y) < (a.height + b.height) / 2 + 8;
  const clearCore = (label: Label) => {
    if (clearsCore(label)) return;
    const dx = core + label.width / 2 + 6;
    const dy = core + label.height / 2 + 6;
    const options = [
      { x: cx - dx, y: label.y }, { x: cx + dx, y: label.y },
      { x: label.x, y: cy - dy }, { x: label.x, y: cy + dy },
    ].map((candidate) => ({ ...label, ...candidate }));
    options.forEach(constrain);
    const valid = options.filter(clearsCore).sort((a, b) => Math.hypot(a.x - label.x, a.y - label.y) - Math.hypot(b.x - label.x, b.y - label.y));
    if (valid[0]) { label.x = valid[0].x; label.y = valid[0].y; }
  };

  for (let iteration = 0; iteration < 8; iteration++) {
    labels.forEach((label) => { constrain(label); clearCore(label); });
    for (let a = 0; a < labels.length; a++) {
      for (let b = a + 1; b < labels.length; b++) {
        const first = labels[a], second = labels[b];
        if (!overlaps(first, second)) continue;
        const overlapX = (first.width + second.width) / 2 + 8 - Math.abs(first.x - second.x);
        const overlapY = (first.height + second.height) / 2 + 9 - Math.abs(first.y - second.y);
        if (overlapX < overlapY) {
          const side = first.x <= second.x ? -1 : 1;
          first.x += side * overlapX / 2; second.x -= side * overlapX / 2;
        } else {
          const side = first.y <= second.y ? -1 : 1;
          first.y += side * overlapY / 2; second.y -= side * overlapY / 2;
        }
      }
    }
  }
  labels.forEach((label) => { constrain(label); clearCore(label); });

  // On narrow stages where geometry would cause too much overlap, use three
  // fixed positions on the perimeter. The actual luminous satellites remain
  // in motion, tethered to the labels.
  if (w < 340 || labels.some((label, index) => !clearsCore(label) || labels.some((other, otherIndex) => otherIndex > index && overlaps(label, other)))) {
    labels[0].x = labels[0].width / 2 + 7;
    labels[0].y = labels[0].height / 2 + 6;
    labels[1].x = w - labels[1].width / 2 - 7;
    labels[1].y = labels[1].height / 2 + 6;
    labels[2].x = cx;
    labels[2].y = h - labels[2].height / 2 - 6;
  }
  return labels;
}

export function SolarSystem({ focus, onFocusChange, scrollProgress }: SolarSystemProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const coreRef = useRef<HTMLButtonElement>(null);
  const cardRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const focusRef = useRef(focus);
  const wakeRef = useRef<() => void>(() => {});
  const camera = useRef({ yaw: 0, pitch: 0, targetYaw: 0, targetPitch: 0, dragging: false, lastX: 0, lastY: 0 });

  useEffect(() => { focusRef.current = focus; wakeRef.current(); }, [focus]);

  useEffect(() => {
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    const context = canvas?.getContext('2d');
    if (!stage || !canvas || !context) return;

    let width = 0, height = 0, frame = 0, lastFrame = 0, elapsed = 0;
    let pixelRatio = 0;
    let sceneProgress = 0;
    let selectionSpread = 0;
    const selectionWeights: number[] = domains.map((_, index) => index === focusRef.current ? 1 : 0);
    let visible = true;
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    let reduced = preference.matches;
    let dimensions = domains.map(() => ({ width: 90, height: 46 }));
    let coreRadius = 56;
    let disposed = false;

    const wake = () => {
      if (!frame && !disposed && visible && !document.hidden) frame = requestAnimationFrame(render);
    };
    wakeRef.current = wake;
    const stop = () => { cancelAnimationFrame(frame); frame = 0; lastFrame = 0; };

    const resize = () => {
      width = stage.clientWidth;
      height = stage.clientHeight;
      const ratio = Math.min(window.devicePixelRatio || 1, 1.25);
      const pixelWidth = Math.max(1, Math.round(width * ratio));
      const pixelHeight = Math.max(1, Math.round(height * ratio));
      if (canvas.width !== pixelWidth || canvas.height !== pixelHeight || pixelRatio !== ratio) {
        canvas.width = pixelWidth; canvas.height = pixelHeight; pixelRatio = ratio;
        context.setTransform(ratio, 0, 0, ratio, 0, 0);
      }
      dimensions = domains.map((_, index) => ({ width: cardRefs.current[index]?.offsetWidth || 90, height: cardRefs.current[index]?.offsetHeight || 46 }));
      coreRadius = (coreRef.current?.offsetWidth || 112) / 2;
      wake();
    };

    const render = (now: number) => {
      frame = 0;
      if (!visible || document.hidden || disposed || !width || !height) return;
      if (!reduced && lastFrame && now - lastFrame < 31) { wake(); return; }
      const dt = lastFrame ? Math.min(100, now - lastFrame) : 33;
      lastFrame = now;
      if (!reduced) elapsed += dt / 1000;
      const pose = camera.current;
      const ease = reduced ? 1 : 1 - Math.exp(-dt / 125);
      const smooth = (current: number, target: number) => Math.abs(current - target) < 0.0007 ? target : current + (target - current) * ease;
      pose.yaw = smooth(pose.yaw, pose.targetYaw);
      pose.pitch = smooth(pose.pitch, pose.targetPitch);
      const goal = reduced ? 0 : scrollProgress.current || 0;
      sceneProgress = smooth(sceneProgress, goal);
      selectionSpread = smooth(selectionSpread, focusRef.current - 1);
      selectionWeights.forEach((weight, i) => { selectionWeights[i] = smooth(weight, i === focusRef.current ? 1 : 0); });

      const cx = width / 2;
      const cy = height * 0.5;
      const radius = Math.min(width * 0.33, height * 0.36, 185) * (1 + sceneProgress * 0.12);
      const yaw = -0.31 + sceneProgress * 2.25 + pose.yaw + selectionSpread * 0.12;
      const pitch = -0.60 - Math.sin(sceneProgress * Math.PI) * 0.39 + pose.pitch;
      const distance = 580;
      const cosYaw = Math.cos(yaw), sinYaw = Math.sin(yaw), cosPitch = Math.cos(pitch), sinPitch = Math.sin(pitch);
      const accent = domains[focusRef.current].color;
      const project = (point: Point3): Projected => {
        const x = point.x * cosYaw + point.z * sinYaw;
        const z = -point.x * sinYaw + point.z * cosYaw;
        const y = point.y * cosPitch - z * sinPitch;
        const depth = point.y * sinPitch + z * cosPitch;
        const scale = distance / (distance - depth);
        return { x: cx + x * scale, y: cy + y * scale, depth, scale };
      };
      const orbitRadius = (index: number) => radius * domains[index].radius * (1 + 0.045 * selectionWeights[index]);
      const phase = (index: number) => domains[index].phase + sceneProgress * 1.25;
      const satellitePhase = (index: number) => phase(index) + elapsed * (0.30 + index * 0.06);
      const points = domains.map((domain, i) => project(orbitPoint(orbitRadius(i), phase(i), domain.inclination)));
      const labels = placeLabels(points, dimensions, cx, cy, width, height, coreRadius * (1 + sceneProgress * 0.09));

      context.clearRect(0, 0, width, height);
      const atmosphere = context.createRadialGradient(cx, cy, 5, cx, cy, radius * 2.05);
      atmosphere.addColorStop(0, accent + '45');
      atmosphere.addColorStop(0.35, accent + '17');
      atmosphere.addColorStop(1, accent + '00');
      context.fillStyle = atmosphere;
      context.fillRect(0, 0, width, height);

      // Deterministic dust field; depth changes with the scene, without timers or assets.
      for (let i = 0; i < 26; i++) {
        const angle = i * 2.399963;
        const r = radius * (0.42 + ((i * 13) % 29) / 17);
        const point = project({ x: Math.cos(angle) * r, y: Math.sin(i * 1.7) * radius * 0.44, z: Math.sin(angle) * r });
        if (point.x < 0 || point.x > width || point.y < 0 || point.y > height) continue;
        context.fillStyle = i % 5 === 0 ? accent + '75' : '#cce0ff30';
        context.beginPath();
        context.arc(point.x, point.y, i % 5 === 0 ? 1.3 : 0.75, 0, tau);
        context.fill();
      }

      // Each ring is drawn on both sides of the perspective plane. The bright
      // satellite and its moving trail make the selected orbit easy to follow.
      const segments = 48;
      const ringPoints = domains.map((domain, index) => Array.from({length:segments+1}, (_, step) => project(orbitPoint(orbitRadius(index), step*tau/segments, domain.inclination))));
      const drawRing = (index: number, front: boolean) => {
        const domain = domains[index], selected = index === focusRef.current;
        let drawing = false;
        context.beginPath();
        for (let step = 0; step < segments; step++) {
          const a = ringPoints[index][step];
          const b = ringPoints[index][step + 1];
          if (((a.depth + b.depth) / 2 >= 0) !== front) { drawing = false; continue; }
          if (!drawing) context.moveTo(a.x, a.y);
          context.lineTo(b.x, b.y);
          drawing = true;
        }
        context.lineWidth = selected ? 1.8 : 0.9;
        context.strokeStyle = domain.color + (front ? (selected ? 'bf' : '67') : (selected ? '60' : '29'));
        context.stroke();
        if (selected) {
          for (let i = 0; i < 16; i++) {
            const a = project(orbitPoint(orbitRadius(index), satellitePhase(index) - i * 0.0735, domain.inclination));
            const b = project(orbitPoint(orbitRadius(index), satellitePhase(index) - (i + 1) * 0.0735, domain.inclination));
            if (((a.depth + b.depth) / 2 >= 0) !== front) continue;
            context.beginPath();
            context.moveTo(a.x, a.y); context.lineTo(b.x, b.y);
            context.strokeStyle = domain.color;
            context.globalAlpha = (1 - i / 16) * 0.76;
            context.lineWidth = 3.2;
            context.stroke();
          }
          context.globalAlpha = 1;
          const satellite = project(orbitPoint(orbitRadius(index), satellitePhase(index), domain.inclination));
          if ((satellite.depth >= 0) === front) {
            const glow = context.createRadialGradient(satellite.x, satellite.y, 0, satellite.x, satellite.y, 16);
            glow.addColorStop(0, '#f4fbff');
            glow.addColorStop(0.20, domain.color + 'e5');
            glow.addColorStop(1, domain.color + '00');
            context.fillStyle = glow;
            context.beginPath(); context.arc(satellite.x, satellite.y, 16, 0, tau); context.fill();
          }
        }
      };
      domains.forEach((_, i) => drawRing(i, false));
      domains.forEach((_, i) => drawRing(i, true));

      points.forEach((point, i) => {
        const domain = domains[i], label = labels[i], selected = i === focusRef.current;
        context.beginPath();
        context.moveTo(point.x, point.y); context.lineTo(label.x, label.y);
        context.strokeStyle = domain.color + (selected ? 'a0' : '45');
        context.lineWidth = 1;
        context.stroke();
        const glow = context.createRadialGradient(point.x, point.y, 0, point.x, point.y, selected ? 18 : 10);
        glow.addColorStop(0, '#f2fbff');
        glow.addColorStop(0.23, domain.color + 'e5');
        glow.addColorStop(1, domain.color + '00');
        context.fillStyle = glow;
        context.beginPath();
        context.arc(point.x, point.y, selected ? 18 : 10, 0, tau);
        context.fill();
        context.fillStyle = '#e8f4ff';
        context.beginPath();
        context.arc(point.x, point.y, selected ? 3.4 : 2.4, 0, tau);
        context.fill();

        const card = cardRefs.current[i];
        if (card) {
          const transform = `translate3d(${label.x.toFixed(1)}px,${label.y.toFixed(1)}px,0) translate(-50%,-50%)`;
          if (card.style.transform !== transform) card.style.transform = transform;
          const index = selected ? '8' : '6';
          if (card.style.zIndex !== index) card.style.zIndex = index;
        }
      });
      if (stage.dataset.ready !== 'true') stage.dataset.ready = 'true';
      const scale = (1 + sceneProgress * 0.09).toFixed(3);
      if (stage.style.getPropertyValue('--core-scale') !== scale) stage.style.setProperty('--core-scale', scale);
      if (!reduced) wake();
    };

    const resizeObserver = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null;
    resizeObserver?.observe(stage);
    window.addEventListener('resize', resize, { passive: true });
    const visibilityObserver = typeof IntersectionObserver !== 'undefined' ? new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      visible ? wake() : stop();
    }, { threshold: 0 }) : null;
    visibilityObserver?.observe(stage);
    const onVisibility = () => { document.hidden ? stop() : wake(); };
    const onPreference = () => { reduced = preference.matches; stop(); wake(); };
    document.addEventListener('visibilitychange', onVisibility);
    preference.addEventListener('change', onPreference);
    resize();
    return () => {
      disposed = true;
      stop();
      resizeObserver?.disconnect();
      visibilityObserver?.disconnect();
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', onVisibility);
      preference.removeEventListener('change', onPreference);
      wakeRef.current = () => {};
    };
  }, [scrollProgress]);

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if ((event.target as HTMLElement).closest('button')) return;
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    const pose = camera.current;
    pose.dragging = true;
    pose.lastX = event.clientX; pose.lastY = event.clientY;
    event.currentTarget.setPointerCapture(event.pointerId);
  };
  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const pose = camera.current;
    if (!pose.dragging) return;
    pose.targetYaw += (event.clientX - pose.lastX) * 0.0105;
    pose.targetPitch = clamp(pose.targetPitch - (event.clientY - pose.lastY) * 0.006, -0.35, 0.15);
    pose.lastX = event.clientX; pose.lastY = event.clientY;
    wakeRef.current();
  };
  const onPointerUp = () => { camera.current.dragging = false; };

  const rotate = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.target !== event.currentTarget) return;
    const pose = camera.current;
    if (event.key === 'ArrowLeft') pose.targetYaw -= 0.24;
    else if (event.key === 'ArrowRight') pose.targetYaw += 0.24;
    else if (event.key === 'ArrowUp') pose.targetPitch = clamp(pose.targetPitch - 0.15, -0.35, 0.15);
    else if (event.key === 'ArrowDown') pose.targetPitch = clamp(pose.targetPitch + 0.15, -0.35, 0.15);
    else if (event.key === 'Home') { pose.targetYaw = 0; pose.targetPitch = 0; }
    else return;
    event.preventDefault();
    wakeRef.current();
  };

  return (
    <div className="solar-stage" ref={stageRef} role="group" tabIndex={0} aria-label="Système orbital interactif. Les flèches orientent la vue, Début réinitialise. Sélectionnez un domaine avec les boutons." onKeyDown={rotate}
      onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerUp} onPointerCancel={onPointerUp} onLostPointerCapture={onPointerUp}>
      <canvas ref={canvasRef} aria-hidden="true" />
      <button ref={coreRef} type="button" className="solar-signature" onClick={() => onFocusChange((focus + 1) % domains.length)} aria-label="Explorer le domaine suivant">
        <span className="signature-script">Tom</span><span className="signature-surname">FRANZI</span>
      </button>
      {domains.map((domain, index) => (
        <button type="button" key={domain.label} ref={(node) => { cardRefs.current[index] = node; }} className={'solar-card ' + (focus === index ? 'selected' : '')} style={{ '--planet-color': domain.color } as CSSProperties} aria-label={domain.name} aria-pressed={focus === index} onClick={() => onFocusChange(index)}>
          <span className="solar-card-index">0{index + 1} / DOMAINE</span><strong>{domain.label}</strong>
        </button>
      ))}
    </div>
  );
}
