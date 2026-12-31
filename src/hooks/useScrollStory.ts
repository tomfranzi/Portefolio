import { useEffect, useRef } from 'react';
import type { RefObject } from 'react';
import { clamp01, quantizeProgress, revealProgress, viewportProgress } from './scrollMath';

type ScrollStoryOptions = {
  root: RefObject<HTMLDivElement | null>;
  orbitProgress: RefObject<number>;
  sectionIds: readonly string[];
  onSection: (id: string) => void;
  onBackToTop: (visible: boolean) => void;
  contentKey: string;
};

type Box = { top: number; height: number };
type Scene = { element: HTMLElement; box: Box; reveal: boolean; stagger: number };

/** Scroll only measures document position. Geometry is refreshed on layout
 * changes, and only local visual accents get updated; text is always readable.
 * No global inherited custom property mutations or animated layout dimensions. */
export function useScrollStory({
  root,
  orbitProgress,
  sectionIds,
  onSection,
  onBackToTop,
  contentKey,
}: ScrollStoryOptions) {
  const previousSection = useRef('accueil');
  const previousBack = useRef(false);

  useEffect(() => {
    const site = root.current;
    if (!site) return;

    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const hero = site.querySelector<HTMLElement>('.hero-section');
    const progressBar = site.querySelector<HTMLElement>('.reading-progress');
    const sections = sectionIds.map((id) => ({ id, node: document.getElementById(id) }));
    const reveals = Array.from(
      site.querySelectorAll<HTMLElement>('.section-heading[data-reveal], [data-scroll-scene]'),
    );
    const journey = site.querySelector<HTMLElement>('.journey-section');
    const timeline = site.querySelector<HTMLElement>('.timeline');
    const timelineEntries = Array.from(site.querySelectorAll<HTMLElement>('[data-timeline-entry]'));
    const journeyYear = site.querySelector<HTMLElement>('[data-journey-year]');
    const journeyIndex = site.querySelector<HTMLElement>('[data-journey-index]');
    const previousValues = new WeakMap<HTMLElement, Map<string, string>>();
    let previousTimelineEntry = -1;
    let raf = 0;
    let disposed = false;
    let dirty = true;
    let vh = 0,
      vw = 0,
      max = 1;
    let heroBox: Box | undefined, timelineBox: Box | undefined;
    let sectionBoxes: { id: string; box?: Box }[] = [],
      entryBoxes: Box[] = [],
      scenes: Scene[] = [];

    const set = (element: HTMLElement | null, name: string, value: string) => {
      if (!element) return;
      let values = previousValues.get(element);
      if (!values) {
        values = new Map();
        previousValues.set(element, values);
      }
      if (values.get(name) === value) return;
      values.set(name, value);
      element.style.setProperty(name, value);
    };
    const measure = (y: number) => {
      vh = window.innerHeight;
      vw = window.innerWidth;
      max = Math.max(1, document.documentElement.scrollHeight - vh);
      const box = (node: HTMLElement | null): Box | undefined => {
        if (!node) return;
        const rect = node.getBoundingClientRect();
        return { top: rect.top + y, height: rect.height };
      };
      heroBox = box(hero);
      timelineBox = box(timeline);
      sectionBoxes = sections.map(({ id, node }) => ({ id, box: box(node) }));
      entryBoxes = timelineEntries.map((node) => box(node)!);
      scenes = reveals.map((element) => ({
        element,
        box: box(element)!,
        reveal: element.matches('.section-heading[data-reveal]'),
        stagger: Number(element.dataset.stagger ?? '0'),
      }));
      dirty = false;
    };

    const update = () => {
      raf = 0;
      if (disposed || document.hidden) return;
      const y = window.scrollY;
      if (dirty || window.innerHeight !== vh || window.innerWidth !== vw) measure(y);
      const reduced = preference.matches;
      const pageProgress = clamp01(y / max);
      const heroProgress = heroBox ? clamp01(y / Math.max(heroBox.height, 1)) : 0;
      let section = sectionIds[0] ?? 'accueil';
      sectionBoxes.forEach(({ id, box }) => {
        if (box && box.top - y <= vh * 0.36) section = id;
      });
      if (pageProgress > 0.995) section = sectionIds[sectionIds.length - 1] ?? section;

      let timelineEntry = 0;
      entryBoxes.forEach((box, index) => {
        if (box.top - y <= vh * 0.6) timelineEntry = index;
      });
      const lineProgress = timelineBox
        ? clamp01((vh * 0.63 - timelineBox.top + y) / Math.max(1, timelineBox.height))
        : 0;

      set(progressBar, '--page-progress', pageProgress.toFixed(5));
      orbitProgress.current = reduced ? 0 : heroProgress;
      set(timeline, '--timeline-progress', quantizeProgress(reduced ? 1 : lineProgress));
      set(journey, '--timeline-progress', quantizeProgress(reduced ? 1 : lineProgress));
      if (timelineEntry !== previousTimelineEntry) {
        timelineEntries.forEach((element, index) => {
          element.dataset.current = String(index === timelineEntry);
        });
        if (journeyYear && timelineEntries[timelineEntry])
          journeyYear.textContent = timelineEntries[timelineEntry].dataset.year ?? '';
        if (journeyIndex) journeyIndex.textContent = String(timelineEntry + 1).padStart(2, '0');
        previousTimelineEntry = timelineEntry;
      }
      for (const { element, box, reveal, stagger } of scenes) {
        const top = box.top - y;
        // Outside the viewport, values clamp to an endpoint and stay unchanged.
        // Never translate or fade entire content blocks, including sticky headings.
        if (reveal)
          set(element, '--reveal', quantizeProgress(reduced ? 1 : revealProgress(top, vh, stagger)));
        if (element.hasAttribute('data-scroll-scene')) {
          set(
            element,
            '--view-progress',
            quantizeProgress(reduced ? 0.5 : viewportProgress(top, box.height, vh)),
          );
        }
      }

      if (section !== previousSection.current) {
        previousSection.current = section;
        onSection(section);
      }
      const showBack = y > vh * 0.75;
      if (showBack !== previousBack.current) {
        previousBack.current = showBack;
        onBackToTop(showBack);
      }
    };
    const art = new IntersectionObserver((entries) => {
      for (const entry of entries) entry.target.toggleAttribute('data-view', entry.isIntersecting);
    });
    site.querySelectorAll('.study-card').forEach((card) => art.observe(card));
    const schedule = () => {
      if (!raf && !disposed && !document.hidden) raf = requestAnimationFrame(update);
    };
    const invalidate = () => {
      dirty = true;
      schedule();
    };
    const resizeObserver = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(invalidate) : null;
    resizeObserver?.observe(site);
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', invalidate, { passive: true });
    window.addEventListener('pageshow', invalidate);
    document.addEventListener('visibilitychange', invalidate);
    site.addEventListener('load', invalidate, true);
    preference.addEventListener('change', invalidate);
    document.fonts?.ready.then(invalidate);
    schedule();
    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      art.disconnect();
      resizeObserver?.disconnect();
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', invalidate);
      window.removeEventListener('pageshow', invalidate);
      document.removeEventListener('visibilitychange', invalidate);
      site.removeEventListener('load', invalidate, true);
      preference.removeEventListener('change', invalidate);
    };
  }, [root, orbitProgress, sectionIds, onSection, onBackToTop, contentKey]);
}
