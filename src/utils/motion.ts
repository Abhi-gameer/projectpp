// Motion Design System Configuration
export const motion = {
  // Timing functions
  easing: {
    standard: 'cubic-bezier(0.4, 0, 0.2, 1)',
    decelerate: 'cubic-bezier(0, 0, 0.2, 1)',
    accelerate: 'cubic-bezier(0.4, 0, 1, 1)',
    sharp: 'cubic-bezier(0.4, 0, 0.6, 1)',
    bounce: 'cubic-bezier(0.68, -0.55, 0.265, 1.55)',
  },
  
  // Duration values
  duration: {
    xs: 100,
    sm: 200,
    md: 300,
    lg: 400,
    xl: 500,
    '2xl': 600,
  },
  
  // Animation variants
  variants: {
    fadeIn: {
      initial: { opacity: 0 },
      animate: { opacity: 1 },
      exit: { opacity: 0 },
    },
    
    fadeInUp: {
      initial: { opacity: 0, y: 30 },
      animate: { opacity: 1, y: 0 },
      exit: { opacity: 0, y: -30 },
    },
    
    fadeInDown: {
      initial: { opacity: 0, y: -30 },
      animate: { opacity: 1, y: 0 },
      exit: { opacity: 0, y: 30 },
    },
    
    slideInLeft: {
      initial: { opacity: 0, x: -100 },
      animate: { opacity: 1, x: 0 },
      exit: { opacity: 0, x: -100 },
    },
    
    slideInRight: {
      initial: { opacity: 0, x: 100 },
      animate: { opacity: 1, x: 0 },
      exit: { opacity: 0, x: 100 },
    },
    
    scaleIn: {
      initial: { opacity: 0, scale: 0.8 },
      animate: { opacity: 1, scale: 1 },
      exit: { opacity: 0, scale: 0.8 },
    },
    
    scaleOut: {
      initial: { opacity: 1, scale: 1 },
      animate: { opacity: 0, scale: 0.8 },
      exit: { opacity: 0, scale: 0.8 },
    },
    
    staggerContainer: {
      animate: {
        transition: {
          staggerChildren: 0.1,
        },
      },
    },
    
    staggerItem: {
      initial: { opacity: 0, y: 20 },
      animate: { 
        opacity: 1, 
        y: 0,
        transition: {
          duration: 0.3,
          ease: 'easeOut',
        },
      },
    },
  },
  
  // Page transition configurations
  pageTransitions: {
    default: {
      initial: { opacity: 0, y: 20 },
      animate: { 
        opacity: 1, 
        y: 0,
        transition: {
          duration: 0.4,
          ease: 'easeOut',
        },
      },
      exit: { 
        opacity: 0, 
        y: -20,
        transition: {
          duration: 0.3,
          ease: 'easeIn',
        },
      },
    },
    
    modal: {
      initial: { opacity: 0, scale: 0.8 },
      animate: { 
        opacity: 1, 
        scale: 1,
        transition: {
          duration: 0.3,
          ease: 'easeOut',
        },
      },
      exit: { 
        opacity: 0, 
        scale: 0.8,
        transition: {
          duration: 0.2,
          ease: 'easeIn',
        },
      },
    },
  },
  
  // Component transition configurations
  componentTransitions: {
    button: {
      hover: {
        scale: 1.05,
        transition: {
          duration: 0.2,
          ease: 'easeOut',
        },
      },
      tap: {
        scale: 0.95,
        transition: {
          duration: 0.1,
        },
      },
    },
    
    card: {
      hover: {
        y: -8,
        transition: {
          duration: 0.3,
          ease: 'easeOut',
        },
      },
    },
    
    listItem: {
      hover: {
        x: 4,
        transition: {
          duration: 0.2,
          ease: 'easeOut',
        },
      },
    },
  },
};

// Utility functions for applying motion
export const getTransition = (duration: keyof typeof motion.duration = 'md', easing: keyof typeof motion.easing = 'standard') => ({
  duration: motion.duration[duration],
  ease: motion.easing[easing],
});

export const staggerChildren = (delay = 0.1) => ({
  staggerChildren: delay,
  when: 'beforeChildren' as const,
});

export const createStaggerAnimation = (items: number, delay = 0.1) => {
  return {
    animate: {
      transition: {
        staggerChildren: delay,
        delayChildren: 0.1,
      },
    },
  };
};

// Predefined animation sequences
export const animations = {
  // Entrance animations
  entrance: {
    fadeIn: motion.variants.fadeIn,
    fadeInUp: motion.variants.fadeInUp,
    fadeInDown: motion.variants.fadeInDown,
    slideInLeft: motion.variants.slideInLeft,
    slideInRight: motion.variants.slideInRight,
    scaleIn: motion.variants.scaleIn,
  },
  
  // Exit animations
  exit: {
    fadeOut: motion.variants.fadeIn,
    fadeOutDown: motion.variants.fadeInDown,
    fadeOutUp: motion.variants.fadeInUp,
    slideOutLeft: motion.variants.slideInLeft,
    slideOutRight: motion.variants.slideInRight,
    scaleOut: motion.variants.scaleOut,
  },
  
  // Interactive animations
  interactive: {
    hover: {
      button: motion.componentTransitions.button.hover,
      card: motion.componentTransitions.card.hover,
      listItem: motion.componentTransitions.listItem.hover,
    },
    tap: {
      button: motion.componentTransitions.button.tap,
    },
  },
};

export default motion;