"use client";

import React, { useEffect, useRef } from 'react';

export const copyTextToClipboard = async (value: string): Promise<boolean> => {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(value);
      return true;
    }
  } catch {
  }

  try {
    const el = document.createElement('textarea');
    el.value = value;
    el.setAttribute('readonly', '');
    el.style.position = 'fixed';
    el.style.opacity = '0';
    document.body.appendChild(el);
    el.select();
    const copied = document.execCommand('copy');
    document.body.removeChild(el);
    return copied;
  } catch {
    return false;
  }
};

export const handleCardSpotlight = (e: React.MouseEvent<HTMLElement>) => {
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  const rect = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty('--mx', `${e.clientX - rect.left}px`);
  e.currentTarget.style.setProperty('--my', `${e.clientY - rect.top}px`);
};

export const FloatingBackgroundIcons = () => {
  const elements = [
    { icon: "fa-bolt", left: "8%", top: "22%", delay: "0s", duration: "13s", size: "text-2xl md:text-3xl", color: "text-electric", anim: "animate-float-1" },
    { icon: "fa-microchip", left: "86%", top: "18%", delay: "1.5s", duration: "16s", size: "text-3xl md:text-4xl", color: "text-neon", anim: "animate-float-2" },
    { icon: "fa-network-wired", left: "14%", top: "68%", delay: "3s", duration: "15s", size: "text-2xl md:text-3xl", color: "text-cyan-400", anim: "animate-float-2" },
    { icon: "fa-satellite", left: "78%", top: "48%", delay: "0.8s", duration: "14s", size: "text-xl md:text-2xl", color: "text-blue-400", anim: "animate-float-1" },
    { icon: "fa-cogs", left: "90%", top: "78%", delay: "2.2s", duration: "17s", size: "text-2xl md:text-3xl", color: "text-electric", anim: "animate-float-1" },
    { icon: "fa-robot", left: "48%", top: "12%", delay: "4s", duration: "16s", size: "text-2xl md:text-3xl", color: "text-neon", anim: "animate-float-2" },
    { icon: "fa-wave-square", left: "34%", top: "84%", delay: "1.2s", duration: "15s", size: "text-xl md:text-2xl", color: "text-energy", anim: "animate-float-1" },
    { icon: "fa-globe", left: "62%", top: "74%", delay: "3.5s", duration: "18s", size: "text-2xl md:text-3xl", color: "text-cyan-500", anim: "animate-float-2" },
  ];

  return (
    <div className="fixed inset-0 w-full h-full pointer-events-none z-[-1] overflow-hidden opacity-[0.14] dark:opacity-[0.12]">
      {elements.map((el, i) => (
        <i
          key={i}
          className={`fas ${el.icon} ${el.size} ${el.color} ${el.anim} absolute`}
          style={{
            left: el.left,
            top: el.top,
            animationDelay: el.delay,
            animationDuration: el.duration,
          }}
        ></i>
      ))}
    </div>
  );
};

export const CustomCursorOverlay = () => {
  const cursorRef = useRef<HTMLDivElement>(null);
  const cursorRingRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (!finePointer || reducedMotion) return;

    document.documentElement.classList.add('custom-cursor-active');

    let cursorRaf = 0;
    let targetX = -100;
    let targetY = -100;
    let ringX = -100;
    let ringY = -100;
    let cursorVisible = false;
    let currentScale = 1;
    let targetScale = 1;

    const animateCursor = () => {
      ringX += (targetX - ringX) * 0.18;
      ringY += (targetY - ringY) * 0.18;
      currentScale += (targetScale - currentScale) * 0.2;

      if (cursorRef.current) {
        cursorRef.current.style.transform = `translate3d(${targetX}px, ${targetY}px, 0) translate(-50%, -50%) scale(${targetScale})`;
      }
      if (cursorRingRef.current) {
        cursorRingRef.current.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) translate(-50%, -50%) scale(${currentScale})`;
      }

      if (
        Math.abs(targetX - ringX) > 0.25 ||
        Math.abs(targetY - ringY) > 0.25 ||
        Math.abs(targetScale - currentScale) > 0.01
      ) {
        cursorRaf = requestAnimationFrame(animateCursor);
      } else {
        cursorRaf = 0;
      }
    };

    const scheduleCursorTick = () => {
      if (!cursorRaf) {
        cursorRaf = requestAnimationFrame(animateCursor);
      }
    };

    const handleMouseMove = (e: MouseEvent) => {
      targetX = e.clientX;
      targetY = e.clientY;
      if (!cursorVisible) {
        ringX = targetX;
        ringY = targetY;
        cursorVisible = true;
        if (cursorRef.current) cursorRef.current.style.opacity = '1';
        if (cursorRingRef.current) cursorRingRef.current.style.opacity = '1';
      }
      scheduleCursorTick();
    };

    const handleMouseOver = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;
      if (target.closest('a, button, input, textarea, [data-interactive], img')) {
        targetScale = 1.45;
        if (cursorRingRef.current) cursorRingRef.current.style.borderColor = '#0ea5e9';
        scheduleCursorTick();
      }
    };

    const handleMouseOut = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;
      if (target.closest('a, button, input, textarea, [data-interactive], img')) {
        targetScale = 1;
        if (cursorRingRef.current) cursorRingRef.current.style.borderColor = 'rgba(6, 182, 212, 0.55)';
        scheduleCursorTick();
      }
    };

    const handleMouseLeaveWindow = () => {
      cursorVisible = false;
      if (cursorRef.current) cursorRef.current.style.opacity = '0';
      if (cursorRingRef.current) cursorRingRef.current.style.opacity = '0';
    };

    document.addEventListener('mousemove', handleMouseMove, { passive: true });
    document.addEventListener('mouseover', handleMouseOver, { passive: true });
    document.addEventListener('mouseout', handleMouseOut, { passive: true });
    document.documentElement.addEventListener('mouseleave', handleMouseLeaveWindow);

    return () => {
      document.documentElement.classList.remove('custom-cursor-active');
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseover', handleMouseOver);
      document.removeEventListener('mouseout', handleMouseOut);
      document.documentElement.removeEventListener('mouseleave', handleMouseLeaveWindow);
      if (cursorRaf) cancelAnimationFrame(cursorRaf);
    };
  }, []);

  return (
    <>
      <div id="custom-cursor" ref={cursorRef} className="hidden md:block"></div>
      <div id="cursor-ring" ref={cursorRingRef} className="hidden md:block"></div>
    </>
  );
};
