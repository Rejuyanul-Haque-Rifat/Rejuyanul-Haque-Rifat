"use client";

import React from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Button from '../ui/Button';
import { hapticFeedback } from '../../utils/haptics';

interface PageHeaderProps {
  title: React.ReactNode;
  onBack?: () => void;
  className?: string;
  showBack?: boolean;
  fallbackPath?: string;
  rightElement?: React.ReactNode;
  showMenu?: boolean;
  onMenu?: () => void;
}

export default function PageHeader({
  title,
  onBack,
  className = '',
  showBack = true,
  fallbackPath = '/',
  rightElement,
  showMenu,
  onMenu
}: PageHeaderProps) {
  const router = useRouter();
  const pathname = usePathname() || '';

  const handleBack = () => {
    hapticFeedback.light();
    if (onBack) {
      onBack();
    } else if (typeof window !== 'undefined' && window.history.length > 1) {
      router.back();
    } else {
      router.push(fallbackPath);
    }
  };

  const handleMenu = () => {
    hapticFeedback.light();
    if (onMenu) {
      onMenu();
    } else {
      window.dispatchEvent(new CustomEvent('open-admin-sidebar'));
    }
  };

  const isAdmin = pathname === '/admin' || pathname.startsWith('/admin/');
  const shouldShowMenu = showMenu !== undefined ? showMenu : (!showBack && isAdmin);
  const adminDesktopStyles = 'lg:my-3 lg:rounded-2xl lg:shadow-xs lg:border lg:border-black/[0.05] dark:lg:border-white/10';

  return (
    <header className={`sub-page-header min-h-[60px] sm:min-h-[65px] ${adminDesktopStyles} ${className}`}>
      {showBack ? (
        <Button onClick={handleBack} className="back-btn" aria-label="Go Back">
          <i className="fa-solid fa-arrow-left text-xl"></i>
        </Button>
      ) : shouldShowMenu ? (
        <button
          type="button"
          onClick={handleMenu}
          className="back-btn lg:!hidden"
          aria-label="Toggle Navigation Menu"
          title="মেনু"
        >
          <i className="fa-solid fa-bars text-xl"></i>
        </button>
      ) : null}
      <h1
        className={`min-w-0 flex-1 text-center truncate px-2 ${
          !showBack && !rightElement
            ? shouldShowMenu
              ? 'lg:!pr-0'
              : '!pr-0'
            : rightElement
            ? '!pr-0'
            : ''
        }`}
      >
        {title}
      </h1>
      {rightElement}
    </header>
  );
}
