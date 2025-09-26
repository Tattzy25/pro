# Customizable Radio Widget Builder - AI Coding Instructions

## Project Architecture

This is a **React + Vite + TypeScript** application for building customizable radio widgets with integrated visualizers and audio streaming capabilities. The app is built on top of **Figma's design system integration** via the `app-dna.config.json`.

### Core Components Structure
- **App.tsx**: Main application orchestrator with tab-based navigation
- **Radio Browser**: Integrates with Radio Browser API for station discovery and streaming
- **Widget Builder**: Visual widget customization with 9 predefined styles (glass, metallic, neon, etc.)
- **Visualizer Studio**: Audio-reactive visual effects with attachment modes (docked, overlay, background, standalone)
- **Playlist Creator**: Station organization and playlist management
- **Export Panel**: Widget export functionality

### Key Data Interfaces
```typescript
// Located in App.tsx - these are the core data structures
interface RadioStation { stationuuid, name, url, favicon, votes, codec, bitrate, ... }
interface WidgetConfig { id, name, style, layout, colors, ... }
interface VisualizerConfig { id, name, animationStyle, attachmentMode, ... }
```

## Development Patterns

### UI Component System
- **shadcn/ui components** in `src/components/ui/` with Radix UI primitives
- **Utility function**: `cn()` in `utils.ts` combines `clsx` and `tailwind-merge`
- **Consistent styling**: All components use `cn(baseClasses, conditionalClasses, className)` pattern

### State Management Pattern
```typescript
// Component state follows this pattern:
const [items, setItems] = useState<Type[]>([]);
const [loading, setLoading] = useState(false);
const [selected, setSelected] = useState<Type | null>(null);
```

### Audio Integration
- **HTML5 Audio API** for radio streaming with metadata extraction
- **Audio status tracking** with states: 'loading' | 'playing' | 'error' | 'stopped'
- **Cross-origin audio** requires proper CORS handling for radio streams

### External API Integration
- **Radio Browser API**: `https://de1.api.radio-browser.info/json/stations/search`
- **Pagination**: Uses `offset` and `limit` parameters, tracks `hasMore` state
- **Error handling**: Toast notifications via `sonner` library

## Build & Development

```bash
npm i                 # Install dependencies
npm run dev           # Start dev server (localhost:3000)
npm run build         # Production build to /build directory
```

### Key Configuration
- **Vite config**: Extensive alias mapping for versioned dependencies in `vite.config.ts`
- **Path alias**: `@/` maps to `./src/` for cleaner imports
- **Port**: Development server runs on port 3000 with auto-open

## Styling Conventions

### CSS Variables System
- **Glass morphism theme** with CSS custom properties in `globals.css`
- **Color system**: Uses CSS variables like `--card`, `--primary`, `--accent` with alpha transparency
- **Responsive**: Mobile-first with `use-mobile.ts` hook for breakpoint detection

### Component Styling Patterns
```typescript
// Widget styles follow this structure:
const WIDGET_STYLES = [
  { 
    id: 'style-name', 
    name: 'Display Name', 
    icon: LucideIcon,
    bgClass: 'tailwind classes for background',
    preview: '🎨'
  }
]
```

## Important Considerations

- **Figma Integration**: This project originates from Figma (`app-dna.config.json`) - preserve design system alignment
- **Audio Streaming**: Radio URLs may have CORS restrictions - handle gracefully with fallbacks
- **Performance**: Large component files (2000+ lines) - consider splitting when adding features
- **Toast Notifications**: Use `toast()` from `sonner@2.0.3` for user feedback
- **File Organization**: Keep UI components pure in `/ui`, feature components in `/components`

## Common Tasks

### Adding New Widget Styles
1. Add entry to `WIDGET_STYLES` array in `widget-builder.tsx`
2. Include icon, bgClass (Tailwind), and preview emoji
3. Update preview logic in `WidgetPreview` component

### Adding New Visualizer Effects  
1. Extend `ANIMATION_STYLES` in `visualizer-studio.tsx`
2. Implement effect logic in `VisualizerPreview` component
3. Consider attachment mode compatibility

### API Integration
- Use existing fetch patterns with loading states and error handling
- Implement pagination with `hasMore` tracking for large datasets
- Add proper TypeScript interfaces for new data structures