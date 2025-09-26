import React, { useState, useEffect, useRef } from 'react';
import { Button } from './ui/button';
import { Slider } from './ui/slider';
import { Play, Pause, SkipBack, SkipForward, Volume2, Radio, Minimize2, Maximize2 } from 'lucide-react';
import { WidgetConfig, VisualizerConfig } from '../App';
import { motion } from 'motion/react';

interface WidgetPreviewProps {
  config: WidgetConfig;
}



// Circular Progress Component
const CircularProgress = ({ value, config }: { value: number; config: WidgetConfig }) => {
  const radius = 20;
  const circumference = 2 * Math.PI * radius;
  const strokeDasharray = circumference;
  const strokeDashoffset = circumference - (value / 100) * circumference;

  return (
    <div className="relative w-12 h-12">
      <svg className="w-full h-full transform -rotate-90" viewBox="0 0 44 44">
        <circle
          cx="22"
          cy="22"
          r={radius}
          fill="none"
          stroke={`${config.theme.primaryColor}20`}
          strokeWidth="3"
        />
        <circle
          cx="22"
          cy="22"
          r={radius}
          fill="none"
          stroke={config.theme.primaryColor}
          strokeWidth="3"
          strokeDasharray={strokeDasharray}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          className="transition-all duration-300"
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center text-xs font-medium" style={{ color: config.theme.textColor }}>
        {Math.round(value)}%
      </div>
    </div>
  );
};

// Professional Equalizer Components
const EqualizerBars = ({ isPlaying, config }: { isPlaying: boolean; config: WidgetConfig }) => {
  const [bars, setBars] = useState(Array(config.effects.equalizerBars).fill(20));

  useEffect(() => {
    if (!isPlaying) {
      setBars(Array(config.effects.equalizerBars).fill(20));
      return;
    }

    const interval = setInterval(() => {
      setBars(prevBars => 
        prevBars.map(() => Math.random() * 80 + 20)
      );
    }, 150);

    return () => clearInterval(interval);
  }, [isPlaying, config.effects.equalizerBars]);

  if (!config.effects.showEqualizer) return null;

  const containerHeight = 30;

  return (
    <div 
      className="flex items-end gap-1 overflow-hidden"
      style={{ height: containerHeight }}
    >
      {bars.map((height, index) => (
        <motion.div
          key={index}
          className="rounded-full"
          style={{
            width: Math.max(2, 16 / config.effects.equalizerBars),
            backgroundColor: config.theme.accentColor,
            height: `${height}%`,
            boxShadow: config.effects.glowEffect 
              ? `0 0 ${config.effects.glowIntensity / 5}px ${config.theme.accentColor}80` 
              : 'none',
          }}
          animate={{
            height: `${height}%`,
            boxShadow: config.effects.glowEffect && isPlaying
              ? `0 0 ${config.effects.glowIntensity / 5}px ${config.theme.accentColor}80`
              : 'none',
          }}
          transition={{ duration: 0.15, ease: "easeOut" }}
        />
      ))}
    </div>
  );
};

const EqualizerCircles = ({ isPlaying, config }: { isPlaying: boolean; config: WidgetConfig }) => {
  const [circles, setCircles] = useState(Array(config.effects.equalizerBars).fill(0.3));

  useEffect(() => {
    if (!isPlaying) {
      setCircles(Array(config.effects.equalizerBars).fill(0.3));
      return;
    }

    const interval = setInterval(() => {
      setCircles(prevCircles => 
        prevCircles.map(() => Math.random() * 0.7 + 0.3)
      );
    }, 200);

    return () => clearInterval(interval);
  }, [isPlaying, config.effects.equalizerBars]);

  if (!config.effects.showEqualizer) return null;

  return (
    <div className="flex items-center gap-1">
      {circles.map((scale, index) => (
        <motion.div
          key={index}
          className="rounded-full"
          style={{
            width: 8,
            height: 8,
            backgroundColor: config.theme.accentColor,
            boxShadow: config.effects.glowEffect 
              ? `0 0 ${config.effects.glowIntensity / 8}px ${config.theme.accentColor}` 
              : 'none',
          }}
          animate={{
            scale: isPlaying ? scale : 0.3,
            opacity: isPlaying ? 1 : 0.5,
          }}
          transition={{ duration: 0.2 }}
        />
      ))}
    </div>
  );
};

const SpectrumEqualizer = ({ isPlaying, config }: { isPlaying: boolean; config: WidgetConfig }) => {
  const [spectrum, setSpectrum] = useState(Array(config.effects.equalizerBars * 2).fill(10));

  useEffect(() => {
    if (!isPlaying) {
      setSpectrum(Array(config.effects.equalizerBars * 2).fill(10));
      return;
    }

    const interval = setInterval(() => {
      setSpectrum(prevSpectrum => 
        prevSpectrum.map((_, index) => {
          const frequency = index / (prevSpectrum.length - 1);
          const intensity = Math.sin(Date.now() * 0.001 + frequency * 10) * 0.5 + 0.5;
          return 10 + intensity * 70;
        })
      );
    }, 100);

    return () => clearInterval(interval);
  }, [isPlaying, config.effects.equalizerBars]);

  if (!config.effects.showEqualizer) return null;

  return (
    <div className="flex items-end gap-px" style={{ height: 24 }}>
      {spectrum.map((height, index) => (
        <motion.div
          key={index}
          className="rounded-t-full"
          style={{
            width: 1,
            backgroundColor: config.theme.accentColor,
            height: `${height}%`,
            opacity: 0.8,
          }}
          animate={{
            height: `${height}%`,
          }}
          transition={{ duration: 0.1 }}
        />
      ))}
    </div>
  );
};

export function WidgetPreview({ config }: WidgetPreviewProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(70);
  const [progress, setProgress] = useState(25);
  const [currentStation, setCurrentStation] = useState(0);
  const [isMinimized, setIsMinimized] = useState(false);

  // Simulate progress update
  useEffect(() => {
    if (isPlaying) {
      const interval = setInterval(() => {
        setProgress(prev => (prev >= 100 ? 0 : prev + 1));
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [isPlaying]);

  const stationName = config.playlist?.stations[currentStation]?.name || 'Professional Radio Station';
  const stationCount = config.playlist?.stations.length || 1;

  const handleNext = () => {
    if (config.playlist?.stations.length) {
      setCurrentStation(prev => 
        prev + 1 >= config.playlist!.stations.length ? 0 : prev + 1
      );
    }
  };

  const handlePrevious = () => {
    if (config.playlist?.stations.length) {
      setCurrentStation(prev => 
        prev === 0 ? config.playlist!.stations.length - 1 : prev - 1
      );
    }
  };

  const getShapeStyles = () => {
    const baseRadius = config.layout.borderRadius;
    switch (config.layout.shape) {
      case 'circle':
        // Force square dimensions for perfect circle
        const circleSize = Math.min(config.layout.width, config.layout.height);
        return { 
          borderRadius: '50%',
          width: `${circleSize}px`,
          height: `${circleSize}px`,
          minWidth: `${circleSize}px`,
          minHeight: `${circleSize}px`,
          maxWidth: `${circleSize}px`,
          maxHeight: `${circleSize}px`
        };
      case 'pill':
        return { borderRadius: `${Math.min(config.layout.width, config.layout.height) / 2}px` };
      default:
        return { borderRadius: `${baseRadius}px` };
    }
  };

  const getStyleEffects = () => {
    const effects: React.CSSProperties = {};
    
    // Material-based styling
    switch (config.style) {
      case 'glass':
        effects.background = `linear-gradient(135deg, ${config.theme.backgroundColor}80 0%, ${config.theme.backgroundColor}40 100%)`;
        effects.backdropFilter = `blur(${config.advanced.backdropBlur}px)`;
        effects.border = `${config.layout.borderWidth}px solid ${config.theme.primaryColor}30`;
        break;
      case 'metallic':
        effects.background = `linear-gradient(135deg, ${config.theme.gradientFrom} 0%, ${config.theme.gradientTo} 50%, ${config.theme.backgroundColor} 100%)`;
        effects.boxShadow = `inset 0 1px 0 rgba(255,255,255,0.3), inset 0 -1px 0 rgba(0,0,0,0.1), 0 4px 12px rgba(0,0,0,0.15)`;
        break;
      case 'neon':
        effects.background = config.theme.backgroundColor;
        effects.border = `${config.layout.borderWidth}px solid ${config.theme.primaryColor}`;
        effects.boxShadow = `0 0 ${config.effects.glowIntensity}px ${config.theme.primaryColor}80, inset 0 0 ${config.effects.glowIntensity / 2}px ${config.theme.primaryColor}20`;
        break;
      case 'wooden':
        effects.background = `linear-gradient(135deg, #8B4513 0%, #D2691E 25%, #CD853F 50%, #DEB887 75%, #F4A460 100%)`;
        effects.backgroundImage = `radial-gradient(ellipse at center, rgba(139, 69, 19, 0.1) 0%, transparent 50%), linear-gradient(90deg, rgba(139, 69, 19, 0.05) 50%, transparent 50%)`;
        effects.backgroundSize = '20px 20px, 4px 4px';
        effects.boxShadow = `inset 0 1px 0 rgba(244, 164, 96, 0.3), 0 2px 8px rgba(139, 69, 19, 0.3)`;
        break;
      case 'carbon':
        effects.background = `radial-gradient(circle at 25% 25%, ${config.theme.textColor}20 2px, transparent 2px), radial-gradient(circle at 75% 75%, ${config.theme.textColor}20 2px, transparent 2px), ${config.theme.backgroundColor}`;
        effects.backgroundSize = '8px 8px';
        break;
      case 'marble':
        effects.background = `linear-gradient(45deg, ${config.theme.backgroundColor} 0%, ${config.theme.gradientFrom}20 25%, ${config.theme.backgroundColor} 50%, ${config.theme.gradientTo}20 75%, ${config.theme.backgroundColor} 100%)`;
        break;
      case 'crystal':
        effects.background = `linear-gradient(135deg, rgba(147, 51, 234, 0.3) 0%, rgba(79, 70, 229, 0.2) 25%, rgba(236, 72, 153, 0.3) 50%, rgba(59, 130, 246, 0.2) 75%, rgba(147, 51, 234, 0.3) 100%)`;
        effects.backdropFilter = 'blur(8px)';
        effects.border = `${config.layout.borderWidth}px solid rgba(147, 51, 234, 0.4)`;
        effects.boxShadow = `0 8px 32px rgba(147, 51, 234, 0.3), inset 0 1px 0 rgba(255, 255, 255, 0.2)`;
        break;
      case 'holographic':
        effects.background = `linear-gradient(45deg, #00f5ff 0%, #ff00ff 25%, #ffff00 50%, #00ff00 75%, #00f5ff 100%)`;
        effects.backgroundSize = '400% 400%';
        effects.animation = 'holographic 3s ease infinite';
        effects.filter = 'hue-rotate(0deg)';
        break;
      case 'vintage':
        effects.background = `linear-gradient(135deg, #f5f5dc 0%, #daa520 20%, #cd853f 40%, #8b4513 60%, #f5deb3 80%, #f0e68c 100%)`;
        effects.border = `${config.layout.borderWidth * 2}px solid #cd853f`;
        effects.boxShadow = `inset 0 2px 4px rgba(205, 133, 63, 0.4), 0 4px 8px rgba(139, 69, 19, 0.3)`;
        break;
      case 'cyberpunk':
        effects.background = `linear-gradient(135deg, #000000 0%, #001a00 30%, #003300 60%, #000000 100%)`;
        effects.border = `${config.layout.borderWidth}px solid #00ff41`;
        effects.boxShadow = `0 0 20px #00ff41, inset 0 0 20px rgba(0, 255, 65, 0.1)`;
        break;
      case 'organic':
        effects.background = `radial-gradient(ellipse at top, #86efac 0%, #4ade80 30%, #22c55e 60%, #16a34a 100%)`;
        effects.border = `${config.layout.borderWidth}px solid #22c55e`;
        effects.borderRadius = '30% 70% 70% 30% / 30% 30% 70% 70%';
        break;
      case 'minimal':
        effects.background = config.theme.backgroundColor;
        effects.border = `${config.layout.borderWidth}px solid ${config.theme.primaryColor}20`;
        effects.boxShadow = `0 2px 8px rgba(0, 0, 0, 0.08)`;
        break;
      // NEW VIBRANT STYLES
      case 'sunset':
        effects.background = `linear-gradient(135deg, #fb7185 0%, #f97316 30%, #ea580c 60%, #dc2626 90%, #be185d 100%)`;
        effects.boxShadow = `0 8px 32px rgba(251, 113, 133, 0.4), inset 0 1px 0 rgba(255, 255, 255, 0.2)`;
        break;
      case 'ocean':
        effects.background = `linear-gradient(135deg, #0891b2 0%, #0284c7 30%, #0ea5e9 60%, #06b6d4 90%, #22d3ee 100%)`;
        effects.boxShadow = `0 8px 32px rgba(8, 145, 178, 0.4), inset 0 1px 0 rgba(255, 255, 255, 0.2)`;
        break;
      case 'galaxy':
        effects.background = `linear-gradient(135deg, #1e1b4b 0%, #312e81 20%, #3730a3 40%, #4338ca 60%, #6366f1 80%, #8b5cf6 100%)`;
        effects.boxShadow = `0 12px 40px rgba(99, 102, 241, 0.5), inset 0 1px 0 rgba(255, 255, 255, 0.1)`;
        break;
      case 'fire':
        effects.background = `linear-gradient(135deg, #dc2626 0%, #ea580c 25%, #f97316 50%, #facc15 75%, #fbbf24 100%)`;
        effects.boxShadow = `0 8px 32px rgba(220, 38, 38, 0.5), inset 0 1px 0 rgba(255, 255, 255, 0.2)`;
        break;
      case 'aurora':
        effects.background = `linear-gradient(135deg, #10b981 0%, #3b82f6 30%, #8b5cf6 60%, #ec4899 90%, #10b981 100%)`;
        effects.backgroundSize = '200% 200%';
        effects.animation = 'aurora 4s ease infinite';
        effects.boxShadow = `0 8px 32px rgba(16, 185, 129, 0.4)`;
        break;
      case 'gold':
        effects.background = `linear-gradient(135deg, #facc15 0%, #eab308 20%, #ca8a04 40%, #a16207 60%, #92400e 80%, #fbbf24 100%)`;
        effects.boxShadow = `0 8px 32px rgba(250, 204, 21, 0.5), inset 0 2px 4px rgba(255, 255, 255, 0.3)`;
        break;
      case 'electric':
        effects.background = `linear-gradient(135deg, #0ea5e9 0%, #06b6d4 30%, #22d3ee 60%, #67e8f9 90%, #a5f3fc 100%)`;
        effects.border = `${config.layout.borderWidth}px solid #0891b2`;
        effects.boxShadow = `0 0 30px #0ea5e9, 0 8px 32px rgba(14, 165, 233, 0.4)`;
        break;
      case 'emerald':
        effects.background = `linear-gradient(135deg, #059669 0%, #10b981 30%, #34d399 60%, #6ee7b7 90%, #a7f3d0 100%)`;
        effects.boxShadow = `0 8px 32px rgba(5, 150, 105, 0.4), inset 0 1px 0 rgba(255, 255, 255, 0.2)`;
        break;
      case 'magma':
        effects.background = `linear-gradient(135deg, #7c2d12 0%, #dc2626 20%, #ea580c 40%, #f97316 60%, #facc15 80%, #fbbf24 100%)`;
        effects.boxShadow = `0 12px 40px rgba(124, 45, 18, 0.5), inset 0 1px 0 rgba(255, 255, 255, 0.1)`;
        break;
      case 'frost':
        effects.background = `linear-gradient(135deg, #dbeafe 0%, #bfdbfe 30%, #93c5fd 60%, #60a5fa 90%, #3b82f6 100%)`;
        effects.border = `${config.layout.borderWidth}px solid #3b82f6`;
        effects.boxShadow = `0 8px 32px rgba(59, 130, 246, 0.3), inset 0 1px 0 rgba(255, 255, 255, 0.4)`;
        break;
      case 'royal':
        effects.background = `linear-gradient(135deg, #581c87 0%, #7c3aed 25%, #8b5cf6 50%, #a855f7 75%, #c084fc 100%)`;
        effects.boxShadow = `0 12px 40px rgba(88, 28, 135, 0.5), inset 0 2px 4px rgba(255, 255, 255, 0.2)`;
        break;
      case 'copper':
        effects.background = `linear-gradient(135deg, #c2410c 0%, #ea580c 20%, #f97316 40%, #fb923c 60%, #fed7aa 80%, #22c55e 100%)`;
        effects.boxShadow = `0 8px 32px rgba(194, 65, 12, 0.4), inset 0 1px 0 rgba(255, 255, 255, 0.2)`;
        break;
    }

    // Advanced effects
    if (config.advanced.outerShadow) {
      const existingShadow = effects.boxShadow || '';
      effects.boxShadow = `${existingShadow}${existingShadow ? ', ' : ''}0 ${config.effects.shadowIntensity / 2}px ${config.effects.shadowIntensity}px rgba(0,0,0,0.15)`;
    }

    if (config.advanced.innerShadow) {
      const existingShadow = effects.boxShadow || '';
      effects.boxShadow = `${existingShadow}${existingShadow ? ', ' : ''}inset 0 2px 4px rgba(0,0,0,0.1)`;
    }

    if (config.effects.glowEffect && config.style !== 'neon') {
      const existingShadow = effects.boxShadow || '';
      effects.boxShadow = `${existingShadow}${existingShadow ? ', ' : ''}0 0 ${config.effects.glowIntensity}px ${config.theme.primaryColor}40`;
    }

    return effects;
  };

  const getButtonSizes = () => {
    switch (config.controls.buttonSize) {
      case 'small':
        return { padding: 'p-1.5', iconSize: 'w-3 h-3', playIconSize: 'w-3.5 h-3.5' };
      case 'medium':
        return { padding: 'p-2', iconSize: 'w-4 h-4', playIconSize: 'w-4 h-4' };
      case 'large':
        return { padding: 'p-3', iconSize: 'w-5 h-5', playIconSize: 'w-5 h-5' };
      case 'extra-large':
        return { padding: 'p-4', iconSize: 'w-6 h-6', playIconSize: 'w-6 h-6' };
      default:
        return { padding: 'p-2', iconSize: 'w-4 h-4', playIconSize: 'w-4 h-4' };
    }
  };

  const getButtonStyles = (isPrimary = false) => {
    const baseStyles: React.CSSProperties = {
      transition: 'all 0.2s ease',
    };

    const bgColor = isPrimary ? config.theme.primaryColor : `${config.theme.primaryColor}20`;
    const textColor = isPrimary ? config.theme.backgroundColor : config.theme.primaryColor;

    switch (config.controls.style) {
      case 'raised':
        baseStyles.background = bgColor;
        baseStyles.color = textColor;
        baseStyles.boxShadow = `0 2px 4px rgba(0,0,0,0.2), inset 0 1px 0 rgba(255,255,255,0.3)`;
        break;
      case 'inset':
        baseStyles.background = bgColor;
        baseStyles.color = textColor;
        baseStyles.boxShadow = `inset 0 2px 4px rgba(0,0,0,0.2)`;
        break;
      case 'floating':
        baseStyles.background = bgColor;
        baseStyles.color = textColor;
        baseStyles.boxShadow = `0 4px 12px rgba(0,0,0,0.15)`;
        break;
      case 'glass':
        baseStyles.background = `${bgColor}60`;
        baseStyles.color = textColor;
        baseStyles.backdropFilter = 'blur(10px)';
        baseStyles.border = `1px solid ${config.theme.primaryColor}40`;
        break;
      case 'neon':
        baseStyles.background = 'transparent';
        baseStyles.color = config.theme.primaryColor;
        baseStyles.border = `1px solid ${config.theme.primaryColor}`;
        baseStyles.boxShadow = `0 0 10px ${config.theme.primaryColor}40`;
        break;
      default:
        baseStyles.background = bgColor;
        baseStyles.color = textColor;
    }

    // Button shape
    switch (config.controls.buttonShape) {
      case 'circle':
        baseStyles.borderRadius = '50%';
        break;
      case 'square':
        baseStyles.borderRadius = '4px';
        break;
      case 'transparent':
        baseStyles.background = 'transparent';
        baseStyles.border = 'none';
        baseStyles.boxShadow = 'none';
        baseStyles.backdropFilter = 'none';
        baseStyles.borderRadius = '4px';
        baseStyles.color = config.theme.primaryColor; // Ensure icon is visible
        break;
      default:
        baseStyles.borderRadius = '8px';
    }

    return baseStyles;
  };

  // Always vertical - removed horizontal support
  const containerTransform = `
    rotate(${config.advanced.rotation}deg) 
    scale(${config.advanced.scale / 100})
    ${config.advanced.perspective ? 'perspective(1000px) rotateX(5deg)' : ''}
  `;

  const ButtonComponent = config.effects.animateButtons ? motion.button : 'button';
  const buttonVariants = {
    hover: { scale: 1.05, y: -1 },
    tap: { scale: 0.95, y: 0 }
  };

  const renderEqualizer = () => {
    switch (config.effects.equalizerStyle) {
      case 'circles':
        return <EqualizerCircles isPlaying={isPlaying} config={config} />;
      case 'spectrum':
        return <SpectrumEqualizer isPlaying={isPlaying} config={config} />;
      default:
        return <EqualizerBars isPlaying={isPlaying} config={config} />;
    }
  };

  const renderVolumeControl = () => {
    if (!config.controls.showVolume) return null;

    const volumeStep = 5;
    const increaseVolume = () => setVolume(prev => Math.min(100, prev + volumeStep));
    const decreaseVolume = () => setVolume(prev => Math.max(0, prev - volumeStep));

    switch (config.controls.volumeStyle) {
      case 'buttons':
        return (
          <div className="flex flex-col items-center gap-1">
            {/* Volume Up Button */}
            <ButtonComponent
              className="w-7 h-6 p-0 transition-all duration-200 hover:scale-110 active:scale-95 relative overflow-hidden"
              style={{
                backgroundColor: `${config.theme.primaryColor}`,
                borderColor: `${config.theme.primaryColor}`,
                color: config.theme.backgroundColor,
                borderRadius: '6px',
                border: `2px solid ${config.theme.primaryColor}`,
                boxShadow: config.effects.glowEffect 
                  ? `0 0 8px ${config.theme.primaryColor}60, 0 2px 6px ${config.theme.primaryColor}40, inset 0 1px 0 rgba(255,255,255,0.3)` 
                  : `0 2px 6px ${config.theme.primaryColor}40, inset 0 1px 0 rgba(255,255,255,0.3)`,
                background: `linear-gradient(135deg, ${config.theme.primaryColor} 0%, ${config.theme.primaryColor}dd 100%)`,
              }}
              onClick={increaseVolume}
              variants={config.effects.animateButtons ? buttonVariants : undefined}
              whileHover={config.effects.animateButtons ? "hover" : undefined}
              whileTap={config.effects.animateButtons ? "tap" : undefined}
            >
              {/* Plus Icon */}
              <div className="relative">
                <div className="w-2.5 h-0.5 bg-current rounded-full"></div>
                <div className="absolute top-1/2 left-1/2 w-0.5 h-2.5 bg-current rounded-full transform -translate-x-1/2 -translate-y-1/2"></div>
              </div>
              {/* Shine Effect */}
              <div 
                className="absolute inset-0 bg-gradient-to-r from-transparent via-white to-transparent opacity-20 transform -skew-x-12 animate-pulse"
                style={{ animationDuration: '2s' }}
              />
            </ButtonComponent>

            {/* Digital Volume Display */}
            <div 
              className="text-xs font-mono px-2 py-1 rounded-md border min-w-[28px] text-center relative"
              style={{
                backgroundColor: `${config.theme.backgroundColor}`,
                borderColor: `${config.theme.primaryColor}60`,
                color: config.theme.primaryColor,
                fontSize: '10px',
                fontWeight: '600',
                boxShadow: `inset 0 2px 4px ${config.theme.primaryColor}15, 0 1px 2px ${config.theme.primaryColor}30`,
                background: `linear-gradient(135deg, ${config.theme.backgroundColor} 0%, ${config.theme.backgroundColor}f0 100%)`,
              }}
            >
              {Math.round(volume)}
              {/* LED-style glow */}
              <div 
                className="absolute inset-0 rounded-md opacity-30"
                style={{
                  background: `radial-gradient(circle at center, ${config.theme.primaryColor}20 0%, transparent 70%)`,
                }}
              />
            </div>

            {/* Volume Down Button */}
            <ButtonComponent
              className="w-7 h-6 p-0 transition-all duration-200 hover:scale-110 active:scale-95 relative overflow-hidden"
              style={{
                backgroundColor: `${config.theme.primaryColor}bb`,
                borderColor: `${config.theme.primaryColor}`,
                color: config.theme.backgroundColor,
                borderRadius: '6px',
                border: `2px solid ${config.theme.primaryColor}bb`,
                boxShadow: config.effects.glowEffect 
                  ? `0 0 6px ${config.theme.primaryColor}40, 0 2px 4px ${config.theme.primaryColor}30, inset 0 1px 0 rgba(255,255,255,0.2)` 
                  : `0 2px 4px ${config.theme.primaryColor}30, inset 0 1px 0 rgba(255,255,255,0.2)`,
                background: `linear-gradient(135deg, ${config.theme.primaryColor}bb 0%, ${config.theme.primaryColor}aa 100%)`,
              }}
              onClick={decreaseVolume}
              variants={config.effects.animateButtons ? buttonVariants : undefined}
              whileHover={config.effects.animateButtons ? "hover" : undefined}
              whileTap={config.effects.animateButtons ? "tap" : undefined}
            >
              {/* Minus Icon */}
              <div className="w-2.5 h-0.5 bg-current rounded-full"></div>
              {/* Shine Effect */}
              <div 
                className="absolute inset-0 bg-gradient-to-r from-transparent via-white to-transparent opacity-15 transform -skew-x-12 animate-pulse"
                style={{ animationDuration: '2.5s' }}
              />
            </ButtonComponent>
          </div>
        );
      default:
        return (
          <div className="flex items-center gap-2 min-w-[80px]">
            <Volume2 className="w-4 h-4" style={{ color: config.theme.primaryColor }} />
            <Slider
              value={[volume]}
              onValueChange={([value]) => setVolume(value)}
              max={100}
              step={1}
              className="flex-1"
            />
          </div>
        );
    }
  };

  const renderProgressControl = () => {
    if (!config.controls.showProgress) return null;

    switch (config.controls.progressStyle) {
      case 'circle':
        return <CircularProgress value={progress} config={config} />;
      case 'wave':
        return (
          <div className="flex items-center gap-px h-3">
            {Array.from({ length: 20 }).map((_, index) => (
              <motion.div
                key={index}
                className="w-1 rounded-full"
                style={{
                  backgroundColor: config.theme.primaryColor,
                  opacity: index < (progress / 100) * 20 ? 1 : 0.3,
                }}
                animate={{
                  height: index < (progress / 100) * 20 ? Math.random() * 12 + 4 : 4,
                }}
                transition={{ duration: 0.3, repeat: isPlaying ? Infinity : 0 }}
              />
            ))}
          </div>
        );
      default:
        return (
          <div 
            className="h-1 rounded-full overflow-hidden"
            style={{ 
              backgroundColor: `${config.theme.primaryColor}20`,
              width: '100%'
            }}
          >
            <motion.div
              className="h-full rounded-full"
              style={{ backgroundColor: config.theme.primaryColor }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.3 }}
            />
          </div>
        );
    }
  };

  // Render attached visualizers
  const renderAttachedVisualizers = () => {
    if (!config.attachedVisualizers?.length) return null;

    return config.attachedVisualizers.map((visualizer) => {
      const position = getVisualizerPosition(visualizer);
      
      return (
        <div
          key={visualizer.id}
          className="absolute pointer-events-none"
          style={{
            ...position,
            zIndex: visualizer.attachment.zIndex,
          }}
        >
          <VisualizerComponent 
            config={visualizer} 
            isPlaying={isPlaying} 
            audioData={{ volume, progress, currentStation }}
          />
        </div>
      );
    });
  };

  const getVisualizerPosition = (visualizer: VisualizerConfig) => {
    const { attachment, size } = visualizer;
    const { position, offset, mode } = attachment;
    
    const styles: React.CSSProperties = {};
    
    if (mode === 'docked') {
      switch (position) {
        case 'top':
          styles.bottom = '100%';
          styles.left = '50%';
          styles.transform = `translateX(-50%) translateX(${offset.x}px) translateY(${offset.y}px)`;
          styles.marginBottom = '10px';
          break;
        case 'bottom':
          styles.top = '100%';
          styles.left = '50%';
          styles.transform = `translateX(-50%) translateX(${offset.x}px) translateY(${offset.y}px)`;
          styles.marginTop = '10px';
          break;
        case 'left':
          styles.right = '100%';
          styles.top = '50%';
          styles.transform = `translateY(-50%) translateX(${offset.x}px) translateY(${offset.y}px)`;
          styles.marginRight = '10px';
          break;
        case 'right':
          styles.left = '100%';
          styles.top = '50%';
          styles.transform = `translateY(-50%) translateX(${offset.x}px) translateY(${offset.y}px)`;
          styles.marginLeft = '10px';
          break;
        case 'center':
          styles.top = '50%';
          styles.left = '50%';
          styles.transform = `translate(-50%, -50%) translateX(${offset.x}px) translateY(${offset.y}px)`;
          break;
      }
    } else if (mode === 'overlay') {
      styles.top = `${offset.y}px`;
      styles.left = `${offset.x}px`;
    } else if (mode === 'background') {
      styles.top = '0';
      styles.left = '0';
      styles.zIndex = -1;
    }
    
    return styles;
  };

  return (
    <div className="relative inline-block">
      {/* Attached Visualizers (background) */}
      {config.attachedVisualizers?.filter(v => v.attachment.mode === 'background').map((visualizer) => (
        <div
          key={`bg-${visualizer.id}`}
          className="absolute inset-0 pointer-events-none"
          style={{ zIndex: visualizer.attachment.zIndex }}
        >
          <VisualizerComponent 
            config={visualizer} 
            isPlaying={isPlaying} 
            audioData={{ volume, progress, currentStation }}
          />
        </div>
      ))}

      {/* Main Widget */}
      <div
        className="relative transition-all duration-500 overflow-visible"
        style={{
          width: isMinimized ? 60 : config.layout.width,
          height: isMinimized ? 60 : config.layout.height,
          padding: isMinimized ? 8 : config.layout.padding,
          color: config.theme.textColor,
          opacity: config.advanced.opacity / 100,
          transform: containerTransform,
          ...getShapeStyles(),
          ...getStyleEffects(),
        }}
      >
        {/* Minimize/Maximize Button */}
        <Button
          variant="ghost"
          size="sm"
          className="absolute top-2 right-2 w-5 h-5 p-0 opacity-60 hover:opacity-100 transition-all duration-200 z-50 rounded-full"
          onClick={() => setIsMinimized(!isMinimized)}
          style={{
            color: config.theme.textColor,
            backgroundColor: `${config.theme.backgroundColor}90`,
            backdropFilter: 'blur(4px)',
            fontSize: '10px'
          }}
        >
          {isMinimized ? <Maximize2 className="w-3 h-3" /> : <Minimize2 className="w-3 h-3" />}
        </Button>

      {/* Background Effects */}
      {config.effects.backgroundEffect === 'noise' && (
        <div 
          className="absolute inset-0 opacity-10 pointer-events-none"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`,
          }}
        />
      )}

      {config.effects.backgroundEffect === 'dots' && (
        <div 
          className="absolute inset-0 opacity-20 pointer-events-none"
          style={{
            backgroundImage: `radial-gradient(circle at 25% 25%, ${config.theme.primaryColor}40 1px, transparent 1px)`,
            backgroundSize: '12px 12px',
          }}
        />
      )}

      {/* Reflection Effect */}
      {config.effects.reflectionEffect && (
        <div 
          className="absolute inset-0 pointer-events-none"
          style={{
            background: `linear-gradient(135deg, transparent 0%, rgba(255,255,255,0.1) 50%, transparent 100%)`,
          }}
        />
      )}

      {/* Content Container */}
      {isMinimized ? (
        /* Minimized State - Just play button */
        <div className="relative z-10 h-full flex items-center justify-center">
          <ButtonComponent
            className={`${getButtonSizes().padding} transition-all duration-200`}
            style={getButtonStyles(true)}
            onClick={() => setIsPlaying(!isPlaying)}
            variants={config.effects.animateButtons ? buttonVariants : undefined}
            whileHover={config.effects.animateButtons ? "hover" : undefined}
            whileTap={config.effects.animateButtons ? "tap" : undefined}
          >
            {isPlaying ? (
              <Pause className={getButtonSizes().playIconSize} />
            ) : (
              <Play className={getButtonSizes().playIconSize} />
            )}
          </ButtonComponent>
        </div>
      ) : (
        /* VERTICAL ONLY - SCALABLE LAYOUT */
        (() => {
          // Calculate scale factor and sizing based on widget dimensions
          const availableWidth = config.layout.width;
          const availableHeight = config.layout.height;
          
          // Scale breakpoints based on total widget area
          const totalArea = availableWidth * availableHeight;
          const baseArea = 300 * 400; // Reference size
          const scaleFactor = Math.sqrt(totalArea / baseArea);
          
          const isTiny = scaleFactor < 0.5;   // < 150x200 equivalent
          const isSmall = scaleFactor < 0.75; // < 225x300 equivalent
          const isLarge = scaleFactor > 1.5;  // > 450x600 equivalent
          
          // Only show equalizer if there are actually attached visualizers
          const hasAttachedVisualizers = config.attachedVisualizers && config.attachedVisualizers.length > 0;
          const shouldShowEqualizer = config.effects.showEqualizer && hasAttachedVisualizers && !isTiny;
          
          // Dynamic sizing based on scale factor
          const dynamicPadding = Math.max(8, Math.min(20, 12 * scaleFactor));
          const artworkMaxSize = Math.max(60, Math.min(150, 100 * scaleFactor));
          const gapSize = Math.max(1, Math.min(4, 2 * scaleFactor));
          
          return (
            /* SCALABLE VERTICAL LAYOUT */
            <div 
              className="relative z-10 w-full h-full flex flex-col overflow-hidden" 
              style={{ 
                padding: `${dynamicPadding}px`,
                gap: `${gapSize}px`
              }}
            >
              {/* 1. ARTWORK AREA - Scales with widget size */}
              <div className="w-full flex justify-center flex-shrink-0">
                <div 
                  className="aspect-square bg-gradient-to-br from-gray-200 to-gray-300 dark:from-gray-700 dark:to-gray-800 rounded-lg flex items-center justify-center overflow-hidden"
                  style={{ 
                    width: `${Math.min(artworkMaxSize, availableWidth - dynamicPadding * 2)}px`,
                    height: `${Math.min(artworkMaxSize, availableWidth - dynamicPadding * 2)}px`
                  }}
                >
                  {config.playlist?.stations[currentStation]?.favicon ? (
                    <img 
                      src={config.playlist.stations[currentStation].favicon} 
                      alt="Station"
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        (e.target as HTMLImageElement).style.display = 'none';
                      }}
                    />
                  ) : (
                    <Radio 
                      className="opacity-40" 
                      style={{ 
                        color: config.theme.primaryColor,
                        width: `${Math.max(16, 24 * scaleFactor)}px`,
                        height: `${Math.max(16, 24 * scaleFactor)}px`
                      }} 
                    />
                  )}
                </div>
              </div>

              {/* 2. STATION INFO - Scales text and visibility */}
              {config.controls.showStationInfo && !isTiny && (
                <div className="w-full text-center flex-shrink-0">
                  <div 
                    className="font-medium truncate" 
                    style={{ 
                      color: config.theme.textColor,
                      fontSize: `${Math.max(12, 14 * scaleFactor)}px`
                    }}
                  >
                    {stationName}
                  </div>
                  {config.playlist && stationCount > 1 && !isSmall && (
                    <div 
                      className="opacity-60" 
                      style={{ 
                        color: config.theme.textColor,
                        fontSize: `${Math.max(10, 12 * scaleFactor)}px`
                      }}
                    >
                      {currentStation + 1} of {stationCount}
                    </div>
                  )}
                </div>
              )}

              {/* 3. MEDIA CONTROLS - Adaptive button sizing */}
              <div className="w-full flex justify-center flex-shrink-0">
                <div 
                  className="flex items-center" 
                  style={{ gap: `${Math.max(4, 8 * scaleFactor)}px` }}
                >
                  {/* Previous Button */}
                  {config.controls.showPrevious && !isSmall && (
                    <ButtonComponent
                      className="transition-all duration-200"
                      style={{
                        ...getButtonStyles(false),
                        width: `${Math.max(32, 40 * scaleFactor)}px`,
                        height: `${Math.max(32, 40 * scaleFactor)}px`,
                        padding: `${Math.max(6, 8 * scaleFactor)}px`
                      }}
                      onClick={handlePrevious}
                      variants={config.effects.animateButtons ? buttonVariants : undefined}
                      whileHover={config.effects.animateButtons ? "hover" : undefined}
                      whileTap={config.effects.animateButtons ? "tap" : undefined}
                    >
                      <SkipBack 
                        style={{
                          width: `${Math.max(14, 18 * scaleFactor)}px`,
                          height: `${Math.max(14, 18 * scaleFactor)}px`
                        }} 
                      />
                    </ButtonComponent>
                  )}

                  {/* Play/Pause Button - Always show, larger size */}
                  <ButtonComponent
                    className="transition-all duration-200"
                    style={{
                      ...getButtonStyles(true),
                      width: `${Math.max(40, 52 * scaleFactor)}px`,
                      height: `${Math.max(40, 52 * scaleFactor)}px`,
                      padding: `${Math.max(8, 12 * scaleFactor)}px`
                    }}
                    onClick={() => setIsPlaying(!isPlaying)}
                    variants={config.effects.animateButtons ? buttonVariants : undefined}
                    whileHover={config.effects.animateButtons ? "hover" : undefined}
                    whileTap={config.effects.animateButtons ? "tap" : undefined}
                  >
                    {isPlaying ? (
                      <Pause 
                        style={{
                          width: `${Math.max(18, 24 * scaleFactor)}px`,
                          height: `${Math.max(18, 24 * scaleFactor)}px`
                        }} 
                      />
                    ) : (
                      <Play 
                        style={{
                          width: `${Math.max(18, 24 * scaleFactor)}px`,
                          height: `${Math.max(18, 24 * scaleFactor)}px`
                        }} 
                      />
                    )}
                  </ButtonComponent>

                  {/* Next Button */}
                  {config.controls.showNext && !isSmall && (
                    <ButtonComponent
                      className="transition-all duration-200"
                      style={{
                        ...getButtonStyles(false),
                        width: `${Math.max(32, 40 * scaleFactor)}px`,
                        height: `${Math.max(32, 40 * scaleFactor)}px`,
                        padding: `${Math.max(6, 8 * scaleFactor)}px`
                      }}
                      onClick={handleNext}
                      variants={config.effects.animateButtons ? buttonVariants : undefined}
                      whileHover={config.effects.animateButtons ? "hover" : undefined}
                      whileTap={config.effects.animateButtons ? "tap" : undefined}
                    >
                      <SkipForward 
                        style={{
                          width: `${Math.max(14, 18 * scaleFactor)}px`,
                          height: `${Math.max(14, 18 * scaleFactor)}px`
                        }} 
                      />
                    </ButtonComponent>
                  )}
                </div>
              </div>

              {/* 4. PROGRESS BAR - Scales with widget width */}
              {config.controls.showProgress && !isTiny && (
                <div 
                  className="w-full flex-shrink-0" 
                  style={{ 
                    height: `${Math.max(4, 6 * scaleFactor)}px` 
                  }}
                >
                  {renderProgressControl()}
                </div>
              )}

              {/* 5. BOTTOM CONTROLS - Volume & Equalizer */}
              {!isSmall && (
                <div 
                  className="w-full flex items-center justify-center flex-shrink-0 mt-auto" 
                  style={{ gap: `${Math.max(12, 16 * scaleFactor)}px` }}
                >
                  {/* Volume Control */}
                  {config.controls.showVolume && (
                    <div className="flex-shrink-0">
                      {renderVolumeControl()}
                    </div>
                  )}

                  {/* Equalizer - Only if visualizers are attached */}
                  {shouldShowEqualizer && (
                    <div className="flex-shrink-0">
                      {renderEqualizer()}
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })()
      )}

      {/* Attached Visualizers (overlay and docked) */}
      {config.attachedVisualizers?.filter(v => v.attachment.mode !== 'background').map((visualizer) => {
        const position = getVisualizerPosition(visualizer);
        
        return (
          <div
            key={visualizer.id}
            className="absolute pointer-events-none"
            style={{
              ...position,
              zIndex: visualizer.attachment.zIndex,
            }}
          >
            <VisualizerComponent 
              config={visualizer} 
              isPlaying={isPlaying} 
              audioData={{ volume, progress, currentStation }}
            />
          </div>
        );
      })}
    </div>
    </div>
  );
}

// Visualizer Component for rendering individual visualizers
const VisualizerComponent = ({ config, isPlaying, audioData }: {
  config: VisualizerConfig;
  isPlaying: boolean;
  audioData: { volume: number; progress: number; currentStation: number };
}) => {
  const [animationData, setAnimationData] = useState({
    volume: 70,
    frequency: 0.5,
    beat: false
  });

  // Simulate audio data
  useEffect(() => {
    if (!isPlaying) return;

    const interval = setInterval(() => {
      setAnimationData({
        volume: 50 + Math.random() * 50,
        frequency: Math.random(),
        beat: Math.random() > 0.8
      });
    }, 150);

    return () => clearInterval(interval);
  }, [isPlaying]);

  if (!config.image?.src) return null;

  const getAnimationVariants = () => {
    const { animation, effects, audioSync } = config;
    const intensity = animation.intensity / 100;
    const speed = animation.speed / 100;
    const sensitivity = audioSync.sensitivity / 100;

    // Calculate responsive values based on audio data
    const volumeScale = audioSync.volumeResponse ? 
      1 + (animationData.volume / 100) * intensity * sensitivity : 1;
    
    const frequencyRotation = audioSync.frequencyResponse ?
      animationData.frequency * 360 * intensity * sensitivity : 0;
    
    const beatScale = audioSync.beatDetection && animationData.beat ?
      1 + intensity * 0.3 : 1;

    const finalScale = volumeScale * beatScale;
    
    const baseVariants: any = {
      animate: {},
      transition: {
        duration: 0.1,
        ease: "easeOut"
      }
    };

    switch (animation.style) {
      case 'pulse':
        baseVariants.animate = {
          scale: effects.scaleSync ? finalScale : 1 + Math.sin(Date.now() * 0.005 * speed) * intensity * 0.3,
          opacity: effects.opacitySync ? 0.5 + (animationData.volume / 100) * 0.5 : 1,
        };
        break;

      case 'glow':
        baseVariants.animate = {
          filter: effects.glowEffect ? 
            `brightness(${1 + (animationData.volume / 100) * intensity}) blur(${animationData.frequency * intensity * 2}px)` :
            'brightness(1)',
          opacity: effects.opacitySync ? 0.7 + (animationData.volume / 100) * 0.3 : 1,
        };
        break;

      case 'rotate':
        const rotationDirection = animation.direction === 'counterclockwise' ? -1 : 1;
        baseVariants.animate = {
          rotate: effects.rotationSync ? 
            frequencyRotation * rotationDirection :
            isPlaying ? [0, 360 * rotationDirection] : 0,
          scale: effects.scaleSync ? finalScale : 1,
        };
        baseVariants.transition = effects.rotationSync ? 
          { duration: 0.1 } :
          { duration: 2 / speed, repeat: Infinity, ease: "linear" };
        break;

      case 'bounce':
        const bounceDirection = animation.direction === 'vertical' ? 'y' : 'x';
        baseVariants.animate = {
          [bounceDirection]: animationData.beat ? [-10, 0, 10, 0] : 0,
          scale: effects.scaleSync ? finalScale : 1,
        };
        baseVariants.transition = {
          duration: 0.3,
          ease: "easeInOut"
        };
        break;

      case 'wave':
        const waveAmplitude = intensity * 20;
        baseVariants.animate = {
          y: Math.sin(Date.now() * 0.01 * speed) * waveAmplitude * (animationData.volume / 100),
          x: animation.direction === 'horizontal' ? 
            Math.cos(Date.now() * 0.01 * speed) * waveAmplitude * (animationData.frequency) : 0,
          scale: effects.scaleSync ? finalScale : 1,
        };
        break;

      case 'flicker':
        baseVariants.animate = {
          opacity: effects.opacitySync ? 
            0.3 + (animationData.volume / 100) * 0.7 + Math.random() * intensity * 0.3 :
            0.5 + Math.random() * 0.5,
          scale: effects.scaleSync ? finalScale : 1,
        };
        break;

      case 'zoom':
        baseVariants.animate = {
          scale: effects.scaleSync ? 
            finalScale :
            1 + Math.sin(Date.now() * 0.003 * speed) * intensity * 0.5,
          opacity: effects.opacitySync ? 0.8 + (animationData.volume / 100) * 0.2 : 1,
        };
        break;

      default:
        baseVariants.animate = {
          scale: effects.scaleSync ? finalScale : 1,
          opacity: effects.opacitySync ? 0.7 + (animationData.volume / 100) * 0.3 : 1,
        };
    }

    return baseVariants;
  };

  const getImageStyles = () => {
    const { effects } = config;
    const styles: React.CSSProperties = {
      width: config.size.width,
      height: config.size.height,
      objectFit: config.size.maintainAspectRatio ? 'contain' : 'cover',
    };

    if (effects.glowEffect) {
      styles.filter = `drop-shadow(0 0 ${animationData.volume / 5}px rgba(59, 130, 246, 0.8))`;
    }

    if (effects.shadowEffect) {
      styles.boxShadow = `0 ${animationData.volume / 10}px ${animationData.volume / 5}px rgba(0,0,0,0.3)`;
    }

    if (effects.colorSync) {
      const hue = animationData.frequency * 360;
      styles.filter = (styles.filter || '') + ` hue-rotate(${hue}deg)`;
    }

    return styles;
  };

  const variants = getAnimationVariants();

  return (
    <div className="relative">
      <motion.img
        src={config.image.src}
        alt="Attached Visualizer"
        style={getImageStyles()}
        animate={variants.animate}
        transition={variants.transition}
        className="rounded-lg"
      />
      
      {/* Mirror Effect */}
      {config.effects.mirrorEffect && (
        <motion.img
          src={config.image.src}
          alt="Visualizer Mirror"
          style={{
            ...getImageStyles(),
            transform: 'scaleY(-1)',
            opacity: 0.3,
            position: 'absolute',
            top: config.size.height + 5,
            left: 0,
          }}
          animate={variants.animate}
          transition={variants.transition}
          className="rounded-lg"
        />
      )}

      {/* Particle Trail */}
      {config.effects.particleTrail && (
        <div className="absolute inset-0 pointer-events-none">
          {Array.from({ length: 3 }).map((_, i) => (
            <motion.div
              key={i}
              className="absolute w-1 h-1 bg-blue-400 rounded-full"
              animate={{
                x: Math.cos(Date.now() * 0.01 + i) * 15,
                y: Math.sin(Date.now() * 0.01 + i) * 15,
                opacity: [0, 1, 0],
                scale: [0, 1, 0]
              }}
              transition={{
                duration: 1.5,
                repeat: Infinity,
                delay: i * 0.3
              }}
              style={{
                left: '50%',
                top: '50%'
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}

