import React, { useState } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from './ui/alert-dialog';
import { Plus, Save, Trash2, Play, Edit, Music, Globe } from 'lucide-react';
import { RadioStation, Playlist } from '../App';
import { toast } from 'sonner@2.0.3';

interface PlaylistCreatorProps {
  selectedStations: RadioStation[];
  savedPlaylists: Playlist[];
  onSavePlaylist: (playlist: Playlist) => void;
  onDeletePlaylist: (id: string) => void;
  onLoadPlaylist: (playlist: Playlist) => void;
}

export function PlaylistCreator({
  selectedStations,
  savedPlaylists,
  onSavePlaylist,
  onDeletePlaylist,
  onLoadPlaylist
}: PlaylistCreatorProps) {
  const [newPlaylistName, setNewPlaylistName] = useState('');
  const [newPlaylistDescription, setNewPlaylistDescription] = useState('');
  const [showCreateDialog, setShowCreateDialog] = useState(false);

  const handleCreatePlaylist = () => {
    if (!newPlaylistName.trim()) {
      toast.error('Please enter a playlist name');
      return;
    }

    if (selectedStations.length === 0) {
      toast.error('Please select at least one station');
      return;
    }

    const newPlaylist: Playlist = {
      id: Date.now().toString(),
      name: newPlaylistName.trim(),
      description: newPlaylistDescription.trim(),
      stations: [...selectedStations],
      createdAt: new Date()
    };

    onSavePlaylist(newPlaylist);
    toast.success(`Playlist "${newPlaylistName}" created successfully!`);
    
    // Reset form
    setNewPlaylistName('');
    setNewPlaylistDescription('');
    setShowCreateDialog(false);
  };

  const handleDeletePlaylist = (playlist: Playlist) => {
    onDeletePlaylist(playlist.id);
    toast.success(`Playlist "${playlist.name}" deleted`);
  };

  const handleLoadPlaylist = (playlist: Playlist) => {
    onLoadPlaylist(playlist);
    toast.success(`Loaded ${playlist.stations.length} stations from "${playlist.name}"`);
  };

  return (
    <div className="space-y-6">
      {/* Current Selection */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Music className="w-5 h-5" />
              Current Selection ({selectedStations.length} stations)
            </CardTitle>
            
            <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
              <DialogTrigger asChild>
                <Button disabled={selectedStations.length === 0}>
                  <Plus className="w-4 h-4 mr-2" />
                  Create Playlist
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Create New Playlist</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-medium mb-2 block">Playlist Name</label>
                    <Input
                      placeholder="Enter playlist name..."
                      value={newPlaylistName}
                      onChange={(e) => setNewPlaylistName(e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-2 block">Description (optional)</label>
                    <Textarea
                      placeholder="Describe your playlist..."
                      value={newPlaylistDescription}
                      onChange={(e) => setNewPlaylistDescription(e.target.value)}
                      rows={3}
                    />
                  </div>
                  <div className="text-sm text-muted-foreground">
                    This playlist will include {selectedStations.length} radio station{selectedStations.length !== 1 ? 's' : ''}.
                  </div>
                  <div className="flex gap-2 justify-end">
                    <Button variant="outline" onClick={() => setShowCreateDialog(false)}>
                      Cancel
                    </Button>
                    <Button onClick={handleCreatePlaylist}>
                      <Save className="w-4 h-4 mr-2" />
                      Create Playlist
                    </Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </CardHeader>
        
        <CardContent>
          {selectedStations.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <Music className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>No stations selected. Go to the Browse tab to add some stations.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {selectedStations.map((station, index) => (
                <div key={station.stationuuid} className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                  <div className="flex-shrink-0 w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center text-sm font-medium">
                    {index + 1}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium truncate">{station.name}</p>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Globe className="w-3 h-3" />
                      <span>{station.country}</span>
                    </div>
                  </div>
                  {station.tags && (
                    <div className="flex flex-wrap gap-1">
                      {station.tags.split(',').slice(0, 2).map((tag, i) => (
                        <Badge key={i} variant="secondary" className="text-xs">
                          {tag.trim()}
                        </Badge>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Saved Playlists */}
      <Card>
        <CardHeader>
          <CardTitle>Saved Playlists ({savedPlaylists.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {savedPlaylists.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <Save className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>No saved playlists yet. Create your first playlist above!</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {savedPlaylists.map((playlist) => (
                <Card key={playlist.id} className="relative group hover:shadow-md transition-shadow">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-lg line-clamp-1">{playlist.name}</CardTitle>
                    {playlist.description && (
                      <p className="text-sm text-muted-foreground line-clamp-2">
                        {playlist.description}
                      </p>
                    )}
                  </CardHeader>
                  
                  <CardContent className="space-y-4">
                    <div className="flex items-center justify-between text-sm text-muted-foreground">
                      <span>{playlist.stations.length} stations</span>
                      <span>Created {new Date(playlist.createdAt).toLocaleDateString()}</span>
                    </div>
                    
                    {/* Sample stations preview */}
                    <div className="space-y-1">
                      {playlist.stations.slice(0, 3).map((station, index) => (
                        <div key={station.stationuuid} className="text-sm text-muted-foreground truncate">
                          {index + 1}. {station.name}
                        </div>
                      ))}
                      {playlist.stations.length > 3 && (
                        <div className="text-sm text-muted-foreground">
                          +{playlist.stations.length - 3} more stations
                        </div>
                      )}
                    </div>
                    
                    {/* Actions */}
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        onClick={() => handleLoadPlaylist(playlist)}
                        className="flex-1"
                      >
                        <Play className="w-3 h-3 mr-1" />
                        Load
                      </Button>
                      
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button size="sm" variant="destructive">
                            <Trash2 className="w-3 h-3" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Delete Playlist</AlertDialogTitle>
                            <AlertDialogDescription>
                              Are you sure you want to delete "{playlist.name}"? This action cannot be undone.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction
                              onClick={() => handleDeletePlaylist(playlist)}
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
          )}
        </CardContent>
      </Card>
    </div>
  );
}