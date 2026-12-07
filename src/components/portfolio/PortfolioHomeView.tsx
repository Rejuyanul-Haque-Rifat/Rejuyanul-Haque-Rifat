"use client";

import React, { useState, useEffect, useRef, useMemo } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  PORTFOLIO_CONFIG,
  ProjectCategory,
} from '../../data/portfolioData';
import {
  CustomCursorOverlay,
  FloatingBackgroundIcons,
  copyTextToClipboard,
  handleCardSpotlight,
} from './PortfolioShared';

declare global {
  interface Window {
    gsap: any;
    ScrollTrigger: any;
  }
}

const RoleTyper = ({ roles }: { roles: string[] }) => {
  const [roleIdx, setRoleIdx] = useState(0);
  const [charCount, setCharCount] = useState(roles[0]?.length || 0);
  const [phase, setPhase] = useState<'holding' | 'deleting' | 'typing'>('holding');

  useEffect(() => {
    if (!roles.length) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setRoleIdx(0);
      setCharCount(roles[0].length);
      return;
    }

    const currentRole = roles[roleIdx] || '';
    let delay = 50;
    let nextAction: () => void;

    if (phase === 'holding') {
      delay = 1900;
      nextAction = () => setPhase('deleting');
    } else if (phase === 'deleting') {
      if (charCount > 0) {
        delay = 28;
        nextAction = () => setCharCount(c => Math.max(0, c - 1));
      } else {
        delay = 220;
        nextAction = () => {
          setRoleIdx(i => (i + 1) % roles.length);
          setPhase('typing');
        };
      }
    } else {
      if (charCount < currentRole.length) {
        delay = 48;
        nextAction = () => setCharCount(c => Math.min(currentRole.length, c + 1));
      } else {
        delay = 40;
        nextAction = () => setPhase('holding');
      }
    }

    const timer = setTimeout(nextAction, delay);
    return () => clearTimeout(timer);
  }, [roles, roleIdx, charCount, phase]);

  const currentRole = roles[roleIdx] || '';
  const visibleText = currentRole.slice(0, charCount);

  return (
    <span className="inline leading-snug">
      <span className="text-electric mr-2">&gt;</span>
      <span id="typed-text">{visibleText}</span>
      <span
        aria-hidden="true"
        className={`inline-block w-[0.55ch] h-[0.14em] bg-neon ml-1 align-baseline ${
          phase === 'holding' ? 'typing-cursor' : ''
        }`}
      ></span>
    </span>
  );
};

const CATEGORY_TABS: Array<{ id: ProjectCategory; label: string }> = [
  { id: 'all', label: 'সবগুলো' },
  { id: 'civic', label: 'নাগরিক ও একাডেমিক' },
  { id: 'engineering', label: 'ইলেকট্রিক্যাল ও অটোমেশন' },
  { id: 'community', label: 'ক্রীড়া ও কমিউনিটি' },
];

const JOURNEY_MILESTONES = [
  {
    title: 'ইলেকট্রিক্যাল ও ইন্ডাস্ট্রিয়াল',
    description: 'পাওয়ার সিস্টেম, লোড অডিট, এনার্জি মিটারিং, ওয়েল্ডিং ও ফ্যাব্রিকেশন।',
    icon: 'fa-bolt',
    accentText: 'text-electric',
    iconBoxClass: 'text-electric border-electric/30',
  },
  {
    title: 'ইলেকট্রনিক্স ও রোবোটিক্স',
    description: 'RoboForce Innovation Hub প্রতিষ্ঠা, পাওয়ার কন্ট্রোল ও স্বয়ংক্রিয় হার্ডওয়্যার।',
    icon: 'fa-microchip',
    accentText: 'text-neon',
    iconBoxClass: 'text-neon border-neon/30',
  },
  {
    title: 'মানবিক ও নাগরিক সিস্টেম',
    description: 'জটিলতা ছাড়াই জনসাধারণের জন্য কার্যকর ডিজিটাল সেবা ও প্ল্যাটফর্ম নির্মাণ।',
    icon: 'fa-layer-group',
    accentText: 'text-energy',
    iconBoxClass: 'text-energy border-energy/30',
  },
];

const parseStatTarget = (raw: string) => {
  const match = raw.match(/^(\d+)(.*)$/);
  if (!match) return { target: 0, suffix: raw, isNumeric: false };
  return { target: Number(match[1]), suffix: match[2], isNumeric: true };
};

export default function App() {
  const [isDark, setIsDark] = useState<boolean>(true);
  const [menuOpen, setMenuOpen] = useState<boolean>(false);
  const [toasts, setToasts] = useState<{ id: number; msg: string; type: string }[]>([]);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [showScrollTop, setShowScrollTop] = useState<boolean>(false);
  const [activeCategory, setActiveCategory] = useState<ProjectCategory>('all');
  const [categoryAnimKey, setCategoryAnimKey] = useState<number>(0);
  const [activeSection, setActiveSection] = useState<string>('home');
  const [isScrolled, setIsScrolled] = useState<boolean>(false);
  const [coreSkillsVisible, setCoreSkillsVisible] = useState<boolean>(false);
  const [meterVisible, setMeterVisible] = useState<boolean>(false);
  const [activeTimelineIdx, setActiveTimelineIdx] = useState<number>(0);
  const [copiedField, setCopiedField] = useState<string | null>(null);

  const scrollProgressRef = useRef<HTMLDivElement>(null);
  const coreSkillsGridRef = useRef<HTMLDivElement>(null);
  const meterContainerRef = useRef<HTMLDivElement>(null);
  const portraitCardRef = useRef<HTMLDivElement>(null);
  const statRefs = useRef<Array<HTMLDivElement | null>>([]);
  const meterPercentRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const tabListRef = useRef<HTMLDivElement>(null);
  const tabPillRef = useRef<HTMLDivElement>(null);
  const tabButtonRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const pathname = usePathname();

  const categoryCounts = useMemo(() => {
    const counts: Record<ProjectCategory, number> = {
      all: PORTFOLIO_CONFIG.projects.length,
      civic: 0,
      engineering: 0,
      community: 0,
    };
    PORTFOLIO_CONFIG.projects.forEach(p => {
      counts[p.category] += 1;
    });
    return counts;
  }, []);

  const filteredProjects = useMemo(() => {
    if (activeCategory === 'all') return PORTFOLIO_CONFIG.projects;
    return PORTFOLIO_CONFIG.projects.filter(project => project.category === activeCategory);
  }, [activeCategory]);

  const spotlightProject = PORTFOLIO_CONFIG.projects[0];

  const handleCategoryChange = (cat: ProjectCategory) => {
    if (cat === activeCategory) return;
    setActiveCategory(cat);
    setCategoryAnimKey(prev => prev + 1);
  };

  useEffect(() => {
    const path = pathname?.replace('/', '');
    if (path) {
      const el = document.getElementById(path);
      if (el) {
        setTimeout(() => {
          el.scrollIntoView({ behavior: 'smooth' });
        }, 100);
      }
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [pathname]);

  useEffect(() => {
    const handleContextMenu = (e: MouseEvent) => e.preventDefault();
    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        e.key === 'F12' ||
        (e.ctrlKey && e.shiftKey && (e.key === 'I' || e.key === 'i')) ||
        (e.ctrlKey && e.shiftKey && (e.key === 'J' || e.key === 'j')) ||
        (e.ctrlKey && e.shiftKey && (e.key === 'C' || e.key === 'c')) ||
        (e.ctrlKey && (e.key === 'U' || e.key === 'u')) ||
        (e.metaKey && e.altKey && (e.key === 'I' || e.key === 'i')) ||
        (e.metaKey && e.altKey && (e.key === 'J' || e.key === 'j')) ||
        (e.metaKey && e.altKey && (e.key === 'C' || e.key === 'c')) ||
        (e.metaKey && e.shiftKey && (e.key === 'C' || e.key === 'c'))
      ) {
        e.preventDefault();
      }
    };

    document.addEventListener('contextmenu', handleContextMenu);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('contextmenu', handleContextMenu);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  useEffect(() => {
    const html = document.documentElement;
    if (html.classList.contains('dark')) {
      setIsDark(true);
    } else {
      setIsDark(false);
    }

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (!reducedMotion && window.gsap && window.ScrollTrigger) {
      window.gsap.registerPlugin(window.ScrollTrigger);
      setTimeout(() => {
        window.gsap.utils.toArray('.gs-reveal').forEach(function (elem: Element) {
          window.gsap.fromTo(
            elem,
            { y: 24, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.65,
              ease: "power3.out",
              clearProps: "transform",
              scrollTrigger: {
                trigger: elem,
                start: "top 90%",
                once: true
              }
            }
          );
        });

        window.gsap.utils.toArray('.gs-stagger-grid').forEach(function (grid: Element) {
          const cards = grid.querySelectorAll('.gs-card');
          if (!cards.length) return;
          window.gsap.fromTo(
            cards,
            { y: 24, opacity: 0, scale: 0.985 },
            {
              y: 0,
              opacity: 1,
              scale: 1,
              duration: 0.65,
              ease: "power3.out",
              stagger: 0.08,
              clearProps: "transform",
              scrollTrigger: {
                trigger: grid,
                start: "top 88%",
                once: true
              }
            }
          );
        });

        window.gsap.fromTo(
          '.hero-reveal',
          { y: 22, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.6, ease: "power3.out", stagger: 0.09, clearProps: "transform" }
        );
      }, 60);
    }

    let counterRaf = 0;
    if (!reducedMotion) {
      const parsedStats = PORTFOLIO_CONFIG.highlights.map(s => parseStatTarget(s.value));
      const startTime = performance.now();
      const durationMs = 1100;
      const tickCounters = (now: number) => {
        const elapsed = Math.min((now - startTime) / durationMs, 1);
        const eased = 1 - Math.pow(1 - elapsed, 3);
        parsedStats.forEach((item, idx) => {
          const el = statRefs.current[idx];
          if (!el || !item.isNumeric) return;
          const currentVal = Math.max(1, Math.round(item.target * eased));
          el.textContent = `${elapsed >= 1 ? item.target : currentVal}${item.suffix}`;
        });
        if (elapsed < 1) {
          counterRaf = requestAnimationFrame(tickCounters);
        }
      };
      counterRaf = requestAnimationFrame(tickCounters);
    }

    const sectionIds = ['home', 'about', 'skills', 'projects', 'achievements', 'contact'];
    const sectionObserver = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        });
      },
      { rootMargin: '-35% 0px -50% 0px', threshold: 0.05 }
    );

    sectionIds.forEach(id => {
      const el = document.getElementById(id);
      if (el) sectionObserver.observe(el);
    });

    const coreGridEl = coreSkillsGridRef.current;
    let coreObserver: IntersectionObserver | null = null;
    if (coreGridEl) {
      if (reducedMotion || coreGridEl.getBoundingClientRect().top < window.innerHeight * 0.88) {
        setCoreSkillsVisible(true);
      } else {
        coreObserver = new IntersectionObserver(
          entries => {
            if (entries.some(e => e.isIntersecting)) {
              setCoreSkillsVisible(true);
              coreObserver?.disconnect();
            }
          },
          { threshold: 0.14 }
        );
        coreObserver.observe(coreGridEl);
      }
    }

    const meterEl = meterContainerRef.current;
    let meterObserver: IntersectionObserver | null = null;
    if (meterEl) {
      if (reducedMotion || meterEl.getBoundingClientRect().top < window.innerHeight * 0.85) {
        setMeterVisible(true);
      } else {
        meterObserver = new IntersectionObserver(
          entries => {
            if (entries.some(e => e.isIntersecting)) {
              setMeterVisible(true);
              meterObserver?.disconnect();
            }
          },
          { threshold: 0.2 }
        );
        meterObserver.observe(meterEl);
      }
    }

    return () => {
      if (counterRaf) cancelAnimationFrame(counterRaf);
      sectionObserver.disconnect();
      coreObserver?.disconnect();
      meterObserver?.disconnect();
      if (window.ScrollTrigger) {
        window.ScrollTrigger.getAll().forEach((trigger: any) => trigger.kill());
      }
    };
  }, []);

  useEffect(() => {
    if (!meterVisible) return;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) {
      PORTFOLIO_CONFIG.skillProgress.forEach((item, idx) => {
        const el = meterPercentRefs.current[idx];
        if (el) el.textContent = `${item.percent}%`;
      });
      return;
    }

    let meterRaf = 0;
    const startTime = performance.now();
    const fillDurationMs = 1850;
    const staggerMs = 120;

    const tickMeter = (now: number) => {
      let allDone = true;
      PORTFOLIO_CONFIG.skillProgress.forEach((item, idx) => {
        const el = meterPercentRefs.current[idx];
        if (!el) return;
        const elapsed = Math.max(0, now - startTime - idx * staggerMs);
        const t = Math.min(elapsed / fillDurationMs, 1);
        if (t < 1) allDone = false;
        const eased = 1 - Math.pow(1 - t, 3);
        const val = Math.round(item.percent * eased);
        el.textContent = `${t >= 1 ? item.percent : val}%`;
      });
      if (!allDone) {
        meterRaf = requestAnimationFrame(tickMeter);
      }
    };

    meterRaf = requestAnimationFrame(tickMeter);
    return () => {
      if (meterRaf) cancelAnimationFrame(meterRaf);
    };
  }, [meterVisible]);

  useEffect(() => {
    const syncTabPill = () => {
      const container = tabListRef.current;
      const btn = tabButtonRefs.current[activeCategory];
      const pill = tabPillRef.current;
      if (!container || !btn || !pill) return;
      pill.style.width = `${btn.offsetWidth}px`;
      pill.style.height = `${btn.offsetHeight}px`;
      pill.style.transform = `translate3d(${btn.offsetLeft}px, ${btn.offsetTop}px, 0)`;
      pill.style.opacity = '1';
      container.dataset.pillReady = 'true';
    };

    const rafId = requestAnimationFrame(syncTabPill);
    document.fonts?.ready?.then(syncTabPill);
    window.addEventListener('resize', syncTabPill, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', syncTabPill);
    };
  }, [activeCategory]);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  useEffect(() => {
    let scrollRaf = 0;
    let lastScrollTopState = false;
    let lastScrolledState = false;

    const updateScrollMetrics = () => {
      scrollRaf = 0;
      const scrollY = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = docHeight > 0 ? Math.min(Math.max(scrollY / docHeight, 0), 1) : 0;

      if (scrollProgressRef.current) {
        scrollProgressRef.current.style.transform = `scaleX(${progress})`;
      }

      if (coreSkillsGridRef.current && !coreSkillsVisible) {
        if (coreSkillsGridRef.current.getBoundingClientRect().top < window.innerHeight * 0.88) {
          setCoreSkillsVisible(true);
        }
      }

      if (meterContainerRef.current && !meterVisible) {
        if (meterContainerRef.current.getBoundingClientRect().top < window.innerHeight * 0.85) {
          setMeterVisible(true);
        }
      }

      const shouldShowTop = scrollY > 300;
      if (shouldShowTop !== lastScrollTopState) {
        lastScrollTopState = shouldShowTop;
        setShowScrollTop(shouldShowTop);
      }

      const shouldShrinkNav = scrollY > 40;
      if (shouldShrinkNav !== lastScrolledState) {
        lastScrolledState = shouldShrinkNav;
        setIsScrolled(shouldShrinkNav);
      }
    };

    const onScroll = () => {
      if (!scrollRaf) {
        scrollRaf = requestAnimationFrame(updateScrollMetrics);
      }
    };

    updateScrollMetrics();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (scrollRaf) cancelAnimationFrame(scrollRaf);
    };
  }, [coreSkillsVisible, meterVisible]);

  const handlePortraitMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!portraitCardRef.current) return;
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = portraitCardRef.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    const rotateY = (px * 10).toFixed(2);
    const rotateX = (-py * 10).toFixed(2);
    portraitCardRef.current.style.transform = `perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translate3d(0, -4px, 0)`;
  };

  const handlePortraitLeave = () => {
    if (portraitCardRef.current) {
      portraitCardRef.current.style.transform = 'perspective(900px) rotateX(0deg) rotateY(0deg) translate3d(0, 0, 0)';
    }
  };

  const handleCopyContact = async (field: string, label: string, value: string) => {
    const copied = await copyTextToClipboard(value);
    if (copied) {
      setCopiedField(field);
      showToast(`${label} কপি করা হয়েছে`, 'success');
      setTimeout(() => {
        setCopiedField(prev => (prev === field ? null : prev));
      }, 1800);
    } else {
      showToast('কপি করা যায়নি', 'warning');
    }
  };

  const toggleTheme = () => {
    const html = document.documentElement;
    html.classList.toggle('dark');
    html.classList.toggle('light');
    setIsDark(html.classList.contains('dark'));
  };

  const showToast = (msg: string, type: string = 'success') => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, msg, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 4000);
  };

  const handleFormSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const name = (formData.get('senderName') as string)?.trim();
    const phone = (formData.get('senderPhone') as string)?.trim();
    const msg = (formData.get('senderMsg') as string)?.trim();

    if (!name) return showToast('Identity [Name] is required!', 'warning');
    if (!phone) return showToast('Ping Address [Phone] is required!', 'warning');
    if (!/^[0-9]{11}$/.test(phone)) return showToast('Ping Address must be 11 digits!', 'error');
    if (!msg) return showToast('Payload [Message] is empty!', 'warning');

    setIsSubmitting(true);

    const text = `🚀 *New Cyber Lead*\n\n👤 *ID:* ${name}\n📞 *Ping:* ${phone}\n💬 *Payload:* ${msg}`;
    const tgUrl = `https://api.telegram.org/bot${PORTFOLIO_CONFIG.telegram.botToken}/sendMessage`;

    try {
      await fetch(tgUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ chat_id: PORTFOLIO_CONFIG.telegram.chatId, text: text, parse_mode: 'Markdown' })
      });
      showToast('Data Transmitted Successfully!', 'success');
      (e.target as HTMLFormElement).reset();
    } catch {
      showToast('Transmission Failed!', 'error');
    }
    setIsSubmitting(false);
  };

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

      <div className="fixed bottom-4 right-4 md:bottom-6 md:right-6 z-[99999] flex flex-col gap-3 pointer-events-none">
        {toasts.map(toast => {
          const colors: Record<string, string> = {
            success: 'bg-circuit text-white border-white/20 shadow-[0_0_20px_rgba(16,185,129,0.5)]',
            error: 'bg-red-600 text-white border-white/20 shadow-[0_0_20px_rgba(220,38,38,0.5)]',
            warning: 'bg-energy text-black border-black/10 shadow-[0_0_20px_rgba(234,179,8,0.5)]'
          };
          const icons: Record<string, string> = {
            success: 'fa-check-circle',
            error: 'fa-times-circle',
            warning: 'fa-exclamation-triangle'
          };
          return (
            <div key={toast.id} className={`flex items-center gap-3 md:gap-4 px-4 py-3 md:px-6 md:py-4 rounded-xl md:rounded-2xl border font-black uppercase tracking-widest text-xs md:text-sm transition-transform duration-500 animate-toast-slide ${colors[toast.type]}`}>
              <i className={`fas ${icons[toast.type]} text-lg md:text-xl`}></i> {toast.msg}
            </div>
          );
        })}
      </div>

      <nav className="fixed top-0 w-full z-50 px-4 py-4 transition-all duration-300" id="navbar">
        <div className={`max-w-5xl mx-auto bg-white/95 dark:bg-[#04091a]/95 rounded-2xl md:rounded-[2rem] px-4 md:px-8 py-3 md:py-4 flex justify-between items-center relative border transition-all duration-300 ${isScrolled ? 'md:scale-[0.985] border-neon/25 shadow-[0_12px_32px_rgba(6,182,212,0.12)]' : 'border-slate-200/50 dark:border-white/10 shadow-[0_10px_30px_rgba(0,0,0,0.05)] dark:shadow-[0_10px_40px_rgba(0,0,0,0.5)]'}`}>
          <Link href="/" onClick={scrollToTop} className="nav-link text-xl md:text-3xl font-black flex items-center gap-2 md:gap-3 group tracking-tighter">
            <div className="w-10 h-10 md:w-12 md:h-12 rounded-xl bg-electric/10 border border-electric/30 flex items-center justify-center group-hover:bg-electric/20 transition-colors">
              <i className="fas fa-microchip text-electric group-hover:rotate-180 transition-transform duration-500"></i>
            </div>
            <span className="text-slate-900 dark:text-white">RIFAT<span className="text-neon">_</span></span>
          </Link>

          <div className={`absolute top-full left-0 mt-4 w-full bg-white dark:bg-[#04091a] rounded-3xl flex flex-col p-6 gap-6 md:static md:w-auto md:bg-transparent md:border-none md:p-0 md:flex md:flex-row items-center md:gap-10 text-xs md:text-sm font-black tracking-widest uppercase transition-all duration-200 shadow-2xl md:shadow-none border border-slate-200/50 dark:border-white/5 md:border-none z-50 ${menuOpen ? 'opacity-100 visible translate-y-0' : 'opacity-0 invisible md:opacity-100 md:visible translate-y-2 md:translate-y-0'}`}>
            <Link href="/about" className={`nav-link transition-colors relative after:absolute after:-bottom-2 md:after:-bottom-3 after:left-0 after:h-1 after:bg-neon after:transition-all after:duration-300 w-fit inline-block ${activeSection === 'about' ? 'text-slate-900 dark:text-white after:w-full' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white after:w-0 hover:after:w-full'}`} onClick={() => setMenuOpen(false)}>ABOUT</Link>
            <Link href="/skills" className={`nav-link transition-colors relative after:absolute after:-bottom-2 md:after:-bottom-3 after:left-0 after:h-1 after:bg-electric after:transition-all after:duration-300 w-fit inline-block ${activeSection === 'skills' ? 'text-slate-900 dark:text-white after:w-full' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white after:w-0 hover:after:w-full'}`} onClick={() => setMenuOpen(false)}>SKILLS</Link>
            <Link href="/projects" className={`nav-link transition-colors relative after:absolute after:-bottom-2 md:after:-bottom-3 after:left-0 after:h-1 after:bg-energy after:transition-all after:duration-300 w-fit inline-block ${activeSection === 'projects' ? 'text-slate-900 dark:text-white after:w-full' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white after:w-0 hover:after:w-full'}`} onClick={() => setMenuOpen(false)}>PROJECTS</Link>
            <Link href="/achievements" className={`nav-link transition-colors relative after:absolute after:-bottom-2 md:after:-bottom-3 after:left-0 after:h-1 after:bg-circuit after:transition-all after:duration-300 w-fit inline-block ${activeSection === 'achievements' ? 'text-slate-900 dark:text-white after:w-full' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white after:w-0 hover:after:w-full'}`} onClick={() => setMenuOpen(false)}>LOGS</Link>
          </div>

          <div className="flex items-center gap-3 md:gap-6">
            <button onClick={toggleTheme} aria-label="Toggle Theme" className="tap-press w-10 h-10 md:w-12 md:h-12 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-white/10 flex items-center justify-center hover:text-energy hover:scale-105 text-slate-700 dark:text-white">
              <i className={`fas ${isDark ? 'fa-sun' : 'fa-moon'}`}></i>
            </button>
            <Link href="/contact" className={`nav-link tap-press hidden md:flex px-8 py-3 border-2 rounded-xl font-black transition-all uppercase tracking-widest text-sm ${activeSection === 'contact' ? 'bg-neon text-black border-neon' : 'bg-transparent border-electric dark:border-white/20 hover:border-neon text-electric dark:text-white hover:bg-neon hover:text-white dark:hover:text-black'}`}>CONTACT ME</Link>
            <button onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle Menu" className="tap-press md:hidden text-xl w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-white/10 flex items-center justify-center focus:outline-none text-slate-700 dark:text-white hover:text-neon">
              <i className={`fas transition-transform duration-300 ${menuOpen ? 'fa-times rotate-90' : 'fa-bars'}`}></i>
            </button>
          </div>
        </div>
      </nav>

      <main className="min-h-screen pt-28 pb-16 px-4 md:px-6 flex items-center relative overflow-hidden" id="home">
        <div
          className="hidden md:block absolute top-12 right-10 w-[440px] h-[440px] rounded-full pointer-events-none opacity-60"
          style={{ background: 'radial-gradient(circle, rgba(14,165,233,0.16) 0%, transparent 70%)' }}
        ></div>
        <div
          className="hidden md:block absolute bottom-10 left-10 w-[460px] h-[460px] rounded-full pointer-events-none opacity-55"
          style={{ background: 'radial-gradient(circle, rgba(6,182,212,0.12) 0%, transparent 70%)' }}
        ></div>

        <div className="max-w-5xl mx-auto grid lg:grid-cols-2 gap-10 lg:gap-12 items-center lg:items-start w-full mt-6 md:mt-0 relative z-10">
          <div className="hero-reveal order-2 lg:order-1 text-center lg:text-left">
            <h1 className="text-4xl md:text-6xl lg:text-8xl font-black leading-[1.1] mb-4 md:mb-6 tracking-tighter text-slate-900 dark:text-white">
              REJUYANUL <br className="hidden md:block" /> HAQUE <br className="hidden md:block" />
              <span className="text-gradient drop-shadow-[0_2px_10px_rgba(6,182,212,0.2)] dark:drop-shadow-[0_0_24px_rgba(6,182,212,0.35)] ml-2 md:ml-0">RIFAT</span>
            </h1>

            <div className="min-h-[3rem] md:min-h-[3.25rem] mb-4 md:mb-8 text-base sm:text-xl md:text-2xl lg:text-[22px] xl:text-[25px] font-bold text-slate-700 dark:text-slate-300 flex justify-center lg:justify-start items-center">
              <RoleTyper roles={PORTFOLIO_CONFIG.roles} />
            </div>

            <p className="text-sm md:text-lg lg:text-xl max-w-xl text-slate-600 dark:text-slate-400 mb-8 md:mb-10 leading-relaxed mx-auto lg:mx-0 font-medium">
              "I build real systems, not just concepts." <br className="hidden md:block" />
              Electrical, Electronics, Robotics, Mechatronics ও IoT থেকে শুরু করে Innovation, Modern Tech, Web Tools, App, Website এবং MERN ও Modern Tech Stack—সবকিছুর সমন্বয়ে বাস্তব ও স্কেলেবল সিস্টেম তৈরি করি এবং ১০,০০০+ সক্রিয় ইউজার বেস পরিচালনা করছি।
            </p>

            <div className="flex flex-col sm:flex-row justify-center lg:justify-start gap-4 md:gap-6">
              <Link href="/projects" className="nav-link tap-press px-6 py-4 md:px-10 md:py-5 bg-transparent border-2 border-neon text-neon rounded-2xl font-black flex items-center justify-center gap-3 hover:bg-neon hover:text-white dark:hover:text-black transition-all duration-200 md:hover:-translate-y-0.5 uppercase tracking-wider relative overflow-hidden group text-sm md:text-base">
                <span className="relative z-10 flex items-center gap-2">Explore Work <i className="fas fa-arrow-right md:group-hover:translate-x-1 transition-transform"></i></span>
              </Link>
              <Link href="/contact" className="nav-link tap-press px-6 py-4 md:px-10 md:py-5 relative overflow-hidden rounded-2xl font-black transition-all duration-200 flex items-center justify-center gap-3 text-slate-900 dark:text-white uppercase tracking-wider text-sm md:text-base group border border-slate-300 dark:border-white/10 bg-white/60 dark:bg-slate-900/60 md:hover:border-electric/50 md:hover:-translate-y-0.5">
                <i className="fas fa-satellite-dish text-electric md:group-hover:rotate-12 transition-transform duration-200 relative z-10"></i>
                <span className="relative z-10">Connect</span>
              </Link>
            </div>

            <div className="mt-8 grid grid-cols-3 gap-3 max-w-xl mx-auto lg:mx-0">
              {PORTFOLIO_CONFIG.highlights.map((stat, idx) => (
                <div
                  key={idx}
                  onMouseMove={handleCardSpotlight}
                  className="neo-glass spotlight-card hover-glow rounded-2xl p-3 md:p-4 text-center lg:text-left border border-slate-200/70 dark:border-white/10"
                >
                  <div
                    ref={el => { statRefs.current[idx] = el; }}
                    className={`relative z-10 text-xl md:text-3xl font-black tabular-nums ${stat.accent} tracking-tight`}
                  >
                    {stat.value}
                  </div>
                  <div className="relative z-10 text-[10px] md:text-xs font-bold text-slate-600 dark:text-slate-400 mt-0.5 leading-snug">{stat.label}</div>
                </div>
              ))}
            </div>

            <div className="mt-6 md:mt-8 flex justify-center lg:justify-start gap-3 md:gap-4">
              {PORTFOLIO_CONFIG.socialLinks.map((link, idx) => (
                <a key={idx} href={link.url} target="_blank" rel="noreferrer" className={`tap-press w-12 h-12 md:w-14 md:h-14 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 flex items-center justify-center text-slate-700 dark:text-slate-300 transition-all duration-200 ${link.color} text-xl md:text-2xl md:hover:-translate-y-1 relative group shadow-md`}>
                  <i className={`fab ${link.icon} relative z-10`}></i>
                </a>
              ))}
            </div>
          </div>

          <div className="relative flex justify-center items-center lg:items-start hero-reveal order-1 lg:order-2 mb-6 lg:mb-0 mt-8 lg:mt-[24px]">
            <div
              className="hidden md:block absolute -inset-6 rounded-full pointer-events-none opacity-75"
              style={{ background: 'radial-gradient(circle, rgba(14,165,233,0.18) 0%, rgba(6,182,212,0.1) 45%, transparent 72%)' }}
            ></div>
            <div
              ref={portraitCardRef}
              onMouseMove={handlePortraitMove}
              onMouseLeave={handlePortraitLeave}
              data-interactive="true"
              className="tilt-card relative z-10 w-[80%] max-w-[220px] sm:max-w-[280px] md:max-w-[320px] lg:max-w-[360px] group flex justify-center mx-auto lg:ml-auto lg:mr-8"
            >
              <img src="/rifat.jpg" alt="Rifat" className="w-full h-auto object-cover cursor-pointer rounded-t-[2.5rem] md:rounded-t-[3.5rem] rounded-b-[1.5rem] border-4 border-white/10 dark:border-white/5 shadow-2xl" style={{ WebkitMaskImage: 'linear-gradient(to bottom, black 80%, transparent 100%)', maskImage: 'linear-gradient(to bottom, black 80%, transparent 100%)' }} />
            </div>
          </div>
        </div>
      </main>

      <section id="about" className="py-20 md:py-32 px-4 md:px-6 relative z-10">
        <div className="max-w-5xl mx-auto">
          <div className="flex flex-col items-center mb-16 md:mb-24 text-center gs-reveal">
            <div className="inline-flex items-center justify-center w-12 h-12 md:w-16 md:h-16 rounded-full bg-electric/10 border border-electric/30 mb-4 md:mb-6 shadow-[0_0_15px_rgba(14,165,233,0.1)] dark:shadow-[0_0_20px_rgba(14,165,233,0.2)]">
              <i className="fas fa-bolt text-electric text-2xl md:text-3xl"></i>
            </div>
            <h2 className="text-3xl md:text-5xl lg:text-7xl font-black mb-4 md:mb-6 tracking-tighter text-slate-900 dark:text-white">THE <span className="text-transparent bg-clip-text bg-gradient-to-r from-electric to-neon">JOURNEY</span></h2>
            <p className="text-slate-600 dark:text-slate-400 max-w-2xl text-sm md:text-lg font-medium">ইলেকট্রিক্যাল প্রকৌশল, ইলেকট্রনিক্স এবং বাস্তব সমস্যা সমাধানের সমন্বিত যাত্রা।</p>
          </div>
          <div className="grid lg:grid-cols-2 gap-10 md:gap-16 items-center">
            <div
              onMouseMove={handleCardSpotlight}
              className="neo-glass spotlight-card p-6 md:p-10 rounded-3xl md:rounded-[2.5rem] hover-glow gs-reveal relative overflow-hidden"
            >
              <div
                className="hidden md:block absolute -right-12 -top-12 w-56 h-56 rounded-full pointer-events-none"
                style={{ background: 'radial-gradient(circle, rgba(14,165,233,0.16) 0%, transparent 70%)' }}
              ></div>
              <p className="text-sm md:text-xl leading-relaxed text-slate-700 dark:text-slate-300 mb-6 md:mb-8 relative z-10 font-medium">
                আমি বর্তমানে বগুড়া পলিটেকনিক ইনস্টিটিউটে ডিপ্লোমা ইন ইলেকট্রিক্যাল ইঞ্জিনিয়ারিং (সেশন ২৩-২৪) অধ্যয়ন করছি। তবে আমার কাজের পরিধি কেবল শ্রেণিকক্ষের তাত্ত্বিক শিক্ষায় সীমাবদ্ধ নয়।
              </p>
              <p className="text-sm md:text-xl leading-relaxed text-slate-700 dark:text-slate-300 mb-8 md:mb-10 relative z-10 font-medium">
                ইলেকট্রিক্যাল, ইলেকট্রনিক্স, রোবোটিক্স, মেকাট্রনিক্স ও আইওটি (IoT) থেকে শুরু করে ইনোভেশন, মডার্ন টেক, ওয়েব টুলস, অ্যাপ, ওয়েবসাইট এবং MERN ও মডার্ন টেক স্ট্যাক—সবকিছুর পাশাপাশি ইন্ডাস্ট্রিয়াল ফ্যাব্রিকেশন ও গ্রাফিক্স-মোশন নিয়ে আমি কাজ করি। কোনো প্রাতিষ্ঠানিক কোর্স ছাড়া নিজের পরিশ্রমে এই দক্ষতা অর্জন করে বর্তমানে ১০,০০০+ সক্রিয় ইউজার বেস পরিচালনা করছি।
              </p>
              <div className="flex items-center gap-4 md:gap-6 pt-6 md:pt-8 border-t border-slate-200 dark:border-white/10 relative z-10">
                <div className="w-12 h-12 md:w-16 md:h-16 rounded-2xl bg-white dark:bg-slate-800 flex items-center justify-center text-electric text-xl md:text-2xl border border-electric/30 shadow-[0_0_10px_rgba(14,165,233,0.1)] dark:shadow-[0_0_15px_rgba(14,165,233,0.2)]">
                  <i className="fas fa-graduation-cap"></i>
                </div>
                <div>
                  <h4 className="font-bold text-base md:text-xl text-slate-900 dark:text-white mb-1">ডিপ্লোমা ইন ইলেকট্রিক্যাল ইঞ্জিনিয়ারিং</h4>
                  <p className="text-[10px] md:text-sm text-electric dark:text-neon font-bold tracking-wider uppercase">প্র্যাকটিক্যাল পাওয়ার ও সিস্টেম নলেজ</p>
                </div>
              </div>
            </div>
            <div className="space-y-6 md:space-y-8 relative before:absolute before:inset-0 before:ml-5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-1 before:bg-slate-200/60 dark:before:bg-slate-800/70">
              <div
                aria-hidden="true"
                className="absolute top-0 left-5 -translate-x-px md:left-1/2 md:-translate-x-1/2 w-1 h-full bg-gradient-to-b from-electric via-neon to-energy timeline-spine-fill pointer-events-none"
                style={{ transform: `scaleY(${(activeTimelineIdx + 1) / JOURNEY_MILESTONES.length})` }}
              ></div>
              {JOURNEY_MILESTONES.map((step, idx) => {
                const isSelected = activeTimelineIdx === idx;
                return (
                  <div
                    key={idx}
                    onClick={() => setActiveTimelineIdx(idx)}
                    onMouseEnter={() => setActiveTimelineIdx(idx)}
                    data-interactive="true"
                    className="cursor-pointer relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group gs-reveal"
                  >
                    <div
                      className={`flex items-center justify-center w-10 h-10 md:w-14 md:h-14 rounded-xl md:rounded-2xl border bg-white dark:bg-slate-900 ${step.iconBoxClass} shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 z-10 transition-transform duration-300 ${
                        isSelected ? 'scale-110 ring-2 ring-neon/40' : ''
                      }`}
                    >
                      <i className={`fas ${step.icon} text-lg md:text-xl`}></i>
                    </div>
                    <div
                      onMouseMove={handleCardSpotlight}
                      className={`w-[calc(100%-3.5rem)] md:w-[calc(50%-3.5rem)] neo-glass spotlight-card p-4 md:p-6 rounded-2xl md:rounded-[2rem] transition-all duration-300 ${
                        isSelected
                          ? 'border-neon/60 translate-x-1 md:translate-x-0 md:-translate-y-1 shadow-[0_12px_28px_rgba(6,182,212,0.16)]'
                          : 'hover-glow'
                      }`}
                    >
                      <div className={`relative z-10 font-black text-base md:text-xl ${step.accentText} mb-1 md:mb-2 tracking-wide`}>{step.title}</div>
                      <div className="relative z-10 text-xs md:text-base text-slate-600 dark:text-slate-400 font-medium">{step.description}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      <section id="skills" className="py-20 md:py-32 px-4 md:px-6 relative z-10">
        <div className="absolute inset-0 bg-slate-100/30 dark:bg-slate-900/30 skew-y-3 origin-top-left -z-10 border-y border-slate-200 dark:border-white/5"></div>
        <div className="max-w-5xl mx-auto">
          <div className="mb-12 md:mb-20 gs-reveal flex flex-col md:flex-row items-end justify-between">
            <div>
              <h2 className="text-3xl md:text-5xl lg:text-7xl font-black mb-2 md:mb-4 tracking-tighter text-slate-900 dark:text-white">CORE <span className="text-neon">CAPABILITIES</span></h2>
              <div className="h-1 md:h-1.5 w-20 md:w-32 bg-gradient-to-r from-neon to-electric rounded-full shadow-[0_2px_10px_rgba(6,182,212,0.3)] dark:shadow-[0_0_15px_rgba(6,182,212,0.5)]"></div>
            </div>
            <p className="text-slate-500 dark:text-slate-400 text-xs md:text-sm font-bold tracking-widest uppercase mt-4 md:mt-0">Engineering & Technical Depth</p>
          </div>
          <div ref={coreSkillsGridRef} className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8 gs-stagger-grid">
            {PORTFOLIO_CONFIG.skills.map((skill, idx) => (
              <div
                key={idx}
                onMouseMove={handleCardSpotlight}
                className="gs-card neo-glass spotlight-card p-6 md:p-8 rounded-3xl md:rounded-[2rem] hover-glow group relative z-10 overflow-hidden flex flex-col"
              >
                <div className="flex items-center gap-4 md:gap-5 mb-4 md:mb-5 relative z-20">
                  <div className={`w-12 h-12 md:w-14 md:h-14 rounded-xl md:rounded-2xl bg-white dark:bg-slate-900/50 border border-slate-200 dark:border-white/10 flex items-center justify-center text-xl md:text-2xl ${skill.color} md:group-hover:scale-110 md:group-hover:rotate-6 transition-transform duration-300 shadow-sm shrink-0`}>
                    <i className={`fas ${skill.icon}`}></i>
                  </div>
                  <div>
                    <h3 className="font-black text-lg md:text-xl tracking-wide text-slate-900 dark:text-white leading-tight">{skill.title}</h3>
                    <span className="text-[10px] md:text-xs font-bold text-neon tracking-wide">{skill.level}</span>
                  </div>
                </div>
                <p className="text-xs md:text-sm text-slate-600 dark:text-slate-400 font-medium leading-relaxed mb-4 relative z-20">
                  {skill.summary}
                </p>
                <div className="w-full h-2 rounded-full bg-slate-200 dark:bg-slate-800/90 overflow-hidden mb-5 relative z-20">
                  <div
                    className={`w-full h-full rounded-full bg-gradient-to-r ${skill.barColor} skill-bar-fill ${coreSkillsVisible ? 'skill-bar-active' : ''}`}
                    style={{
                      transform: `scaleX(${coreSkillsVisible ? skill.proficiency / 100 : 0})`,
                      transitionDelay: `${idx * 130}ms`,
                      animationDelay: `${idx * 130 + 350}ms`,
                    }}
                  ></div>
                </div>
                <div className="flex flex-wrap gap-2 relative z-20 mt-auto">
                  {skill.items.map((item, i) => (
                    <span key={i} className="px-3 py-1.5 bg-slate-100 dark:bg-slate-900/60 border border-slate-200 dark:border-white/5 rounded-full text-[10px] md:text-xs font-bold text-slate-700 dark:text-slate-300 shadow-sm md:hover:border-[currentColor] md:hover:text-electric transition-colors cursor-default">{item}</span>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div
            ref={meterContainerRef}
            onMouseMove={handleCardSpotlight}
            className="mt-10 md:mt-14 neo-glass spotlight-card p-6 md:p-10 rounded-3xl md:rounded-[2.5rem] gs-reveal border border-slate-200/70 dark:border-white/10"
          >
            <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-2 mb-6 md:mb-8 pb-4 border-b border-slate-200 dark:border-white/10">
              <div>
                <h3 className="text-xl md:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
                  SKILL <span className="text-electric">PROFICIENCY METER</span>
                </h3>
                <p className="text-xs md:text-sm text-slate-600 dark:text-slate-400 font-medium mt-1">
                  কোন কাজে কতটুকু বাস্তব দক্ষতা ও অভিজ্ঞতা রয়েছে তার সংক্ষিপ্ত পরিসংখ্যান
                </p>
              </div>
              <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-circuit/10 border border-circuit/30 text-circuit text-xs font-black w-fit">
                <i className="fas fa-users"></i>
                <span>10,000+ Active User Base</span>
              </span>
            </div>

            <div className="relative z-10 grid md:grid-cols-2 gap-5 md:gap-7">
              {PORTFOLIO_CONFIG.skillProgress.map((item, idx) => (
                <div key={idx} className="space-y-2">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <span className="text-[10px] uppercase tracking-wider font-black text-neon block">{item.category}</span>
                      <span className="text-xs md:text-sm font-black text-slate-800 dark:text-slate-100">{item.name}</span>
                    </div>
                    <span
                      ref={el => { meterPercentRefs.current[idx] = el; }}
                      className="text-sm md:text-base font-black text-slate-900 dark:text-white tabular-nums shrink-0"
                    >
                      {meterVisible ? item.percent : 0}%
                    </span>
                  </div>
                  <div className="w-full h-2.5 rounded-full bg-slate-200 dark:bg-slate-800/90 overflow-hidden border border-slate-300/40 dark:border-white/5">
                    <div
                      className={`w-full h-full rounded-full bg-gradient-to-r ${item.accentClass} skill-bar-fill ${meterVisible ? 'skill-bar-active' : ''}`}
                      style={{
                        transform: `scaleX(${meterVisible ? item.percent / 100 : 0})`,
                        transitionDelay: `${idx * 120}ms`,
                        animationDelay: `${idx * 120 + 400}ms`,
                      }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section id="spotlight" className="py-20 md:py-32 px-4 md:px-6 relative z-10">
        <div className="max-w-5xl mx-auto">
          <div className="mb-12 md:mb-16 gs-reveal text-center">
            <h2 className="text-3xl md:text-5xl lg:text-7xl font-black mb-2 md:mb-4 tracking-tighter text-slate-900 dark:text-white">PROJECT <span className="text-red-500">SPOTLIGHT</span></h2>
            <p className="text-slate-500 dark:text-slate-400 text-xs md:text-sm font-bold uppercase tracking-widest">Flagship Humanitarian Milestone</p>
          </div>

          <div
            onMouseMove={handleCardSpotlight}
            className="neo-glass spotlight-card hover-glow group rounded-3xl md:rounded-[2.5rem] overflow-hidden gs-reveal border-2 border-red-500/30 shadow-[0_10px_30px_rgba(239,68,68,0.15)] dark:shadow-[0_10px_40px_rgba(239,68,68,0.22)]"
          >
            <Link
              href={`/project/${spotlightProject.id}`}
              className="block relative aspect-[2/1] w-full overflow-hidden bg-[#fff6f6] z-10"
            >
              <img src={spotlightProject.img} alt={spotlightProject.name} className="w-full h-full object-contain md:group-hover:scale-[1.02] transition-transform duration-500" />
            </Link>
            <div className="relative z-10 p-6 md:p-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
              <div className="space-y-2 max-w-2xl">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-500/10 border border-red-500/30 text-red-500 text-xs font-bold">
                  <i className="fas fa-award"></i>
                  <span>বগুড়া পলিটেকনিক অধ্যক্ষ কর্তৃক উদ্বোধিত ও Google Play প্যাকেজ</span>
                </div>
                <Link href={`/project/${spotlightProject.id}`} className="block group-hover:text-neon transition-colors">
                  <h3 className="text-2xl md:text-4xl font-black text-slate-900 dark:text-white">{spotlightProject.name}</h3>
                </Link>
                <p className="text-xs md:text-base text-slate-600 dark:text-slate-300 font-medium leading-relaxed">
                  {spotlightProject.achievement}
                </p>
              </div>
              <div className="flex flex-wrap gap-3 shrink-0">
                <Link
                  href={`/project/${spotlightProject.id}`}
                  className="tap-press px-5 py-3 rounded-2xl border border-slate-300 dark:border-white/15 text-slate-800 dark:text-white font-black text-xs md:text-sm uppercase tracking-wider hover:border-neon inline-flex items-center gap-2"
                >
                  <span>বিস্তারিত পেজ দেখুন</span>
                  <i className="fas fa-arrow-right text-xs"></i>
                </Link>
                <a
                  href={spotlightProject.link}
                  target="_blank"
                  rel="noreferrer"
                  className="tap-press px-6 py-3 bg-red-500 text-white rounded-2xl font-black text-xs md:text-sm uppercase tracking-wider hover:bg-red-600 shadow-[0_0_20px_rgba(239,68,68,0.35)] inline-flex items-center gap-2"
                >
                  <span>Explore App</span>
                  <i className="fas fa-external-link-alt"></i>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="projects" className="py-20 md:py-32 px-4 md:px-6 relative z-10">
        <div className="max-w-5xl mx-auto">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-8 md:mb-12 gs-reveal gap-6">
            <div>
              <h2 className="text-3xl md:text-5xl lg:text-7xl font-black mb-2 md:mb-4 tracking-tighter text-slate-900 dark:text-white">FEATURED <span className="text-transparent bg-clip-text bg-gradient-to-r from-energy to-orange-500">SYSTEMS</span></h2>
              <p className="text-slate-500 dark:text-slate-400 text-xs md:text-sm font-bold uppercase tracking-widest">প্রতিটি প্রজেক্টের কাজ, দর্শন ও ভিজ্যুয়াল প্রদর্শনী</p>
            </div>
          </div>

          <div ref={tabListRef} className="relative flex flex-wrap gap-2 md:gap-3 mb-10 gs-reveal">
            <div
              ref={tabPillRef}
              aria-hidden="true"
              className="tab-pill-indicator absolute top-0 left-0 rounded-2xl bg-neon shadow-[0_0_18px_rgba(6,182,212,0.32)] pointer-events-none opacity-0 z-0"
            ></div>
            {CATEGORY_TABS.map(tab => {
              const isActive = activeCategory === tab.id;
              return (
                <button
                  key={tab.id}
                  ref={el => { tabButtonRefs.current[tab.id] = el; }}
                  type="button"
                  onClick={() => handleCategoryChange(tab.id)}
                  className={`relative z-10 tap-press px-4 py-2.5 rounded-2xl text-xs md:text-sm font-black border inline-flex items-center gap-2 transition-colors duration-200 ${
                    isActive
                      ? 'tab-btn-active text-slate-950'
                      : 'bg-white/75 dark:bg-slate-900/75 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-white/10 hover:border-neon/50'
                  }`}
                >
                  <span>{tab.label}</span>
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-black tabular-nums transition-colors duration-200 ${isActive ? 'bg-slate-950/15 text-slate-950' : 'bg-slate-200/80 dark:bg-slate-800 text-slate-600 dark:text-slate-300'}`}>
                    {categoryCounts[tab.id]}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="grid md:grid-cols-2 gap-6 md:gap-8 gs-stagger-grid">
            {filteredProjects.map((project, idx) => (
              <article
                key={categoryAnimKey > 0 ? `${activeCategory}-${categoryAnimKey}-${project.id}` : project.id}
                onMouseMove={handleCardSpotlight}
                data-interactive="true"
                style={categoryAnimKey > 0 ? { '--stagger-delay': `${Math.min(idx, 6) * 50}ms` } as React.CSSProperties : undefined}
                className={`${categoryAnimKey > 0 ? 'card-stagger' : 'gs-card'} neo-glass spotlight-card hover-glow rounded-3xl md:rounded-[2rem] overflow-hidden group flex flex-col border border-slate-200/80 dark:border-white/10`}
              >
                <Link href={`/project/${project.id}`} className="relative z-10 flex flex-col flex-1">
                  <div className={`relative aspect-[5/3] w-full overflow-hidden border-b border-slate-200/40 dark:border-white/10 ${project.id === 'bpi-blood-finder' ? 'bg-[#fff6f6]' : 'bg-slate-950'}`}>
                    <img
                      src={project.img}
                      alt={project.name}
                      loading="lazy"
                      className={`w-full h-full md:group-hover:scale-[1.03] transition-transform duration-500 ${project.id === 'bpi-blood-finder' ? 'object-contain' : 'object-cover'}`}
                    />
                  </div>

                  <div className="p-5 md:p-7 pb-3 md:pb-4 flex-1">
                    <div className="flex items-center justify-between gap-3 mb-3">
                      <span className="inline-flex items-center gap-2 text-[10px] md:text-xs font-black text-electric dark:text-neon uppercase tracking-wider bg-neon/10 border border-neon/25 px-3 py-1 rounded-full">
                        <i className={`fas ${project.icon}`}></i>
                        <span>{project.categoryLabel}</span>
                      </span>
                      {project.achievement && (
                        <span className="text-[10px] font-bold text-energy bg-energy/10 border border-energy/30 px-2.5 py-1 rounded-full">
                          Milestone
                        </span>
                      )}
                    </div>

                    <h3 className="text-xl md:text-2xl font-black text-slate-900 dark:text-white md:group-hover:text-neon transition-colors leading-tight mb-1.5">
                      {project.name}
                    </h3>
                    <p className="text-xs md:text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">
                      {project.subtitle}
                    </p>
                    <p className="text-xs md:text-sm text-slate-600 dark:text-slate-400 font-medium leading-relaxed line-clamp-2">
                      {project.purpose}
                    </p>
                  </div>
                </Link>

                <div className="relative z-10 px-5 pb-5 md:px-7 md:pb-7 mt-auto">
                  <div className="flex items-center justify-between pt-3 border-t border-slate-200/70 dark:border-white/10">
                    <Link
                      href={`/project/${project.id}`}
                      className="inline-flex items-center gap-2 text-xs md:text-sm font-black text-slate-800 dark:text-white group-hover:text-neon transition-colors"
                    >
                      <span>বিস্তারিত কাজ ও দর্শন দেখুন</span>
                      <i className="fas fa-arrow-right text-xs md:group-hover:translate-x-1 transition-transform"></i>
                    </Link>

                    {project.link !== '#' && (
                      <a
                        href={project.link}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={`Visit ${project.name}`}
                        className="tap-press w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-white/10 flex items-center justify-center text-slate-700 dark:text-white hover:bg-neon hover:text-black hover:border-neon"
                      >
                        <i className="fas fa-external-link-alt text-xs"></i>
                      </a>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="achievements" className="py-20 md:py-32 px-4 md:px-6 relative z-10">
        <div className="absolute inset-0 bg-slate-100/40 dark:bg-slate-900/40 -skew-y-2 origin-bottom-right -z-10 border-y border-slate-200 dark:border-white/10"></div>
        <div className="max-w-5xl mx-auto gs-reveal">
          <div className="text-center mb-12 md:mb-20">
            <h2 className="text-3xl md:text-5xl lg:text-7xl font-black mb-3 tracking-tighter text-slate-900 dark:text-white">IMPACT & <span className="text-electric">ACHIEVEMENTS</span></h2>
            <p className="text-slate-500 dark:text-slate-400 text-xs md:text-sm font-bold uppercase tracking-widest">ইলেকট্রিক্যাল, ইলেকট্রনিক্স ও নেতৃত্বের অর্জনসমূহ</p>
          </div>
          <div className="grid sm:grid-cols-2 gap-6 md:gap-8 gs-stagger-grid">
            {PORTFOLIO_CONFIG.achievements.map((item, idx) => (
              <div
                key={idx}
                onMouseMove={handleCardSpotlight}
                className="gs-card neo-glass spotlight-card hover-glow p-6 md:p-8 rounded-3xl md:rounded-[2rem] group flex flex-col gap-4"
              >
                <div className="relative z-10 flex items-start gap-4">
                  <div className={`w-12 h-12 md:w-16 md:h-16 rounded-2xl bg-white dark:bg-slate-800 border ${item.borderClass} flex items-center justify-center shrink-0 md:group-hover:scale-110 md:group-hover:rotate-3 transition-transform duration-300 shadow-md`}>
                    <i className={`fas ${item.icon} text-xl md:text-3xl ${item.accentClass}`}></i>
                  </div>
                  <div>
                    <span className="inline-block text-[10px] md:text-xs font-bold uppercase tracking-wider text-neon mb-1">{item.badge}</span>
                    <h3 className="font-black text-base md:text-xl text-slate-900 dark:text-white leading-snug">{item.title}</h3>
                  </div>
                </div>
                <p className="relative z-10 text-xs md:text-sm text-slate-600 dark:text-slate-400 font-medium leading-relaxed">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="contact" className="py-20 md:py-32 px-4 md:px-6 relative z-10">
        <div className="max-w-5xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-10 md:gap-16 bg-white/95 dark:bg-slate-900/95 rounded-3xl md:rounded-[3rem] p-6 md:p-16 shadow-[0_10px_30px_rgba(0,0,0,0.05)] dark:shadow-[0_0_40px_rgba(0,0,0,0.6)] border border-slate-200 dark:border-white/10 gs-reveal relative overflow-hidden">
            <div
              className="hidden md:block absolute top-0 right-0 w-[420px] h-[420px] rounded-full pointer-events-none"
              style={{ background: 'radial-gradient(circle, rgba(14,165,233,0.14) 0%, transparent 70%)' }}
            ></div>
            <div
              className="hidden md:block absolute bottom-0 left-0 w-[280px] h-[280px] rounded-full pointer-events-none"
              style={{ background: 'radial-gradient(circle, rgba(6,182,212,0.1) 0%, transparent 70%)' }}
            ></div>

            <div className="relative z-10 flex flex-col justify-center">
              <h2 className="text-3xl md:text-5xl lg:text-7xl font-black mb-4 md:mb-6 tracking-tighter text-slate-900 dark:text-white">INITIATE <span className="text-electric">CONTACT</span></h2>
              <p className="text-slate-600 dark:text-slate-400 mb-8 md:mb-12 text-sm md:text-xl font-medium">নতুন প্রজেক্ট বা কোলাবোরেশনের জন্য ডেটা ট্রান্সমিট করুন।</p>

              <div className="space-y-4 md:space-y-6 mb-8 md:mb-12">
                <button
                  type="button"
                  onClick={() => handleCopyContact('phone', 'ফোন নম্বর', '01522138626')}
                  className="tap-press w-full text-left flex items-center justify-between gap-4 p-3 md:p-4 rounded-2xl hover:bg-slate-100 dark:hover:bg-white/5 transition-colors group border border-transparent hover:border-electric/25"
                >
                  <div className="flex items-center gap-4 md:gap-6">
                    <div className="w-12 h-12 md:w-16 md:h-16 bg-white dark:bg-slate-800 rounded-xl md:rounded-2xl flex items-center justify-center text-electric border border-electric/30 shadow-sm md:group-hover:scale-105 transition-transform text-lg md:text-2xl shrink-0">
                      <i className="fas fa-phone"></i>
                    </div>
                    <div>
                      <p className="text-[10px] md:text-sm text-slate-500 dark:text-slate-400 font-bold uppercase tracking-widest mb-0.5 md:mb-1">Comms Channel</p>
                      <p className="font-black text-lg md:text-2xl text-slate-900 dark:text-white">01522138626</p>
                    </div>
                  </div>
                  <span className="text-xs font-black text-electric px-2.5 py-1 rounded-full bg-electric/10 shrink-0">
                    <i className={`fas ${copiedField === 'phone' ? 'fa-check' : 'fa-copy'}`}></i>
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => handleCopyContact('email', 'ইমেইল ঠিকানা', 'mdrifat7464@gmail.com')}
                  className="tap-press w-full text-left flex items-center justify-between gap-4 p-3 md:p-4 rounded-2xl hover:bg-slate-100 dark:hover:bg-white/5 transition-colors group border border-transparent hover:border-neon/25"
                >
                  <div className="flex items-center gap-4 md:gap-6 min-w-0">
                    <div className="w-12 h-12 md:w-16 md:h-16 bg-white dark:bg-slate-800 rounded-xl md:rounded-2xl flex items-center justify-center text-neon border border-neon/30 shadow-sm md:group-hover:scale-105 transition-transform text-lg md:text-2xl shrink-0">
                      <i className="fas fa-envelope"></i>
                    </div>
                    <div className="min-w-0">
                      <p className="text-[10px] md:text-sm text-slate-500 dark:text-slate-400 font-bold uppercase tracking-widest mb-0.5 md:mb-1">Data Stream</p>
                      <p className="font-black text-base md:text-2xl text-slate-900 dark:text-white break-all">mdrifat7464@gmail.com</p>
                    </div>
                  </div>
                  <span className="text-xs font-black text-neon px-2.5 py-1 rounded-full bg-neon/10 shrink-0">
                    <i className={`fas ${copiedField === 'email' ? 'fa-check' : 'fa-copy'}`}></i>
                  </span>
                </button>

                <div className="flex items-center gap-4 md:gap-6 p-3 md:p-4 rounded-2xl hover:bg-slate-100 dark:hover:bg-white/5 transition-colors group">
                  <div className="w-12 h-12 md:w-16 md:h-16 bg-white dark:bg-slate-800 rounded-xl md:rounded-2xl flex items-center justify-center text-energy border border-energy/30 shadow-sm md:group-hover:scale-105 transition-transform text-lg md:text-2xl shrink-0">
                    <i className="fas fa-map-marker-alt"></i>
                  </div>
                  <div>
                    <p className="text-[10px] md:text-sm text-slate-500 dark:text-slate-400 font-bold uppercase tracking-widest mb-0.5 md:mb-1">Coordinates</p>
                    <p className="font-black text-lg md:text-2xl text-slate-900 dark:text-white">বগুড়া, বাংলাদেশ</p>
                  </div>
                </div>
              </div>
              <div className="flex gap-3 md:gap-4">
                {PORTFOLIO_CONFIG.socialLinks.map((link, idx) => (
                  <a key={idx} href={link.url} target="_blank" rel="noreferrer" className={`tap-press w-12 h-12 md:w-14 md:h-14 rounded-xl md:rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 flex items-center justify-center text-slate-700 dark:text-slate-300 transition-all duration-200 ${link.color} text-xl md:text-2xl md:hover:-translate-y-1 relative group shadow-sm`}>
                    <i className={`fab ${link.icon} relative z-10`}></i>
                  </a>
                ))}
              </div>
            </div>

            <div className="relative z-10 bg-slate-50/80 dark:bg-slate-950/80 p-6 md:p-10 rounded-2xl md:rounded-[2rem] border border-slate-200 dark:border-white/5 shadow-inner mt-8 lg:mt-0">
              <form id="contactForm" className="space-y-4 md:space-y-6" noValidate onSubmit={handleFormSubmit}>
                <div>
                  <label className="block text-[10px] md:text-xs font-black uppercase tracking-widest text-slate-500 dark:text-slate-400 mb-2 md:mb-3">Identity [Name]</label>
                  <input type="text" name="senderName" id="senderName" className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg md:rounded-xl px-4 md:px-5 py-3 md:py-4 outline-none focus:border-electric focus:ring-1 focus:ring-electric transition-all text-sm md:text-base text-slate-900 dark:text-white font-medium shadow-sm" />
                </div>
                <div>
                  <label className="block text-[10px] md:text-xs font-black uppercase tracking-widest text-slate-500 dark:text-slate-400 mb-2 md:mb-3">Ping Address [Phone]</label>
                  <input type="text" name="senderPhone" id="senderPhone" className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg md:rounded-xl px-4 md:px-5 py-3 md:py-4 outline-none focus:border-electric focus:ring-1 focus:ring-electric transition-all text-sm md:text-base text-slate-900 dark:text-white font-medium shadow-sm" />
                </div>
                <div>
                  <label className="block text-[10px] md:text-xs font-black uppercase tracking-widest text-slate-500 dark:text-slate-400 mb-2 md:mb-3">Payload [Message]</label>
                  <textarea name="senderMsg" id="senderMsg" rows={4} className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg md:rounded-xl px-4 md:px-5 py-3 md:py-4 outline-none focus:border-electric focus:ring-1 focus:ring-electric transition-all text-sm md:text-base text-slate-900 dark:text-white font-medium resize-none shadow-sm"></textarea>
                </div>
                <button type="submit" disabled={isSubmitting} className="w-full py-4 md:py-5 bg-gradient-to-r from-electric to-neon text-white dark:text-black rounded-lg md:rounded-xl font-black text-base md:text-xl md:hover:shadow-[0_10px_20px_rgba(6,182,212,0.3)] md:dark:hover:shadow-[0_0_30px_rgba(6,182,212,0.5)] md:hover:-translate-y-1 md:hover:scale-[1.01] transition-all active:scale-95 uppercase tracking-widest mt-2 md:mt-4 disabled:opacity-50 disabled:hover:translate-y-0 disabled:hover:scale-100 disabled:cursor-not-allowed">
                  {isSubmitting ? (
                    <><i className="fas fa-spinner fa-spin"></i> TRANSMITTING...</>
                  ) : (
                    <>Transmit <i className="fas fa-paper-plane ml-2 md:ml-3"></i></>
                  )}
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>

      <footer className="py-6 md:py-10 border-t border-slate-200 dark:border-white/5 text-center relative z-10 bg-slate-100 dark:bg-[#02040f] w-full mt-auto">
        <p className="text-slate-500 font-black tracking-widest text-[10px] md:text-xs uppercase flex items-center justify-center gap-2 md:gap-3">
          <span>SYS.VERSION 2.1</span>
          <span className="w-1.5 h-1.5 rounded-full bg-neon animate-pulse"></span>
          <span>ENGINEERED BY RIFAT</span>
        </p>
      </footer>

      <button
        onClick={scrollToTop}
        aria-label="Scroll to top"
        className={`tap-press fixed bottom-6 right-6 md:bottom-10 md:right-10 z-[40] w-12 h-12 md:w-14 md:h-14 bg-electric/95 dark:bg-electric text-white rounded-full shadow-[0_6px_20px_rgba(14,165,233,0.4)] flex items-center justify-center text-xl md:hover:scale-110 md:hover:-translate-y-1 hover:bg-neon transition-all duration-200 ${showScrollTop ? 'opacity-100 visible translate-y-0' : 'opacity-0 invisible translate-y-6'}`}
      >
        <i className="fas fa-arrow-up"></i>
      </button>
    </div>
  );
}
