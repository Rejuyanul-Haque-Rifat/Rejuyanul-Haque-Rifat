"use client";

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { PortfolioProject } from '../../data/portfolioData';
import {
  CustomCursorOverlay,
  FloatingBackgroundIcons,
  copyTextToClipboard,
  handleCardSpotlight,
} from './PortfolioShared';

interface ProjectDetailViewProps {
  project: PortfolioProject;
  prevProject: PortfolioProject;
  nextProject: PortfolioProject;
  projectIndex: number;
  totalProjects: number;
}

export default function ProjectDetailView({
  project,
  prevProject,
  nextProject,
  projectIndex,
  totalProjects,
}: ProjectDetailViewProps) {
  const [isDark, setIsDark] = useState<boolean>(true);
  const [isScrolled, setIsScrolled] = useState<boolean>(false);
  const [showScrollTop, setShowScrollTop] = useState<boolean>(false);
  const [copiedLink, setCopiedLink] = useState<boolean>(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const scrollProgressRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setIsDark(document.documentElement.classList.contains('dark'));
    window.scrollTo({ top: 0, behavior: 'auto' });

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!reducedMotion && window.gsap && window.ScrollTrigger) {
      window.gsap.registerPlugin(window.ScrollTrigger);
      setTimeout(() => {
        window.gsap.fromTo(
          '.detail-hero-reveal',
          { y: 20, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.58, ease: 'power3.out', stagger: 0.08, clearProps: 'transform' }
        );

        window.gsap.utils.toArray('.detail-reveal').forEach((elem: Element) => {
          window.gsap.fromTo(
            elem,
            { y: 24, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.62,
              ease: 'power3.out',
              clearProps: 'transform',
              scrollTrigger: {
                trigger: elem,
                start: 'top 90%',
                once: true,
              },
            }
          );
        });
      }, 40);
    }

    return () => {
      if (window.ScrollTrigger) {
        window.ScrollTrigger.getAll().forEach((trigger: any) => trigger.kill());
      }
    };
  }, [project.id]);

  useEffect(() => {
    let scrollRaf = 0;
    let lastTop = false;
    let lastScrolled = false;

    const updateScroll = () => {
      scrollRaf = 0;
      const scrollY = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = docHeight > 0 ? Math.min(Math.max(scrollY / docHeight, 0), 1) : 0;

      if (scrollProgressRef.current) {
        scrollProgressRef.current.style.transform = `scaleX(${progress})`;
      }

      const shouldShowTop = scrollY > 300;
      if (shouldShowTop !== lastTop) {
        lastTop = shouldShowTop;
        setShowScrollTop(shouldShowTop);
      }

      const shouldShrink = scrollY > 32;
      if (shouldShrink !== lastScrolled) {
        lastScrolled = shouldShrink;
        setIsScrolled(shouldShrink);
      }
    };

    const onScroll = () => {
      if (!scrollRaf) {
        scrollRaf = requestAnimationFrame(updateScroll);
      }
    };

    updateScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (scrollRaf) cancelAnimationFrame(scrollRaf);
    };
  }, []);

  const toggleTheme = () => {
    const html = document.documentElement;
    html.classList.toggle('dark');
    html.classList.toggle('light');
    setIsDark(html.classList.contains('dark'));
  };

  const handleShareCopy = async () => {
    const copied = await copyTextToClipboard(window.location.href);
    if (copied) {
      setCopiedLink(true);
      setToastMsg('প্রজেক্ট পেজ লিংক কপি করা হয়েছে');
      setTimeout(() => {
        setCopiedLink(false);
        setToastMsg(null);
      }, 2200);
    }
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const isBloodFinder = project.id === 'bpi-blood-finder';
  const indexLabel = String(projectIndex).padStart(2, '0');
  const totalLabel = String(totalProjects).padStart(2, '0');

  return (
    <div className="min-h-screen flex flex-col w-full relative">
      <div className="fixed top-0 left-0 right-0 h-[3px] z-[60] pointer-events-none bg-transparent">
        <div
          ref={scrollProgressRef}
          className="scroll-progress-bar h-full w-full bg-gradient-to-r from-electric via-neon to-energy"
        ></div>
      </div>

      <CustomCursorOverlay />
      <div className="bg-grid-pattern"></div>
      <div className="circuit-lines"></div>
      <FloatingBackgroundIcons />

      {toastMsg && (
        <div className="fixed bottom-4 right-4 md:bottom-6 md:right-6 z-[99999] pointer-events-none">
          <div className="flex items-center gap-3 px-5 py-3.5 rounded-2xl bg-circuit text-white border border-white/20 shadow-[0_0_20px_rgba(16,185,129,0.5)] font-black text-xs md:text-sm animate-toast-slide">
            <i className="fas fa-check-circle text-lg"></i>
            <span>{toastMsg}</span>
          </div>
        </div>
      )}

      <nav className="fixed top-0 w-full z-50 px-4 py-4 transition-all duration-300">
        <div
          className={`max-w-5xl mx-auto bg-white/95 dark:bg-[#04091a]/95 rounded-2xl md:rounded-[2rem] px-4 md:px-7 py-3 flex justify-between items-center border transition-all duration-300 ${
            isScrolled
              ? 'md:scale-[0.985] border-neon/25 shadow-[0_12px_32px_rgba(6,182,212,0.12)]'
              : 'border-slate-200/60 dark:border-white/10 shadow-[0_10px_30px_rgba(0,0,0,0.05)] dark:shadow-[0_10px_40px_rgba(0,0,0,0.5)]'
          }`}
        >
          <div className="flex items-center gap-3 md:gap-4">
            <Link
              href="/projects"
              className="tap-press inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800/90 border border-slate-200 dark:border-white/10 text-xs md:text-sm font-black text-slate-800 dark:text-white hover:border-neon hover:text-neon transition-colors"
            >
              <i className="fas fa-arrow-left text-xs"></i>
              <span>সব প্রজেক্ট</span>
            </Link>
            <Link
              href="/"
              className="hidden sm:inline-flex items-center gap-2 text-lg md:text-xl font-black tracking-tighter text-slate-900 dark:text-white"
            >
              <span>RIFAT<span className="text-neon">_</span></span>
            </Link>
          </div>

          <div className="flex items-center gap-2.5 md:gap-3">
            <span className="hidden sm:inline-flex items-center px-3 py-1.5 rounded-xl bg-neon/10 border border-neon/25 text-neon text-xs font-black tabular-nums">
              {indexLabel} / {totalLabel}
            </span>
            <button
              type="button"
              onClick={handleShareCopy}
              aria-label="Copy project page link"
              className="tap-press h-10 px-3.5 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-white/10 flex items-center gap-2 text-xs font-black text-slate-700 dark:text-white hover:border-neon hover:text-neon transition-colors"
            >
              <i className={`fas ${copiedLink ? 'fa-check text-circuit' : 'fa-share-alt'}`}></i>
              <span className="hidden md:inline">{copiedLink ? 'কপি হয়েছে' : 'লিংক কপি'}</span>
            </button>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle Theme"
              className="tap-press w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-white/10 flex items-center justify-center hover:text-energy hover:scale-105 text-slate-700 dark:text-white"
            >
              <i className={`fas ${isDark ? 'fa-sun' : 'fa-moon'}`}></i>
            </button>
            {project.link !== '#' && (
              <a
                href={project.link}
                target="_blank"
                rel="noreferrer"
                className="tap-press hidden sm:inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-neon text-slate-950 font-black text-xs uppercase tracking-wider shadow-[0_0_16px_rgba(6,182,212,0.28)]"
              >
                <span>Live</span>
                <i className="fas fa-external-link-alt text-[10px]"></i>
              </a>
            )}
          </div>
        </div>
      </nav>

      <main className="flex-1 pt-28 md:pt-32 pb-20 px-4 md:px-6 relative z-10">
        <div className="max-w-5xl mx-auto space-y-10 md:space-y-14">
          <header className="space-y-6 md:space-y-8">
            <div className="detail-hero-reveal flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-2 text-xs font-black text-electric dark:text-neon uppercase tracking-wider bg-neon/10 border border-neon/25 px-3.5 py-1.5 rounded-full">
                <i className={`fas ${project.icon}`}></i>
                <span>{project.categoryLabel}</span>
              </span>
              {project.achievement && (
                <span className="inline-flex items-center gap-2 text-xs font-black text-energy bg-energy/10 border border-energy/30 px-3.5 py-1.5 rounded-full">
                  <i className="fas fa-award"></i>
                  <span>Featured Milestone</span>
                </span>
              )}
              <span className="sm:hidden inline-flex items-center px-3 py-1 rounded-full bg-slate-200/70 dark:bg-slate-800 text-xs font-black tabular-nums text-slate-700 dark:text-slate-300">
                {indexLabel} / {totalLabel}
              </span>
            </div>

            <div className="detail-hero-reveal space-y-3 md:space-y-4">
              <h1 className="text-3xl sm:text-5xl md:text-6xl lg:text-7xl font-black tracking-tighter text-slate-900 dark:text-white leading-[1.08]">
                {project.name}
              </h1>
              <h2 className="text-lg sm:text-2xl md:text-3xl font-black text-neon leading-snug">
                {project.subtitle}
              </h2>
              <p className="inline-flex items-center gap-2.5 px-4 py-2 rounded-2xl bg-white/80 dark:bg-slate-900/80 border border-slate-200/80 dark:border-white/10 text-xs sm:text-sm md:text-base font-bold text-slate-800 dark:text-slate-200">
                <span className="w-2 h-2 rounded-full bg-red-500 shrink-0"></span>
                <span>{project.tagline}</span>
              </p>
            </div>

            <div
              onMouseMove={handleCardSpotlight}
              className="detail-hero-reveal neo-glass spotlight-card rounded-3xl md:rounded-[2.5rem] overflow-hidden border border-slate-200/80 dark:border-white/10"
            >
              <div
                className={`relative w-full overflow-hidden ${
                  isBloodFinder ? 'aspect-[2/1] bg-[#fff6f6]' : 'aspect-[5/3] bg-slate-950'
                }`}
              >
                <img
                  src={project.img}
                  alt={project.name}
                  className={`w-full h-full ${isBloodFinder ? 'object-contain' : 'object-cover'}`}
                />
              </div>

              <div className="relative z-10 p-5 md:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-slate-200/60 dark:border-white/10">
                <div className="flex flex-wrap gap-2">
                  {project.capabilities.map((cap, idx) => (
                    <span
                      key={idx}
                      className="px-3.5 py-1.5 rounded-full text-xs font-bold bg-slate-100 dark:bg-slate-900/80 border border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-200"
                    >
                      {cap}
                    </span>
                  ))}
                </div>

                <div className="flex flex-wrap gap-3 shrink-0">
                  {project.link !== '#' && (
                    <a
                      href={project.link}
                      target="_blank"
                      rel="noreferrer"
                      className="tap-press px-6 py-3 rounded-2xl bg-gradient-to-r from-electric to-neon text-white dark:text-black font-black text-xs md:text-sm uppercase tracking-wider inline-flex items-center gap-2 shadow-[0_8px_22px_rgba(6,182,212,0.28)]"
                    >
                      <span>লাইভ প্রজেক্ট দেখুন</span>
                      <i className="fas fa-external-link-alt text-xs"></i>
                    </a>
                  )}
                </div>
              </div>
            </div>
          </header>

          <section
            onMouseMove={handleCardSpotlight}
            className="detail-reveal neo-glass spotlight-card p-6 md:p-10 rounded-3xl md:rounded-[2.5rem] space-y-6 border border-slate-200/70 dark:border-white/10"
          >
            <div className="relative z-10 space-y-4">
              {project.overview.map((paragraph, idx) => (
                <p
                  key={idx}
                  className="text-sm sm:text-base md:text-lg text-slate-700 dark:text-slate-200 font-medium leading-relaxed"
                >
                  {paragraph}
                </p>
              ))}
            </div>

            <div className="relative z-10 p-5 md:p-7 rounded-2xl md:rounded-3xl bg-electric/10 border border-electric/25 space-y-2.5">
              <div className="flex items-center gap-2.5 text-electric font-black text-sm md:text-base uppercase tracking-wider">
                <i className="fas fa-bullseye"></i>
                <h3>প্রজেক্টের মূল উদ্দেশ্য</h3>
              </div>
              <p className="text-sm sm:text-base md:text-lg text-slate-800 dark:text-slate-100 font-medium leading-relaxed">
                {project.purpose}
              </p>
            </div>
          </section>

          <section className="detail-reveal space-y-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-neon/10 border border-neon/30 flex items-center justify-center text-neon">
                <i className="fas fa-bolt"></i>
              </div>
              <h2 className="text-2xl md:text-4xl font-black text-slate-900 dark:text-white tracking-tight">
                প্রধান ফিচারসমূহ
              </h2>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-5">
              {project.features.map((feature, idx) => (
                <div
                  key={idx}
                  onMouseMove={handleCardSpotlight}
                  className="neo-glass spotlight-card hover-glow p-5 md:p-6 rounded-2xl md:rounded-3xl border border-slate-200/70 dark:border-white/10 flex flex-col gap-2.5"
                >
                  <div className="relative z-10 flex items-start gap-3">
                    <span className="w-7 h-7 rounded-xl bg-neon/15 border border-neon/30 text-neon flex items-center justify-center text-xs shrink-0 mt-0.5">
                      <i className="fas fa-check"></i>
                    </span>
                    <h3 className="font-black text-base md:text-lg text-slate-900 dark:text-white leading-snug">
                      {feature.title}
                    </h3>
                  </div>
                  <p className="relative z-10 text-xs md:text-sm text-slate-600 dark:text-slate-300 font-medium leading-relaxed pl-10">
                    {feature.description}
                  </p>
                </div>
              ))}
            </div>
          </section>

          <section
            onMouseMove={handleCardSpotlight}
            className="detail-reveal neo-glass spotlight-card p-6 md:p-10 rounded-3xl md:rounded-[2.5rem] border border-slate-200/70 dark:border-white/10 space-y-5"
          >
            <div className="relative z-10 flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-energy/10 border border-energy/30 flex items-center justify-center text-energy">
                <i className="fas fa-lightbulb"></i>
              </div>
              <h2 className="text-2xl md:text-4xl font-black text-slate-900 dark:text-white tracking-tight">
                পেছনের চিন্তাভাবনা ও দর্শন
              </h2>
            </div>

            <div className="relative z-10 space-y-4">
              {project.visionParagraphs.map((paragraph, idx) => (
                <p
                  key={idx}
                  className="text-sm sm:text-base md:text-lg text-slate-700 dark:text-slate-300 font-medium leading-relaxed"
                >
                  {paragraph}
                </p>
              ))}
            </div>
          </section>

          {(project.operations?.length || project.milestones?.length) && (
            <section className="detail-reveal grid md:grid-cols-2 gap-6 md:gap-8">
              {project.operations && project.operations.length > 0 && (
                <div
                  onMouseMove={handleCardSpotlight}
                  className="neo-glass spotlight-card p-6 md:p-8 rounded-3xl md:rounded-[2rem] border border-slate-200/70 dark:border-white/10 space-y-5"
                >
                  <div className="relative z-10 flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-circuit/10 border border-circuit/30 flex items-center justify-center text-circuit">
                      <i className="fas fa-users-cog"></i>
                    </div>
                    <h2 className="text-xl md:text-2xl font-black text-slate-900 dark:text-white">
                      পরিচালনা ও সাংগঠনিক সম্পৃক্ততা
                    </h2>
                  </div>

                  <div className="relative z-10 space-y-3">
                    {project.operations.map((op, idx) => (
                      <div
                        key={idx}
                        className="p-3.5 rounded-2xl bg-slate-100/80 dark:bg-slate-900/70 border border-slate-200/70 dark:border-white/5"
                      >
                        <span className="text-[11px] uppercase tracking-wider font-black text-neon block mb-0.5">
                          {op.label}
                        </span>
                        <span className="text-xs md:text-sm font-bold text-slate-800 dark:text-slate-100">
                          {op.value}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {project.milestones && project.milestones.length > 0 && (
                <div
                  onMouseMove={handleCardSpotlight}
                  className="neo-glass spotlight-card p-6 md:p-8 rounded-3xl md:rounded-[2rem] border border-slate-200/70 dark:border-white/10 space-y-5"
                >
                  <div className="relative z-10 flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-energy/10 border border-energy/30 flex items-center justify-center text-energy">
                      <i className="fas fa-trophy"></i>
                    </div>
                    <h2 className="text-xl md:text-2xl font-black text-slate-900 dark:text-white">
                      অর্জন ও মাইলস্টোন
                    </h2>
                  </div>

                  <ul className="relative z-10 space-y-3">
                    {project.milestones.map((milestone, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-3 p-3.5 rounded-2xl bg-slate-100/80 dark:bg-slate-900/70 border border-slate-200/70 dark:border-white/5"
                      >
                        <span className="w-6 h-6 rounded-full bg-energy/20 text-energy font-black text-xs flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                          {idx + 1}
                        </span>
                        <span className="text-xs md:text-sm font-medium text-slate-800 dark:text-slate-200 leading-relaxed">
                          {milestone}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </section>
          )}

          <section
            onMouseMove={handleCardSpotlight}
            className="detail-reveal neo-glass spotlight-card p-6 md:p-10 rounded-3xl md:rounded-[2.5rem] border border-slate-200/70 dark:border-white/10 space-y-6"
          >
            <div className="relative z-10 flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-electric/10 border border-electric/30 flex items-center justify-center text-electric">
                <i className="fas fa-tasks"></i>
              </div>
              <h2 className="text-2xl md:text-4xl font-black text-slate-900 dark:text-white tracking-tight">
                আমার অবদান ও দায়িত্ব
              </h2>
            </div>

            <div className="relative z-10 grid sm:grid-cols-2 gap-3 md:gap-4">
              {project.contributions.map((item, idx) => (
                <div
                  key={idx}
                  className="flex items-center gap-3 p-3.5 md:p-4 rounded-2xl bg-slate-100/80 dark:bg-slate-900/70 border border-slate-200/70 dark:border-white/5"
                >
                  <i className="fas fa-check-circle text-circuit text-base shrink-0"></i>
                  <span className="text-xs md:text-sm font-bold text-slate-800 dark:text-slate-100">
                    {item}
                  </span>
                </div>
              ))}
            </div>
          </section>

          <section
            onMouseMove={handleCardSpotlight}
            className="detail-reveal neo-glass spotlight-card p-7 md:p-12 rounded-3xl md:rounded-[2.5rem] border-2 border-neon/30 text-center space-y-4"
          >
            <span className="relative z-10 inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-neon/10 border border-neon/25 text-neon text-xs font-black uppercase tracking-widest">
              প্রজেক্টের মূল দর্শন
            </span>
            <h2 className="relative z-10 text-xl sm:text-3xl md:text-4xl font-black text-gradient leading-tight">
              {project.corePhilosophy.quote}
            </h2>
            <p className="relative z-10 max-w-3xl mx-auto text-sm sm:text-base md:text-lg text-slate-700 dark:text-slate-200 font-medium leading-relaxed">
              {project.corePhilosophy.statement}
            </p>
          </section>

          <section className="detail-reveal space-y-6 pt-4">
            <div className="grid sm:grid-cols-2 gap-4 md:gap-6">
              <Link
                href={`/project/${prevProject.id}`}
                className="tap-press neo-glass hover-glow p-5 md:p-6 rounded-2xl md:rounded-3xl border border-slate-200/70 dark:border-white/10 flex items-center gap-4 group"
              >
                <div className="w-11 h-11 rounded-2xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-white/10 flex items-center justify-center text-slate-700 dark:text-white group-hover:text-neon transition-colors shrink-0">
                  <i className="fas fa-arrow-left"></i>
                </div>
                <div className="min-w-0">
                  <span className="text-[10px] uppercase tracking-wider font-black text-slate-500 dark:text-slate-400 block">
                    আগের প্রজেক্ট
                  </span>
                  <span className="font-black text-sm md:text-lg text-slate-900 dark:text-white group-hover:text-neon transition-colors truncate block">
                    {prevProject.name}
                  </span>
                </div>
              </Link>

              <Link
                href={`/project/${nextProject.id}`}
                className="tap-press neo-glass hover-glow p-5 md:p-6 rounded-2xl md:rounded-3xl border border-slate-200/70 dark:border-white/10 flex items-center justify-end text-right gap-4 group"
              >
                <div className="min-w-0">
                  <span className="text-[10px] uppercase tracking-wider font-black text-slate-500 dark:text-slate-400 block">
                    পরবর্তী প্রজেক্ট
                  </span>
                  <span className="font-black text-sm md:text-lg text-slate-900 dark:text-white group-hover:text-neon transition-colors truncate block">
                    {nextProject.name}
                  </span>
                </div>
                <div className="w-11 h-11 rounded-2xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-white/10 flex items-center justify-center text-slate-700 dark:text-white group-hover:text-neon transition-colors shrink-0">
                  <i className="fas fa-arrow-right"></i>
                </div>
              </Link>
            </div>

            <div className="flex flex-wrap justify-center gap-4">
              <Link
                href="/projects"
                className="tap-press px-6 py-3.5 rounded-2xl border border-slate-300 dark:border-white/15 bg-white/70 dark:bg-slate-900/70 text-slate-800 dark:text-white font-black text-xs md:text-sm uppercase tracking-wider hover:border-neon inline-flex items-center gap-2"
              >
                <i className="fas fa-th-large"></i>
                <span>সব প্রজেক্টে ফিরুন</span>
              </Link>
              <Link
                href="/contact"
                className="tap-press px-6 py-3.5 rounded-2xl bg-gradient-to-r from-electric to-neon text-white dark:text-black font-black text-xs md:text-sm uppercase tracking-wider inline-flex items-center gap-2"
              >
                <i className="fas fa-paper-plane"></i>
                <span>প্রজেক্ট নিয়ে যোগাযোগ করুন</span>
              </Link>
            </div>
          </section>
        </div>
      </main>

      <footer className="py-6 md:py-10 border-t border-slate-200 dark:border-white/5 text-center relative z-10 bg-slate-100 dark:bg-[#02040f] w-full mt-auto">
        <p className="text-slate-500 font-black tracking-widest text-[10px] md:text-xs uppercase flex items-center justify-center gap-2 md:gap-3">
          <span>SYS.VERSION 2.1</span>
          <span className="w-1.5 h-1.5 rounded-full bg-neon"></span>
          <span>ENGINEERED BY RIFAT</span>
        </p>
      </footer>

      <button
        onClick={scrollToTop}
        aria-label="Scroll to top"
        className={`tap-press fixed bottom-6 right-6 md:bottom-10 md:right-10 z-[40] w-12 h-12 md:w-14 md:h-14 bg-electric/95 dark:bg-electric text-white rounded-full shadow-[0_6px_20px_rgba(14,165,233,0.4)] flex items-center justify-center text-xl md:hover:scale-110 md:hover:-translate-y-1 hover:bg-neon transition-all duration-200 ${
          showScrollTop ? 'opacity-100 visible translate-y-0' : 'opacity-0 invisible translate-y-6'
        }`}
      >
        <i className="fas fa-arrow-up"></i>
      </button>
    </div>
  );
}
