import React from 'react';
import { motion } from 'framer-motion';
import type { HTMLMotionProps } from 'framer-motion';

interface ButtonProps extends HTMLMotionProps<"button"> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
  neonColor?: 'cyan' | 'purple' | 'blue';
  children: React.ReactNode;
}

export const Button = React.memo(({ 
  variant = 'primary', 
  neonColor = 'cyan',
  className = '', 
  children, 
  ...props 
}: ButtonProps) => {
  const baseClasses = "inline-flex items-center justify-center px-6 py-2.5 rounded-md text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-dark-bg disabled:opacity-50 disabled:cursor-not-allowed";
  
  let variantClasses = "";
  
  if (variant === 'primary') {
    if (neonColor === 'cyan') {
      variantClasses = "bg-neon-cyan text-dark-bg hover:bg-neon-cyan/90 shadow-neon-cyan focus:ring-neon-cyan";
    } else if (neonColor === 'purple') {
      variantClasses = "bg-neon-purple text-dark-bg hover:bg-neon-purple/90 shadow-neon-purple focus:ring-neon-purple";
    }
  } else if (variant === 'secondary') {
    variantClasses = "bg-dark-surface text-white hover:bg-dark-border focus:ring-gray-400";
  } else if (variant === 'outline') {
    if (neonColor === 'cyan') {
      variantClasses = "border border-neon-cyan text-neon-cyan hover:bg-neon-cyan/10 focus:ring-neon-cyan";
    } else if (neonColor === 'purple') {
      variantClasses = "border border-neon-purple text-neon-purple hover:bg-neon-purple/10 focus:ring-neon-purple";
    }
  } else if (variant === 'ghost') {
    variantClasses = "text-gray-300 hover:text-white hover:bg-dark-surface focus:ring-gray-400";
  }

  return (
    <motion.button 
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      className={`${baseClasses} ${variantClasses} ${className}`} 
      {...props}
    >
      {children}
    </motion.button>
  );
});
