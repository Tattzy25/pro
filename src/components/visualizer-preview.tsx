import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { VisualizerConfig } from '../App';
import { Image, Play, Pause, Volume2 } from 'lucide-react';

interface VisualizerPreviewProps {
  config: VisualizerConfig;
}

export function VisualizerPreview({ config }: VisualizerPreviewProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioData, setAudioData] = useState({
    volume: 30,
    frequency: 0.3,
    beat: false
  });

  // Gentle audio simulation only when playing
  useEffect(() => {
    if (!isPlaying) return;

    const interval = setInterval(() => {
      setAudioData({
        volume: 20 + Math.sin(Date.now() * 0.003) * 15 + Math.random() * 10,
        frequency: 0.3 + Math.sin(Date.now() * 0.002) * 0.3,
        beat: Math.random() > 0.9
      });
    }, 150);

    return () => clearInterval(interval);
  }, [isPlaying]);

  // Reset to static when paused
  useEffect(() => {
    if (!isPlaying) {
      setAudioData({ volume: 30, frequency: 0.3, beat: false });
    }
  }, [isPlaying]);

  const getAnimationVariants = () => {
    const { animation, effects, audioSync } = config;
    const intensity = animation.intensity / 100;
    const speed = animation.speed / 100;
    const sensitivity = audioSync.sensitivity / 100;

    // Only apply audio-reactive effects when playing and audio sync is enabled
    const volumeScale = (audioSync.volumeResponse && isPlaying) ? 
      1 + (audioData.volume / 100) * intensity * sensitivity * 0.3 : 1;
    
    const frequencyRotation = (audioSync.frequencyResponse && isPlaying) ?
      audioData.frequency * 180 * intensity * sensitivity : 0;
    
    const beatScale = (audioSync.beatDetection && audioData.beat && isPlaying) ?
      1 + intensity * 0.2 : 1;

    const finalScale = volumeScale * beatScale;
    
    const baseVariants: any = {
      animate: {},
      transition: {
        duration: isPlaying ? 0.2 : 0.8,
        ease: "easeOut"
      }
    };

    // When not playing, show gentle static animations
    if (!isPlaying) {
      switch (animation.style) {
        case 'pulse':
          baseVariants.animate = { scale: 1, opacity: 1 };
          break;
        case 'glow':
          baseVariants.animate = { filter: 'brightness(1)', opacity: 1 };
          break;
        case 'rotate':
          baseVariants.animate = { rotate: 0, scale: 1 };
          break;
        default:
          baseVariants.animate = { scale: 1, opacity: 1 };
      }
      return baseVariants;
    }

    // Active animations when playing
    switch (animation.style) {
      case 'pulse':
        baseVariants.animate = {
          scale: effects.scaleSync ? finalScale : 1 + Math.sin(Date.now() * 0.003 * speed) * intensity * 0.1,
          opacity: effects.opacitySync ? 0.8 + (audioData.volume / 100) * 0.2 : 1,
        };
        break;

      case 'glow':
        baseVariants.animate = {
          filter: effects.glowEffect ? 
            `brightness(${1 + (audioData.volume / 100) * intensity * 0.3}) blur(${audioData.frequency * intensity * 0.5}px)` :
            'brightness(1)',
          opacity: effects.opacitySync ? 0.9 + (audioData.volume / 100) * 0.1 : 1,
        };
        break;

      case 'rotate':
        const rotationDirection = animation.direction === 'counterclockwise' ? -1 : 1;
        baseVariants.animate = {
          rotate: effects.rotationSync ? 
            frequencyRotation * rotationDirection :
            [0, 360 * rotationDirection],
          scale: effects.scaleSync ? finalScale : 1,
        };
        baseVariants.transition = effects.rotationSync ? 
          { duration: 0.2 } :
          { duration: 4 / speed, repeat: Infinity, ease: "linear" };
        break;

      case 'bounce':
        const bounceDirection = animation.direction === 'vertical' ? 'y' : 'x';
        baseVariants.animate = {
          [bounceDirection]: audioData.beat ? (bounceDirection === 'y' ? [-5, 0, 5, 0] : [-5, 0, 5, 0]) : 0,
          scale: effects.scaleSync ? finalScale : 1,
        };
        break;

      case 'wave':
        const waveAmplitude = intensity * 8;
        baseVariants.animate = {
          y: Math.sin(Date.now() * 0.005 * speed) * waveAmplitude * (audioData.volume / 100),
          x: animation.direction === 'horizontal' ? 
            Math.cos(Date.now() * 0.005 * speed) * waveAmplitude * audioData.frequency : 0,
          scale: effects.scaleSync ? finalScale : 1,
        };
        break;

      case 'flicker':
        baseVariants.animate = {
          opacity: effects.opacitySync ? 
            0.7 + (audioData.volume / 100) * 0.3 :
            0.8 + Math.sin(Date.now() * 0.01) * 0.2,
          scale: effects.scaleSync ? finalScale : 1,
        };
        break;

      case 'zoom':
        baseVariants.animate = {
          scale: effects.scaleSync ? 
            finalScale :
            1 + Math.sin(Date.now() * 0.002 * speed) * intensity * 0.1,
          opacity: effects.opacitySync ? 0.9 + (audioData.volume / 100) * 0.1 : 1,
        };
        break;

      default:
        baseVariants.animate = {
          scale: effects.scaleSync ? finalScale : 1,
          opacity: effects.opacitySync ? 0.9 + (audioData.volume / 100) * 0.1 : 1,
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

    if (effects.glowEffect && isPlaying) {
      styles.filter = `drop-shadow(0 0 ${audioData.volume / 8}px rgba(59, 130, 246, 0.6))`;
    }

    if (effects.shadowEffect && isPlaying) {
      styles.boxShadow = `0 ${audioData.volume / 15}px ${audioData.volume / 10}px rgba(0,0,0,0.2)`;
    }

    if (effects.colorSync && isPlaying) {
      const hue = audioData.frequency * 120;
      styles.filter = (styles.filter || '') + ` hue-rotate(${hue}deg)`;
    }

    return styles;
  };

  // Render geometric visualizer when no image
  const renderGeometricVisualizer = () => {
    const variants = getAnimationVariants();
    
    return (
      <motion.div
        className="flex items-center justify-center"
        style={{
          width: config.size.width,
          height: config.size.height,
        }}
        animate={variants.animate}
        transition={variants.transition}
      >
        {config.animation.style === 'wave' && (
          <div className="relative w-full h-full flex items-center justify-center">
            {Array.from({ length: 5 }).map((_, i) => (
              <motion.div
                key={i}
                className="absolute w-2 h-16 bg-gradient-to-t from-blue-500 to-purple-500 rounded-full"
                animate={{
                  height: isPlaying ? [20, 60, 20] : 20,
                  opacity: isPlaying ? [0.5, 1, 0.5] : 0.7,
                }}
                transition={{
                  duration: 0.8,
                  repeat: isPlaying ? Infinity : 0,
                  delay: i * 0.1,
                }}
                style={{ left: `${20 + i * 20}%` }}
              />
            ))}
          </div>
        )}
        
        {config.animation.style === 'pulse' && (
          <motion.div
            className="w-24 h-24 bg-gradient-to-r from-purple-500 to-blue-500 rounded-full"
            animate={{
              scale: isPlaying ? [1, 1.2, 1] : 1,
              opacity: isPlaying ? [0.7, 1, 0.7] : 0.8,
            }}
            transition={{
              duration: 1,
              repeat: isPlaying ? Infinity : 0,
            }}
          />
        )}
        
        {config.animation.style === 'rotate' && (
          <motion.div
            className="w-20 h-20 border-4 border-blue-500 border-t-purple-500 rounded-full"
            animate={{
              rotate: isPlaying ? 360 : 0,
            }}
            transition={{
              duration: 2,
              repeat: isPlaying ? Infinity : 0,
              ease: "linear",
            }}
          />
        )}
        
        {(config.animation.style === 'glow' || 
          config.animation.style === 'zoom' || 
          config.animation.style === 'flicker' ||
          config.animation.style === 'bounce') && (
          <motion.div
            className="w-16 h-16 bg-gradient-to-br from-cyan-400 to-purple-600 rounded-lg"
            style={{
              filter: config.animation.style === 'glow' ? 'drop-shadow(0 0 8px rgba(147, 51, 234, 0.6))' : 'none'
            }}
          />
        )}
      </motion.div>
    );
  };

  const variants = getAnimationVariants();

  return (
    <div className="relative flex items-center justify-center min-h-[200px] w-full bg-gradient-to-br from-slate-100 to-slate-200 dark:from-slate-800 dark:to-slate-900 rounded-lg overflow-hidden">
      
      {/* Controls */}
      <div className="absolute top-4 left-4 flex items-center gap-3 z-10">
        <button
          onClick={() => setIsPlaying(!isPlaying)}
          className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-all ${
            isPlaying 
              ? 'bg-red-500 hover:bg-red-600 text-white shadow-lg' 
              : 'bg-green-500 hover:bg-green-600 text-white shadow-lg'
          }`}
        >
          {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
          {isPlaying ? 'Stop' : 'Preview'}
        </button>
        
        {isPlaying && (
          <div className="flex items-center gap-2 px-3 py-2 bg-black/20 rounded-lg text-xs text-white">
            <Volume2 className="w-3 h-3" />
            <span>{Math.round(audioData.volume)}%</span>
          </div>
        )}
      </div>

      {/* Main Visualizer */}
      <div className="relative">
        {config.image?.src ? (
          <>
            <motion.img
              src={config.image.src}
              alt="Custom Visualizer"
              style={getImageStyles()}
              animate={variants.animate}
              transition={variants.transition}
              className="rounded-lg shadow-lg"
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
          </>
        ) : (
          // Render geometric visualizer instead of placeholder
          renderGeometricVisualizer()
        )}

        {/* Particle Trail */}
        {config.effects.particleTrail && isPlaying && (
          <div className="absolute inset-0 pointer-events-none">
            {Array.from({ length: 3 }).map((_, i) => (
              <motion.div
                key={i}
                className="absolute w-1 h-1 bg-blue-400 rounded-full"
                animate={{
                  x: Math.cos(Date.now() * 0.005 + i) * 15,
                  y: Math.sin(Date.now() * 0.005 + i) * 15,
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

      {/* Info Panel */}
      <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2">
        <div className="flex items-center gap-4 px-4 py-2 bg-black/50 text-white rounded-full text-xs">
          <span className="capitalize">{config.animation.style}</span>
          <span>•</span>
          <span>{config.attachment.mode}</span>
          <span>•</span>
          <span>{config.animation.intensity}% intensity</span>
        </div>
      </div>

      {/* No Image Message */}
      {!config.image?.src && (
        <div className="absolute bottom-4 right-4 text-xs text-muted-foreground bg-white/80 dark:bg-black/80 px-3 py-2 rounded-lg">
          <div className="flex items-center gap-2">
            <Image className="w-4 h-4" />
            <span>Geometric mode - Upload image for custom visualizer</span>
          </div>
        </div>
      )}
    </div>
  );
}