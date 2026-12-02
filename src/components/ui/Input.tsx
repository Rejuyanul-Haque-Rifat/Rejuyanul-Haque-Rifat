"use client";

import React, { useEffect, useState, useRef, useImperativeHandle } from 'react';
import { hapticFeedback } from '../../utils/haptics';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  icon?: string;
  iconClassName?: string;
  labelClassName?: string;
  wrapperClassName?: string;
  prefixText?: string;
  error?: string;
  children?: React.ReactNode;
  enableTextActions?: boolean;
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(({
  label,
  icon,
  iconClassName = '',
  labelClassName = '',
  wrapperClassName = '',
  prefixText,
  className = '',
  type = 'text',
  error,
  children,
  enableTextActions: _enableTextActions,
  ...props
}, ref) => {
  const [isShaking, setIsShaking] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const prefixRef = useRef<HTMLSpanElement>(null);
  const [prefixWidth, setPrefixWidth] = useState<number>(0);

  useImperativeHandle(ref, () => inputRef.current as HTMLInputElement);

  useEffect(() => {
    if (prefixRef.current) {
      setPrefixWidth(prefixRef.current.offsetWidth);
    }
  }, [prefixText]);

  useEffect(() => {
    if (error) {
      hapticFeedback.warning();
      setIsShaking(false);
      const raf = requestAnimationFrame(() => {
        setIsShaking(true);
      });
      const timer = setTimeout(() => {
        setIsShaking(false);
      }, 450);
      return () => {
        cancelAnimationFrame(raf);
        clearTimeout(timer);
      };
    } else {
      setIsShaking(false);
    }
  }, [error]);

  const defaultInputMode = props.inputMode || (
    type === 'tel' ? 'tel' :
    type === 'number' ? 'numeric' :
    type === 'email' ? 'email' : undefined
  );

  const formattedIcon = icon ? (icon.startsWith('fa-') ? icon : `fa-${icon}`) : '';
  const hasIcon = Boolean(formattedIcon);

  return (
    <div className={`w-full relative ${wrapperClassName}`.trim()}>
      <div className={`floating-group ${prefixText ? 'has-prefix' : ''}`}>
        {prefixText && (
          <span
            ref={prefixRef}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500 font-bold text-xs sm:text-sm select-none pointer-events-none z-10"
          >
            {prefixText}
          </span>
        )}
        <input
          ref={inputRef}
          type={type}
          inputMode={defaultInputMode}
          className={`form-input font-bold placeholder:font-bold ${hasIcon ? 'has-icon' : ''} ${error ? 'input-error' : ''} ${isShaking ? 'error-shake' : ''} ${className}`}
          placeholder=" "
          style={{
            ...props.style,
            ...(prefixText ? { paddingLeft: prefixWidth ? `${prefixWidth + 18}px` : `${prefixText.length * 8.5 + 20}px` } : {})
          }}
          {...props}
        />
        {formattedIcon && (
          <i className={`fa-solid ${formattedIcon} form-input-icon ${isShaking ? 'error-shake' : ''} ${iconClassName}`}></i>
        )}
        {label && (
          <label className={`floating-label font-semibold bg-white dark:bg-[#1C1C1E] px-2 z-20 ${labelClassName}`}>
            {label}
          </label>
        )}
        {children}
      </div>
      {error && (
        <p className="text-red-500 text-xs mt-1.5 ml-1 text-left font-bold animate-fade-in flex items-start gap-1">
          <i className="fa-solid fa-circle-exclamation mt-0.5"></i>
          <span>{error}</span>
        </p>
      )}
    </div>
  );
});

Input.displayName = 'Input';

export default Input;
