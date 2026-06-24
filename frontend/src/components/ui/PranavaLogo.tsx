import React from 'react';

interface PranavaLogoProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  className?: string;
}

export default function PranavaLogo({ className = "h-8 w-auto object-contain", ...props }: PranavaLogoProps) {
  return (
    <img 
      src="/logo.png" 
      alt="PRANAVA logo"
      className={className} 
      {...props}
    />
  );
}
