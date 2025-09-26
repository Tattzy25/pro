import React, { useState, useRef } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Switch } from './ui/switch';
import { Label } from './ui/label';
import { Slider } from './ui/slider';
import { RadioGroup, RadioGroupItem } from './ui/radio-group';
import { Badge } from './ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { Separator } from './ui/separator';
import { 
  Upload, Save, Eye, Trash2, Image, Zap, RotateCw, Move, 
  Volume2, Activity, Sparkles, Layers, Settings, Play, 
  ArrowUp, ArrowDown, ArrowLeft, ArrowRight, RotateCcw
} from 'lucide-react';
import { VisualizerConfig } from '../App';
import { VisualizerPreview } from './visualizer-preview';
import { toast } from 'sonner@2.0.3';

interface VisualizerStudioProps {
  savedVisualizers: VisualizerConfig[];
  onSaveVisualizer: (visualizer: VisualizerConfig) => void;
  onDeleteVisualizer: (id: string) => void;
}

const ANIMATION_STYLES = [
  { id: 'pulse', name: 'Pulse', description: 'Scale up and down with audio' },
  { id: 'glow', name: 'Glow', description: 'Glowing effect synchronized to audio' },
  { id: 'rotate', name: 'Rotate', description: 'Continuous rotation with audio speed' },
  { id: 'bounce', name: 'Bounce', description: 'Bouncing movement with beats' },
  { id: 'wave', name: 'Wave', description: 'Wave-like motion across the image' },
  { id: 'flicker', name: 'Flicker', description: 'Flickering opacity with audio' },
  { id: 'zoom', name: 'Zoom', description: 'Zoom in/out with audio intensity' }
];

const ATTACHMENT_MODES = [
  { id: 'docked', name: 'Docked', description: 'Attached to widget edge' },
  { id: 'overlay', name: 'Overlay', description: 'Floating over widget' },
  { id: 'background', name: 'Background', description: 'Behind widget content' },
  { id: 'standalone', name: 'Standalone', description: 'Independent floating' }
];

const ATTACHMENT_POSITIONS = [
  { id: 'top', name: 'Top', icon: ArrowUp },
  { id: 'bottom', name: 'Bottom', icon: ArrowDown },
  { id: 'left', name: 'Left', icon: ArrowLeft },
  { id: 'right', name: 'Right', icon: ArrowRight },
  { id: 'center', name: 'Center', icon: Move }
];

export function VisualizerStudio({ savedVisualizers, onSaveVisualizer, onDeleteVisualizer }: VisualizerStudioProps) {
  const [visualizerName, setVisualizerName] = useState('Custom Visualizer');
  const [showCode, setShowCode] = useState(false);
  const [currentVisualizer, setCurrentVisualizer] = useState<VisualizerConfig>({
    id: '',
    name: '',
    type: 'geometric',
    animation: {
      style: 'pulse',
      intensity: 50,
      speed: 50,
      direction: 'clockwise'
    },
    effects: {
      colorSync: true,
      opacitySync: true,
      scaleSync: true,
      rotationSync: false,
      glowEffect: true,
      shadowEffect: false,
      mirrorEffect: false,
      particleTrail: false
    },
    attachment: {
      mode: 'docked',
      position: 'right',
      offset: { x: 10, y: 0 },
      zIndex: 10
    },
    size: {
      width: 100,
      height: 100,
      maintainAspectRatio: true
    },
    audioSync: {
      volumeResponse: true,
      frequencyResponse: true,
      beatDetection: true,
      sensitivity: 70
    }
  });

  const fileInputRef = useRef<HTMLInputElement>(null);

  const updateVisualizer = (updates: Partial<VisualizerConfig>) => {
    setCurrentVisualizer(prev => ({ ...prev, ...updates }));
  };

  const updateAnimation = (updates: Partial<VisualizerConfig['animation']>) => {
    setCurrentVisualizer(prev => ({
      ...prev,
      animation: { ...prev.animation, ...updates }
    }));
  };

  const updateEffects = (updates: Partial<VisualizerConfig['effects']>) => {
    setCurrentVisualizer(prev => ({
      ...prev,
      effects: { ...prev.effects, ...updates }
    }));
  };

  const updateAttachment = (updates: Partial<VisualizerConfig['attachment']>) => {
    setCurrentVisualizer(prev => ({
      ...prev,
      attachment: { ...prev.attachment, ...updates }
    }));
  };

  const updateSize = (updates: Partial<VisualizerConfig['size']>) => {
    setCurrentVisualizer(prev => ({
      ...prev,
      size: { ...prev.size, ...updates }
    }));
  };

  const updateAudioSync = (updates: Partial<VisualizerConfig['audioSync']>) => {
    setCurrentVisualizer(prev => ({
      ...prev,
      audioSync: { ...prev.audioSync, ...updates }
    }));
  };

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) { // 5MB limit
        toast.error('Image file is too large. Please choose a file under 5MB.');
        return;
      }

      const reader = new FileReader();
      reader.onload = (e) => {
        const result = e.target?.result as string;
        updateVisualizer({ 
          type: 'image',
          image: {
            src: result,
            name: file.name
          }
        });
        toast.success(`Image "${file.name}" uploaded successfully!`);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSaveVisualizer = () => {
    if (!visualizerName.trim()) {
      toast.error('Please enter a visualizer name');
      return;
    }

    if (currentVisualizer.type === 'image' && !currentVisualizer.image?.src) {
      toast.error('Please upload an image for your visualizer');
      return;
    }

    const visualizer: VisualizerConfig = {
      ...currentVisualizer,
      id: Date.now().toString(),
      name: visualizerName.trim()
    };

    onSaveVisualizer(visualizer);
    toast.success(`Visualizer "${visualizerName}" saved successfully!`);
  };

  const handleDeleteVisualizer = (id: string) => {
    onDeleteVisualizer(id);
    toast.success('Visualizer deleted');
  };

  const loadVisualizer = (visualizer: VisualizerConfig) => {
    setCurrentVisualizer(visualizer);
    setVisualizerName(visualizer.name);
    toast.success(`Loaded visualizer "${visualizer.name}"`);
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
      {/* Configuration Panel */}
      <div className="xl:col-span-2 space-y-6 xl:max-h-[80vh] xl:overflow-y-auto xl:pr-4">
        {/* Visualizer Name & Upload */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Zap className="w-5 h-5" />
              Visualizer Configuration
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="visualizer-name">Visualizer Name</Label>
              <Input
                id="visualizer-name"
                value={visualizerName}
                onChange={(e) => setVisualizerName(e.target.value)}
                placeholder="Enter visualizer name..."
              />
            </div>

            {/* Visualizer Type Selection */}
            <div className="space-y-3">
              <Label>Visualizer Type</Label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => updateVisualizer({ type: 'geometric' })}
                  className={`p-4 border-2 rounded-lg text-left transition-all hover:shadow-md ${
                    currentVisualizer.type === 'geometric'
                      ? 'border-blue-500 bg-blue-50 dark:bg-blue-950 shadow-lg'
                      : 'border-muted hover:border-blue-300'
                  }`}
                >
                  <div className="flex items-center gap-2 mb-2">
                    <div className={`w-3 h-3 rounded-full ${
                      currentVisualizer.type === 'geometric'
                        ? 'bg-blue-500'
                        : 'bg-muted-foreground/30'
                    }`} />
                    <span className="font-medium">Geometric</span>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Built-in shapes and patterns
                  </p>
                </button>
                
                <button
                  onClick={() => updateVisualizer({ type: 'image' })}
                  className={`p-4 border-2 rounded-lg text-left transition-all hover:shadow-md ${
                    currentVisualizer.type === 'image'
                      ? 'border-purple-500 bg-purple-50 dark:bg-purple-950 shadow-lg'
                      : 'border-muted hover:border-purple-300'
                  }`}
                >
                  <div className="flex items-center gap-2 mb-2">
                    <div className={`w-3 h-3 rounded-full ${
                      currentVisualizer.type === 'image'
                        ? 'bg-purple-500'
                        : 'bg-muted-foreground/30'
                    }`} />
                    <span className="font-medium">Custom Image</span>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Upload your own image/logo
                  </p>
                </button>
              </div>
            </div>

            {/* Image Upload - Only show when image type is selected */}
            {currentVisualizer.type === 'image' && (
              <div className="space-y-3">
                <Label>Upload Custom Image</Label>
                <div className="border-2 border-dashed border-muted-foreground/25 rounded-lg p-6 text-center">
                  {currentVisualizer.image?.src ? (
                    <div className="space-y-3">
                      <img
                        src={currentVisualizer.image.src}
                        alt="Visualizer preview"
                        className="max-w-32 max-h-32 mx-auto rounded-lg object-cover"
                      />
                      <p className="text-sm text-muted-foreground">{currentVisualizer.image.name}</p>
                      <div className="flex gap-2 justify-center">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => fileInputRef.current?.click()}
                        >
                          <Upload className="w-4 h-4 mr-2" />
                          Change Image
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => updateVisualizer({ image: undefined })}
                        >
                          <Trash2 className="w-4 h-4 mr-2" />
                          Remove
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <div className="w-16 h-16 mx-auto bg-muted rounded-lg flex items-center justify-center">
                        <Image className="w-8 h-8 text-muted-foreground" />
                      </div>
                      <div>
                        <p className="text-sm font-medium">Upload your custom image</p>
                        <p className="text-xs text-muted-foreground">PNG, JPG, GIF up to 5MB</p>
                      </div>
                      <Button
                        variant="outline"
                        onClick={() => fileInputRef.current?.click()}
                      >
                        <Upload className="w-4 h-4 mr-2" />
                        Choose Image
                      </Button>
                    </div>
                  )}
                </div>
                
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                />
              </div>
            )}
          </CardContent>
        </Card>

        {/* Configuration Tabs */}
        <Tabs defaultValue="animation" className="w-full">
          <TabsList className="grid w-full grid-cols-4 h-12">
            <TabsTrigger value="animation" className="flex flex-col items-center gap-1 text-xs">
              <Play className="w-4 h-4" />
              Animation
            </TabsTrigger>
            <TabsTrigger value="effects" className="flex flex-col items-center gap-1 text-xs">
              <Sparkles className="w-4 h-4" />
              Effects
            </TabsTrigger>
            <TabsTrigger value="attachment" className="flex flex-col items-center gap-1 text-xs">
              <Layers className="w-4 h-4" />
              Attachment
            </TabsTrigger>
            <TabsTrigger value="audio" className="flex flex-col items-center gap-1 text-xs">
              <Activity className="w-4 h-4" />
              Audio Sync
            </TabsTrigger>
          </TabsList>

          {/* Animation Tab */}
          <TabsContent value="animation" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Animation Settings</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Animation Style */}
                <div className="space-y-3">
                  <Label>Animation Style</Label>
                  <div className="grid grid-cols-2 gap-3">
                    {ANIMATION_STYLES.map((style) => (
                      <button
                        key={style.id}
                        onClick={() => updateAnimation({ style: style.id as any })}
                        className={`p-4 border-2 rounded-lg text-left transition-all hover:shadow-md ${
                          currentVisualizer.animation.style === style.id
                            ? 'border-blue-500 bg-blue-50 dark:bg-blue-950 shadow-lg'
                            : 'border-muted hover:border-blue-300'
                        }`}
                      >
                        <div className="flex items-center gap-2 mb-2">
                          <div className={`w-3 h-3 rounded-full ${
                            currentVisualizer.animation.style === style.id
                              ? 'bg-blue-500'
                              : 'bg-muted-foreground/30'
                          }`} />
                          <span className="font-medium">{style.name}</span>
                        </div>
                        <p className="text-sm text-muted-foreground">
                          {style.description}
                        </p>
                      </button>
                    ))}
                  </div>
                </div>

                <Separator />

                {/* Animation Parameters */}
                <div className="space-y-4">
                  <div className="flex items-center gap-4">
                    <div className="flex-1">
                      <Label>Intensity: {currentVisualizer.animation.intensity}%</Label>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => updateAnimation({ 
                          intensity: Math.max(0, currentVisualizer.animation.intensity - 5) 
                        })}
                        disabled={currentVisualizer.animation.intensity <= 0}
                      >
                        -
                      </Button>
                      <span className="w-12 text-center font-mono">{currentVisualizer.animation.intensity}%</span>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => updateAnimation({ 
                          intensity: Math.min(100, currentVisualizer.animation.intensity + 5) 
                        })}
                        disabled={currentVisualizer.animation.intensity >= 100}
                      >
                        +
                      </Button>
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="flex-1">
                      <Label>Speed: {currentVisualizer.animation.speed}%</Label>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => updateAnimation({ 
                          speed: Math.max(10, currentVisualizer.animation.speed - 5) 
                        })}
                        disabled={currentVisualizer.animation.speed <= 10}
                      >
                        -
                      </Button>
                      <span className="w-12 text-center font-mono">{currentVisualizer.animation.speed}%</span>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => updateAnimation({ 
                          speed: Math.min(100, currentVisualizer.animation.speed + 5) 
                        })}
                        disabled={currentVisualizer.animation.speed >= 100}
                      >
                        +
                      </Button>
                    </div>
                  </div>

                  {(currentVisualizer.animation.style === 'rotate' || currentVisualizer.animation.style === 'wave') && (
                    <div className="space-y-3">
                      <Label>Direction</Label>
                      <div className="grid grid-cols-2 gap-2">
                        {[
                          { id: 'clockwise', name: 'Clockwise', icon: RotateCw },
                          { id: 'counterclockwise', name: 'Counter-clockwise', icon: RotateCcw },
                          { id: 'horizontal', name: 'Horizontal', icon: ArrowLeft },
                          { id: 'vertical', name: 'Vertical', icon: ArrowUp }
                        ].map((direction) => {
                          const IconComponent = direction.icon;
                          return (
                            <Button
                              key={direction.id}
                              variant={currentVisualizer.animation.direction === direction.id ? 'default' : 'outline'}
                              onClick={() => updateAnimation({ direction: direction.id as any })}
                              className="flex items-center gap-2 h-auto py-3"
                            >
                              <IconComponent className="w-4 h-4" />
                              <span className="text-xs">{direction.name}</span>
                            </Button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Effects Tab */}
          <TabsContent value="effects" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Visual Effects</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { key: 'colorSync', label: 'Color Sync', description: 'Change hue with audio', icon: '🎨' },
                    { key: 'opacitySync', label: 'Opacity Sync', description: 'Fade with audio', icon: '👻' },
                    { key: 'scaleSync', label: 'Scale Sync', description: 'Size with volume', icon: '🔄' },
                    { key: 'rotationSync', label: 'Rotation Sync', description: 'Spin with audio', icon: '🌀' },
                    { key: 'glowEffect', label: 'Glow Effect', description: 'Dynamic glow', icon: '✨' },
                    { key: 'shadowEffect', label: 'Shadow Effect', description: 'Animated shadows', icon: '🌫️' },
                    { key: 'mirrorEffect', label: 'Mirror Effect', description: 'Reflection below', icon: '🪞' },
                    { key: 'particleTrail', label: 'Particle Trail', description: 'Trailing particles', icon: '⭐' }
                  ].map((effect) => (
                    <button
                      key={effect.key}
                      onClick={() => updateEffects({ [effect.key]: !currentVisualizer.effects[effect.key as keyof typeof currentVisualizer.effects] })}
                      className={`p-3 border-2 rounded-lg text-left transition-all hover:shadow-md ${
                        currentVisualizer.effects[effect.key as keyof typeof currentVisualizer.effects]
                          ? 'border-green-500 bg-green-50 dark:bg-green-950 shadow-lg'
                          : 'border-muted hover:border-green-300'
                      }`}
                    >
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-lg">{effect.icon}</span>
                        <span className="font-medium text-sm">{effect.label}</span>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        {effect.description}
                      </p>
                    </button>
                  ))}
                </div>

                <Separator />

                {/* Size Controls */}
                <div className="space-y-4">
                  <h4 className="font-medium">Size & Dimensions</h4>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label>Width (px)</Label>
                      <Input
                        type="number"
                        value={currentVisualizer.size.width}
                        onChange={(e) => updateSize({ width: parseInt(e.target.value) || 100 })}
                        min={20}
                        max={500}
                      />
                    </div>
                    <div>
                      <Label>Height (px)</Label>
                      <Input
                        type="number"
                        value={currentVisualizer.size.height}
                        onChange={(e) => updateSize({ height: parseInt(e.target.value) || 100 })}
                        min={20}
                        max={500}
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <Label>Maintain Aspect Ratio</Label>
                    <Switch
                      checked={currentVisualizer.size.maintainAspectRatio}
                      onCheckedChange={(checked) => updateSize({ maintainAspectRatio: checked })}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Attachment Tab */}
          <TabsContent value="attachment" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Attachment Settings</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Attachment Mode */}
                <div className="space-y-3">
                  <Label>Attachment Mode</Label>
                  <div className="grid grid-cols-2 gap-3">
                    {ATTACHMENT_MODES.map((mode) => (
                      <button
                        key={mode.id}
                        onClick={() => updateAttachment({ mode: mode.id as any })}
                        className={`p-4 border-2 rounded-lg text-left transition-all hover:shadow-md ${
                          currentVisualizer.attachment.mode === mode.id
                            ? 'border-purple-500 bg-purple-50 dark:bg-purple-950 shadow-lg'
                            : 'border-muted hover:border-purple-300'
                        }`}
                      >
                        <div className="flex items-center gap-2 mb-2">
                          <div className={`w-3 h-3 rounded-full ${
                            currentVisualizer.attachment.mode === mode.id
                              ? 'bg-purple-500'
                              : 'bg-muted-foreground/30'
                          }`} />
                          <span className="font-medium">{mode.name}</span>
                        </div>
                        <p className="text-sm text-muted-foreground">
                          {mode.description}
                        </p>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Position */}
                <div className="space-y-3">
                  <Label>Position</Label>
                  <div className="grid grid-cols-5 gap-2">
                    {ATTACHMENT_POSITIONS.map((position) => {
                      const IconComponent = position.icon;
                      return (
                        <Button
                          key={position.id}
                          variant={currentVisualizer.attachment.position === position.id ? 'default' : 'outline'}
                          onClick={() => updateAttachment({ position: position.id as any })}
                          className={`flex flex-col items-center gap-1 h-auto py-4 transition-all ${
                            currentVisualizer.attachment.position === position.id
                              ? 'border-blue-500 bg-blue-500 shadow-lg transform scale-105'
                              : 'hover:border-blue-300 hover:shadow-md'
                          }`}
                        >
                          <IconComponent className="w-5 h-5" />
                          <span className="text-xs font-medium">{position.name}</span>
                        </Button>
                      );
                    })}
                  </div>
                </div>

                {/* Offset */}
                <div className="space-y-4">
                  <h4 className="font-medium">Position Offset</h4>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="flex items-center gap-4">
                      <div className="flex-1">
                        <Label>X Offset: {currentVisualizer.attachment.offset.x}px</Label>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => updateAttachment({ 
                            offset: { 
                              ...currentVisualizer.attachment.offset, 
                              x: Math.max(-200, currentVisualizer.attachment.offset.x - 10) 
                            }
                          })}
                          disabled={currentVisualizer.attachment.offset.x <= -200}
                        >
                          -
                        </Button>
                        <span className="w-16 text-center font-mono text-sm">{currentVisualizer.attachment.offset.x}px</span>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => updateAttachment({ 
                            offset: { 
                              ...currentVisualizer.attachment.offset, 
                              x: Math.min(200, currentVisualizer.attachment.offset.x + 10) 
                            }
                          })}
                          disabled={currentVisualizer.attachment.offset.x >= 200}
                        >
                          +
                        </Button>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="flex-1">
                        <Label>Y Offset: {currentVisualizer.attachment.offset.y}px</Label>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => updateAttachment({ 
                            offset: { 
                              ...currentVisualizer.attachment.offset, 
                              y: Math.max(-200, currentVisualizer.attachment.offset.y - 10) 
                            }
                          })}
                          disabled={currentVisualizer.attachment.offset.y <= -200}
                        >
                          -
                        </Button>
                        <span className="w-16 text-center font-mono text-sm">{currentVisualizer.attachment.offset.y}px</span>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => updateAttachment({ 
                            offset: { 
                              ...currentVisualizer.attachment.offset, 
                              y: Math.min(200, currentVisualizer.attachment.offset.y + 10) 
                            }
                          })}
                          disabled={currentVisualizer.attachment.offset.y >= 200}
                        >
                          +
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Z-Index */}
                <div>
                  <Label>Layer (Z-Index): {currentVisualizer.attachment.zIndex}</Label>
                  <Slider
                    value={[currentVisualizer.attachment.zIndex]}
                    onValueChange={([value]) => updateAttachment({ zIndex: value })}
                    max={100}
                    min={-10}
                    step={1}
                    className="mt-2"
                  />
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Audio Sync Tab */}
          <TabsContent value="audio" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Audio Synchronization</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Audio Response Types */}
                <div className="grid grid-cols-1 gap-3">
                  {[
                    { 
                      key: 'volumeResponse', 
                      label: 'Volume Response', 
                      description: 'React to volume changes',
                      icon: '🔊',
                      color: 'blue'
                    },
                    { 
                      key: 'frequencyResponse', 
                      label: 'Frequency Response', 
                      description: 'React to frequency spectrum',
                      icon: '📊',
                      color: 'green'
                    },
                    { 
                      key: 'beatDetection', 
                      label: 'Beat Detection', 
                      description: 'Trigger on beat drops',
                      icon: '🥁',
                      color: 'red'
                    }
                  ].map((sync) => (
                    <button
                      key={sync.key}
                      onClick={() => updateAudioSync({ [sync.key]: !currentVisualizer.audioSync[sync.key as keyof typeof currentVisualizer.audioSync] })}
                      className={`p-4 border-2 rounded-lg text-left transition-all hover:shadow-md ${
                        currentVisualizer.audioSync[sync.key as keyof typeof currentVisualizer.audioSync]
                          ? `border-${sync.color}-500 bg-${sync.color}-50 dark:bg-${sync.color}-950 shadow-lg`
                          : `border-muted hover:border-${sync.color}-300`
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <span className="text-2xl">{sync.icon}</span>
                        <div className="flex-1">
                          <div className="font-medium">{sync.label}</div>
                          <p className="text-sm text-muted-foreground">
                            {sync.description}
                          </p>
                        </div>
                        <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                          currentVisualizer.audioSync[sync.key as keyof typeof currentVisualizer.audioSync]
                            ? `border-${sync.color}-500 bg-${sync.color}-500`
                            : 'border-muted-foreground/30'
                        }`}>
                          {currentVisualizer.audioSync[sync.key as keyof typeof currentVisualizer.audioSync] && (
                            <div className="w-2 h-2 rounded-full bg-white" />
                          )}
                        </div>
                      </div>
                    </button>
                  ))}
                </div>

                <Separator />

                {/* Sensitivity */}
                <div className="flex items-center gap-4">
                  <div className="flex-1">
                    <Label>Audio Sensitivity: {currentVisualizer.audioSync.sensitivity}%</Label>
                    <p className="text-sm text-muted-foreground mt-1">
                      Higher values make the visualizer more reactive
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => updateAudioSync({ 
                        sensitivity: Math.max(10, currentVisualizer.audioSync.sensitivity - 10) 
                      })}
                      disabled={currentVisualizer.audioSync.sensitivity <= 10}
                    >
                      -
                    </Button>
                    <span className="w-16 text-center font-mono">{currentVisualizer.audioSync.sensitivity}%</span>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => updateAudioSync({ 
                        sensitivity: Math.min(100, currentVisualizer.audioSync.sensitivity + 10) 
                      })}
                      disabled={currentVisualizer.audioSync.sensitivity >= 100}
                    >
                      +
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Save Button */}
        <Button onClick={handleSaveVisualizer} className="w-full" size="lg">
          <Save className="w-4 h-4 mr-2" />
          Save Visualizer
        </Button>
      </div>

      {/* Preview & Gallery Panel */}
      <div className="space-y-6 xl:sticky xl:top-4 xl:h-fit">
        {/* Live Preview */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Eye className="w-5 h-5" />
                Live Preview
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowCode(!showCode)}
                className="flex items-center gap-2"
              >
                {showCode ? <Eye className="w-4 h-4" /> : <Settings className="w-4 h-4" />}
                {showCode ? 'Preview' : 'Code'}
              </Button>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {showCode ? (
              <div className="min-h-[300px]">
                <div className="bg-slate-900 text-green-400 p-4 rounded-lg font-mono text-sm overflow-auto max-h-[400px]">
                  <pre className="whitespace-pre-wrap">
{`// Visualizer Configuration
const visualizerConfig = ${JSON.stringify(currentVisualizer, null, 2)}

// Usage Example:
<VisualizerComponent 
  config={visualizerConfig}
  isPlaying={true}
  audioData={audioAnalyzer}
/>`}
                  </pre>
                </div>
                <div className="mt-3 text-sm text-muted-foreground">
                  💡 This is the generated configuration for your visualizer. Copy this to use in your projects.
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-center min-h-[300px] bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-800 dark:to-slate-900 rounded-lg p-8 overflow-hidden">
                <VisualizerPreview config={currentVisualizer} />
              </div>
            )}
          </CardContent>
        </Card>

        {/* Saved Visualizers */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Saved Visualizers</CardTitle>
          </CardHeader>
          <CardContent>
            {savedVisualizers.length === 0 ? (
              <p className="text-center text-muted-foreground py-8">
                No visualizers saved yet. Create your first one!
              </p>
            ) : (
              <div className="space-y-3 max-h-60 overflow-y-auto">
                {savedVisualizers.map((visualizer) => (
                  <div key={visualizer.id} className="flex items-center gap-3 p-3 border rounded-lg">
                    {visualizer.image?.src && (
                      <img
                        src={visualizer.image.src}
                        alt={visualizer.name}
                        className="w-10 h-10 rounded object-cover"
                      />
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="font-medium truncate">{visualizer.name}</p>
                      <p className="text-sm text-muted-foreground capitalize">
                        {visualizer.animation.style} • {visualizer.attachment.mode}
                      </p>
                    </div>
                    <div className="flex gap-1">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => loadVisualizer(visualizer)}
                      >
                        <Settings className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDeleteVisualizer(visualizer.id)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}