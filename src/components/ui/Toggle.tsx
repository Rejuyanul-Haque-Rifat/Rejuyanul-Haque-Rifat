"use client";

import React from 'react';
import { hapticFeedback } from '../../utils/haptics';

interface ToggleProps {
  checked: boolean;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  id?: string;
  className?: string;
  activeBg?: string;
  inactiveBg?: string;
}

const Toggle: React.FC<ToggleProps> = ({
  checked,
  onChange,
  id,
  className = '',
  activeBg = 'peer-checked:bg-blue-500 dark:peer-checked:bg-blue-600',
  inactiveBg = 'bg-gray-200 dark:bg-gray-700'
}) => {
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    hapticFeedback.selection();
    if (onChange) {
      onChange(e);
    }
  };

  return (
    <label className={`relative inline-flex items-center cursor-pointer select-none ${className}`}>
      <input
        type="checkbox"
        id={id}
        className="sr-only peer"
        checked={checked}
        onChange={handleChange}
      />
      <div className={`w-11 h-6 ${inactiveBg} peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all ${activeBg}`}></div>
    </label>
  );
};

export default Toggle;
