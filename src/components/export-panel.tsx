import React, { useState } from 'react';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Textarea } from './ui/textarea';
import { Badge } from './ui/badge';
import { Code, Download, Copy, ExternalLink, Smartphone, Monitor, Globe } from 'lucide-react';
import { WidgetConfig } from '../App';
import { WidgetPreview } from './widget-preview';
import { toast } from 'sonner@2.0.3';

interface ExportPanelProps {
  savedWidgets: WidgetConfig[];
}

export function ExportPanel({ savedWidgets }: ExportPanelProps) {
  const [selectedWidget, setSelectedWidget] = useState<WidgetConfig | null>(null);
  const [embedType, setEmbedType] = useState<'iframe' | 'script' | 'react'>('iframe');

  const generateEmbedCode = (widget: WidgetConfig, type: 'iframe' | 'script' | 'react') => {
    const config = encodeURIComponent(JSON.stringify(widget));
    const baseUrl = 'https://widgets.studio4radio.com'; // Placeholder URL
    
    switch (type) {
      case 'iframe':
        return `<!-- Studio 4 Radio Widget - ${widget.name} -->
<iframe 
  src="${baseUrl}/widget/${widget.id}?config=${config}" 
  width="${widget.layout.size === 'small' ? '200' : widget.layout.size === 'medium' ? '300' : '400'}"
  height="${widget.layout.size === 'small' ? '80' : widget.layout.size === 'medium' ? '120' : '160'}"
  frameborder="0"
  allowtransparency="true"
  style="border-radius: ${widget.layout.shape === 'circle' ? '50%' : widget.layout.shape === 'rounded' ? '12px' : '4px'};">
</iframe>`;

      case 'script':
        return `<!-- Studio 4 Radio Widget - ${widget.name} -->
<div id="studio4-widget-${widget.id}"></div>
<script src="${baseUrl}/widget.js"></script>
<script>
  Studio4Widget.create({
    container: '#studio4-widget-${widget.id}',
    config: ${JSON.stringify(widget, null, 2)}
  });
</script>`;

      case 'react':
        return `// Studio 4 Radio Widget - ${widget.name}
import { Studio4Widget } from '@studio4/radio-widget';

const config = ${JSON.stringify(widget, null, 2)};

export default function MyRadioWidget() {
  return (
    <Studio4Widget 
      config={config}
      onPlay={(station) => console.log('Playing:', station)}
      onPause={() => console.log('Paused')}
      onStationChange={(station) => console.log('Station changed:', station)}
    />
  );
}`;

      default:
        return '';
    }
  };

  const generateFloatingCode = (widget: WidgetConfig) => {
    const config = encodeURIComponent(JSON.stringify(widget));
    
    return `<!-- Studio 4 Floating Radio Widget - ${widget.name} -->
<script>
(function() {
  // Create floating widget container
  const floatingWidget = document.createElement('div');
  floatingWidget.id = 'studio4-floating-${widget.id}';
  floatingWidget.style.cssText = \`
    position: fixed;
    bottom: 20px;
    right: 20px;
    z-index: 9999;
    transition: all 0.3s ease;
    cursor: move;
  \`;
  
  // Widget content
  floatingWidget.innerHTML = \`
    <div style="
      width: ${widget.layout.size === 'small' ? '200px' : widget.layout.size === 'medium' ? '300px' : '400px'};
      height: ${widget.layout.size === 'small' ? '80px' : widget.layout.size === 'medium' ? '120px' : '160px'};
      background: ${widget.theme.backgroundColor};
      color: ${widget.theme.textColor};
      border-radius: ${widget.layout.shape === 'circle' ? '50%' : widget.layout.shape === 'rounded' ? '12px' : '4px'};
      box-shadow: 0 8px 32px rgba(0,0,0,0.3);
      display: flex;
      align-items: center;
      justify-content: center;
      font-family: system-ui, -apple-system, sans-serif;
      backdrop-filter: blur(10px);
    ">
      <div style="text-align: center;">
        <div style="font-size: 14px; font-weight: 600; margin-bottom: 4px;">
          \${config.playlist?.name || '🎵 Radio'}
        </div>
        <div style="font-size: 12px; opacity: 0.7;">
          Click to play
        </div>
      </div>
    </div>
  \`;
  
  // Make draggable
  let isDragging = false;
  let currentX, currentY, initialX, initialY, xOffset = 0, yOffset = 0;
  
  floatingWidget.addEventListener('mousedown', dragStart);
  document.addEventListener('mousemove', drag);
  document.addEventListener('mouseup', dragEnd);
  
  function dragStart(e) {
    initialX = e.clientX - xOffset;
    initialY = e.clientY - yOffset;
    isDragging = true;
  }
  
  function drag(e) {
    if (isDragging) {
      e.preventDefault();
      currentX = e.clientX - initialX;
      currentY = e.clientY - initialY;
      xOffset = currentX;
      yOffset = currentY;
      floatingWidget.style.transform = \`translate(\${currentX}px, \${currentY}px)\`;
    }
  }
  
  function dragEnd() {
    isDragging = false;
  }
  
  document.body.appendChild(floatingWidget);
})();
</script>`;
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text).then(() => {
      toast.success('Code copied to clipboard!');
    }).catch(() => {
      toast.error('Failed to copy code');
    });
  };

  const downloadAsFile = (content: string, filename: string) => {
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success('File downloaded!');
  };

  if (savedWidgets.length === 0) {
    return (
      <div className="text-center py-12">
        <Code className="w-16 h-16 text-muted-foreground mx-auto mb-4 opacity-50" />
        <h3 className="text-xl font-medium mb-2">No widgets to export</h3>
        <p className="text-muted-foreground mb-6">
          Create some widgets first, then come back here to generate embed codes.
        </p>
        <Button onClick={() => window.location.hash = '#builder'}>
          Create Widget
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Widget Selection */}
      <Card>
        <CardHeader>
          <CardTitle>Select Widget to Export</CardTitle>
        </CardHeader>
        <CardContent>
          <Select
            value={selectedWidget?.id}
            onValueChange={(value) => {
              const widget = savedWidgets.find(w => w.id === value);
              setSelectedWidget(widget || null);
            }}
          >
            <SelectTrigger>
              <SelectValue placeholder="Choose a widget to export" />
            </SelectTrigger>
            <SelectContent>
              {savedWidgets.map((widget) => (
                <SelectItem key={widget.id} value={widget.id}>
                  <div className="flex items-center gap-2">
                    <span>{widget.name}</span>
                    <Badge variant="secondary" className="text-xs">
                      {widget.style}
                    </Badge>
                    <Badge variant="outline" className="text-xs">
                      {widget.layout.size}
                    </Badge>
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      {selectedWidget && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Preview */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Monitor className="w-5 h-5" />
                Widget Preview
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {/* Desktop Preview */}
                <div>
                  <div className="flex items-center gap-2 mb-3">
                    <Monitor className="w-4 h-4" />
                    <span className="font-medium">Desktop</span>
                  </div>
                  <div className="flex items-center justify-center p-6 bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-800 dark:to-slate-900 rounded-lg">
                    <WidgetPreview config={selectedWidget} />
                  </div>
                </div>

                {/* Mobile Preview */}
                <div>
                  <div className="flex items-center gap-2 mb-3">
                    <Smartphone className="w-4 h-4" />
                    <span className="font-medium">Mobile</span>
                  </div>
                  <div className="flex items-center justify-center p-4 bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-800 dark:to-slate-900 rounded-lg">
                    <div style={{ transform: 'scale(0.8)' }}>
                      <WidgetPreview config={selectedWidget} />
                    </div>
                  </div>
                </div>

                {/* Widget Info */}
                <div className="space-y-2 p-4 bg-muted/50 rounded-lg text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Size:</span>
                    <span>{selectedWidget.layout.size} ({
                      selectedWidget.layout.size === 'small' ? '200x80px' :
                      selectedWidget.layout.size === 'medium' ? '300x120px' : '400x160px'
                    })</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Style:</span>
                    <span className="capitalize">{selectedWidget.style}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Playlist:</span>
                    <span>{selectedWidget.playlist?.name || 'None'}</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Export Options */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Code className="w-5 h-5" />
                Export Options
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Tabs value={embedType} onValueChange={(value: any) => setEmbedType(value)}>
                <TabsList className="grid w-full grid-cols-3">
                  <TabsTrigger value="iframe">iFrame</TabsTrigger>
                  <TabsTrigger value="script">Script</TabsTrigger>
                  <TabsTrigger value="react">React</TabsTrigger>
                </TabsList>

                <TabsContent value="iframe" className="space-y-4">
                  <div>
                    <h4 className="font-medium mb-2">iFrame Embed</h4>
                    <p className="text-sm text-muted-foreground mb-4">
                      Secure, sandboxed widget that works on any website. Recommended for most use cases.
                    </p>
                    <Textarea
                      value={generateEmbedCode(selectedWidget, 'iframe')}
                      readOnly
                      rows={8}
                      className="font-mono text-xs"
                    />
                    <div className="flex gap-2 mt-3">
                      <Button
                        size="sm"
                        onClick={() => copyToClipboard(generateEmbedCode(selectedWidget, 'iframe'))}
                      >
                        <Copy className="w-3 h-3 mr-1" />
                        Copy Code
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => downloadAsFile(
                          generateEmbedCode(selectedWidget, 'iframe'),
                          `${selectedWidget.name}-iframe.html`
                        )}
                      >
                        <Download className="w-3 h-3 mr-1" />
                        Download
                      </Button>
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="script" className="space-y-4">
                  <div>
                    <h4 className="font-medium mb-2">JavaScript Embed</h4>
                    <p className="text-sm text-muted-foreground mb-4">
                      Direct integration with more customization options. Requires script inclusion.
                    </p>
                    <Textarea
                      value={generateEmbedCode(selectedWidget, 'script')}
                      readOnly
                      rows={10}
                      className="font-mono text-xs"
                    />
                    <div className="flex gap-2 mt-3">
                      <Button
                        size="sm"
                        onClick={() => copyToClipboard(generateEmbedCode(selectedWidget, 'script'))}
                      >
                        <Copy className="w-3 h-3 mr-1" />
                        Copy Code
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => downloadAsFile(
                          generateEmbedCode(selectedWidget, 'script'),
                          `${selectedWidget.name}-script.html`
                        )}
                      >
                        <Download className="w-3 h-3 mr-1" />
                        Download
                      </Button>
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="react" className="space-y-4">
                  <div>
                    <h4 className="font-medium mb-2">React Component</h4>
                    <p className="text-sm text-muted-foreground mb-4">
                      For React applications. Install the Studio 4 React package first.
                    </p>
                    <Textarea
                      value={generateEmbedCode(selectedWidget, 'react')}
                      readOnly
                      rows={12}
                      className="font-mono text-xs"
                    />
                    <div className="flex gap-2 mt-3">
                      <Button
                        size="sm"
                        onClick={() => copyToClipboard(generateEmbedCode(selectedWidget, 'react'))}
                      >
                        <Copy className="w-3 h-3 mr-1" />
                        Copy Code
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => downloadAsFile(
                          generateEmbedCode(selectedWidget, 'react'),
                          `${selectedWidget.name}.tsx`
                        )}
                      >
                        <Download className="w-3 h-3 mr-1" />
                        Download
                      </Button>
                    </div>
                  </div>
                </TabsContent>
              </Tabs>

              {/* Floating Widget */}
              <div className="mt-6 p-4 border border-dashed border-muted-foreground/30 rounded-lg">
                <div className="flex items-center gap-2 mb-3">
                  <Globe className="w-4 h-4" />
                  <h4 className="font-medium">Floating Widget</h4>
                  <Badge variant="secondary">Premium</Badge>
                </div>
                <p className="text-sm text-muted-foreground mb-4">
                  Create a draggable, floating radio widget that stays on top of other content.
                </p>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => copyToClipboard(generateFloatingCode(selectedWidget))}
                  >
                    <Copy className="w-3 h-3 mr-1" />
                    Copy Floating Code
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => downloadAsFile(
                      generateFloatingCode(selectedWidget),
                      `${selectedWidget.name}-floating.html`
                    )}
                  >
                    <Download className="w-3 h-3 mr-1" />
                    Download
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}