import React from 'react';
import { Search, X } from 'lucide-react';

export interface SearchInputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size' | 'onChange' | 'value' | 'color'> {
  value: string;
  onChange: (value: string) => void;
  onClear?: () => void;
  placeholder?: string;
  color?: 'blue' | 'emerald' | 'rose' | 'amber' | 'indigo' | 'teal' | 'gray' | 'none';
  size?: 'sm' | 'md' | 'compact';
  rounded?: 'xl' | '2xl' | 'full' | 'md' | 'none';
  bgVariant?: 'white' | 'gray' | 'translucent' | 'none';
  className?: string;
  containerClassName?: string;
  autoFocus?: boolean;
  disabled?: boolean;
  inputRef?: React.RefObject<HTMLInputElement | null>;
}

const COLOR_CLASSES: Record<NonNullable<SearchInputProps['color']>, { focus: string; active: string }> = {
  blue: {
    focus: 'focus:border-transparent focus:ring-2 focus:ring-blue-500/40',
    active: 'border-transparent ring-2 ring-blue-500/40'
  },
  emerald: {
    focus: 'focus:border-transparent focus:ring-2 focus:ring-emerald-500/40',
    active: 'border-transparent ring-2 ring-emerald-500/40'
  },
  rose: {
    focus: 'focus:border-transparent focus:ring-2 focus:ring-rose-500/40',
    active: 'border-transparent ring-2 ring-rose-500/40'
  },
  amber: {
    focus: 'focus:border-transparent focus:ring-2 focus:ring-amber-500/40',
    active: 'border-transparent ring-2 ring-amber-500/40'
  },
  indigo: {
    focus: 'focus:border-transparent focus:ring-2 focus:ring-indigo-500/30',
    active: 'border-transparent ring-2 ring-indigo-500/30'
  },
  teal: {
    focus:
      'focus:border-transparent focus:ring-2 focus:ring-[#054c52]/30 dark:focus:ring-[#2dd4bf]/40 focus:bg-white dark:focus:bg-[#1C1C1E]',
    active: 'border-transparent ring-2 ring-[#054c52]/30 dark:ring-[#2dd4bf]/40'
  },
  gray: {
    focus: 'focus:border-transparent focus:ring-2 focus:ring-gray-400/30',
    active: 'border-transparent ring-2 ring-gray-400/30'
  },
  none: { focus: '', active: '' }
};

const BG_CLASSES: Record<NonNullable<SearchInputProps['bgVariant']>, string> = {
  white: 'bg-white dark:bg-[#1C1C1E] border border-gray-200/80 dark:border-white/10',
  gray: 'bg-gray-50 dark:bg-gray-800/60 border border-gray-200/80 dark:border-white/10',
  translucent:
    'bg-white/80 dark:bg-[#1C1C1E]/80 backdrop-blur-md border border-gray-200/80 dark:border-white/10',
  none: ''
};

const ROUNDED_CLASSES: Record<NonNullable<SearchInputProps['rounded']>, string> = {
  xl: 'rounded-xl',
  '2xl': 'rounded-2xl',
  full: 'rounded-full',
  md: 'rounded-[11px]',
  none: ''
};

export default function SearchInput({
  value,
  onChange,
  onClear,
  placeholder = 'অনুসন্ধান করুন...',
  color = 'blue',
  size = 'md',
  rounded = '2xl',
  bgVariant = 'white',
  className = '',
  containerClassName = '',
  autoFocus = false,
  disabled = false,
  inputRef,
  ...restProps
}: SearchInputProps) {
  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onClear) {
      onClear();
    } else {
      onChange('');
    }
    if (inputRef && 'current' in inputRef && inputRef.current) {
      inputRef.current.focus();
    }
  };

  const isSmall = size === 'sm';
  const isCompact = size === 'compact';
  const colorConfig = COLOR_CLASSES[color] || COLOR_CLASSES.blue;
  const bgClass = BG_CLASSES[bgVariant] || BG_CLASSES.white;
  const roundedClass = ROUNDED_CLASSES[rounded] || ROUNDED_CLASSES['2xl'];
  const hasValue = Boolean(value && String(value).trim().length > 0);

  const sizeClasses = isCompact
    ? 'h-9 sm:h-9.5 pl-8.5 sm:pl-9 pr-7 sm:pr-8 text-[13px] sm:text-[14px]'
    : isSmall
    ? 'py-2 pl-9 pr-8 text-xs sm:text-sm'
    : 'py-3 pl-11 pr-10 text-sm';

  const iconClasses = isCompact
    ? 'left-3 w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#8E8E93]'
    : isSmall
    ? 'left-3 w-4 h-4 text-gray-400 dark:text-gray-400'
    : 'left-4 w-4 h-4 text-gray-400 dark:text-gray-400';

  const clearBtnClasses = isCompact ? 'right-2' : isSmall ? 'right-2' : 'right-3';

  return (
    <div className={`relative w-full ${containerClassName}`}>
      <Search
        className={`absolute top-1/2 -translate-y-1/2 pointer-events-none transition-colors ${iconClasses}`}
      />
      <input
        ref={inputRef}
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        autoFocus={autoFocus}
        disabled={disabled}
        autoComplete="off"
        autoCorrect="off"
        spellCheck={false}
        className={`w-full transition-all text-gray-800 dark:text-gray-100 font-bold placeholder-gray-400 placeholder:font-bold outline-none focus:outline-none ${sizeClasses} ${roundedClass} ${bgClass} ${colorConfig.focus} ${hasValue ? colorConfig.active : ''} ${className}`}
        {...restProps}
      />
      {value && !disabled && (
        <button
          type="button"
          onClick={handleClear}
          className={`absolute top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors p-1 active:scale-90 ${clearBtnClasses}`}
          aria-label="Clear search"
        >
          <X className={isCompact || isSmall ? 'w-3.5 h-3.5' : 'w-4 h-4'} />
        </button>
      )}
    </div>
  );
}
