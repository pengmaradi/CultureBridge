// StarBackgroundWithDebounce.tsx

import React, { useEffect, useRef, useCallback } from 'react';

interface Star {
  x: number;
  y: number;
  radius: number;
  alpha: number;
  color: string;
  twinkleSpeed: number;
  twinklePhase: number;
}

interface GalaxyStar extends Star {
  angle: number;
  radiusFromCenter: number;
}

interface Meteor {
  x: number;
  y: number;
  vx: number;
  vy: number;
  length: number;
  alpha: number;
  active: boolean;
}

const StarBackgroundWithDebounce: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const resizeTimeoutRef = useRef<NodeJS.Timeout | undefined>(undefined);
  const isDarkModeRef = useRef<boolean>(true);
  const ctxRef = useRef<CanvasRenderingContext2D | null>(null);
  
  // Store dynamic values in refs to avoid recreating on resize
  const starsRef = useRef<{
    backgroundStars: Star[];
    galaxyStars: GalaxyStar[];
    meteors: Meteor[];
  }>({
    backgroundStars: [],
    galaxyStars: [],
    meteors: [],
  });

  // Debounce function for resize events
  const debounce = (func: Function, wait: number) => {
    return (...args: any[]) => {
      clearTimeout(resizeTimeoutRef.current);
      resizeTimeoutRef.current = setTimeout(() => func(...args), wait);
    };
  };

  // Check current dark mode
  const checkDarkMode = useCallback(() => {
    return window.document.documentElement.classList.contains('dark');
  }, []);

  // Generate stars based on current canvas dimensions and theme
  const generateStars = useCallback((width: number, height: number, isDark: boolean) => {
    const centerX = width / 2;
    const centerY = height / 2;
    
    // Background stars (distant, small)
    const backgroundStarCount = Math.floor((width * height) / 2500);
    const backgroundStars: Star[] = [];
    
    for (let i = 0; i < backgroundStarCount; i++) {
      const alpha = isDark ? Math.random() * 0.5 + 0.3 : Math.random() * 0.3 + 0.1;
      backgroundStars.push({
        x: Math.random() * width,
        y: Math.random() * height,
        radius: Math.random() * 1.5 + 0.3,
        alpha: alpha,
        color: isDark 
          ? `rgba(255, 255, 255, ${alpha})`
          : `rgba(80, 80, 100, ${alpha})`,
        twinkleSpeed: Math.random() * 0.02 + 0.003,
        twinklePhase: Math.random() * Math.PI * 2,
      });
    }
    
    // Galaxy stars (spiral distribution)
    const galaxyStarCount = Math.floor((width * height) / 5000);
    const galaxyStars: GalaxyStar[] = [];
    
    for (let i = 0; i < galaxyStarCount; i++) {
      const angle = Math.random() * Math.PI * 2;
      const radiusFromCenter = Math.pow(Math.random(), 1.5) * Math.min(width, height) * 0.4;
      const x = centerX + Math.cos(angle) * radiusFromCenter;
      const y = centerY + Math.sin(angle) * radiusFromCenter * 0.6;
      
      // Color based on distance from center and theme
      const distanceFactor = radiusFromCenter / (Math.min(width, height) * 0.4);
      let color: string;
      
      if (isDark) {
        // Dark mode: vibrant galaxy
        if (distanceFactor < 0.3) {
          color = `rgba(255, 200, 100, ${Math.random() * 0.6 + 0.4})`;
        } else if (distanceFactor < 0.6) {
          color = `rgba(200, 150, 100, ${Math.random() * 0.5 + 0.3})`;
        } else {
          color = `rgba(150, 100, 150, ${Math.random() * 0.4 + 0.2})`;
        }
      } else {
        // Light mode: subtle galaxy
        if (distanceFactor < 0.3) {
          color = `rgba(160, 120, 60, ${Math.random() * 0.4 + 0.2})`;
        } else if (distanceFactor < 0.6) {
          color = `rgba(120, 80, 50, ${Math.random() * 0.3 + 0.15})`;
        } else {
          color = `rgba(90, 60, 90, ${Math.random() * 0.25 + 0.1})`;
        }
      }
      
      galaxyStars.push({
        x,
        y,
        radius: Math.random() * 2 + 0.5,
        alpha: isDark ? Math.random() * 0.7 + 0.3 : Math.random() * 0.4 + 0.1,
        color,
        twinkleSpeed: Math.random() * 0.01 + 0.002,
        twinklePhase: Math.random() * Math.PI * 2,
        angle,
        radiusFromCenter,
      });
    }
    
    return { backgroundStars, galaxyStars };
  }, []);

  // Handle resize event
  const handleResize = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const width = window.innerWidth;
    const height = window.innerHeight;
    
    // Update canvas dimensions
    canvas.width = width;
    canvas.height = height;
    
    // Regenerate stars for new dimensions with current theme
    const isDark = isDarkModeRef.current;
    const { backgroundStars, galaxyStars } = generateStars(width, height, isDark);
    starsRef.current.backgroundStars = backgroundStars;
    starsRef.current.galaxyStars = galaxyStars;
  }, [generateStars]);

  const debouncedResize = useCallback(debounce(handleResize, 150), [handleResize]);

  // Generate meteor
  const generateMeteor = useCallback((width: number, height: number) => {
    const startX = Math.random() * width;
    const startY = Math.random() * height * 0.3;
    const angle = Math.random() * Math.PI / 3 + Math.PI / 6;
    const speed = Math.random() * 8 + 6;
    
    starsRef.current.meteors.push({
      x: startX,
      y: startY,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      length: Math.random() * 60 + 40,
      alpha: 0.8,
      active: true,
    });
  }, []);

  // Update meteors
  const updateMeteors = useCallback((width: number, height: number) => {
    starsRef.current.meteors = starsRef.current.meteors.filter(meteor => {
      meteor.x += meteor.vx;
      meteor.y += meteor.vy;
      meteor.alpha *= 0.98;
      
      return meteor.x < width + 200 && 
             meteor.x > -200 && 
             meteor.y < height + 200 && 
             meteor.y > -200 &&
             meteor.alpha > 0.05;
    });
    
    if (Math.random() < 0.005 && starsRef.current.meteors.length < 5) {
      generateMeteor(width, height);
    }
  }, [generateMeteor]);

  // Draw stars
  const drawStars = useCallback((stars: Star[], time: number) => {
    const ctx = ctxRef.current;
    if (!ctx) return;
    
    for (const star of stars) {
      const twinkle = Math.sin(time * star.twinkleSpeed + star.twinklePhase) * 0.3 + 0.7;
      const alpha = star.alpha * twinkle;
      
      ctx.beginPath();
      ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
      
      if (star.color) {
        const colorMatch = star.color.match(/rgba\((\d+), (\d+), (\d+), [\d.]+\)/);
        if (colorMatch) {
          ctx.fillStyle = `rgba(${colorMatch[1]}, ${colorMatch[2]}, ${colorMatch[3]}, ${alpha})`;
        } else {
          ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
        }
      } else {
        ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
      }
      
      ctx.fill();
    }
  }, []);

  // Draw galaxy core
  const drawGalaxyCore = useCallback((centerX: number, centerY: number) => {
    const ctx = ctxRef.current;
    if (!ctx) return;
    
    const isDark = isDarkModeRef.current;
    
    if (isDark) {
      const gradient = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, 150);
      gradient.addColorStop(0, 'rgba(255, 200, 100, 0.3)');
      gradient.addColorStop(0.3, 'rgba(200, 150, 100, 0.15)');
      gradient.addColorStop(0.6, 'rgba(150, 100, 100, 0.05)');
      gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = gradient;
    } else {
      const gradient = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, 150);
      gradient.addColorStop(0, 'rgba(180, 140, 70, 0.2)');
      gradient.addColorStop(0.3, 'rgba(140, 100, 60, 0.1)');
      gradient.addColorStop(0.6, 'rgba(100, 70, 50, 0.03)');
      gradient.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = gradient;
    }
    
    ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  }, []);

  // Draw galaxy arms
  const drawGalaxyArms = useCallback((centerX: number, centerY: number, time: number) => {
    const ctx = ctxRef.current;
    if (!ctx) return;
    
    const isDark = isDarkModeRef.current;
    const armCount = 4;
    const rotation = time * 0.02;
    
    for (let arm = 0; arm < armCount; arm++) {
      const armAngle = (arm / armCount) * Math.PI * 2 + rotation;
      
      for (let r = 50; r < 300; r += 15) {
        const angle = armAngle + Math.sin(r * 0.03) * 0.5;
        const x = centerX + Math.cos(angle) * r;
        const y = centerY + Math.sin(angle) * r * 0.6;
        
        const alpha = Math.max(0, 0.1 * (1 - r / 300));
        ctx.beginPath();
        ctx.arc(x, y, 1.5, 0, Math.PI * 2);
        
        if (isDark) {
          ctx.fillStyle = `rgba(200, 150, 100, ${alpha})`;
        } else {
          ctx.fillStyle = `rgba(140, 100, 60, ${alpha * 0.6})`;
        }
        ctx.fill();
      }
    }
  }, []);

  // Draw meteors
  const drawMeteors = useCallback(() => {
    const ctx = ctxRef.current;
    if (!ctx) return;
    
    const isDark = isDarkModeRef.current;
    
    for (const meteor of starsRef.current.meteors) {
      const angle = Math.atan2(meteor.vy, meteor.vx);
      const endX = meteor.x - Math.cos(angle) * meteor.length;
      const endY = meteor.y - Math.sin(angle) * meteor.length;
      
      const meteorColor = isDark
        ? ['rgba(255, 255, 255, ', 'rgba(255, 200, 100, ']
        : ['rgba(100, 100, 120, ', 'rgba(140, 100, 60, '];
      
      const gradient = ctx.createLinearGradient(meteor.x, meteor.y, endX, endY);
      gradient.addColorStop(0, `${meteorColor[0]}${meteor.alpha * 0.9})`);
      gradient.addColorStop(0.6, `${meteorColor[1]}${meteor.alpha * 0.5})`);
      gradient.addColorStop(1, 'rgba(255, 255, 255, 0)');
      
      ctx.beginPath();
      ctx.moveTo(meteor.x, meteor.y);
      ctx.lineTo(endX, endY);
      ctx.strokeStyle = gradient;
      ctx.lineWidth = 2.5;
      ctx.stroke();
      
      ctx.beginPath();
      ctx.arc(meteor.x, meteor.y, 2.5, 0, Math.PI * 2);
      ctx.fillStyle = `${meteorColor[1]}${meteor.alpha})`;
      ctx.fill();
    }
  }, []);

  // Force regenerate stars with current theme
  const regenerateStarsWithTheme = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const width = canvas.width;
    const height = canvas.height;
    const isDark = isDarkModeRef.current;
    
    const { backgroundStars, galaxyStars } = generateStars(width, height, isDark);
    starsRef.current.backgroundStars = backgroundStars;
    starsRef.current.galaxyStars = galaxyStars;
  }, [generateStars]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    ctxRef.current = ctx;

    // Initial setup - set dark mode based on html class
    isDarkModeRef.current = checkDarkMode();
    
    // Initial resize and star generation
    handleResize();

    // Add resize event listener with debounce
    window.addEventListener('resize', debouncedResize);

    // Listen for dark mode changes
    const observer = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        if (mutation.type === 'attributes' && mutation.attributeName === 'class') {
          const newIsDark = checkDarkMode();
          const oldIsDark = isDarkModeRef.current;
          
          if (oldIsDark !== newIsDark) {
            
            // Update the ref
            isDarkModeRef.current = newIsDark;
            
            // Regenerate stars with new theme
            regenerateStarsWithTheme();
          }
        }
      });
    });
    
    observer.observe(window.document.documentElement, { attributes: true, attributeFilter: ['class'] });

    // Animation loop
    const startTime = performance.now();
    let animationFrameId: number;
    
    const animate = (currentTime: number) => {
      if (!ctx || !canvas) return;
      
      const elapsed = (currentTime - startTime) / 1000;
      const width = canvas.width;
      const height = canvas.height;
      const centerX = width / 2;
      const centerY = height / 2;
      const isDark = isDarkModeRef.current;
      
      
      // Clear canvas with trail effect based on current theme
      ctx.fillStyle = isDark ? 'rgba(0, 0, 0, 0.2)' : 'rgba(180, 180, 180, 0.5)';
      ctx.fillRect(0, 0, width, height);
      
      // Draw galaxy elements
      drawGalaxyCore(centerX, centerY);
      drawGalaxyArms(centerX, centerY, elapsed);
      
      // Draw stars
      drawStars(starsRef.current.galaxyStars, currentTime);
      drawStars(starsRef.current.backgroundStars, currentTime);
      
      // Update and draw meteors
      updateMeteors(width, height);
      drawMeteors();
      
      // Continue animation
      animationFrameId = requestAnimationFrame(animate);
    };
    
    animationFrameId = requestAnimationFrame(animate);
    
    // Cleanup function
    return () => {
      if (animationFrameId) {
        cancelAnimationFrame(animationFrameId);
      }
      if (resizeTimeoutRef.current) {
        clearTimeout(resizeTimeoutRef.current);
      }
      window.removeEventListener('resize', debouncedResize);
      observer.disconnect();
    };
  }, [debouncedResize, handleResize, checkDarkMode, generateStars, regenerateStarsWithTheme, updateMeteors, drawStars, drawGalaxyCore, drawGalaxyArms, drawMeteors]);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 w-full h-full -z-10 pointer-events-none"
    />
  );
};

export default StarBackgroundWithDebounce;
