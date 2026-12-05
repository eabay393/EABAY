import React from 'react';
import { AboutEabay } from './AboutEabay';

interface AboutFounderProps {
  onBack?: () => void;
  className?: string;
  isModal?: boolean;
}

export const AboutFounder: React.FC<AboutFounderProps> = (props) => {
  return <AboutEabay {...props} />;
};

export { AboutEabay };
