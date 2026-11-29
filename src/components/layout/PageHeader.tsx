import React from 'react';
import Button from '../ui/Button';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '../../hooks/useLanguage';
import { safeNavigateBack } from '../../utils/navigation';
import { hapticFeedback } from '../../utils/haptics';

interface PageHeaderProps {
  title: React.ReactNode;
  onBack?: () => void;
  className?: string;
  showBack?: boolean;
  fallbackPath?: string;
  rightElement?: React.ReactNode;
}

export default function PageHeader({
  title,
  onBack,
  className = '',
  showBack = true,
  fallbackPath = '/',
  rightElement
}: PageHeaderProps) {
  const navigate = useNavigate();
  const { t } = useLanguage();

  const handleBack = () => {
    hapticFeedback.light();
    if (onBack) {
      onBack();
    } else {
      safeNavigateBack(navigate, fallbackPath);
    }
  };

  const displayTitle = typeof title === 'string' ? t(title, title) : title;

  return (
    <header className={`sub-page-header min-h-[60px] sm:min-h-[65px] ${className}`}>
      {showBack && (
        <Button onClick={handleBack} className="back-btn">
          <i className="fa-solid fa-arrow-left text-xl"></i>
        </Button>
      )}
      <h1 className={!showBack && !rightElement ? '!pr-0' : ''}>{displayTitle}</h1>
      {rightElement}
    </header>
  );
}

