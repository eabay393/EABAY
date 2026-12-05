import React from 'react';
import { AboutEabayProject } from './AboutEabayProject';

interface FounderProfileProps {
  onBack?: () => void;
  className?: string;
}

export const FounderProfile: React.FC<FounderProfileProps> = ({
  onBack,
  className = ''
}) => {
  return <AboutEabayProject onBack={onBack} className={className} />;
};
