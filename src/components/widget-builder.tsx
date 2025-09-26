import React, { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from './ui/card';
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
  Save, Palette, Settings, Eye, Upload, Sparkles, Radio, Square, Circle, 
  Hexagon, Diamond, Volume2, BarChart3, Waves, Zap, Layers, Sliders,
  Gauge, RotateCcw, Move3D, Paintbrush, Box, Aperture, SkipBack, Play, SkipForward
} from 'lucide-react';
import { WidgetConfig, Playlist, VisualizerConfig } from '../App';
import { WidgetPreview } from './widget-preview';
import { toast } from 'sonner@2.0.3';

interface WidgetBuilderProps {
  savedPlaylists: Playlist[];
  savedWidgets: WidgetConfig[];
  savedVisualizers: VisualizerConfig[];
  onSaveWidget: (widget: WidgetConfig) => void;
}

const WIDGET_STYLES = [
  { 
    id: 'glass', 
    name: 'Glass', 
    description: 'Translucent glassmorphism design', 
    icon: Aperture,
    bgClass: 'bg-gradient-to-br from-blue-100/50 to-purple-100/50 backdrop-blur-sm border border-white/30',
    preview: '🔮'
  },
  { 
    id: 'metallic', 
    name: 'Metallic', 
    description: 'Brushed metal finish with reflections', 
    icon: Box,
    bgClass: 'bg-gradient-to-br from-gray-300 to-gray-500 border border-gray-400',
    preview: '🔧'
  },
  { 
    id: 'neon', 
    name: 'Neon', 
    description: 'Glowing cyberpunk aesthetic', 
    icon: Zap,
    bgClass: 'bg-gradient-to-br from-purple-900 to-pink-900 border-2 border-cyan-400 shadow-lg shadow-cyan-400/50',
    preview: '⚡'
  },
  { 
    id: 'wooden', 
    name: 'Wooden', 
    description: 'Rich mahogany wood grain', 
    icon: Layers,
    bgClass: 'bg-gradient-to-br from-amber-900 via-orange-700 to-red-900 border-2 border-amber-600 shadow-lg',
    preview: '🌳'
  },
  { 
    id: 'carbon', 
    name: 'Carbon', 
    description: 'Carbon fiber pattern design', 
    icon: Hexagon,
    bgClass: 'bg-gradient-to-br from-gray-900 to-black border border-gray-700',
    preview: '🔲'
  },
  { 
    id: 'marble', 
    name: 'Marble', 
    description: 'Elegant marble stone texture', 
    icon: Circle,
    bgClass: 'bg-gradient-to-br from-gray-100 via-gray-200 to-gray-300 border border-gray-300',
    preview: '🏛️'
  },
  { 
    id: 'crystal', 
    name: 'Crystal', 
    description: 'Prismatic crystal refractions', 
    icon: Diamond,
    bgClass: 'bg-gradient-to-br from-indigo-200 via-purple-200 to-pink-200 border-2 border-indigo-400 shadow-lg shadow-indigo-200/50',
    preview: '💎'
  },
  { 
    id: 'holographic', 
    name: 'Holographic', 
    description: 'Iridescent hologram effect', 
    icon: Sparkles,
    bgClass: 'bg-gradient-to-br from-cyan-400 via-purple-500 to-pink-500 border border-white/50',
    preview: '🌈'
  },
  { 
    id: 'vintage', 
    name: 'Vintage', 
    description: 'Retro vintage radio style', 
    icon: Radio,
    bgClass: 'bg-gradient-to-br from-amber-100 to-yellow-200 border-2 border-amber-400',
    preview: '📻'
  },
  { 
    id: 'cyberpunk', 
    name: 'Cyberpunk', 
    description: 'Futuristic neon grid design', 
    icon: Box,
    bgClass: 'bg-gradient-to-br from-black via-green-900 to-black border border-green-400',
    preview: '🤖'
  },
  { 
    id: 'organic', 
    name: 'Organic', 
    description: 'Natural flowing organic shapes', 
    icon: Layers,
    bgClass: 'bg-gradient-to-br from-green-200 to-emerald-300 border border-green-400',
    preview: '🌿'
  },
  { 
    id: 'minimal', 
    name: 'Minimal', 
    description: 'Clean minimalist design', 
    icon: Square,
    bgClass: 'bg-white border border-gray-200 shadow-sm',
    preview: '⚪'
  },
  // NEW VIBRANT STYLES
  { 
    id: 'sunset', 
    name: 'Sunset', 
    description: 'Warm sunset gradient vibes', 
    icon: Circle,
    bgClass: 'bg-gradient-to-br from-orange-400 via-red-500 to-pink-600 border-2 border-orange-300 shadow-lg shadow-orange-400/40',
    preview: '🌅'
  },
  { 
    id: 'ocean', 
    name: 'Ocean', 
    description: 'Deep ocean waves design', 
    icon: Waves,
    bgClass: 'bg-gradient-to-br from-blue-600 via-cyan-500 to-teal-400 border-2 border-cyan-300 shadow-lg shadow-blue-400/40',
    preview: '🌊'
  },
  { 
    id: 'galaxy', 
    name: 'Galaxy', 
    description: 'Cosmic space nebula theme', 
    icon: Sparkles,
    bgClass: 'bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-800 border-2 border-purple-400 shadow-lg shadow-purple-500/50',
    preview: '🌌'
  },
  { 
    id: 'fire', 
    name: 'Fire', 
    description: 'Blazing flame effect', 
    icon: Zap,
    bgClass: 'bg-gradient-to-br from-red-600 via-orange-500 to-yellow-400 border-2 border-red-400 shadow-lg shadow-red-500/50',
    preview: '🔥'
  },
  { 
    id: 'aurora', 
    name: 'Aurora', 
    description: 'Northern lights spectacle', 
    icon: Sparkles,
    bgClass: 'bg-gradient-to-br from-green-400 via-blue-500 to-purple-600 border-2 border-green-300 shadow-lg shadow-green-400/40',
    preview: '🌌'
  },
  { 
    id: 'gold', 
    name: 'Gold', 
    description: 'Luxurious golden finish', 
    icon: Circle,
    bgClass: 'bg-gradient-to-br from-yellow-400 via-yellow-500 to-amber-600 border-2 border-yellow-300 shadow-lg shadow-yellow-400/50',
    preview: '✨'
  },
  { 
    id: 'electric', 
    name: 'Electric', 
    description: 'High voltage electric blue', 
    icon: Zap,
    bgClass: 'bg-gradient-to-br from-blue-400 via-cyan-400 to-teal-300 border-2 border-cyan-300 shadow-lg shadow-cyan-400/60',
    preview: '⚡'
  },
  { 
    id: 'emerald', 
    name: 'Emerald', 
    description: 'Precious emerald gemstone', 
    icon: Diamond,
    bgClass: 'bg-gradient-to-br from-emerald-500 via-green-600 to-teal-700 border-2 border-emerald-400 shadow-lg shadow-emerald-500/40',
    preview: '💚'
  },
  { 
    id: 'magma', 
    name: 'Magma', 
    description: 'Molten lava flow design', 
    icon: Circle,
    bgClass: 'bg-gradient-to-br from-red-800 via-orange-600 to-yellow-500 border-2 border-red-500 shadow-lg shadow-red-600/50',
    preview: '🌋'
  },
  { 
    id: 'frost', 
    name: 'Frost', 
    description: 'Icy frost crystal pattern', 
    icon: Sparkles,
    bgClass: 'bg-gradient-to-br from-blue-100 via-cyan-200 to-blue-300 border-2 border-blue-200 shadow-lg shadow-blue-300/40',
    preview: '❄️'
  },
  { 
    id: 'royal', 
    name: 'Royal', 
    description: 'Majestic royal purple theme', 
    icon: Diamond,
    bgClass: 'bg-gradient-to-br from-purple-600 via-violet-700 to-indigo-800 border-2 border-purple-400 shadow-lg shadow-purple-500/50',
    preview: '👑'
  },
  { 
    id: 'copper', 
    name: 'Copper', 
    description: 'Oxidized copper patina finish', 
    icon: Circle,
    bgClass: 'bg-gradient-to-br from-orange-700 via-amber-800 to-green-800 border-2 border-orange-600 shadow-lg shadow-orange-700/40',
    preview: '🟤'
  }
];

const WIDGET_SHAPES = [
  { id: 'rounded', name: 'Rounded', icon: Square },
  { id: 'pill', name: 'Pill', icon: Square }
];

// 40 Modern Gradient Presets - 4 per row, 10 rows
const GRADIENT_PRESETS = [
  // Row 1 - Blues
  { name: 'Ocean Blue', from: '#0077be', to: '#00a8cc' },
  { name: 'Sky Blue', from: '#4facfe', to: '#00f2fe' },
  { name: 'Deep Sea', from: '#2980b9', to: '#6bb6ff' },
  { name: 'Electric Blue', from: '#667eea', to: '#764ba2' },
  
  // Row 2 - Purples
  { name: 'Purple Rain', from: '#667eea', to: '#764ba2' },
  { name: 'Cosmic Purple', from: '#8360c3', to: '#2ebf91' },
  { name: 'Violet Storm', from: '#9d50bb', to: '#6e48aa' },
  { name: 'Galaxy', from: '#434343', to: '#000000' },
  
  // Row 3 - Pinks
  { name: 'Pink Sunset', from: '#ff9a9e', to: '#fecfef' },
  { name: 'Rose Gold', from: '#f093fb', to: '#f5576c' },
  { name: 'Flamingo', from: '#ff758c', to: '#ff7eb3' },
  { name: 'Cotton Candy', from: '#ffecd2', to: '#fcb69f' },
  
  // Row 4 - Oranges & Reds
  { name: 'Sunset Orange', from: '#fa709a', to: '#fee140' },
  { name: 'Fire Red', from: '#ff416c', to: '#ff4b2b' },
  { name: 'Coral Reef', from: '#ff7f7f', to: '#ff8a80' },
  { name: 'Lava Flow', from: '#ff4b1f', to: '#1fddff' },
  
  // Row 5 - Greens
  { name: 'Forest Green', from: '#134e5e', to: '#71b280' },
  { name: 'Mint Fresh', from: '#a8edea', to: '#fed6e3' },
  { name: 'Emerald', from: '#667eea', to: '#764ba2' },
  { name: 'Jungle', from: '#11998e', to: '#38ef7d' },
  
  // Row 6 - Yellows & Golds
  { name: 'Golden Hour', from: '#f7971e', to: '#ffd200' },
  { name: 'Sunshine', from: '#fff89e', to: '#ff7b7b' },
  { name: 'Amber Glow', from: '#ffeaa7', to: '#fab1a0' },
  { name: 'Honey', from: '#f6d365', to: '#fda085' },
  
  // Row 7 - Dark & Moody
  { name: 'Midnight', from: '#232526', to: '#414345' },
  { name: 'Carbon Black', from: '#0c0c0c', to: '#333333' },
  { name: 'Steel Gray', from: '#bdc3c7', to: '#2c3e50' },
  { name: 'Storm Cloud', from: '#2c3e50', to: '#4ca1af' },
  
  // Row 8 - Neon & Electric
  { name: 'Neon Green', from: '#39ff14', to: '#00ff88' },
  { name: 'Electric Purple', from: '#8a2be2', to: '#ff1493' },
  { name: 'Cyber Pink', from: '#ff006e', to: '#fb5607' },
  { name: 'Laser Blue', from: '#00f5ff', to: '#0080ff' },
  
  // Row 9 - Natural
  { name: 'Desert Sand', from: '#d2691e', to: '#f4a460' },
  { name: 'Mountain Mist', from: '#83a4d4', to: '#b6fbff' },
  { name: 'Aurora', from: '#00c9ff', to: '#92fe9d' },
  { name: 'Tropical', from: '#ff9068', to: '#fd746c' },
  
  // Row 10 - Metallic
  { name: 'Chrome', from: '#bdc3c7', to: '#95a5a6' },
  { name: 'Gold Metal', from: '#d4af37', to: '#ffd700' },
  { name: 'Silver', from: '#c0c0c0', to: '#808080' },
  { name: 'Copper', from: '#b87333', to: '#cd853f' }
];

const CONTROL_STYLES = [
  { id: 'flat', name: 'Flat', description: 'Minimal flat design' },
  { id: 'raised', name: 'Raised', description: '3D raised appearance' },
  { id: 'inset', name: 'Inset', description: 'Pressed inward look' },
  { id: 'floating', name: 'Floating', description: 'Elevated floating style' },
  { id: 'glass', name: 'Glass', description: 'Transparent glass effect' },
  { id: 'neon', name: 'Neon', description: 'Glowing neon outline' }
];

const BUTTON_SHAPES = [
  { id: 'circle', name: 'Circle' },
  { id: 'square', name: 'Square' },
  { id: 'rounded', name: 'Rounded' },
  { id: 'transparent', name: 'Transparent' }
];

const BUTTON_SIZES = [
  { id: 'small', name: 'Small', padding: 'p-1.5', iconSize: 'w-3 h-3' },
  { id: 'medium', name: 'Medium', padding: 'p-2', iconSize: 'w-4 h-4' },
  { id: 'large', name: 'Large', padding: 'p-3', iconSize: 'w-5 h-5' },
  { id: 'extra-large', name: 'Extra Large', padding: 'p-4', iconSize: 'w-6 h-6' }
];

const VOLUME_STYLES = [
  { id: 'slider', name: 'Slider', icon: Sliders },
  { id: 'buttons', name: 'Digital Buttons', icon: Volume2 }
];

const PROGRESS_STYLES = [
  { id: 'bar', name: 'Bar', icon: Sliders },
  { id: 'circle', name: 'Circle', icon: Circle },
  { id: 'wave', name: 'Wave', icon: Waves }
];

const EQUALIZER_STYLES = [
  { id: 'bars', name: 'Bars', icon: BarChart3 },
  { id: 'circles', name: 'Circles', icon: Circle },
  { id: 'wave', name: 'Wave', icon: Waves },
  { id: 'spectrum', name: 'Spectrum', icon: Zap }
];

const VISUALIZER_STYLES = [
  { id: 'wave', name: 'Wave', icon: Waves },
  { id: 'particles', name: 'Particles', icon: Sparkles },
  { id: 'rings', name: 'Rings', icon: Circle },
  { id: 'pulse', name: 'Pulse', icon: Radio }
];

const BACKGROUND_EFFECTS = [
  { id: 'none', name: 'None' },
  { id: 'gradient', name: 'Gradient' },
  { id: 'noise', name: 'Noise' },
  { id: 'dots', name: 'Dots' },
  { id: 'lines', name: 'Lines' }
];



export function WidgetBuilder({ savedPlaylists, savedWidgets, savedVisualizers, onSaveWidget }: WidgetBuilderProps) {
  const [widgetName, setWidgetName] = useState('Professional Radio Widget');
  const [showCode, setShowCode] = useState(false);
  const [currentWidget, setCurrentWidget] = useState<WidgetConfig>({
    id: '',
    name: '',
    style: 'glass',
    theme: {
      primaryColor: '#0ea5e9',
      secondaryColor: '#0284c7',
      backgroundColor: '#ffffff',
      textColor: '#1f2937',
      accentColor: '#38bdf8',
      gradientFrom: '#0ea5e9',
      gradientTo: '#0284c7'
    },
    layout: {
      shape: 'rounded',
      width: 360,
      height: 480,
      padding: 20,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: '#e5e7eb'
    },
    controls: {
      style: 'glass',
      buttonShape: 'circle',
      buttonSize: 'medium',
      showPlay: true,
      showPause: true,
      showNext: true,
      showPrevious: true,
      showVolume: true,
      showProgress: true,
      showStationInfo: true,
      volumeStyle: 'slider',
      progressStyle: 'bar'
    },
    effects: {
      showEqualizer: true,
      equalizerStyle: 'bars',
      equalizerBars: 8,
      showVisualizer: false,
      visualizerStyle: 'wave',
      animateButtons: true,
      glowEffect: true,
      glowIntensity: 20,
      shadowEffect: true,
      shadowIntensity: 10,
      backgroundEffect: 'gradient',
      reflectionEffect: false
    },
    advanced: {
      borderGradient: false,
      innerShadow: false,
      outerShadow: true,
      backdropBlur: 10,
      opacity: 100,
      rotation: 0,
      scale: 100,
      perspective: false
    }
  });

  const updateWidget = (updates: Partial<WidgetConfig>) => {
    setCurrentWidget(prev => ({ ...prev, ...updates }));
  };

  const updateTheme = (updates: Partial<WidgetConfig['theme']>) => {
    setCurrentWidget(prev => ({
      ...prev,
      theme: { ...prev.theme, ...updates }
    }));
  };

  const updateLayout = (updates: Partial<WidgetConfig['layout']>) => {
    setCurrentWidget(prev => ({
      ...prev,
      layout: { ...prev.layout, ...updates }
    }));
  };

  const updateControls = (updates: Partial<WidgetConfig['controls']>) => {
    setCurrentWidget(prev => ({
      ...prev,
      controls: { ...prev.controls, ...updates }
    }));
  };

  const updateEffects = (updates: Partial<WidgetConfig['effects']>) => {
    setCurrentWidget(prev => ({
      ...prev,
      effects: { ...prev.effects, ...updates }
    }));
  };

  const updateAdvanced = (updates: Partial<WidgetConfig['advanced']>) => {
    setCurrentWidget(prev => ({
      ...prev,
      advanced: { ...prev.advanced, ...updates }
    }));
  };

  const applyGradientPreset = (gradient: typeof GRADIENT_PRESETS[0]) => {
    updateTheme({
      gradientFrom: gradient.from,
      gradientTo: gradient.to,
      primaryColor: gradient.from,
      secondaryColor: gradient.to
    });
    toast.success(`Applied ${gradient.name} gradient`);
  };

  const handleSaveWidget = () => {
    if (!widgetName.trim()) {
      toast.error('Please enter a widget name');
      return;
    }

    const widget: WidgetConfig = {
      ...currentWidget,
      id: Date.now().toString(),
      name: widgetName.trim()
    };

    onSaveWidget(widget);
    toast.success(`Widget "${widgetName}" saved successfully!`);
  };

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const result = e.target?.result as string;
        updateWidget({ backgroundImage: result });
        toast.success('Background image uploaded');
      };
      reader.readAsDataURL(file);
    }
  };

  // Clean up any legacy data on component mount
  useEffect(() => {
    // Clean up localStorage if it has old orientation data
    const currentWidgetData = localStorage.getItem('currentWidget');
    if (currentWidgetData) {
      const parsed = JSON.parse(currentWidgetData);
      if (parsed.layout && 'orientation' in parsed.layout) {
        delete parsed.layout.orientation;
        // Force vertical dimensions
        if (parsed.layout.width >= parsed.layout.height) {
          parsed.layout.width = 300;
          parsed.layout.height = 450;
        }
        localStorage.setItem('currentWidget', JSON.stringify(parsed));
        setCurrentWidget(parsed);
      }
    }
  }, []);

  const resetToDefaults = () => {
    setCurrentWidget({
      id: '',
      name: '',
      style: 'glass',
      theme: {
        primaryColor: '#0ea5e9',
        secondaryColor: '#0284c7',
        backgroundColor: '#ffffff',
        textColor: '#1f2937',
        accentColor: '#38bdf8',
        gradientFrom: '#0ea5e9',
        gradientTo: '#0284c7'
      },
      layout: {
        shape: 'rounded',
        width: 300,
        height: 450,
        padding: 20,
        borderRadius: 16,
        borderWidth: 1,
        borderColor: '#e5e7eb'
      },
      controls: {
        style: 'glass',
        buttonShape: 'circle',
        buttonSize: 'medium',
        showPlay: true,
        showPause: true,
        showNext: true,
        showPrevious: true,
        showVolume: true,
        showProgress: true,
        showStationInfo: true,
        volumeStyle: 'slider',
        progressStyle: 'bar'
      },
      effects: {
        showEqualizer: true,
        equalizerStyle: 'bars',
        equalizerBars: 8,
        showVisualizer: false,
        visualizerStyle: 'wave',
        animateButtons: true,
        glowEffect: true,
        glowIntensity: 20,
        shadowEffect: true,
        shadowIntensity: 10,
        backgroundEffect: 'gradient',
        reflectionEffect: false
      },
      advanced: {
        borderGradient: false,
        innerShadow: false,
        outerShadow: true,
        backdropBlur: 10,
        opacity: 100,
        rotation: 0,
        scale: 100,
        perspective: false
      }
    });
    toast.success('Reset to default settings');
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
      {/* Configuration Panel */}
      <div className="xl:col-span-2 space-y-6 xl:max-h-[80vh] xl:overflow-y-auto xl:pr-4">
        {/* Widget Name & Actions */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <Settings className="w-5 h-5" />
                Widget Configuration
              </CardTitle>
              <Button variant="outline" size="sm" onClick={resetToDefaults}>
                <RotateCcw className="w-4 h-4 mr-2" />
                Reset
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="widget-name">Widget Name</Label>
              <Input
                id="widget-name"
                value={widgetName}
                onChange={(e) => setWidgetName(e.target.value)}
                placeholder="Enter widget name..."
              />
            </div>
            
            {/* Playlist Selection */}
            <div>
              <Label>Playlist (optional)</Label>
              <Select 
                value={currentWidget.playlist?.id || 'none'} 
                onValueChange={(value) => {
                  const playlist = value === 'none' ? undefined : savedPlaylists.find(p => p.id === value);
                  updateWidget({ playlist });
                }}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select a playlist" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">No playlist</SelectItem>
                  {savedPlaylists.map((playlist) => (
                    <SelectItem key={playlist.id} value={playlist.id}>
                      {playlist.name} ({playlist.stations.length} stations)
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Advanced Configuration Tabs */}
        <Tabs defaultValue="layout" className="w-full">
          <TabsList className="grid w-full grid-cols-7 h-12">
            <TabsTrigger value="layout" className="flex flex-col items-center gap-1 text-xs">
              <Box className="w-4 h-4" />
              Layout
            </TabsTrigger>
            <TabsTrigger value="style" className="flex flex-col items-center gap-1 text-xs">
              <Paintbrush className="w-4 h-4" />
              Style
            </TabsTrigger>
            <TabsTrigger value="components" className="flex flex-col items-center gap-1 text-xs">
              <Sliders className="w-4 h-4" />
              Components
            </TabsTrigger>
            <TabsTrigger value="colors" className="flex flex-col items-center gap-1 text-xs">
              <Palette className="w-4 h-4" />
              Colors
            </TabsTrigger>
            <TabsTrigger value="effects" className="flex flex-col items-center gap-1 text-xs">
              <Sparkles className="w-4 h-4" />
              Effects
            </TabsTrigger>
            <TabsTrigger value="visualizers" className="flex flex-col items-center gap-1 text-xs">
              <Zap className="w-4 h-4" />
              Visualizers
            </TabsTrigger>
            <TabsTrigger value="advanced" className="flex flex-col items-center gap-1 text-xs">
              <Move3D className="w-4 h-4" />
              Advanced
            </TabsTrigger>
          </TabsList>
          
          {/* Style Tab */}
          <TabsContent value="style" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Widget Style</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-3 gap-2">
                  {WIDGET_STYLES.map((style) => {
                    return (
                      <button
                        key={style.id}
                        onClick={() => updateWidget({ style: style.id as any })}
                        className={`relative p-3 rounded-lg transition-all hover:shadow-lg group ${
                          currentWidget.style === style.id
                            ? 'ring-2 ring-blue-500 ring-offset-2 shadow-lg'
                            : 'hover:ring-1 hover:ring-blue-300'
                        }`}
                      >
                        {/* Style Preview Background */}
                        <div className={`w-full h-12 rounded-md mb-2 flex items-center justify-center text-lg ${style.bgClass}`}>
                          {style.preview}
                        </div>
                        
                        {/* Style Info */}
                        <div className="text-center">
                          <div className="font-medium text-xs">{style.name}</div>
                          <div className="text-[10px] text-muted-foreground mt-1 leading-tight">{style.description}</div>
                        </div>
                        
                        {/* Selection Indicator */}
                        {currentWidget.style === style.id && (
                          <div className="absolute top-1 right-1 w-5 h-5 bg-blue-500 rounded-full flex items-center justify-center">
                            <div className="w-2 h-2 bg-white rounded-full" />
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Components Tab */}
          <TabsContent value="components" className="space-y-4">
            {/* Play/Pause Controls */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Play Controls</CardTitle>
                <CardDescription>
                  Customize the play button appearance and behavior
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Control Styles with Visual Previews */}
                <div>
                  <Label className="text-sm font-medium mb-3 block">Control Style</Label>
                  <div className="grid grid-cols-3 gap-3">
                    {CONTROL_STYLES.map((style) => (
                      <button
                        key={style.id}
                        onClick={() => updateControls({ style: style.id as any })}
                        className={`relative p-4 rounded-lg border-2 transition-all hover:shadow-lg ${ 
                          currentWidget.controls.style === style.id
                            ? 'border-blue-500 bg-blue-50 dark:bg-blue-950 shadow-lg'
                            : 'border-muted hover:border-blue-300'
                        }`}
                      >
                        <div className="flex flex-col items-center gap-2">
                          {/* Button Preview */}
                          <div className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${
                            style.id === 'flat' ? 'bg-blue-500 shadow-none' :
                            style.id === 'raised' ? 'bg-blue-500 shadow-lg border-b-2 border-blue-700' :
                            style.id === 'inset' ? 'bg-blue-400 shadow-inner border border-blue-600' :
                            style.id === 'floating' ? 'bg-blue-500 shadow-xl' :
                            style.id === 'glass' ? 'bg-blue-500/20 backdrop-blur-sm border border-blue-300' :
                            'bg-blue-500 shadow-lg shadow-blue-500/50 border border-blue-400'
                          }`}>
                            <Play className="w-4 h-4 text-white fill-white" />
                          </div>
                          <div className="text-center">
                            <div className="font-medium text-xs">{style.name}</div>
                            <div className="text-[10px] text-muted-foreground mt-1">{style.description}</div>
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Button Sizes with Visual Previews */}
                <div>
                  <Label className="text-sm font-medium mb-3 block">Button Size</Label>
                  <div className="grid grid-cols-4 gap-3">
                    {BUTTON_SIZES.map((size) => (
                      <button
                        key={size.id}
                        onClick={() => updateControls({ buttonSize: size.id as any })}
                        className={`relative p-4 rounded-lg border-2 transition-all hover:shadow-lg ${ 
                          currentWidget.controls.buttonSize === size.id
                            ? 'border-blue-500 bg-blue-50 dark:bg-blue-950 shadow-lg'
                            : 'border-muted hover:border-blue-300'
                        }`}
                      >
                        <div className="flex flex-col items-center gap-2">
                          <div className={`bg-blue-500 rounded-full flex items-center justify-center ${size.padding}`}>
                            <Play className={`text-white fill-white ${size.iconSize}`} />
                          </div>
                          <span className="text-xs font-medium">{size.name}</span>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Button Shapes with Visual Previews */}
                <div>
                  <Label className="text-sm font-medium mb-3 block">Button Shape</Label>
                  <div className="grid grid-cols-4 gap-3">
                    {BUTTON_SHAPES.map((shape) => (
                      <button
                        key={shape.id}
                        onClick={() => updateControls({ buttonShape: shape.id as any })}
                        className={`relative p-4 rounded-lg border-2 transition-all hover:shadow-lg ${ 
                          currentWidget.controls.buttonShape === shape.id
                            ? 'border-blue-500 bg-blue-50 dark:bg-blue-950 shadow-lg'
                            : 'border-muted hover:border-blue-300'
                        }`}
                      >
                        <div className="flex flex-col items-center gap-2">
                          <div className={`w-10 h-10 bg-blue-500 flex items-center justify-center ${
                            shape.id === 'circle' ? 'rounded-full' :
                            shape.id === 'square' ? 'rounded-none' :
                            shape.id === 'rounded' ? 'rounded-lg' :
                            'rounded-full bg-transparent border-2 border-blue-500'
                          }`}>
                            <Play className="w-4 h-4 text-white fill-white" />
                          </div>
                          <span className="text-xs font-medium">{shape.name}</span>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Volume Control Component */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Volume Control</CardTitle>
                <CardDescription>
                  Choose the volume control style that fits your widget
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <Label>Show Volume Control</Label>
                  <Switch
                    checked={currentWidget.controls.showVolume}
                    onCheckedChange={(checked) => updateControls({ showVolume: checked })}
                  />
                </div>
                
                {currentWidget.controls.showVolume && (
                  <div>
                    <Label className="text-sm font-medium mb-3 block">Volume Style</Label>
                    <div className="grid grid-cols-2 gap-3">
                      <button
                        onClick={() => updateControls({ volumeStyle: 'slider' })}
                        className={`relative p-4 rounded-lg border-2 transition-all hover:shadow-lg ${ 
                          currentWidget.controls.volumeStyle === 'slider'
                            ? 'border-blue-500 bg-blue-50 dark:bg-blue-950 shadow-lg'
                            : 'border-muted hover:border-blue-300'
                        }`}
                      >
                        <div className="flex flex-col items-center gap-3">
                          <div className="flex items-center gap-2">
                            <Volume2 className="w-4 h-4 text-blue-500" />
                            <div className="w-12 h-1 bg-blue-500 rounded-full relative">
                              <div className="w-2 h-2 bg-white border border-blue-500 rounded-full absolute -top-0.5 left-1/2"></div>
                            </div>
                          </div>
                          <span className="text-xs font-medium">Slider</span>
                        </div>
                      </button>
                      
                      <button
                        onClick={() => updateControls({ volumeStyle: 'buttons' })}
                        className={`relative p-4 rounded-lg border-2 transition-all hover:shadow-lg ${ 
                          currentWidget.controls.volumeStyle === 'buttons'
                            ? 'border-blue-500 bg-blue-50 dark:bg-blue-950 shadow-lg'
                            : 'border-muted hover:border-blue-300'
                        }`}
                      >
                        <div className="flex flex-col items-center gap-3">
                          <div className="flex flex-col gap-1">
                            <div className="w-5 h-3 bg-blue-500 rounded border border-blue-600 flex items-center justify-center">
                              <div className="w-2 h-0.5 bg-white rounded"></div>
                            </div>
                            <div className="w-5 h-3 bg-blue-400 rounded border border-blue-500 flex items-center justify-center">
                              <div className="w-2 h-0.5 bg-white rounded"></div>
                            </div>
                          </div>
                          <span className="text-xs font-medium">Digital Buttons</span>
                        </div>
                      </button>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Progress Display Component */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Progress Display</CardTitle>
                <CardDescription>
                  Choose how progress and time are displayed
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label className="text-sm font-medium mb-3 block">Progress Style</Label>
                  <div className="grid grid-cols-3 gap-3">
                    <button
                      onClick={() => updateControls({ progressStyle: 'bar' })}
                      className={`relative p-4 rounded-lg border-2 transition-all hover:shadow-lg ${ 
                        currentWidget.controls.progressStyle === 'bar'
                          ? 'border-blue-500 bg-blue-50 dark:bg-blue-950 shadow-lg'
                          : 'border-muted hover:border-blue-300'
                      }`}
                    >
                      <div className="flex flex-col items-center gap-3">
                        <div className="w-16 h-2 bg-gray-300 rounded-full overflow-hidden">
                          <div className="w-6 h-full bg-blue-500 rounded-full"></div>
                        </div>
                        <span className="text-xs font-medium">Progress Bar</span>
                      </div>
                    </button>
                    
                    <button
                      onClick={() => updateControls({ progressStyle: 'circle' })}
                      className={`relative p-4 rounded-lg border-2 transition-all hover:shadow-lg ${ 
                        currentWidget.controls.progressStyle === 'circle'
                          ? 'border-blue-500 bg-blue-50 dark:bg-blue-950 shadow-lg'
                          : 'border-muted hover:border-blue-300'
                        }`}
                    >
                      <div className="flex flex-col items-center gap-3">
                        <div className="w-8 h-8 rounded-full border-2 border-blue-500 relative">
                          <div className="absolute inset-0 rounded-full border-2 border-blue-500 border-r-transparent transform rotate-45"></div>
                        </div>
                        <span className="text-xs font-medium">Circle</span>
                      </div>
                    </button>
                    
                    <button
                      onClick={() => updateControls({ progressStyle: 'wave' })}
                      className={`relative p-4 rounded-lg border-2 transition-all hover:shadow-lg ${ 
                        currentWidget.controls.progressStyle === 'wave'
                          ? 'border-blue-500 bg-blue-50 dark:bg-blue-950 shadow-lg'
                          : 'border-muted hover:border-blue-300'
                      }`}
                    >
                      <div className="flex flex-col items-center gap-3">
                        <div className="flex items-end gap-1">
                          <div className="w-1 h-4 bg-blue-500 rounded"></div>
                          <div className="w-1 h-6 bg-blue-500 rounded"></div>
                          <div className="w-1 h-3 bg-blue-500 rounded"></div>
                          <div className="w-1 h-5 bg-blue-500 rounded"></div>
                          <div className="w-1 h-2 bg-gray-300 rounded"></div>
                        </div>
                        <span className="text-xs font-medium">Wave</span>
                      </div>
                    </button>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Station Info Component */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Station Information</CardTitle>
                <CardDescription>
                  Display radio station details and current track info
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <Label>Show Station Info</Label>
                  <Switch
                    checked={currentWidget.controls.showStationInfo}
                    onCheckedChange={(checked) => updateControls({ showStationInfo: checked })}
                  />
                </div>
                
                {currentWidget.controls.showStationInfo && (
                  <div className="p-4 bg-muted rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-blue-500 rounded-lg flex items-center justify-center">
                        <Radio className="w-5 h-5 text-white" />
                      </div>
                      <div className="flex-1">
                        <div className="font-medium text-sm">Radio Station Name</div>
                        <div className="text-xs text-muted-foreground">Now Playing: Song Title</div>
                      </div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
          
          {/* Layout Tab */}
          <TabsContent value="layout" className="space-y-4">
            {/* Shape Selection - Vertical Only */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Widget Shape</CardTitle>
                <CardDescription>
                  Choose the shape for your vertical widget
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid gap-3 grid-cols-2">
                  {WIDGET_SHAPES
                    .filter(shape => ['rounded', 'pill'].includes(shape.id))
                    .map((shape) => {
                      const IconComponent = shape.icon;
                      return (
                        <button
                          key={shape.id}
                          onClick={() => {
                            updateLayout({ shape: shape.id });
                          }}
                          className={`relative p-4 rounded-lg border-2 transition-all hover:shadow-md ${
                            currentWidget.layout.shape === shape.id
                              ? 'border-blue-500 bg-blue-50 dark:bg-blue-950 shadow-lg'
                              : 'border-muted hover:border-blue-300'
                          }`}
                        >
                          <div className="flex flex-col items-center gap-3">
                            {/* Vertical Shape Preview */}
                            <div className="flex items-center justify-center">
                              <div className={`w-12 h-20 bg-blue-500 flex flex-col items-center justify-center gap-1 ${
                                shape.id === 'rounded' ? 'rounded-lg' : 
                                shape.id === 'pill' ? 'rounded-full' : 'rounded-lg'
                              }`}>
                                <div className="w-2 h-2 bg-white rounded-full"></div>
                                <div className="w-1 h-1 bg-white/70 rounded-full"></div>
                                <div className="w-1 h-1 bg-white/70 rounded-full"></div>
                              </div>
                            </div>
                            <span className="font-medium text-sm">{shape.name}</span>
                          </div>
                          
                          {currentWidget.layout.shape === shape.id && (
                            <div className="absolute top-2 right-2 w-5 h-5 bg-blue-500 rounded-full flex items-center justify-center">
                              <div className="w-2 h-2 bg-white rounded-full" />
                            </div>
                          )}
                        </button>
                      );
                    })}
                </div>
              </CardContent>
            </Card>

            {/* Dimensions & Styling */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Dimensions & Styling</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Custom Dimensions */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Width (px)</Label>
                    <Input
                      type="number"
                      value={currentWidget.layout.width}
                      onChange={(e) => updateLayout({ width: parseInt(e.target.value) || 400 })}
                      min={150}
                      max={800}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Height (px)</Label>
                    <Input
                      type="number"
                      value={currentWidget.layout.height}
                      onChange={(e) => updateLayout({ height: parseInt(e.target.value) || 160 })}
                      min={100}
                      max={600}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Padding: {currentWidget.layout.padding}px</Label>
                    <Slider
                      value={[currentWidget.layout.padding]}
                      onValueChange={([value]) => updateLayout({ padding: value })}
                      max={50}
                      min={0}
                      step={2}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Border Radius: {currentWidget.layout.borderRadius}px</Label>
                    <Slider
                      value={[currentWidget.layout.borderRadius]}
                      onValueChange={([value]) => updateLayout({ borderRadius: value })}
                      max={50}
                      min={0}
                      step={2}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Border Width: {currentWidget.layout.borderWidth}px</Label>
                    <Slider
                      value={[currentWidget.layout.borderWidth]}
                      onValueChange={([value]) => updateLayout({ borderWidth: value })}
                      max={10}
                      min={0}
                      step={1}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Border Color</Label>
                    <div className="flex gap-2">
                      <input
                        type="color"
                        value={currentWidget.layout.borderColor}
                        onChange={(e) => updateLayout({ borderColor: e.target.value })}
                        className="w-8 h-8 rounded border"
                      />
                      <Input
                        value={currentWidget.layout.borderColor}
                        onChange={(e) => updateLayout({ borderColor: e.target.value })}
                        className="text-xs"
                      />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
          
          {/* Colors Tab */}
          <TabsContent value="colors" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <Palette className="w-4 h-4" />
                  Color Theme
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Preset Themes */}
                <div>
                  <Label className="mb-3 block">Gradient Presets</Label>
                  <div className="grid grid-cols-4 gap-3">
                    {GRADIENT_PRESETS.map((preset) => (
                      <button
                        key={preset.name}
                        onClick={() => applyGradientPreset(preset)}
                        className="relative p-4 rounded-lg border-2 border-muted hover:border-purple-300 transition-all hover:shadow-md text-left"
                      >
                        {/* Color Preview */}
                        <div 
                          className="w-full h-8 rounded-md mb-3 flex items-center justify-center"
                          style={{ 
                            background: `linear-gradient(135deg, ${preset.from}, ${preset.to})` 
                          }}
                        >
                          <div className="flex gap-1">
                            <div 
                              className="w-2 h-2 rounded-full border border-white/50" 
                              style={{ backgroundColor: preset.from }}
                            />
                            <div 
                              className="w-2 h-2 rounded-full border border-white/50" 
                              style={{ backgroundColor: preset.to }}
                            />
                          </div>
                        </div>
                        
                        {/* Theme Name */}
                        <div className="font-medium text-sm text-center">{preset.name}</div>
                      </button>
                    ))}
                  </div>
                </div>

                <Separator />

                {/* Custom Colors */}
                <div className="space-y-4">
                  <Label>Custom Colors</Label>
                  
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <Label htmlFor="primary-color" className="text-xs">Primary</Label>
                      <div className="flex gap-2">
                        <input
                          id="primary-color"
                          type="color"
                          value={currentWidget.theme.primaryColor}
                          onChange={(e) => updateTheme({ primaryColor: e.target.value })}
                          className="w-8 h-8 rounded border"
                        />
                        <Input
                          value={currentWidget.theme.primaryColor}
                          onChange={(e) => updateTheme({ primaryColor: e.target.value })}
                          className="text-xs"
                        />
                      </div>
                    </div>
                    
                    <div>
                      <Label htmlFor="secondary-color" className="text-xs">Secondary</Label>
                      <div className="flex gap-2">
                        <input
                          id="secondary-color"
                          type="color"
                          value={currentWidget.theme.secondaryColor}
                          onChange={(e) => updateTheme({ secondaryColor: e.target.value })}
                          className="w-8 h-8 rounded border"
                        />
                        <Input
                          value={currentWidget.theme.secondaryColor}
                          onChange={(e) => updateTheme({ secondaryColor: e.target.value })}
                          className="text-xs"
                        />
                      </div>
                    </div>
                    
                    <div>
                      <Label htmlFor="bg-color" className="text-xs">Background</Label>
                      <div className="flex gap-2">
                        <input
                          id="bg-color"
                          type="color"
                          value={currentWidget.theme.backgroundColor}
                          onChange={(e) => updateTheme({ backgroundColor: e.target.value })}
                          className="w-8 h-8 rounded border"
                        />
                        <Input
                          value={currentWidget.theme.backgroundColor}
                          onChange={(e) => updateTheme({ backgroundColor: e.target.value })}
                          className="text-xs"
                        />
                      </div>
                    </div>
                    
                    <div>
                      <Label htmlFor="text-color" className="text-xs">Text</Label>
                      <div className="flex gap-2">
                        <input
                          id="text-color"
                          type="color"
                          value={currentWidget.theme.textColor}
                          onChange={(e) => updateTheme({ textColor: e.target.value })}
                          className="w-8 h-8 rounded border"
                        />
                        <Input
                          value={currentWidget.theme.textColor}
                          onChange={(e) => updateTheme({ textColor: e.target.value })}
                          className="text-xs"
                        />
                      </div>
                    </div>

                    <div>
                      <Label htmlFor="accent-color" className="text-xs">Accent</Label>
                      <div className="flex gap-2">
                        <input
                          id="accent-color"
                          type="color"
                          value={currentWidget.theme.accentColor}
                          onChange={(e) => updateTheme({ accentColor: e.target.value })}
                          className="w-8 h-8 rounded border"
                        />
                        <Input
                          value={currentWidget.theme.accentColor}
                          onChange={(e) => updateTheme({ accentColor: e.target.value })}
                          className="text-xs"
                        />
                      </div>
                    </div>

                    <div>
                      <Label htmlFor="gradient-from" className="text-xs">Gradient From</Label>
                      <div className="flex gap-2">
                        <input
                          id="gradient-from"
                          type="color"
                          value={currentWidget.theme.gradientFrom}
                          onChange={(e) => updateTheme({ gradientFrom: e.target.value })}
                          className="w-8 h-8 rounded border"
                        />
                        <Input
                          value={currentWidget.theme.gradientFrom}
                          onChange={(e) => updateTheme({ gradientFrom: e.target.value })}
                          className="text-xs"
                        />
                      </div>
                    </div>
                    
                    <div>
                      <Label htmlFor="gradient-to" className="text-xs">Gradient To</Label>
                      <div className="flex gap-2">
                        <input
                          id="gradient-to"
                          type="color"
                          value={currentWidget.theme.gradientTo}
                          onChange={(e) => updateTheme({ gradientTo: e.target.value })}
                          className="w-8 h-8 rounded border"
                        />
                        <Input
                          value={currentWidget.theme.gradientTo}
                          onChange={(e) => updateTheme({ gradientTo: e.target.value })}
                          className="text-xs"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Quick Gradient Presets - 4x10 Grid */}
                <Separator />
                <div>
                  <Label className="mb-3 block">Quick Gradient Themes</Label>
                  <div className="grid grid-cols-4 gap-3">
                    {GRADIENT_PRESETS.map((gradient, index) => (
                      <button
                        key={index}
                        onClick={() => {
                          updateTheme({
                            gradientFrom: gradient.from,
                            gradientTo: gradient.to,
                            primaryColor: gradient.from,
                            secondaryColor: gradient.to
                          });
                        }}
                        className="relative p-3 rounded-lg border-2 border-muted hover:border-blue-300 transition-all hover:shadow-md text-center group"
                      >
                        {/* Gradient Preview */}
                        <div 
                          className="w-full h-8 rounded-md mb-2"
                          style={{
                            background: `linear-gradient(135deg, ${gradient.from} 0%, ${gradient.to} 100%)`
                          }}
                        />
                        <div className="text-xs font-medium text-muted-foreground group-hover:text-foreground">
                          {gradient.name}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
          

          
          {/* Effects Tab */}
          <TabsContent value="effects" className="space-y-4">
            {/* Audio Visualizer Effects */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Audio Visualizer</CardTitle>
                <CardDescription>
                  Add stunning audio-reactive visual effects to your widget
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <Label>Show Visualizer</Label>
                  <Switch
                    checked={currentWidget.effects.showVisualizer}
                    onCheckedChange={(checked) => updateEffects({ showVisualizer: checked })}
                  />
                </div>
                
                {currentWidget.effects.showVisualizer && (
                  <div>
                    <Label className="text-sm font-medium mb-3 block">Visualizer Style</Label>
                    <div className="grid grid-cols-2 gap-3">
                      {[
                        { 
                          id: 'bars', 
                          name: 'Bars',
                          preview: (
                            <div className="flex items-end gap-1 justify-center">
                              <div className="w-1 h-6 bg-blue-500 rounded animate-pulse"></div>
                              <div className="w-1 h-4 bg-blue-400 rounded animate-pulse" style={{animationDelay: '0.1s'}}></div>
                              <div className="w-1 h-8 bg-blue-500 rounded animate-pulse" style={{animationDelay: '0.2s'}}></div>
                              <div className="w-1 h-3 bg-blue-400 rounded animate-pulse" style={{animationDelay: '0.3s'}}></div>
                              <div className="w-1 h-7 bg-blue-500 rounded animate-pulse" style={{animationDelay: '0.4s'}}></div>
                            </div>
                          )
                        },
                        { 
                          id: 'wave', 
                          name: 'Wave',
                          preview: (
                            <div className="w-16 h-8 relative flex items-center justify-center">
                              <svg viewBox="0 0 64 32" className="w-full h-full text-blue-500">
                                <path d="M0,16 Q16,8 32,16 T64,16" stroke="currentColor" fill="none" strokeWidth="2" className="animate-pulse"/>
                              </svg>
                            </div>
                          )
                        },
                        { 
                          id: 'pulse', 
                          name: 'Pulse',
                          preview: (
                            <div className="w-8 h-8 bg-blue-500 rounded-full animate-pulse shadow-lg shadow-blue-500/50"></div>
                          )
                        },
                        { 
                          id: 'spectrum', 
                          name: 'Spectrum',
                          preview: (
                            <div className="flex items-center gap-1 justify-center">
                              {[1,2,3,4,5,6,7,8].map(i => (
                                <div 
                                  key={i} 
                                  className="w-1 bg-blue-500 rounded animate-pulse" 
                                  style={{
                                    height: `${Math.random() * 20 + 8}px`,
                                    animationDelay: `${i * 0.1}s`
                                  }}
                                ></div>
                              ))}
                            </div>
                          )
                        }
                      ].map((style) => (
                        <button
                          key={style.id}
                          onClick={() => updateEffects({ visualizerStyle: style.id as any })}
                          className={`relative p-4 rounded-lg border-2 transition-all hover:shadow-lg ${ 
                            currentWidget.effects.visualizerStyle === style.id
                              ? 'border-blue-500 bg-blue-50 dark:bg-blue-950 shadow-lg'
                              : 'border-muted hover:border-blue-300'
                          }`}
                        >
                          <div className="flex flex-col items-center gap-3">
                            {style.preview}
                            <span className="text-xs font-medium">{style.name}</span>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Equalizer Effects */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Audio Equalizer</CardTitle>
                <CardDescription>
                  Display a classic audio equalizer with customizable styles
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <Label>Show Equalizer</Label>
                  <Switch
                    checked={currentWidget.effects.showEqualizer}
                    onCheckedChange={(checked) => updateEffects({ showEqualizer: checked })}
                  />
                </div>
                
                {currentWidget.effects.showEqualizer && (
                  <div className="space-y-4">
                    <div>
                      <Label className="text-sm font-medium mb-3 block">Equalizer Style</Label>
                      <div className="grid grid-cols-2 gap-3">
                        {[
                          { 
                            id: 'bars', 
                            name: 'Bars',
                            preview: (
                              <div className="flex items-end gap-1 justify-center">
                                <div className="w-2 h-6 bg-green-500 rounded"></div>
                                <div className="w-2 h-4 bg-green-400 rounded"></div>
                                <div className="w-2 h-8 bg-green-500 rounded"></div>
                                <div className="w-2 h-3 bg-green-400 rounded"></div>
                                <div className="w-2 h-7 bg-green-500 rounded"></div>
                              </div>
                            )
                          },
                          { 
                            id: 'circles', 
                            name: 'Circles',
                            preview: (
                              <div className="flex items-center gap-1 justify-center">
                                <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                                <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                                <div className="w-4 h-4 bg-green-500 rounded-full"></div>
                                <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                                <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                              </div>
                            )
                          },
                          { 
                            id: 'wave', 
                            name: 'Wave',
                            preview: (
                              <div className="w-16 h-6 relative flex items-center justify-center">
                                <svg viewBox="0 0 64 24" className="w-full h-full text-green-500">
                                  <path d="M0,12 Q16,4 32,12 T64,12" stroke="currentColor" fill="none" strokeWidth="2"/>
                                  <path d="M0,12 Q16,20 32,12 T64,12" stroke="currentColor" fill="none" strokeWidth="1" opacity="0.5"/>
                                </svg>
                              </div>
                            )
                          },
                          { 
                            id: 'spectrum', 
                            name: 'Spectrum',
                            preview: (
                              <div className="flex items-end gap-0.5 justify-center">
                                {Array.from({length: 8}, (_, i) => (
                                  <div 
                                    key={i}
                                    className="w-1 bg-green-500 rounded-t" 
                                    style={{height: `${12 + Math.sin(i) * 8}px`}}
                                  ></div>
                                ))}
                              </div>
                            )
                          }
                        ].map((style) => (
                          <button
                            key={style.id}
                            onClick={() => updateEffects({ equalizerStyle: style.id as any })}
                            className={`relative p-4 rounded-lg border-2 transition-all hover:shadow-lg ${ 
                              currentWidget.effects.equalizerStyle === style.id
                                ? 'border-green-500 bg-green-50 dark:bg-green-950 shadow-lg'
                                : 'border-muted hover:border-green-300'
                            }`}
                          >
                            <div className="flex flex-col items-center gap-3">
                              {style.preview}
                              <span className="text-xs font-medium">{style.name}</span>
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                    
                    <div>
                      <Label className="text-sm">Number of Bars: {currentWidget.effects.equalizerBars}</Label>
                      <Slider
                        value={[currentWidget.effects.equalizerBars]}
                        onValueChange={([value]) => updateEffects({ equalizerBars: value })}
                        max={20}
                        min={4}
                        step={2}
                        className="mt-2"
                      />
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Background Effects */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Background Effects</CardTitle>
                <CardDescription>
                  Add visual flair to your widget background
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label className="text-sm font-medium mb-3 block">Background Style</Label>
                  <div className="grid grid-cols-2 gap-3">
                    {[
                      { 
                        id: 'gradient', 
                        name: 'Gradient',
                        preview: <div className="w-16 h-8 bg-gradient-to-r from-purple-500 to-blue-500 rounded"></div>
                      },
                      { 
                        id: 'dots', 
                        name: 'Dots',
                        preview: (
                          <div className="w-16 h-8 bg-purple-500 rounded relative overflow-hidden">
                            <div className="absolute inset-0 opacity-30" style={{
                              backgroundImage: 'radial-gradient(circle, white 1px, transparent 1px)',
                              backgroundSize: '6px 6px'
                            }}></div>
                          </div>
                        )
                      },
                      { 
                        id: 'lines', 
                        name: 'Lines',
                        preview: (
                          <div className="w-16 h-8 bg-purple-500 rounded relative overflow-hidden">
                            <div className="absolute inset-0 opacity-30" style={{
                              backgroundImage: 'linear-gradient(45deg, white 1px, transparent 1px)',
                              backgroundSize: '6px 6px'
                            }}></div>
                          </div>
                        )
                      },
                      { 
                        id: 'none', 
                        name: 'Solid',
                        preview: <div className="w-16 h-8 bg-purple-500 rounded"></div>
                      }
                    ].map((effect) => (
                      <button
                        key={effect.id}
                        onClick={() => updateEffects({ backgroundEffect: effect.id as any })}
                        className={`relative p-4 rounded-lg border-2 transition-all hover:shadow-lg ${ 
                          currentWidget.effects.backgroundEffect === effect.id
                            ? 'border-purple-500 bg-purple-50 dark:bg-purple-950 shadow-lg'
                            : 'border-muted hover:border-purple-300'
                        }`}
                      >
                        <div className="flex flex-col items-center gap-3">
                          {effect.preview}
                          <span className="text-xs font-medium">{effect.name}</span>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Lighting & Shadow Effects */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Lighting & Shadows</CardTitle>
                <CardDescription>
                  Add depth and atmosphere to your widget
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-4">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <Label>Glow Effect</Label>
                      <Switch
                        checked={currentWidget.effects.glowEffect}
                        onCheckedChange={(checked) => updateEffects({ glowEffect: checked })}
                      />
                    </div>
                    {currentWidget.effects.glowEffect && (
                      <div>
                        <Label className="text-sm text-muted-foreground">Intensity: {currentWidget.effects.glowIntensity}%</Label>
                        <Slider
                          value={[currentWidget.effects.glowIntensity]}
                          onValueChange={([value]) => updateEffects({ glowIntensity: value })}
                          max={100}
                          step={5}
                          className="mt-2"
                        />
                      </div>
                    )}
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <Label>Shadow Effect</Label>
                      <Switch
                        checked={currentWidget.effects.shadowEffect}
                        onCheckedChange={(checked) => updateEffects({ shadowEffect: checked })}
                      />
                    </div>
                    {currentWidget.effects.shadowEffect && (
                      <div>
                        <Label className="text-sm text-muted-foreground">Depth: {currentWidget.effects.shadowIntensity}%</Label>
                        <Slider
                          value={[currentWidget.effects.shadowIntensity]}
                          onValueChange={([value]) => updateEffects({ shadowIntensity: value })}
                          max={100}
                          step={5}
                          className="mt-2"
                        />
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="flex items-center justify-between">
                      <Label>Animate Buttons</Label>
                      <Switch
                        checked={currentWidget.effects.animateButtons}
                        onCheckedChange={(checked) => updateEffects({ animateButtons: checked })}
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <Label>Reflection Effect</Label>
                      <Switch
                        checked={currentWidget.effects.reflectionEffect}
                        onCheckedChange={(checked) => updateEffects({ reflectionEffect: checked })}
                      />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Visualizers Tab */}
          <TabsContent value="visualizers" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <Zap className="w-4 h-4" />
                  Attach Visualizers
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {savedVisualizers.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    <Zap className="w-12 h-12 mx-auto mb-4 opacity-50" />
                    <p>No visualizers available.</p>
                    <p className="text-sm">Create visualizers in the Visualizer Studio first.</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <Label>Available Visualizers</Label>
                    {savedVisualizers.map((visualizer) => {
                      const isAttached = currentWidget.attachedVisualizers?.some(v => v.id === visualizer.id);
                      
                      return (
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
                              {visualizer.animation.style} • {visualizer.attachment.mode} • {visualizer.attachment.position}
                            </p>
                          </div>
                          <Button
                            variant={isAttached ? "default" : "outline"}
                            size="sm"
                            onClick={() => {
                              const currentAttached = currentWidget.attachedVisualizers || [];
                              if (isAttached) {
                                // Remove visualizer
                                const updated = currentAttached.filter(v => v.id !== visualizer.id);
                                updateWidget({ attachedVisualizers: updated });
                                toast.success(`Removed ${visualizer.name}`);
                              } else {
                                // Add visualizer
                                const updated = [...currentAttached, visualizer];
                                updateWidget({ attachedVisualizers: updated });
                                toast.success(`Attached ${visualizer.name}`);
                              }
                            }}
                          >
                            {isAttached ? 'Detach' : 'Attach'}
                          </Button>
                        </div>
                      );
                    })}
                  </div>
                )}

                {currentWidget.attachedVisualizers && currentWidget.attachedVisualizers.length > 0 && (
                  <div className="space-y-3">
                    <Separator />
                    <Label>Attached Visualizers</Label>
                    <div className="space-y-2">
                      {currentWidget.attachedVisualizers.map((visualizer, index) => (
                        <div key={visualizer.id} className="flex items-center gap-2 text-sm">
                          <Badge variant="secondary">{index + 1}</Badge>
                          <span className="flex-1">{visualizer.name}</span>
                          <span className="text-muted-foreground capitalize text-xs">
                            {visualizer.attachment.mode}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Advanced Tab */}
          <TabsContent value="advanced" className="space-y-4">
            {/* Professional Transforms */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base">3D Transforms & Perspective</CardTitle>
                <CardDescription>
                  Professional 3D effects and spatial transformations
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex items-center justify-between">
                    <Label>3D Perspective</Label>
                    <Switch
                      checked={currentWidget.advanced.perspective}
                      onCheckedChange={(checked) => updateAdvanced({ perspective: checked })}
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <Label>Hardware Acceleration</Label>
                    <Switch
                      checked={true}
                      disabled
                    />
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <Label>3D Rotation X: {currentWidget.advanced.rotation}°</Label>
                    <Slider
                      value={[currentWidget.advanced.rotation]}
                      onValueChange={([value]) => updateAdvanced({ rotation: value })}
                      max={45}
                      min={-45}
                      step={1}
                    />
                  </div>

                  <div>
                    <Label>Scale Transform: {currentWidget.advanced.scale}%</Label>
                    <Slider
                      value={[currentWidget.advanced.scale]}
                      onValueChange={([value]) => updateAdvanced({ scale: value })}
                      max={200}
                      min={25}
                      step={5}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Advanced Lighting */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Advanced Lighting System</CardTitle>
                <CardDescription>
                  Professional lighting effects with multiple shadow layers
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex items-center justify-between">
                    <Label>Border Gradient</Label>
                    <Switch
                      checked={currentWidget.advanced.borderGradient}
                      onCheckedChange={(checked) => updateAdvanced({ borderGradient: checked })}
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <Label>Inner Shadow</Label>
                    <Switch
                      checked={currentWidget.advanced.innerShadow}
                      onCheckedChange={(checked) => updateAdvanced({ innerShadow: checked })}
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <Label>Outer Shadow</Label>
                    <Switch
                      checked={currentWidget.advanced.outerShadow}
                      onCheckedChange={(checked) => updateAdvanced({ outerShadow: checked })}
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <Label>Multi-Layer Shadows</Label>
                    <Switch
                      checked={currentWidget.advanced.outerShadow && currentWidget.advanced.innerShadow}
                      onCheckedChange={(checked) => updateAdvanced({ 
                        outerShadow: checked, 
                        innerShadow: checked 
                      })}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Performance & Rendering */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Performance & Rendering</CardTitle>
                <CardDescription>
                  High-performance rendering options for smooth animations
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label>Backdrop Blur: {currentWidget.advanced.backdropBlur}px</Label>
                  <Slider
                    value={[currentWidget.advanced.backdropBlur]}
                    onValueChange={([value]) => updateAdvanced({ backdropBlur: value })}
                    max={50}
                    min={0}
                    step={2}
                  />
                  <div className="text-xs text-muted-foreground mt-1">
                    Glass morphism effect - higher values may impact performance
                  </div>
                </div>

                <div>
                  <Label>Global Opacity: {currentWidget.advanced.opacity}%</Label>
                  <Slider
                    value={[currentWidget.advanced.opacity]}
                    onValueChange={([value]) => updateAdvanced({ opacity: value })}
                    max={100}
                    min={5}
                    step={1}
                  />
                  <div className="text-xs text-muted-foreground mt-1">
                    Master opacity control for entire widget
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="flex items-center justify-between">
                    <Label>Anti-aliasing</Label>
                    <Switch checked={true} disabled />
                  </div>

                  <div className="flex items-center justify-between">
                    <Label>Sub-pixel Rendering</Label>
                    <Switch checked={true} disabled />
                  </div>

                  <div className="flex items-center justify-between">
                    <Label>60fps Animations</Label>
                    <Switch checked={true} disabled />
                  </div>

                  <div className="flex items-center justify-between">
                    <Label>GPU Acceleration</Label>
                    <Switch checked={true} disabled />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Export & Integration */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Export & Integration Options</CardTitle>
                <CardDescription>
                  Advanced options for embedding and integration
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex items-center justify-between">
                    <Label>Responsive Scaling</Label>
                    <Switch checked={true} disabled />
                  </div>

                  <div className="flex items-center justify-between">
                    <Label>Touch Optimization</Label>
                    <Switch checked={true} disabled />
                  </div>

                  <div className="flex items-center justify-between">
                    <Label>Accessibility Support</Label>
                    <Switch checked={true} disabled />
                  </div>

                  <div className="flex items-center justify-between">
                    <Label>Cross-Origin Safe</Label>
                    <Switch checked={true} disabled />
                  </div>

                  <div className="flex items-center justify-between">
                    <Label>CDN Optimized</Label>
                    <Switch checked={true} disabled />
                  </div>

                  <div className="flex items-center justify-between">
                    <Label>Bundle Compression</Label>
                    <Switch checked={true} disabled />
                  </div>
                </div>

                <div className="p-4 bg-muted rounded-lg">
                  <div className="text-sm font-medium mb-2">Production Ready Features</div>
                  <div className="grid grid-cols-2 gap-2 text-xs text-muted-foreground">
                    <div>• Lazy loading support</div>
                    <div>• Error boundary protection</div>
                    <div>• Memory leak prevention</div>
                    <div>• Network retry logic</div>
                    <div>• Graceful degradation</div>
                    <div>• WCAG 2.1 AA compliance</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>


      </div>

      {/* Preview Panel */}
      <div className="space-y-6 xl:sticky xl:top-4 xl:h-fit">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Eye className="w-5 h-5" />
                Live Preview
                <Badge variant="outline" className="ml-2">
                  {currentWidget.layout.width}×{currentWidget.layout.height}px
                </Badge>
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
              <div className="min-h-[400px]">
                <div className="bg-slate-900 text-green-400 p-4 rounded-lg font-mono text-sm overflow-auto max-h-[500px]">
                  <pre className="whitespace-pre-wrap">
{`// Widget Configuration
const widgetConfig = ${JSON.stringify(currentWidget, null, 2)}

// React Component Usage:
<RadioWidget 
  config={widgetConfig}
  playlist={${currentWidget.playlist ? `playlist_${currentWidget.playlist.id}` : 'null'}}
  visualizers={${currentWidget.attachedVisualizers?.length ? `attachedVisualizers` : '[]'}}
/>

// HTML Embed Code:
<div id="radio-widget-${currentWidget.id || 'preview'}"></div>
<script>
  RadioWidgetEmbed.render({
    containerId: 'radio-widget-${currentWidget.id || 'preview'}',
    config: widgetConfig,
    playlist: ${currentWidget.playlist ? `playlist_${currentWidget.playlist.id}` : 'null'}
  });
</script>`}
                  </pre>
                </div>
                <div className="mt-3 text-sm text-muted-foreground">
                  💡 This is the generated configuration and embed code for your widget. Copy this to use in your projects.
                </div>
              </div>
            ) : (
              <div className="min-h-[400px] bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-800 dark:to-slate-900 rounded-lg p-8 overflow-auto flex items-center justify-center">
                {/* Show Actual Widget Size */}
                <div 
                  style={{
                    width: currentWidget.layout.width,
                    height: currentWidget.layout.height,
                  }}
                  className="flex-shrink-0"
                >
                  <WidgetPreview config={currentWidget} />
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Save Widget Button */}
        <Button onClick={handleSaveWidget} className="w-full" size="lg">
          <Save className="w-4 h-4 mr-2" />
          Save Widget
        </Button>

        {/* Widget Info */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Widget Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Dimensions:</span>
              <span>{currentWidget.layout.width} × {currentWidget.layout.height}px</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Style:</span>
              <span className="capitalize">{currentWidget.style}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Shape:</span>
              <span className="capitalize">{currentWidget.layout.shape}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Effects:</span>
              <span>
                {[
                  currentWidget.effects.showEqualizer && 'Equalizer',
                  currentWidget.effects.showVisualizer && 'Visualizer',
                  currentWidget.effects.glowEffect && 'Glow',
                  currentWidget.effects.shadowEffect && 'Shadow'
                ].filter(Boolean).join(', ') || 'None'}
              </span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}