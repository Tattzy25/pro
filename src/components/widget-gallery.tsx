import React from 'react';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from './ui/alert-dialog';
import { Edit, Trash2, Download, Eye, Palette, Settings } from 'lucide-react';
import { WidgetConfig } from '../App';
import { WidgetPreview } from './widget-preview';
import { toast } from 'sonner@2.0.3';

interface WidgetGalleryProps {
  savedWidgets: WidgetConfig[];
  onDeleteWidget: (id: string) => void;
  onEditWidget: (widget: WidgetConfig) => void;
}

export function WidgetGallery({ savedWidgets, onDeleteWidget, onEditWidget }: WidgetGalleryProps) {
  const handleDeleteWidget = (widget: WidgetConfig) => {
    onDeleteWidget(widget.id);
    toast.success(`Widget "${widget.name}" deleted`);
  };

  const handleExportWidget = (widget: WidgetConfig) => {
    // Generate embed code
    const embedCode = generateEmbedCode(widget);
    
    // Copy to clipboard
    navigator.clipboard.writeText(embedCode).then(() => {
      toast.success('Embed code copied to clipboard!');
    }).catch(() => {
      toast.error('Failed to copy embed code');
    });
  };

  const generateEmbedCode = (widget: WidgetConfig) => {
    const config = encodeURIComponent(JSON.stringify(widget));
    
    return `<!-- Studio 4 Radio Widget -->
<div id="studio4-widget-${widget.id}"></div>
<script>
(function() {
  const config = JSON.parse(decodeURIComponent('${config}'));
  
  // Widget implementation would go here
  // This is a simplified version for demonstration
  
  const container = document.getElementById('studio4-widget-${widget.id}');
  if (container) {
    container.innerHTML = \`
      <div style="
        width: ${widget.layout.width}px;
        height: ${widget.layout.height}px;
        background-color: \${config.theme.backgroundColor};
        color: \${config.theme.textColor};
        border-radius: ${widget.layout.shape === 'circle' ? '50%' : widget.layout.shape === 'rounded' ? '12px' : '4px'};
        display: flex;
        align-items: center;
        justify-content: center;
        font-family: system-ui, -apple-system, sans-serif;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
      ">
        <div style="text-align: center;">
          <div style="font-size: 14px; font-weight: 600; margin-bottom: 4px;">
            \${config.playlist?.name || 'Radio Widget'}
          </div>
          <div style="font-size: 12px; opacity: 0.7;">
            \${config.playlist?.stations?.length || 0} stations
          </div>
        </div>
      </div>
    \`;
  }
})();
</script>`;
  };

  const getStyleDescription = (style: string) => {
    const descriptions = {
      modern: 'Clean & minimal',
      classic: 'Traditional radio',
      minimal: 'Ultra-simple',
      retro: 'Vintage aesthetic'
    };
    return descriptions[style as keyof typeof descriptions] || style;
  };

  if (savedWidgets.length === 0) {
    return (
      <div className="text-center py-12">
        <Palette className="w-16 h-16 text-muted-foreground mx-auto mb-4 opacity-50" />
        <h3 className="text-xl font-medium mb-2">No widgets created yet</h3>
        <p className="text-muted-foreground mb-6">
          Start by creating your first radio widget in the Widget Builder tab.
        </p>
        <Button onClick={() => window.location.hash = '#builder'}>
          <Palette className="w-4 h-4 mr-2" />
          Create Widget
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-primary/10 rounded-lg">
                <Palette className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-semibold">{savedWidgets.length}</p>
                <p className="text-sm text-muted-foreground">Total Widgets</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-green-500/10 rounded-lg">
                <Settings className="w-5 h-5 text-green-600" />
              </div>
              <div>
                <p className="text-2xl font-semibold">
                  {savedWidgets.filter(w => w.playlist).length}
                </p>
                <p className="text-sm text-muted-foreground">With Playlists</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-500/10 rounded-lg">
                <Eye className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <p className="text-2xl font-semibold">
                  {savedWidgets.filter(w => w.effects.showVisualizer || w.effects.showEqualizer).length}
                </p>
                <p className="text-sm text-muted-foreground">With Effects</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Widget Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {savedWidgets.map((widget) => (
          <Card key={widget.id} className="overflow-hidden hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div>
                  <CardTitle className="text-lg">{widget.name}</CardTitle>
                  <div className="flex flex-wrap gap-2 mt-2">
                    <Badge variant="secondary">
                      {widget.style}
                    </Badge>
                    <Badge variant="outline">
                      {widget.layout.width}×{widget.layout.height}px
                    </Badge>
                    <Badge variant="outline">
                      {widget.layout.shape}
                    </Badge>
                    {widget.playlist && (
                      <Badge variant="default">
                        {widget.playlist.stations.length} stations
                      </Badge>
                    )}
                  </div>
                </div>
              </div>
            </CardHeader>
            
            <CardContent className="space-y-4">
              {/* Widget Preview */}
              <div className="flex items-center justify-center p-6 bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-800 dark:to-slate-900 rounded-lg">
                <WidgetPreview config={widget} />
              </div>
              
              {/* Widget Details */}
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Style:</span>
                  <span>{getStyleDescription(widget.style)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Orientation:</span>
                  <span className="capitalize">{widget.layout.orientation}</span>
                </div>
                {widget.playlist && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Playlist:</span>
                    <span className="truncate max-w-[150px]">{widget.playlist.name}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Effects:</span>
                  <div className="flex gap-1">
                    {widget.effects.showEqualizer && <Badge variant="secondary" className="text-xs">EQ</Badge>}
                    {widget.effects.showVisualizer && <Badge variant="secondary" className="text-xs">VIZ</Badge>}
                    {widget.effects.animateButtons && <Badge variant="secondary" className="text-xs">ANIM</Badge>}
                    {widget.effects.glowEffect && <Badge variant="secondary" className="text-xs">GLOW</Badge>}
                    {!Object.values(widget.effects).some(Boolean) && (
                      <span className="text-muted-foreground text-xs">None</span>
                    )}
                  </div>
                </div>
              </div>
              
              {/* Actions */}
              <div className="flex gap-2 pt-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => onEditWidget(widget)}
                  className="flex-1"
                >
                  <Edit className="w-3 h-3 mr-1" />
                  Edit
                </Button>
                
                <Button
                  size="sm"
                  onClick={() => handleExportWidget(widget)}
                  className="flex-1"
                >
                  <Download className="w-3 h-3 mr-1" />
                  Export
                </Button>
                
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button size="sm" variant="destructive">
                      <Trash2 className="w-3 h-3" />
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Delete Widget</AlertDialogTitle>
                      <AlertDialogDescription>
                        Are you sure you want to delete "{widget.name}"? This action cannot be undone.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction
                        onClick={() => handleDeleteWidget(widget)}
                        className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                      >
                        Delete
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}