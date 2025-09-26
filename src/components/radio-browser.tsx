import React, { useState, useEffect } from 'react';
import { Input } from './ui/input';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Search, Play, Plus, Minus, Heart, Globe, Signal, Radio, Pause, Volume2, Wifi, WifiOff, Filter, X } from 'lucide-react';
import { RadioStation } from '../App';
import { toast } from 'sonner@2.0.3';

interface RadioBrowserProps {
  selectedStations: RadioStation[];
  onSelectStation: (station: RadioStation) => void;
  onRemoveStation: (stationId: string) => void;
}

// These will be populated from the API
let AVAILABLE_GENRES: string[] = [];
let AVAILABLE_COUNTRIES: string[] = [];

export function RadioBrowser({ selectedStations, onSelectStation, onRemoveStation }: RadioBrowserProps) {
  const [stations, setStations] = useState<RadioStation[]>([]);
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedGenre, setSelectedGenre] = useState<string>('all');
  const [selectedCountry, setSelectedCountry] = useState<string>('all');
  const [selectedLanguage, setSelectedLanguage] = useState<string>('all');
  const [minBitrate, setMinBitrate] = useState<number>(0);
  const [currentAudio, setCurrentAudio] = useState<HTMLAudioElement | null>(null);
  const [playingStation, setPlayingStation] = useState<string | null>(null);
  const [audioStatus, setAudioStatus] = useState<Record<string, 'loading' | 'playing' | 'error' | 'stopped'>>({});
  const [stationMetadata, setStationMetadata] = useState<Record<string, { title?: string, artist?: string }>>({});
  const [availableGenres, setAvailableGenres] = useState<string[]>([]);
  const [availableCountries, setAvailableCountries] = useState<string[]>([]);
  const [availableLanguages, setAvailableLanguages] = useState<string[]>([]);
  
  // Helper function to ensure unique arrays
  const ensureUnique = (items: string[], type: string): string[] => {
    const unique = Array.from(new Set(items.filter(item => item && item.trim())));
    console.log(`${type} - Original: ${items.length}, Unique: ${unique.length}`);
    return unique;
  };
  const [totalResults, setTotalResults] = useState<number>(0);
  const [currentPage, setCurrentPage] = useState<number>(0);
  const [hasMore, setHasMore] = useState<boolean>(true);
  const [searchTimeout, setSearchTimeout] = useState<NodeJS.Timeout | null>(null);

  // Fetch available genres from radio-browser API
  const fetchGenres = async () => {
    try {
      const response = await fetch('https://de2.api.radio-browser.info/json/tags', {
        headers: { 'User-Agent': 'Studio4RadioBuilder/1.0' }
      });
      if (response.ok) {
        const genres = await response.json();
        const sortedGenres = genres
          .filter((g: any) => g.stationcount > 10) // Only genres with decent station count
          .sort((a: any, b: any) => b.stationcount - a.stationcount)
          .slice(0, 50) // Top 50 genres
          .map((g: any) => g.name);
        
        // Remove duplicates by converting to Set and back to array
        const uniqueGenres = ensureUnique(sortedGenres, 'Genres');
        setAvailableGenres(uniqueGenres);
        AVAILABLE_GENRES = uniqueGenres;
      }
    } catch (error) {
      console.error('Error fetching genres:', error);
    }
  };

  // Fetch available countries from radio-browser API
  const fetchCountries = async () => {
    try {
      const response = await fetch('https://de2.api.radio-browser.info/json/countries', {
        headers: { 'User-Agent': 'Studio4RadioBuilder/1.0' }
      });
      if (response.ok) {
        const countries = await response.json();
        const sortedCountries = countries
          .filter((c: any) => c.stationcount > 5) // Only countries with stations
          .sort((a: any, b: any) => b.stationcount - a.stationcount)
          .map((c: any) => c.name);
        
        // Remove duplicates by converting to Set and back to array
        const uniqueCountries = ensureUnique(sortedCountries, 'Countries');
        setAvailableCountries(uniqueCountries);
        AVAILABLE_COUNTRIES = uniqueCountries;
      }
    } catch (error) {
      console.error('Error fetching countries:', error);
    }
  };

  // Fetch available languages from radio-browser API
  const fetchLanguages = async () => {
    try {
      const response = await fetch('https://de2.api.radio-browser.info/json/languages', {
        headers: { 'User-Agent': 'Studio4RadioBuilder/1.0' }
      });
      if (response.ok) {
        const languages = await response.json();
        const sortedLanguages = languages
          .filter((l: any) => l.stationcount > 10) // Only languages with decent station count
          .sort((a: any, b: any) => b.stationcount - a.stationcount)
          .slice(0, 30) // Top 30 languages
          .map((l: any) => l.name);
        
        // Remove duplicates by converting to Set and back to array
        const uniqueLanguages = ensureUnique(sortedLanguages, 'Languages');
        setAvailableLanguages(uniqueLanguages);
      }
    } catch (error) {
      console.error('Error fetching languages:', error);
    }
  };

  // Fetch stations from radio-browser API with NO FALLBACK MOCK DATA
  const fetchStations = async (loadMore: boolean = false) => {
    setLoading(true);
    try {
      const baseUrl = 'https://de2.api.radio-browser.info/json/stations/search';
      const queryParams = new URLSearchParams();
      
      // Add search parameters
      if (searchTerm.trim()) {
        queryParams.append('name', searchTerm.trim());
      }
      if (selectedGenre && selectedGenre !== 'all') {
        queryParams.append('tag', selectedGenre);
      }
      if (selectedCountry && selectedCountry !== 'all') {
        queryParams.append('country', selectedCountry);
      }
      if (selectedLanguage && selectedLanguage !== 'all') {
        queryParams.append('language', selectedLanguage);
      }
      if (minBitrate > 0) {
        queryParams.append('bitrateMin', minBitrate.toString());
      }
      
      // Pagination and ordering
      const limit = 24; // Show 24 stations (3 columns x 8 rows)
      const offset = loadMore ? (currentPage + 1) * limit : 0;
      
      queryParams.append('limit', limit.toString());
      queryParams.append('offset', offset.toString());
      queryParams.append('order', 'clickcount');
      queryParams.append('reverse', 'true');
      queryParams.append('hidebroken', 'true');
      
      const url = `${baseUrl}?${queryParams.toString()}`;
      
      const response = await fetch(url, {
        headers: {
          'User-Agent': 'Studio4RadioBuilder/1.0'
        }
      });
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      
      const data = await response.json();
      
      // Validate and filter stations
      const validStations = data.filter((station: any) => 
        station.url && 
        station.name && 
        station.stationuuid &&
        station.url.startsWith('http') &&
        station.bitrate > 0
      );

      if (loadMore) {
        setStations(prev => [...prev, ...validStations]);
        setCurrentPage(prev => prev + 1);
      } else {
        setStations(validStations);
        setCurrentPage(0);
      }
      
      setHasMore(validStations.length === limit);
      setTotalResults(validStations.length + offset);
      
      if (validStations.length === 0 && !loadMore) {
        toast.info('No stations found with current filters. Try adjusting your search criteria.');
      }
      
    } catch (error) {
      console.error('Error fetching stations:', error);
      toast.error(`Failed to load radio stations: ${error instanceof Error ? error.message : 'Unknown error'}`);
      
      if (!loadMore) {
        setStations([]);
        setTotalResults(0);
        setHasMore(false);
      }
    } finally {
      setLoading(false);
      setInitialLoading(false);
    }
  };

  // Initialize data on mount
  useEffect(() => {
    const initializeData = async () => {
      setInitialLoading(true);
      // Load filter options first
      await Promise.all([
        fetchGenres(),
        fetchCountries(),
        fetchLanguages()
      ]);
      // Then load popular stations
      await fetchStations();
    };
    
    initializeData();
  }, []);

  // Real-time search with debouncing
  useEffect(() => {
    if (searchTimeout) {
      clearTimeout(searchTimeout);
    }

    const timeout = setTimeout(() => {
      if (!initialLoading) {
        fetchStations();
      }
    }, 500); // 500ms debounce

    setSearchTimeout(timeout);

    return () => {
      if (timeout) clearTimeout(timeout);
    };
  }, [searchTerm, selectedGenre, selectedCountry, selectedLanguage, minBitrate]);

  // Cleanup audio on unmount
  useEffect(() => {
    return () => {
      if (currentAudio) {
        currentAudio.pause();
        currentAudio.currentTime = 0;
      }
      if (searchTimeout) {
        clearTimeout(searchTimeout);
      }
    };
  }, [currentAudio, searchTimeout]);

  // Manual search handler (for search button)
  const handleSearch = () => {
    setCurrentPage(0);
    fetchStations();
  };

  // Load more stations
  const handleLoadMore = () => {
    if (!loading && hasMore) {
      fetchStations(true);
    }
  };

  // Reset filters
  const handleResetFilters = () => {
    setSearchTerm('');
    setSelectedGenre('all');
    setSelectedCountry('all');
    setSelectedLanguage('all');
    setMinBitrate(0);
    setCurrentPage(0);
  };

  // Play/pause station preview with real streaming
  const togglePlayStation = (station: RadioStation) => {
    if (playingStation === station.stationuuid) {
      // Stop current playback
      if (currentAudio) {
        currentAudio.pause();
        currentAudio.currentTime = 0;
        setCurrentAudio(null);
      }
      setPlayingStation(null);
      toast.info(`Stopped ${station.name}`);
    } else {
      // Stop any currently playing audio
      if (currentAudio) {
        currentAudio.pause();
        currentAudio.currentTime = 0;
      }
      
      // Create new audio element with the actual station stream
      const audio = new Audio();
      
      // Set up event listeners before setting src
      audio.addEventListener('loadstart', () => {
        setAudioStatus(prev => ({ ...prev, [station.stationuuid]: 'loading' }));
        toast.info(`Loading ${station.name}...`);
      });
      
      audio.addEventListener('canplay', () => {
        setAudioStatus(prev => ({ ...prev, [station.stationuuid]: 'playing' }));
        toast.success(`Now playing: ${station.name}`);
      });
      
      audio.addEventListener('error', (e) => {
        console.error('Audio error:', e);
        setAudioStatus(prev => ({ ...prev, [station.stationuuid]: 'error' }));
        toast.error(`Unable to play ${station.name}. Stream may be unavailable.`);
        setPlayingStation(null);
        setCurrentAudio(null);
      });
      
      audio.addEventListener('stalled', () => {
        toast.warning(`Buffering ${station.name}...`);
      });
      
      // Listen for metadata updates (if supported by the stream)
      audio.addEventListener('loadedmetadata', () => {
        // Some streams provide metadata
        if (audio.duration) {
          console.log('Stream metadata loaded for:', station.name);
        }
      });
      
      // Configure audio settings for streaming
      audio.crossOrigin = 'anonymous';
      audio.preload = 'none';
      audio.volume = 0.7; // Set reasonable default volume
      
      // Set the station URL
      audio.src = station.url;
      
      // Attempt to play
      const playPromise = audio.play();
      
      if (playPromise !== undefined) {
        playPromise
          .then(() => {
            setCurrentAudio(audio);
            setPlayingStation(station.stationuuid);
          })
          .catch((error) => {
            console.error('Play failed:', error);
            toast.error(`Unable to play ${station.name}. Try another station.`);
            setPlayingStation(null);
            setCurrentAudio(null);
          });
      }
    }
  };

  const isSelected = (stationId: string) => {
    return selectedStations.some(s => s.stationuuid === stationId);
  };

  return (
    <div className="space-y-6">
      {/* Search and Filters */}
      <div className="space-y-4">
        {/* Primary Search Row */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
            <Input
              placeholder="Search station names..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
              className="pl-10"
            />
          </div>
          
          <Select value={selectedGenre} onValueChange={setSelectedGenre}>
            <SelectTrigger>
              <SelectValue placeholder="Select genre" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Genres</SelectItem>
              {ensureUnique(availableGenres, 'GenresRender').map((genre, index) => (
                <SelectItem key={`genre-${index}-${genre}`} value={genre}>
                  {genre.charAt(0).toUpperCase() + genre.slice(1)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          
          <Select value={selectedCountry} onValueChange={setSelectedCountry}>
            <SelectTrigger>
              <SelectValue placeholder="Select country" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Countries</SelectItem>
              {ensureUnique(availableCountries, 'CountriesRender').map((country, index) => (
                <SelectItem key={`country-${index}-${country}`} value={country}>
                  {country}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          
          <div className="flex gap-2">
            <Button onClick={handleSearch} disabled={loading} variant="default">
              {loading ? 'Searching...' : 'Search'}
            </Button>
            <Button onClick={handleResetFilters} variant="outline" size="icon">
              <span className="text-xs">Reset</span>
            </Button>
          </div>
        </div>

        {/* Advanced Filters Row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 bg-muted/30 rounded-lg">
          <Select value={selectedLanguage} onValueChange={setSelectedLanguage}>
            <SelectTrigger>
              <SelectValue placeholder="Select language" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Languages</SelectItem>
              {ensureUnique(availableLanguages, 'LanguagesRender').map((language, index) => (
                <SelectItem key={`language-${index}-${language}`} value={language}>
                  {language.charAt(0).toUpperCase() + language.slice(1)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <div className="space-y-2">
            <label className="text-sm font-medium">Min Bitrate: {minBitrate} kbps</label>
            <input
              type="range"
              min="0"
              max="320"
              step="32"
              value={minBitrate}
              onChange={(e) => setMinBitrate(Number(e.target.value))}
              className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer dark:bg-gray-700"
            />
          </div>

          <div className="flex items-center justify-between text-sm text-muted-foreground">
            <span>Results: {totalResults}+</span>
            {stations.length > 0 && (
              <span>Showing: {stations.length}</span>
            )}
          </div>
        </div>
      </div>

      {/* Currently Playing Banner */}
      {playingStation && (
        <div className="flex items-center justify-between p-4 bg-gradient-to-r from-green-50 to-blue-50 dark:from-green-950/30 dark:to-blue-950/30 rounded-lg border border-green-200 dark:border-green-800">
          <div className="flex items-center gap-3">
            <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
            <div>
              <div className="font-medium text-green-700 dark:text-green-300">
                🔴 Live Preview: {stations.find(s => s.stationuuid === playingStation)?.name}
              </div>
              <div className="text-sm text-green-600 dark:text-green-400">
                Real-time audio streaming • {stations.find(s => s.stationuuid === playingStation)?.bitrate} kbps
              </div>
            </div>
          </div>
          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              if (currentAudio) {
                currentAudio.pause();
                currentAudio.currentTime = 0;
                setCurrentAudio(null);
              }
              setPlayingStation(null);
              setAudioStatus(prev => ({ ...prev, [playingStation]: 'stopped' }));
            }}
            className="border-green-300 text-green-700 hover:bg-green-100 dark:border-green-700 dark:text-green-300"
          >
            <Pause className="w-3 h-3 mr-1" />
            Stop
          </Button>
        </div>
      )}

      {/* Selected Stations Counter */}
      {selectedStations.length > 0 && (
        <div className="flex items-center gap-2 p-4 bg-primary/10 rounded-lg">
          <Heart className="w-5 h-5 text-primary" />
          <span className="font-medium">
            {selectedStations.length} station{selectedStations.length !== 1 ? 's' : ''} selected
          </span>
        </div>
      )}

      {/* Stations Grid */}
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {(initialLoading || loading) && stations.length === 0 ? (
            Array.from({ length: 6 }).map((_, i) => (
              <Card key={i} className="animate-pulse">
                <CardHeader className="pb-4">
                  <div className="h-4 bg-muted rounded w-3/4"></div>
                  <div className="h-3 bg-muted rounded w-1/2"></div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="h-3 bg-muted rounded"></div>
                    <div className="h-3 bg-muted rounded w-2/3"></div>
                  </div>
                </CardContent>
              </Card>
            ))
          ) : stations.length === 0 ? (
            <div className="col-span-full text-center py-12">
              <Radio className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-medium mb-2">No stations found</h3>
              <p className="text-muted-foreground">
                {searchTerm || selectedGenre !== 'all' || selectedCountry !== 'all' || selectedLanguage !== 'all' || minBitrate > 0
                  ? 'Try adjusting your search criteria to find more stations.'
                  : 'Unable to load stations. Please check your internet connection and try again.'}
              </p>
            </div>
          ) : (
          stations.map((station) => (
            <Card key={station.stationuuid} className="hover:shadow-lg transition-shadow">
              <CardHeader className="pb-4">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <CardTitle className="text-base line-clamp-2">{station.name}</CardTitle>
                    <div className="flex items-center gap-2 mt-2">
                      <Globe className="w-3 h-3 text-muted-foreground" />
                      <span className="text-sm text-muted-foreground">{station.country}</span>
                    </div>
                  </div>
                  {station.favicon && (
                    <img
                      src={station.favicon}
                      alt=""
                      className="w-8 h-8 rounded"
                      onError={(e) => {
                        e.currentTarget.style.display = 'none';
                      }}
                    />
                  )}
                </div>
              </CardHeader>
              
              <CardContent className="space-y-3">
                {/* Tags */}
                {station.tags && (
                  <div className="flex flex-wrap gap-1">
                    {station.tags.split(',').slice(0, 3).map((tag, index) => (
                      <Badge key={index} variant="secondary" className="text-xs">
                        {tag.trim()}
                      </Badge>
                    ))}
                  </div>
                )}
                
                {/* Extended Stats */}
                <div className="space-y-2 text-xs text-muted-foreground">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1">
                      <Signal className="w-3 h-3" />
                      {station.bitrate} kbps • {station.codec}
                    </div>
                    <div className="flex items-center gap-1">
                      <Heart className="w-3 h-3" />
                      {station.votes}
                    </div>
                  </div>
                  
                  {station.language && (
                    <div className="flex items-center justify-between">
                      <span>Language: {station.language}</span>
                      <span>Clicks: {station.clickcount?.toLocaleString() || 0}</span>
                    </div>
                  )}
                  
                  {station.state && (
                    <div className="text-xs opacity-75">
                      📍 {station.state}, {station.country}
                    </div>
                  )}
                </div>
                
                {/* Live Status Indicator */}
                {audioStatus[station.stationuuid] && (
                  <div className="flex items-center gap-2 text-xs">
                    {audioStatus[station.stationuuid] === 'loading' && (
                      <>
                        <div className="w-2 h-2 bg-yellow-500 rounded-full animate-pulse"></div>
                        <span className="text-yellow-600">Loading...</span>
                      </>
                    )}
                    {audioStatus[station.stationuuid] === 'playing' && (
                      <>
                        <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                        <span className="text-green-600">🔴 Live Preview</span>
                        <Volume2 className="w-3 h-3 text-green-600" />
                      </>
                    )}
                    {audioStatus[station.stationuuid] === 'error' && (
                      <>
                        <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                        <span className="text-red-600">Stream Unavailable</span>
                        <WifiOff className="w-3 h-3 text-red-600" />
                      </>
                    )}
                  </div>
                )}
                
                {/* Actions */}
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant={playingStation === station.stationuuid ? "default" : "outline"}
                    onClick={() => togglePlayStation(station)}
                    className="flex-1"
                    disabled={audioStatus[station.stationuuid] === 'loading'}
                  >
                    {audioStatus[station.stationuuid] === 'loading' ? (
                      <>
                        <div className="w-3 h-3 mr-1 border border-current border-t-transparent rounded-full animate-spin"></div>
                        Loading
                      </>
                    ) : playingStation === station.stationuuid ? (
                      <>
                        <Pause className="w-3 h-3 mr-1" />
                        Stop
                      </>
                    ) : (
                      <>
                        <Play className="w-3 h-3 mr-1" />
                        Preview
                      </>
                    )}
                  </Button>
                  
                  {isSelected(station.stationuuid) ? (
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => onRemoveStation(station.stationuuid)}
                    >
                      <Minus className="w-3 h-3" />
                    </Button>
                  ) : (
                    <Button
                      size="sm"
                      onClick={() => {
                        onSelectStation(station);
                        toast.success('Station added to selection');
                      }}
                    >
                      <Plus className="w-3 h-3" />
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ))
          )}
        </div>

        {/* Load More Button */}
        {hasMore && stations.length > 0 && (
          <div className="text-center">
            <Button 
              onClick={handleLoadMore} 
              disabled={loading}
              variant="outline"
              size="lg"
              className="min-w-[200px]"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 mr-2 border border-current border-t-transparent rounded-full animate-spin"></div>
                  Loading more...
                </>
              ) : (
                <>
                  Load More Stations
                  <span className="ml-2 text-xs">({stations.length}+ loaded)</span>
                </>
              )}
            </Button>
          </div>
        )}

        {/* End of Results */}
        {!hasMore && stations.length > 0 && (
          <div className="text-center py-4 text-sm text-muted-foreground">
            🎯 You've reached the end of results for your current filters
          </div>
        )}
      </div>
    </div>
  );
}