"use client";

import React, { useRef } from 'react';
import { hapticFeedback } from '../../utils/haptics';

interface ButtonProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'onClick'> {
  onClick?: (e: React.MouseEvent<HTMLButtonElement>) => unknown;
  variant?: 'primary' | 'secondary' | 'danger' | 'success' | 'outline' | 'ghost' | 'custom';
  size?: 'small' | 'medium' | 'large' | 'custom' | 'sm' | 'md' | 'lg';
  isLoading?: boolean;
  loadingText?: string;
  showShimmer?: boolean;
  spinnerOnly?: boolean;
}

const Button: React.FC<ButtonProps> = ({
  children,
  onClick,
  type = 'button',
  variant = 'custom',
  size = 'custom',
  className = '',
  isLoading = false,
  loadingText = 'প্রসেসিং...',
  disabled = false,
  showShimmer = true,
  spinnerOnly = false,
  ...props
}) => {
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [internalLoading, setInternalLoading] = React.useState(false);

  const variants = {
    primary: 'bg-blue-600 hover:bg-blue-700 text-white shadow-tint-blue border-0',
    secondary: 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700 border border-gray-200 dark:border-gray-700',
    danger: 'bg-red-600 hover:bg-red-700 text-white shadow-tint-red border-0',
    success: 'bg-green-500 hover:bg-green-600 text-white shadow-tint-green border-0',
    outline: 'bg-transparent border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800',
    ghost: 'bg-transparent text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 border-0',
    custom: ''
  };

  const sizes = {
    small: 'py-1.5 px-3 text-xs rounded-lg',
    medium: 'py-2.5 px-4 text-sm rounded-xl',
    large: 'py-3 px-6 text-base rounded-2xl',
    custom: ''
  };

  const normalizedSize = size === 'sm' ? 'small' : size === 'md' ? 'medium' : size === 'lg' ? 'large' : size;
  const variantClasses = variants[variant] || variants.custom;
  const sizeClasses = sizes[normalizedSize as keyof typeof sizes] || sizes.custom;
  const isCurrentlyLoading = isLoading || internalLoading;

  const isSmall = React.useMemo(() => {
    if (spinnerOnly) return true;
    if (normalizedSize === 'small') return true;
    if (/(?:^|\s)(w-[56789]|w-1[012]|w-\[\d+px\]|h-[56789]|h-1[012]|h-\[\d+px\]|text-xs|text-\[\d+px\]|px-[123]|px-2\.5|p-1|p-1\.5|p-2|!p-0)(?:$|\s)/.test(className)) {
      return true;
    }
    let hasText = false;
    const checkText = (nodes: React.ReactNode) => {
      React.Children.forEach(nodes, (child) => {
        if (typeof child === 'string' && child.trim().length > 0) hasText = true;
        if (typeof child === 'number') hasText = true;
        if (React.isValidElement<{ children?: React.ReactNode }>(child) && child.props && child.props.children) {
          checkText(child.props.children);
        }
      });
    };
    checkText(children);
    return !hasText;
  }, [spinnerOnly, normalizedSize, className, children]);

  const getAutoLoadingText = (childText: React.ReactNode, fallback: string) => {
    if (typeof childText !== 'string') return fallback;
    const text = childText.trim();
    if (text === 'সেভ করুন' || text === 'পরিবর্তন সেভ করুন') return 'সেভ হচ্ছে...';
    if (text === 'তৈরি করুন' || text === 'লিংক তৈরি করুন') return 'তৈরি হচ্ছে...';
    if (text === 'সংরক্ষণ করুন') return 'সংরক্ষণ হচ্ছে...';
    if (text === 'আপডেট করুন') return 'আপডেট হচ্ছে...';
    if (text === 'ডিলিট করুন' || text === 'ডিলিট' || text === 'হ্যাঁ, মুছুন') return 'মোছা হচ্ছে...';
    if (text === 'সাবমিট করুন') return 'সাবমিট হচ্ছে...';
    return fallback;
  };

  const finalLoadingText = getAutoLoadingText(children, loadingText);
  const hasPosition = className.includes('absolute') || className.includes('fixed') || className.includes('relative') || className.includes('sticky');
  const positionClass = hasPosition ? '' : 'relative';
  const baseStructure = variant !== 'custom' ? 'inline-flex items-center justify-center font-bold gap-2' : '';

  const createRipple = (event: React.MouseEvent<HTMLButtonElement>) => {
    const button = buttonRef.current;
    if (!button) return;
    const circle = document.createElement('span');
    const diameter = Math.max(button.clientWidth, button.clientHeight);
    const radius = diameter / 2;
    const rect = button.getBoundingClientRect();
    circle.style.width = circle.style.height = `${diameter}px`;
    circle.style.left = `${event.clientX - rect.left - radius}px`;
    circle.style.top = `${event.clientY - rect.top - radius}px`;
    circle.classList.add('ripple-span');
    const existingRipple = button.querySelector('.ripple-span');
    if (existingRipple) existingRipple.remove();
    button.appendChild(circle);
    setTimeout(() => circle.remove(), 600);
  };

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (isCurrentlyLoading || disabled) return;
    if (variant === 'danger') {
      hapticFeedback.medium();
    } else {
      hapticFeedback.light();
    }
    createRipple(e);
    if (onClick) {
      const result = onClick(e);
      if (result && typeof (result as Promise<unknown>).finally === 'function') {
        setInternalLoading(true);
        (result as Promise<unknown>).finally(() => setInternalLoading(false));
      }
    }
  };

  return (
    <button
      ref={buttonRef}
      type={type}
      onClick={handleClick}
      disabled={disabled || isCurrentlyLoading}
      aria-disabled={disabled || isCurrentlyLoading}
      className={`${positionClass} overflow-hidden transition-all ${baseStructure} ${variantClasses} ${sizeClasses} ${className} ${(isCurrentlyLoading || disabled) ? 'opacity-80 cursor-not-allowed pointer-events-none' : 'active:scale-[0.98]'} outline-none focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/50 focus:ring-0`}
      {...props}
    >
      {showShimmer && !isCurrentlyLoading && !disabled && (
        <div className={`absolute top-0 bottom-0 left-0 w-1/2 bg-gradient-to-r from-transparent ${['primary', 'danger', 'success'].includes(variant) ? 'via-white/40' : 'via-white/40 dark:via-white/20'} to-transparent pointer-events-none animate-shimmer-btn`}></div>
      )}

      {isCurrentlyLoading ? (
        isSmall ? (
          <span className="flex items-center justify-center h-full w-full">
            <i className="fa-solid fa-spinner fa-spin text-[inherit]"></i>
          </span>
        ) : variant !== 'custom' ? (
          <>
            <span className="text-[inherit] font-[inherit]">{finalLoadingText}</span>
            <i className="fa-solid fa-spinner fa-spin"></i>
          </>
        ) : (
          <span className="flex items-center justify-center gap-2 h-full w-full">
            <span className="text-[inherit] font-[inherit]">{finalLoadingText}</span>
            <i className="fa-solid fa-spinner fa-spin"></i>
          </span>
        )
      ) : variant !== 'custom' ? (
        <>{children}</>
      ) : (
        children
      )}
    </button>
  );
};

export default Button;
