import { useEffect, useRef } from 'react';
import type { RefObject } from 'react';

import { clamp01, revealProgress, stickyProgress, viewportProgress } from './scrollMath';

type ScrollStoryOptions = {
  root: RefObject<HTMLDivElement | null>;
  orbitProgress: RefObject<number>;
  sectionIds: readonly string[];
  onSection: (id: string) => void;
  onChapter: (index: number) => void;
  onBackToTop: (visible: boolean) => void;
  contentKey: string;
};

/** One passive scroll listener; read layout first, then write CSS variables.
 * No React state updates during ordinary scroll frames. */
export function useScrollStory({ root, orbitProgress, sectionIds, onSection, onChapter, onBackToTop, contentKey }: ScrollStoryOptions) {
  const previousChapter = useRef(0);
  const previousSection = useRef('accueil');
  const previousBack = useRef(false);

  useEffect(() => {
    const site = root.current;
    if (!site) return;

    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const hero = site.querySelector<HTMLElement>('.hero-section');
    const visual = site.querySelector<HTMLElement>('.hero-visual-shell');
    const chapterNodes = Array.from(site.querySelectorAll<HTMLElement>('[data-orbit-chapter]'));
    const sections = sectionIds.map((id) => ({ id, node: document.getElementById(id) }));
    const reveals = Array.from(site.querySelectorAll<HTMLElement>('[data-reveal], [data-scroll-scene]'));
    const translations = new WeakMap<HTMLElement, number>();
    const lastViews = new WeakMap<HTMLElement, string>();
    const journey = site.querySelector<HTMLElement>('.journey-section');
    const timeline = site.querySelector<HTMLElement>('.timeline');
    const timelineEntries = Array.from(site.querySelectorAll<HTMLElement>('[data-timeline-entry]'));
    const journeyYear = site.querySelector<HTMLElement>('[data-journey-year]');
    const journeyIndex = site.querySelector<HTMLElement>('[data-journey-index]');
    let previousTimelineEntry = -1;
    let raf = 0;
    let disposed = false;

    const update = () => {
      raf = 0;
      if (disposed) return;
      const vh = window.innerHeight;
      const vw = window.innerWidth;
      const reduced = preference.matches;
      const max = Math.max(1, document.documentElement.scrollHeight - vh);
      const pageProgress = clamp01(window.scrollY / max);
      const navHeight = site.querySelector<HTMLElement>('.site-header')?.offsetHeight ?? 82;
      const heroRect = hero?.getBoundingClientRect();
      const visualRect = visual?.getBoundingClientRect();
      const stickyScene = vw > 900 && vh >= 680 && !reduced;
      const heroProgress = !heroRect ? 0 : stickyScene
        ? stickyProgress(heroRect.top, heroRect.height, vh, navHeight)
        : visualRect ? viewportProgress(visualRect.top, visualRect.height, vh) : 0;

      let chapter = 0;
      for (const node of chapterNodes) {
        const rect = node.getBoundingClientRect();
        // Keep chapter selection stable until the next panel crosses the reading line.
        if (rect.top - (translations.get(node) ?? 0) <= vh * 0.57) chapter = Number(node.dataset.orbitChapter ?? '0');
      }

      let section = sectionIds[0] ?? 'accueil';
      for (const { id, node } of sections) {
        if (node && node.getBoundingClientRect().top <= vh * 0.36) section = id;
      }
      if (pageProgress > 0.995) section = sectionIds[sectionIds.length - 1] ?? section;

      const timelineRect = timeline?.getBoundingClientRect();
      let timelineEntry = 0;
      for (const [index, node] of timelineEntries.entries()) {
        const rect = node.getBoundingClientRect();
        if (rect.top - (translations.get(node) ?? 0) <= vh * 0.60) timelineEntry = index;
      }
      const lineProgress = timelineRect ? clamp01((vh * 0.63 - timelineRect.top) / Math.max(1, timelineRect.height)) : 0;

      // Rects are captured before any writes. Translation is removed from the
      // measured top so scrolling back up has precisely the same curve.
      const views = reveals.map((element) => {
        const rect = element.getBoundingClientRect();
        const top = rect.top - (translations.get(element) ?? 0);
        const stagger = Number(element.dataset.stagger ?? '0');
        const t = revealProgress(top, vh, stagger);
        const amount = element.hasAttribute('data-reveal') && !reduced ? (1 - t) * (vw <= 760 ? 22 : 42) : 0;
        const view = viewportProgress(top, rect.height, vh);
        return { element, t, amount, view };
      });

      // Writes are restricted to transforms/opacity or lightweight visual accents.
      site.style.setProperty('--page-progress', String(pageProgress));
      hero?.style.setProperty('--hero-progress', String(reduced ? 0 : heroProgress));
      orbitProgress.current = reduced ? 0 : heroProgress;
      timeline?.style.setProperty('--timeline-progress', String(reduced ? 1 : lineProgress));
      journey?.style.setProperty('--timeline-progress', String(reduced ? 1 : lineProgress));
      if (timelineEntry !== previousTimelineEntry) {
        timelineEntries.forEach((element, index) => { element.dataset.current = String(index === timelineEntry); });
        if (journeyYear && timelineEntries[timelineEntry]) journeyYear.textContent = timelineEntries[timelineEntry].dataset.year ?? '';
        if (journeyIndex) journeyIndex.textContent = String(timelineEntry + 1).padStart(2, '0');
        previousTimelineEntry = timelineEntry;
      }
      for (const { element, t, amount, view } of views) {
        const nextReveal = (reduced ? 1 : t).toFixed(4);
        const nextY = amount.toFixed(2);
        const nextView = (reduced ? 0.5 : view).toFixed(4);
        const key = `${nextReveal}/${nextY}/${nextView}`;
        if (lastViews.get(element) !== key) {
          element.style.setProperty('--reveal', nextReveal);
          element.style.setProperty('--reveal-y', `${nextY}px`);
          element.style.setProperty('--view-progress', nextView);
          translations.set(element, Number(nextY));
          lastViews.set(element, key);
        }
      }
      if (!site.classList.contains('motion-ready')) site.classList.add('motion-ready');

      if (chapter !== previousChapter.current) {
        previousChapter.current = chapter;
        onChapter(chapter);
      }
      if (section !== previousSection.current) {
        previousSection.current = section;
        onSection(section);
      }
      const showBack = pageProgress > 0.12;
      if (showBack !== previousBack.current) {
        previousBack.current = showBack;
        onBackToTop(showBack);
      }
    };
    const schedule = () => { if (!raf && !disposed) raf = requestAnimationFrame(update); };
    const resizeObserver = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(schedule) : null;
    resizeObserver?.observe(site);
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });
    preference.addEventListener('change', schedule);
    document.fonts?.ready.then(schedule);
    schedule();
    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      resizeObserver?.disconnect();
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      preference.removeEventListener('change', schedule);
    };
  }, [root, orbitProgress, sectionIds, onSection, onChapter, onBackToTop, contentKey]);
}
