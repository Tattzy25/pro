import React, { useState, useEffect } from "react";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "./components/ui/tabs";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "./components/ui/card";
import { Button } from "./components/ui/button";
import { RadioBrowser } from "./components/radio-browser";
import { WidgetBuilder } from "./components/widget-builder";
import { VisualizerStudio } from "./components/visualizer-studio";
import { PlaylistCreator } from "./components/playlist-creator";
import { WidgetGallery } from "./components/widget-gallery";
import { ExportPanel } from "./components/export-panel";
import { Toaster } from "./components/ui/sonner";
import {
  Music,
  Radio,
  Palette,
  List,
  Download,
  Sparkles,
  Zap,
} from "lucide-react";

export interface RadioStation {
  stationuuid: string;
  name: string;
  url: string;
  homepage: string;
  favicon: string;
  tags: string;
  country: string;
  state: string;
  language: string;
  votes: number;
  lastchangetime: string;
  codec: string;
  bitrate: number;
  clickcount: number;
}

export interface Playlist {
  id: string;
  name: string;
  description: string;
  stations: RadioStation[];
  createdAt: Date;
}

export interface VisualizerConfig {
  id: string;
  name: string;
  type: "image" | "geometric" | "particle";
  image?: {
    src: string;
    name: string;
  };
  animation: {
    style:
      | "pulse"
      | "glow"
      | "rotate"
      | "bounce"
      | "wave"
      | "flicker"
      | "zoom";
    intensity: number;
    speed: number;
    direction:
      | "clockwise"
      | "counterclockwise"
      | "horizontal"
      | "vertical";
  };
  effects: {
    colorSync: boolean;
    opacitySync: boolean;
    scaleSync: boolean;
    rotationSync: boolean;
    glowEffect: boolean;
    shadowEffect: boolean;
    mirrorEffect: boolean;
    particleTrail: boolean;
  };
  attachment: {
    mode: "docked" | "overlay" | "background" | "standalone";
    position: "top" | "bottom" | "left" | "right" | "center";
    offset: { x: number; y: number };
    zIndex: number;
  };
  size: {
    width: number;
    height: number;
    maintainAspectRatio: boolean;
  };
  audioSync: {
    volumeResponse: boolean;
    frequencyResponse: boolean;
    beatDetection: boolean;
    sensitivity: number;
  };
}

export interface WidgetConfig {
  id: string;
  name: string;
  style:
    | "glass"
    | "metallic"
    | "neon"
    | "wooden"
    | "carbon"
    | "marble"
    | "crystal"
    | "holographic"
    | "vintage"
    | "cyberpunk"
    | "organic"
    | "minimal"
    | "sunset"
    | "ocean"
    | "galaxy"
    | "fire"
    | "aurora"
    | "gold"
    | "electric"
    | "emerald"
    | "magma"
    | "frost"
    | "royal"
    | "copper";
  theme: {
    primaryColor: string;
    secondaryColor: string;
    backgroundColor: string;
    textColor: string;
    accentColor: string;
    gradientFrom: string;
    gradientTo: string;
  };
  layout: {
    shape: "rounded" | "pill";
    width: number;
    height: number;
    padding: number;
    borderRadius: number;
    borderWidth: number;
    borderColor: string;
  };
  controls: {
    style:
      | "flat"
      | "raised"
      | "inset"
      | "floating"
      | "glass"
      | "neon";
    buttonShape:
      | "circle"
      | "square"
      | "rounded"
      | "transparent";
    buttonSize: "small" | "medium" | "large" | "extra-large";
    showPlay: boolean;
    showPause: boolean;
    showNext: boolean;
    showPrevious: boolean;
    showVolume: boolean;
    showProgress: boolean;
    showStationInfo: boolean;
    volumeStyle: "slider" | "buttons";
    progressStyle: "bar" | "circle" | "wave";
  };
  effects: {
    showEqualizer: boolean;
    equalizerStyle: "bars" | "circles" | "wave" | "spectrum";
    equalizerBars: number;
    showVisualizer: boolean;
    visualizerStyle: "wave" | "particles" | "rings" | "pulse";
    animateButtons: boolean;
    glowEffect: boolean;
    glowIntensity: number;
    shadowEffect: boolean;
    shadowIntensity: number;
    backgroundEffect:
      | "none"
      | "gradient"
      | "noise"
      | "dots"
      | "lines";
    reflectionEffect: boolean;
  };
  advanced: {
    borderGradient: boolean;
    innerShadow: boolean;
    outerShadow: boolean;
    backdropBlur: number;
    opacity: number;
    rotation: number;
    scale: number;
    perspective: boolean;
  };
  attachedVisualizers?: VisualizerConfig[];
  playlist?: Playlist;
  backgroundImage?: string;
}

export default function App() {
  const [activeTab, setActiveTab] = useState("browse");
  const [savedPlaylists, setSavedPlaylists] = useState<
    Playlist[]
  >([]);
  const [savedWidgets, setSavedWidgets] = useState<
    WidgetConfig[]
  >([]);
  const [savedVisualizers, setSavedVisualizers] = useState<
    VisualizerConfig[]
  >([]);
  const [selectedStations, setSelectedStations] = useState<
    RadioStation[]
  >([]);

  // Load saved data from localStorage with migration
  useEffect(() => {
    const playlists = localStorage.getItem("radioPlaylists");
    const widgets = localStorage.getItem("radioWidgets");
    const visualizers = localStorage.getItem(
      "radioVisualizers",
    );

    if (playlists) {
      setSavedPlaylists(JSON.parse(playlists));
    }

    if (widgets) {
      const parsedWidgets = JSON.parse(widgets);
      // Migrate widgets to remove orientation and ensure vertical layout
      const migratedWidgets = parsedWidgets.map(
        (widget: WidgetConfig) => {
          if (widget.layout && "orientation" in widget.layout) {
            const { orientation, ...layoutWithoutOrientation } =
              widget.layout as any;
            widget.layout = layoutWithoutOrientation;

            // Ensure vertical proportions
            if (widget.layout.width >= widget.layout.height) {
              widget.layout.width = 300;
              widget.layout.height = 450;
            }
          }
          return widget;
        },
      );
      setSavedWidgets(migratedWidgets);
      // Save the migrated data back
      localStorage.setItem(
        "radioWidgets",
        JSON.stringify(migratedWidgets),
      );
    }

    if (visualizers) {
      setSavedVisualizers(JSON.parse(visualizers));
    }
  }, []);

  // Save playlists to localStorage
  const savePlaylist = (playlist: Playlist) => {
    const updated = [...savedPlaylists, playlist];
    setSavedPlaylists(updated);
    localStorage.setItem(
      "radioPlaylists",
      JSON.stringify(updated),
    );
  };

  // Save widget to localStorage
  const saveWidget = (widget: WidgetConfig) => {
    const updated = [...savedWidgets, widget];
    setSavedWidgets(updated);
    localStorage.setItem(
      "radioWidgets",
      JSON.stringify(updated),
    );
  };

  // Save visualizer to localStorage
  const saveVisualizer = (visualizer: VisualizerConfig) => {
    const updated = [...savedVisualizers, visualizer];
    setSavedVisualizers(updated);
    localStorage.setItem(
      "radioVisualizers",
      JSON.stringify(updated),
    );
  };

  // Delete playlist
  const deletePlaylist = (id: string) => {
    const updated = savedPlaylists.filter((p) => p.id !== id);
    setSavedPlaylists(updated);
    localStorage.setItem(
      "radioPlaylists",
      JSON.stringify(updated),
    );
  };

  // Delete widget
  const deleteWidget = (id: string) => {
    const updated = savedWidgets.filter((w) => w.id !== id);
    setSavedWidgets(updated);
    localStorage.setItem(
      "radioWidgets",
      JSON.stringify(updated),
    );
  };

  // Delete visualizer
  const deleteVisualizer = (id: string) => {
    const updated = savedVisualizers.filter((v) => v.id !== id);
    setSavedVisualizers(updated);
    localStorage.setItem(
      "radioVisualizers",
      JSON.stringify(updated),
    );
  };

  return (
    <div className="min-h-screen relative">
      <div className="container mx-auto px-3 sm:px-4 py-4 sm:py-6 lg:py-8 relative z-10">
        {/* Header - Mobile First */}
        <div className="mb-4 sm:mb-6 lg:mb-8 text-center floating-element">
          <div className="flex flex-col sm:flex-row items-center justify-center gap-2 sm:gap-3 mb-3 sm:mb-4">
            <div className="p-2 sm:p-3 premium-button rounded-lg sm:rounded-xl pulse-glow">
              <Radio className="w-6 h-6 sm:w-8 sm:h-8 text-white" />
            </div>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold bg-gradient-to-r from-purple-600 via-blue-600 to-cyan-500 bg-clip-text text-transparent leading-tight shimmer">
              Studio 4 Radio Builder
            </h1>
            <Sparkles
              className="w-5 h-5 sm:w-6 sm:h-6 text-yellow-400 floating-element"
              style={{ animationDelay: "1s" }}
            />
          </div>
          <p className="text-sm sm:text-base lg:text-lg text-muted-foreground max-w-2xl mx-auto px-2 sm:px-0 leading-relaxed backdrop-blur-sm">
            Create stunning, embeddable radio widgets with
            custom playlists, styles, and controls. Build
            production-ready widgets for any website.
          </p>
        </div>

        {/* Workflow Progress & Selected Stations Indicator - Mobile Optimized */}
        {selectedStations.length > 0 && (
          <div className="mb-4 sm:mb-6">
            <div className="neon-border pulse-glow">
              <div className="neon-border-inner">
                <Card className="border-0 bg-transparent shadow-none">
                  <CardContent className="p-3 sm:p-4">
                    <div className="space-y-3 sm:space-y-0 sm:flex sm:items-center sm:justify-between">
                      <div className="flex items-center gap-2 sm:gap-3">
                        <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse flex-shrink-0"></div>
                        <div className="min-w-0 flex-1">
                          <h3 className="text-sm sm:text-base font-semibold text-green-700 dark:text-green-300">
                            🎵 {selectedStations.length} Station
                            {selectedStations.length > 1
                              ? "s"
                              : ""}{" "}
                            Selected
                          </h3>
                          <p className="text-xs sm:text-sm text-green-600 dark:text-green-400">
                            Great! Now let's create something
                            amazing with them.
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 sm:gap-2">
                        {/* Quick Action Buttons - Mobile Stacked */}
                        <Button
                          onClick={() =>
                            setActiveTab("playlists")
                          }
                          variant="outline"
                          size="sm"
                          className="w-full sm:w-auto premium-button bg-gradient-to-r from-emerald-500 to-teal-600 border-0 text-white text-xs sm:text-sm"
                        >
                          📋 Create Playlist
                        </Button>
                        <Button
                          onClick={() =>
                            setActiveTab("builder")
                          }
                          size="sm"
                          className="w-full sm:w-auto premium-button text-xs sm:text-sm"
                        >
                          🎨 Build Widget
                        </Button>
                      </div>
                    </div>

                    {/* Mini Station Preview - Mobile Responsive */}
                    <div className="mt-3 flex flex-wrap gap-1.5 sm:gap-2">
                      {selectedStations
                        .slice(0, 3)
                        .map((station) => (
                          <div
                            key={station.stationuuid}
                            className="flex items-center gap-1.5 sm:gap-2 glass-card px-2 py-1 rounded-full text-xs shimmer"
                          >
                            <div className="w-2.5 h-2.5 sm:w-3 sm:h-3 bg-gradient-to-r from-purple-500 to-blue-500 rounded-full flex-shrink-0"></div>
                            <span className="max-w-20 sm:max-w-32 truncate">
                              {station.name}
                            </span>
                          </div>
                        ))}
                      {selectedStations.length > 3 && (
                        <div className="flex items-center gap-1 text-xs text-muted-foreground px-2 py-1">
                          +{selectedStations.length - 3} more...
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        )}

        {/* Workflow Guide for New Users - Mobile First */}
        {selectedStations.length === 0 && (
          <div className="mb-4 sm:mb-6">
            <div
              className="neon-border shimmer floating-element"
              style={{ animationDelay: "0.5s" }}
            >
              <div className="neon-border-inner">
                <Card className="border-0 bg-transparent shadow-none">
                  <CardContent className="p-4 sm:p-6">
                    <div className="text-center">
                      <h3 className="text-base sm:text-lg font-semibold mb-3 sm:mb-4 text-purple-700 dark:text-purple-300">
                        🚀 Quick Start Guide
                      </h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 text-sm">
                        <div
                          className="flex flex-col items-center p-3 sm:p-4 glass-card floating-element"
                          style={{ animationDelay: "0.2s" }}
                        >
                          <div className="w-8 h-8 sm:w-10 sm:h-10 premium-button rounded-full flex items-center justify-center mb-2 font-bold text-sm sm:text-base">
                            1
                          </div>
                          <p className="font-medium text-sm sm:text-base">
                            Browse & Select
                          </p>
                          <p className="text-xs sm:text-sm text-muted-foreground text-center">
                            Find radio stations you love
                          </p>
                        </div>
                        <div
                          className="flex flex-col items-center p-3 sm:p-4 glass-card floating-element"
                          style={{ animationDelay: "0.4s" }}
                        >
                          <div className="w-8 h-8 sm:w-10 sm:h-10 premium-button rounded-full flex items-center justify-center mb-2 font-bold text-sm sm:text-base">
                            2
                          </div>
                          <p className="font-medium text-sm sm:text-base">
                            Create Playlist
                          </p>
                          <p className="text-xs sm:text-sm text-muted-foreground text-center">
                            Organize your stations
                          </p>
                        </div>
                        <div
                          className="flex flex-col items-center p-3 sm:p-4 glass-card floating-element"
                          style={{ animationDelay: "0.6s" }}
                        >
                          <div className="w-8 h-8 sm:w-10 sm:h-10 premium-button rounded-full flex items-center justify-center mb-2 font-bold text-sm sm:text-base">
                            3
                          </div>
                          <p className="font-medium text-sm sm:text-base">
                            Design Widget
                          </p>
                          <p className="text-xs sm:text-sm text-muted-foreground text-center">
                            Customize the perfect look
                          </p>
                        </div>
                        <div
                          className="flex flex-col items-center p-3 sm:p-4 glass-card floating-element"
                          style={{ animationDelay: "0.8s" }}
                        >
                          <div className="w-8 h-8 sm:w-10 sm:h-10 premium-button rounded-full flex items-center justify-center mb-2 font-bold text-sm sm:text-base">
                            4
                          </div>
                          <p className="font-medium text-sm sm:text-base">
                            Export & Use
                          </p>
                          <p className="text-xs sm:text-sm text-muted-foreground text-center">
                            Get embed code for your site
                          </p>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        )}

        {/* Main Tabs - Mobile First Responsive */}
        <Tabs
          value={activeTab}
          onValueChange={setActiveTab}
          className="w-full"
        >
          <TabsList className="grid w-full grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 mb-4 sm:mb-6 lg:mb-8 h-auto sm:h-12 gap-1 sm:gap-0 p-1 glass-card">
            <TabsTrigger
              value="browse"
              className="flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2 p-2 sm:p-3 text-xs sm:text-sm h-auto sm:h-auto"
            >
              <Radio className="w-3 h-3 sm:w-4 sm:h-4" />
              <span className="hidden xs:inline sm:hidden lg:inline">
                Browse Stations
              </span>
              <span className="xs:hidden sm:inline lg:hidden">
                Browse
              </span>
              <span className="xs:hidden sm:hidden">🔍</span>
            </TabsTrigger>
            <TabsTrigger
              value="playlists"
              className="flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2 p-2 sm:p-3 text-xs sm:text-sm h-auto sm:h-auto"
            >
              <List className="w-3 h-3 sm:w-4 sm:h-4" />
              <span className="hidden xs:inline sm:hidden lg:inline">
                Playlists
              </span>
              <span className="xs:hidden sm:inline lg:hidden">
                Lists
              </span>
              <span className="xs:hidden sm:hidden">📋</span>
            </TabsTrigger>
            <TabsTrigger
              value="builder"
              className="flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2 p-2 sm:p-3 text-xs sm:text-sm h-auto sm:h-auto"
            >
              <Palette className="w-3 h-3 sm:w-4 sm:h-4" />
              <span className="hidden xs:inline sm:hidden lg:inline">
                Widget Builder
              </span>
              <span className="xs:hidden sm:inline lg:hidden">
                Builder
              </span>
              <span className="xs:hidden sm:hidden">🎨</span>
            </TabsTrigger>
            <TabsTrigger
              value="visualizer"
              className="flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2 p-2 sm:p-3 text-xs sm:text-sm h-auto sm:h-auto"
            >
              <Zap className="w-3 h-3 sm:w-4 sm:h-4" />
              <span className="hidden xs:inline sm:hidden lg:inline">
                Visualizer Studio
              </span>
              <span className="xs:hidden sm:inline lg:hidden">
                Visual
              </span>
              <span className="xs:hidden sm:hidden">⚡</span>
            </TabsTrigger>
            <TabsTrigger
              value="gallery"
              className="flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2 p-2 sm:p-3 text-xs sm:text-sm h-auto sm:h-auto"
            >
              <Music className="w-3 h-3 sm:w-4 sm:h-4" />
              <span className="hidden xs:inline sm:hidden lg:inline">
                Widget Gallery
              </span>
              <span className="xs:hidden sm:inline lg:hidden">
                Gallery
              </span>
              <span className="xs:hidden sm:hidden">🎵</span>
            </TabsTrigger>
            <TabsTrigger
              value="export"
              className="flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2 p-2 sm:p-3 text-xs sm:text-sm h-auto sm:h-auto"
            >
              <Download className="w-3 h-3 sm:w-4 sm:h-4" />
              <span className="hidden xs:inline sm:hidden lg:inline">
                Export & Embed
              </span>
              <span className="xs:hidden sm:inline lg:hidden">
                Export
              </span>
              <span className="xs:hidden sm:hidden">📤</span>
            </TabsTrigger>
          </TabsList>

          {/* Radio Station Browser */}
          <TabsContent value="browse">
            <Card className="glass-card shimmer">
              <CardHeader className="pb-3 sm:pb-6">
                <CardTitle className="flex flex-col sm:flex-row items-start sm:items-center gap-2 text-base sm:text-lg">
                  <span className="w-5 h-5 sm:w-6 sm:h-6 bg-blue-500 text-white rounded-full flex items-center justify-center text-xs sm:text-sm font-bold flex-shrink-0">
                    1
                  </span>
                  <span>Discover Radio Stations</span>
                </CardTitle>
                <CardDescription className="text-sm sm:text-base">
                  Browse thousands of real radio stations
                  worldwide. Filter by genre, country, language,
                  or search by name.
                  {selectedStations.length === 0 && (
                    <span className="block mt-2 text-blue-600 dark:text-blue-400 font-medium text-sm">
                      💡 Start by selecting some stations you'd
                      like to include in your widget!
                    </span>
                  )}
                  {selectedStations.length > 0 &&
                    selectedStations.length < 5 && (
                      <span className="block mt-2 text-green-600 dark:text-green-400 font-medium text-sm">
                        ✨ Great! You can select more stations
                        or move to the next step.
                      </span>
                    )}
                  {selectedStations.length >= 5 && (
                    <span className="block mt-2 text-purple-600 dark:text-purple-400 font-medium text-sm">
                      🎉 Perfect selection! Ready to create a
                      playlist or build your widget?
                    </span>
                  )}
                </CardDescription>
              </CardHeader>
              <CardContent className="p-3 sm:p-6">
                <RadioBrowser
                  selectedStations={selectedStations}
                  onSelectStation={(station) => {
                    if (
                      !selectedStations.find(
                        (s) =>
                          s.stationuuid === station.stationuuid,
                      )
                    ) {
                      setSelectedStations([
                        ...selectedStations,
                        station,
                      ]);
                    }
                  }}
                  onRemoveStation={(stationId) => {
                    setSelectedStations(
                      selectedStations.filter(
                        (s) => s.stationuuid !== stationId,
                      ),
                    );
                  }}
                />
              </CardContent>
            </Card>
          </TabsContent>

          {/* Playlist Creator */}
          <TabsContent value="playlists">
            <Card className="glass-card shimmer">
              <CardHeader className="pb-3 sm:pb-6">
                <CardTitle className="flex flex-col sm:flex-row items-start sm:items-center gap-2 text-base sm:text-lg">
                  <div className="flex items-center gap-2">
                    <span className="w-5 h-5 sm:w-6 sm:h-6 bg-green-500 text-white rounded-full flex items-center justify-center text-xs sm:text-sm font-bold flex-shrink-0">
                      2
                    </span>
                    <span>Playlist Manager</span>
                  </div>
                  {selectedStations.length > 0 && (
                    <span className="text-xs sm:text-sm bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 px-2 py-1 rounded-full">
                      {selectedStations.length} stations ready
                    </span>
                  )}
                </CardTitle>
                <CardDescription className="text-sm sm:text-base">
                  Create and manage your radio station
                  playlists. Combine multiple stations into
                  organized collections.
                  {selectedStations.length === 0 && (
                    <span className="block mt-2 text-orange-600 dark:text-orange-400 font-medium text-sm">
                      ⚠️ No stations selected yet. Go to "Browse
                      Stations" first to select some stations.
                    </span>
                  )}
                  {selectedStations.length > 0 && (
                    <span className="block mt-2 text-green-600 dark:text-green-400 font-medium text-sm">
                      💾 Create a playlist to organize your{" "}
                      {selectedStations.length} selected
                      stations, then build your widget!
                    </span>
                  )}
                </CardDescription>
              </CardHeader>
              <CardContent className="p-3 sm:p-6">
                <PlaylistCreator
                  selectedStations={selectedStations}
                  savedPlaylists={savedPlaylists}
                  onSavePlaylist={savePlaylist}
                  onDeletePlaylist={deletePlaylist}
                  onLoadPlaylist={(playlist) => {
                    setSelectedStations(playlist.stations);
                  }}
                />
              </CardContent>
            </Card>
          </TabsContent>

          {/* Widget Builder */}
          <TabsContent value="builder">
            <Card className="glass-card shimmer">
              <CardHeader className="pb-3 sm:pb-6">
                <CardTitle className="flex flex-col sm:flex-row items-start sm:items-center gap-2 text-base sm:text-lg">
                  <div className="flex items-center gap-2">
                    <span className="w-5 h-5 sm:w-6 sm:h-6 bg-purple-500 text-white rounded-full flex items-center justify-center text-xs sm:text-sm font-bold flex-shrink-0">
                      3
                    </span>
                    <span>Widget Customization Studio</span>
                  </div>
                  {savedPlaylists.length > 0 && (
                    <span className="text-xs sm:text-sm bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 px-2 py-1 rounded-full">
                      {savedPlaylists.length} playlists
                      available
                    </span>
                  )}
                </CardTitle>
                <CardDescription className="text-sm sm:text-base">
                  Design your perfect radio widget with custom
                  styles, controls, and effects.
                  {selectedStations.length === 0 &&
                    savedPlaylists.length === 0 && (
                      <span className="block mt-2 text-orange-600 dark:text-orange-400 font-medium text-sm">
                        ⚠️ You need stations or playlists first.
                        Start by browsing stations or creating
                        playlists.
                      </span>
                    )}
                  {(selectedStations.length > 0 ||
                    savedPlaylists.length > 0) && (
                    <span className="block mt-2 text-purple-600 dark:text-purple-400 font-medium text-sm">
                      🎨 Perfect! Now create a stunning widget
                      with professional styles and effects.
                    </span>
                  )}
                </CardDescription>
              </CardHeader>
              <CardContent className="p-3 sm:p-6">
                <WidgetBuilder
                  savedPlaylists={savedPlaylists}
                  savedWidgets={savedWidgets}
                  savedVisualizers={savedVisualizers}
                  onSaveWidget={saveWidget}
                />
              </CardContent>
            </Card>
          </TabsContent>

          {/* Visualizer Studio */}
          <TabsContent value="visualizer">
            <Card className="glass-card pulse-glow shimmer">
              <CardHeader className="pb-3 sm:pb-6">
                <CardTitle className="flex flex-col sm:flex-row items-start sm:items-center gap-2 text-base sm:text-lg">
                  <div className="flex items-center gap-2">
                    <Zap className="w-5 h-5 sm:w-6 sm:h-6 text-yellow-500 flex-shrink-0" />
                    <span>Visualizer Studio</span>
                  </div>
                  <span className="text-xs sm:text-sm bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-300 px-2 py-1 rounded-full">
                    Optional Enhancement
                  </span>
                </CardTitle>
                <CardDescription className="text-sm sm:text-base">
                  Create stunning custom visualizers with image
                  uploads and advanced audio-reactive effects.
                  <span className="block mt-2 text-yellow-600 dark:text-yellow-400 font-medium text-sm">
                    ✨ Add animated visualizers to your widgets
                    for an extra wow factor! Upload logos,
                    artwork, or use geometric shapes.
                  </span>
                </CardDescription>
              </CardHeader>
              <CardContent className="p-3 sm:p-6">
                <VisualizerStudio
                  savedVisualizers={savedVisualizers}
                  onSaveVisualizer={saveVisualizer}
                  onDeleteVisualizer={deleteVisualizer}
                />
              </CardContent>
            </Card>
          </TabsContent>

          {/* Widget Gallery */}
          <TabsContent value="gallery">
            <Card className="glass-card floating-element shimmer">
              <CardHeader className="pb-3 sm:pb-6">
                <CardTitle className="flex flex-col sm:flex-row items-start sm:items-center gap-2 text-base sm:text-lg">
                  <div className="flex items-center gap-2">
                    <Music className="w-5 h-5 sm:w-6 sm:h-6 text-indigo-500 flex-shrink-0" />
                    <span>Your Widget Collection</span>
                  </div>
                  {savedWidgets.length > 0 && (
                    <span className="text-xs sm:text-sm bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 px-2 py-1 rounded-full">
                      {savedWidgets.length} widget
                      {savedWidgets.length > 1 ? "s" : ""}{" "}
                      created
                    </span>
                  )}
                </CardTitle>
                <CardDescription className="text-sm sm:text-base">
                  View, edit, and manage all your created
                  widgets.
                  {savedWidgets.length === 0 && (
                    <span className="block mt-2 text-gray-600 dark:text-gray-400 font-medium text-sm">
                      📝 No widgets created yet. Build your
                      first widget in the Widget Builder!
                    </span>
                  )}
                  {savedWidgets.length > 0 && (
                    <span className="block mt-2 text-indigo-600 dark:text-indigo-400 font-medium text-sm">
                      🎯 Your created widgets are ready! Edit
                      them or export for use on your website.
                    </span>
                  )}
                </CardDescription>
              </CardHeader>
              <CardContent className="p-3 sm:p-6">
                <WidgetGallery
                  savedWidgets={savedWidgets}
                  onDeleteWidget={deleteWidget}
                  onEditWidget={(widget) => {
                    // Switch to builder tab with loaded widget
                    setActiveTab("builder");
                  }}
                />
              </CardContent>
            </Card>
          </TabsContent>

          {/* Export Panel */}
          <TabsContent value="export">
            <Card className="glass-card shimmer">
              <CardHeader className="pb-3 sm:pb-6">
                <CardTitle className="flex flex-col sm:flex-row items-start sm:items-center gap-2 text-base sm:text-lg">
                  <div className="flex items-center gap-2">
                    <span className="w-5 h-5 sm:w-6 sm:h-6 bg-orange-500 text-white rounded-full flex items-center justify-center text-xs sm:text-sm font-bold flex-shrink-0">
                      4
                    </span>
                    <span>Export & Embed</span>
                  </div>
                  {savedWidgets.length > 0 && (
                    <span className="text-xs sm:text-sm bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-300 px-2 py-1 rounded-full">
                      {savedWidgets.length} widget
                      {savedWidgets.length > 1 ? "s" : ""} ready
                    </span>
                  )}
                </CardTitle>
                <CardDescription className="text-sm sm:text-base">
                  Generate embed codes and export your widgets
                  for production use.
                  {savedWidgets.length === 0 && (
                    <span className="block mt-2 text-orange-600 dark:text-orange-400 font-medium text-sm">
                      ⚠️ No widgets to export yet. Create some
                      widgets first in the Widget Builder!
                    </span>
                  )}
                  {savedWidgets.length > 0 && (
                    <span className="block mt-2 text-orange-600 dark:text-orange-400 font-medium text-sm">
                      🚀 Get your embed codes and start using
                      your widgets on any website!
                    </span>
                  )}
                </CardDescription>
              </CardHeader>
              <CardContent className="p-3 sm:p-6">
                <ExportPanel savedWidgets={savedWidgets} />
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      {/* Contextual Help Panel - Mobile Responsive */}
      {selectedStations.length > 0 &&
        activeTab === "browse" && (
          <div className="fixed bottom-3 sm:bottom-6 left-3 right-3 sm:left-auto sm:right-6 z-50 sm:w-80">
            <div className="neon-border pulse-glow floating-element">
              <div className="neon-border-inner">
                <Card className="border-0 bg-transparent shadow-none text-white">
                  <CardContent className="p-3 sm:p-4">
                    <div className="flex items-center gap-2 sm:gap-3 mb-2 sm:mb-3">
                      <div className="w-2 h-2 bg-white rounded-full animate-pulse flex-shrink-0"></div>
                      <h3 className="font-semibold text-sm sm:text-base">
                        What's Next?
                      </h3>
                    </div>
                    <p className="text-xs sm:text-sm mb-3 sm:mb-4 text-white/90">
                      You've selected {selectedStations.length}{" "}
                      station
                      {selectedStations.length > 1 ? "s" : ""}!
                      Ready to turn them into an amazing widget?
                    </p>
                    <div className="flex flex-col sm:flex-row gap-2">
                      <Button
                        onClick={() =>
                          setActiveTab("playlists")
                        }
                        variant="secondary"
                        size="sm"
                        className="flex-1 bg-white/20 hover:bg-white/30 text-white border-0 text-xs sm:text-sm"
                      >
                        📋 Create Playlist
                      </Button>
                      <Button
                        onClick={() => setActiveTab("builder")}
                        variant="secondary"
                        size="sm"
                        className="flex-1 bg-white text-purple-600 hover:bg-white/90 text-xs sm:text-sm"
                      >
                        🎨 Build Widget
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        )}

      <Toaster position="bottom-right" />
    </div>
  );
}