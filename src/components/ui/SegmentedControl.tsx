import React, { useState, useEffect, useRef, useCallback } from 'react';
import { hapticFeedback } from '../../utils/haptics';

export interface SegmentedControlOption {
  id: string;
  label: React.ReactNode;
  icon?: React.ReactNode;
  badge?: React.ReactNode;
  disabled?: boolean;
  activeColor?: string;
}

export interface SegmentedControlProps {
  options: SegmentedControlOption[];
  activeId: string;
  onChange: (id: string) => void;
  className?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  scrollable?: boolean;
  color?: 'primary' | 'sky' | 'emerald' | 'rose' | 'red' | 'blue' | 'indigo' | 'amber';
  fullWidth?: boolean;
}

export const SegmentedControl: React.FC<SegmentedControlProps> = ({
  options,
  activeId,
  onChange,
  className = '',
  size = 'md',
  scrollable,
  color = 'primary',
  fullWidth = true
}) => {
  const isScrollable = scrollable !== undefined ? scrollable : options.length > 4;
  const containerRef = useRef<HTMLDivElement>(null);
  const buttonRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const isInitialMount = useRef(true);
  const [hasAnimated, setHasAnimated] = useState(false);

  const [indicator, setIndicator] = useState<{
    left: number;
    top: number;
    width: number;
    height: number;
    ready: boolean;
  }>({
    left: 0,
    top: 0,
    width: 0,
    height: 0,
    ready: false
  });

  const updateIndicator = useCallback(() => {
    const activeBtn = buttonRefs.current[activeId];
    if (!activeBtn) return;

    setIndicator({
      left: activeBtn.offsetLeft,
      top: activeBtn.offsetTop,
      width: activeBtn.offsetWidth,
      height: activeBtn.offsetHeight,
      ready: true
    });
  }, [activeId]);

  useEffect(() => {
    updateIndicator();

    const container = containerRef.current;
    const activeBtn = buttonRefs.current[activeId];
    if (container && activeBtn && isScrollable) {
      const containerWidth = container.clientWidth;
      const targetScrollLeft = activeBtn.offsetLeft - (containerWidth / 2) + (activeBtn.offsetWidth / 2);
      if (isInitialMount.current) {
        isInitialMount.current = false;
        container.scrollLeft = Math.max(0, targetScrollLeft);
      } else {
        container.scrollTo({
          left: Math.max(0, targetScrollLeft),
          behavior: 'smooth'
        });
      }
    }
  }, [activeId, updateIndicator, isScrollable]);

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      setHasAnimated(true);
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const handleResize = () => {
      updateIndicator();
    };

    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);
    window.addEventListener('resize', handleResize);

    return () => {
      resizeObserver.disconnect();
      window.removeEventListener('resize', handleResize);
    };
  }, [updateIndicator]);

  const handleSelect = (id: string, disabled?: boolean) => {
    if (disabled || id === activeId) return;
    hapticFeedback.selection();
    onChange(id);
  };

  const sizeClasses = {
    xs: {
      button: 'py-1.5 px-2.5 text-[11px] gap-1',
      icon: 'w-3 h-3',
      container: 'p-1 rounded-lg',
      pill: 'rounded-md'
    },
    sm: {
      button: 'py-2.5 px-3.5 text-xs font-bold gap-1.5',
      icon: 'w-3.5 h-3.5',
      container: 'p-1 rounded-xl',
      pill: 'rounded-lg'
    },
    md: {
      button: 'py-3 px-4 text-xs sm:text-sm font-bold gap-2',
      icon: 'w-4 h-4',
      container: 'p-1 rounded-xl',
      pill: 'rounded-lg'
    },
    lg: {
      button: 'py-3.5 px-5 text-sm sm:text-base font-bold gap-2',
      icon: 'w-4.5 h-4.5',
      container: 'p-1.5 rounded-2xl',
      pill: 'rounded-xl'
    }
  }[size];

  const activeTextColor = {
    sky: 'text-sky-600 dark:text-sky-400',
    rose: 'text-rose-600 dark:text-rose-400',
    primary: 'text-blue-600 dark:text-blue-400',
    blue: 'text-blue-600 dark:text-blue-400',
    emerald: 'text-emerald-700 dark:text-emerald-400',
    red: 'text-red-600 dark:text-red-400',
    amber: 'text-amber-700 dark:text-amber-400',
    indigo: 'text-indigo-600 dark:text-indigo-400'
  }[color] || 'text-rose-600 dark:text-rose-400';

  return (
    <div
      ref={containerRef}
      className={`relative bg-gray-100 dark:bg-gray-800 select-none font-anek ${
        sizeClasses.container
      } ${
        isScrollable ? 'overflow-x-auto scrollbar-hide touch-pan-x' : 'overflow-hidden'
      } ${className}`}
    >
      <div className={`relative flex items-center gap-1 ${isScrollable ? 'min-w-full w-max' : 'w-full'}`}>
        <div
          aria-hidden="true"
          style={{
            transform: `translate3d(${indicator.left}px, ${indicator.top}px, 0)`,
            width: `${indicator.width}px`,
            height: `${indicator.height}px`,
            opacity: indicator.ready ? 1 : 0
          }}
          className={`absolute top-0 left-0 bg-white dark:bg-[#2C2C2E] ${sizeClasses.pill} shadow-xs pointer-events-none ${
            hasAnimated ? 'transition-[transform,width,height,opacity] duration-250 ease-[cubic-bezier(0.25,1,0.5,1)]' : 'transition-none'
          } will-change-[transform,width]`}
        />

        {options.map((option) => {
          const isActive = option.id === activeId;
          const itemActiveColor = option.activeColor || activeTextColor;

          return (
            <button
              key={option.id}
              ref={(el) => {
                buttonRefs.current[option.id] = el;
              }}
              type="button"
              disabled={option.disabled}
              onClick={() => handleSelect(option.id, option.disabled)}
              className={`relative z-10 shrink-0 ${
                fullWidth ? (isScrollable ? 'flex-1 min-w-fit' : 'flex-1 min-w-0') : ''
              } flex items-center justify-center font-bold cursor-pointer select-none transition-colors duration-200 active:scale-[0.98] ${
                sizeClasses.button
              } ${sizeClasses.pill} ${
                option.disabled ? 'opacity-40 cursor-not-allowed' : ''
              } ${
                isActive
                  ? itemActiveColor
                  : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'
              }`}
            >
              {option.icon && (
                <span
                  className={`transition-transform duration-200 shrink-0 ${
                    isActive ? 'scale-105' : 'opacity-80'
                  }`}
                >
                  {option.icon}
                </span>
              )}
              <span className="whitespace-nowrap">{option.label}</span>
              {option.badge && (
                <span className="shrink-0">{option.badge}</span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default SegmentedControl;
export const TabBar = SegmentedControl;
export type TabBarOption = SegmentedControlOption;
export type TabBarProps = SegmentedControlProps;
