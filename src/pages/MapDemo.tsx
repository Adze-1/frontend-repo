import { useState } from 'react';
import {
  Box,
  Typography,
  Paper,
  Stack,
  Button,
  TextField,
  Grid,
  Card,
  CardContent,
  Divider,
  IconButton,
  Tooltip,
} from '@mui/material';
import {
  Add as AddIcon,
  Delete as DeleteIcon,
  LocationOn as LocationIcon,
  Map as MapIcon,
  Info as InfoIcon,
} from '@mui/icons-material';
import Map from '../components/common/Map';
import type { MapMarker, MapPolygon } from '../components/common/Map';
import {
  calculatePolygonArea,
  formatCoordinates,
  getPolygonCenter,
  geocodeAddress,
  reverseGeocode,
} from '../utils/mapUtils';

const MapDemo = () => {
  // Default center: Philippines (for DLMAS)
  const [center, setCenter] = useState<[number, number]>([121.0244, 14.5547]);
  const [zoom, setZoom] = useState(12);
  const [markers, setMarkers] = useState<MapMarker[]>([
    {
      id: '1',
      coordinates: [121.0244, 14.5547],
      label: 'City Hall',
      color: '#4682b4',
    },
  ]);
  const [polygons, setPolygons] = useState<MapPolygon[]>([
    {
      id: '1',
      coordinates: [
        [
          [121.02, 14.55],
          [121.03, 14.55],
          [121.03, 14.56],
          [121.02, 14.56],
          [121.02, 14.55],
        ],
      ],
      label: 'Land Parcel #1',
      fillColor: 'rgba(46, 125, 50, 0.3)',
      strokeColor: '#2e7d32',
    },
  ]);
  const [clickedCoords, setClickedCoords] = useState<[number, number] | null>(null);
  const [address, setAddress] = useState('');
  const [searchAddress, setSearchAddress] = useState('');
  const [selectedInfo, setSelectedInfo] = useState<string>('');

  const handleMapClick = async (coordinates: [number, number]) => {
    setClickedCoords(coordinates);
    const addr = await reverseGeocode(coordinates);
    if (addr) {
      setAddress(addr);
    }
  };

  const handleAddMarker = () => {
    if (clickedCoords) {
      const newMarker: MapMarker = {
        id: `marker-${Date.now()}`,
        coordinates: clickedCoords,
        label: `Marker ${markers.length + 1}`,
        color: '#d32f2f',
        onClick: () => {
          setSelectedInfo(
            `Marker: ${formatCoordinates(clickedCoords)}\nAddress: ${address || 'Unknown'}`
          );
        },
      };
      setMarkers([...markers, newMarker]);
      setClickedCoords(null);
    }
  };

  const handleAddPolygon = () => {
    if (clickedCoords) {
      // Create a small square polygon around the clicked point
      const [lon, lat] = clickedCoords;
      const offset = 0.005;
      const newPolygon: MapPolygon = {
        id: `polygon-${Date.now()}`,
        coordinates: [
          [
            [lon - offset, lat - offset],
            [lon + offset, lat - offset],
            [lon + offset, lat + offset],
            [lon - offset, lat + offset],
            [lon - offset, lat - offset],
          ],
        ],
        label: `Parcel ${polygons.length + 1}`,
        fillColor: 'rgba(237, 108, 2, 0.3)',
        strokeColor: '#ed6c02',
        onClick: () => {
          const area = calculatePolygonArea(newPolygon.coordinates[0]);
          const centerCoords = getPolygonCenter(newPolygon.coordinates[0]);
          setSelectedInfo(
            `Land Parcel: ${newPolygon.label}\nArea: ${area.toFixed(4)} km²\nCenter: ${formatCoordinates(centerCoords)}`
          );
        },
      };
      setPolygons([...polygons, newPolygon]);
      setClickedCoords(null);
    }
  };

  const handleRemoveMarker = (id: string) => {
    setMarkers(markers.filter((m) => m.id !== id));
  };

  const handleRemovePolygon = (id: string) => {
    setPolygons(polygons.filter((p) => p.id !== id));
  };

  const handleSearchAddress = async () => {
    if (searchAddress) {
      const coords = await geocodeAddress(searchAddress);
      if (coords) {
        setCenter(coords);
        setZoom(15);
        const newMarker: MapMarker = {
          id: `search-${Date.now()}`,
          coordinates: coords,
          label: searchAddress,
          color: '#0288d1',
        };
        setMarkers([...markers, newMarker]);
        setSearchAddress('');
      } else {
        alert('Address not found');
      }
    }
  };

  const calculateTotalArea = () => {
    return polygons.reduce((total, polygon) => {
      return total + calculatePolygonArea(polygon.coordinates[0]);
    }, 0);
  };

  return (
    <Box>
      <Stack spacing={3}>
        {/* Header */}
        <Box>
          <Typography variant="h4" gutterBottom sx={{ fontWeight: 600 }}>
            Interactive Map - OpenLayers Integration
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Demonstration of OpenLayers integration for land management. Click on the map to add markers or land parcels.
          </Typography>
        </Box>

        {/* Search Section */}
        <Paper sx={{ p: { xs: 2, sm: 3 } }}>
          <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <LocationIcon color="primary" />
            Search Location
          </Typography>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ mt: 2 }}>
            <TextField
              fullWidth
              placeholder="Enter address or location name"
              value={searchAddress}
              onChange={(e) => setSearchAddress(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSearchAddress()}
            />
            <Button
              variant="contained"
              onClick={handleSearchAddress}
              sx={{ minWidth: 120 }}
            >
              Search
            </Button>
          </Stack>
        </Paper>

        {/* Map and Controls */}
        <Grid container spacing={3}>
          <Grid size={{ xs: 12, lg: 8 }}>
            <Paper sx={{ p: { xs: 1, sm: 2 } }}>
              <Box sx={{ height: { xs: 400, sm: 500, md: 600 } }}>
                <Map
                  center={center}
                  zoom={zoom}
                  height="100%"
                  markers={markers}
                  polygons={polygons}
                  onMapClick={handleMapClick}
                />
              </Box>
              
              {/* Clicked Coordinates Info */}
              {clickedCoords && (
                <Paper
                  sx={{
                    mt: 2,
                    p: { xs: 1.5, sm: 2 },
                    bgcolor: 'primary.light',
                    color: 'primary.contrastText',
                  }}
                >
                  <Typography variant="subtitle2" gutterBottom>
                    Clicked Location
                  </Typography>
                  <Typography variant="body2" sx={{ mb: 1, fontSize: { xs: '0.8rem', sm: '0.875rem' } }}>
                    Coordinates: {formatCoordinates(clickedCoords)}
                  </Typography>
                  {address && (
                    <Typography variant="body2" sx={{ mb: 2, fontSize: { xs: '0.8rem', sm: '0.875rem' } }}>
                      Address: {address}
                    </Typography>
                  )}
                  <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1}>
                    <Button
                      size="small"
                      variant="contained"
                      color="secondary"
                      startIcon={<AddIcon />}
                      onClick={handleAddMarker}
                    >
                      Add Marker
                    </Button>
                    <Button
                      size="small"
                      variant="contained"
                      color="secondary"
                      startIcon={<AddIcon />}
                      onClick={handleAddPolygon}
                    >
                      Add Land Parcel
                    </Button>
                  </Stack>
                </Paper>
              )}
            </Paper>
          </Grid>

          <Grid size={{ xs: 12, lg: 4 }}>
            <Stack spacing={2}>
              {/* Statistics */}
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <InfoIcon color="primary" />
                    Statistics
                  </Typography>
                  <Divider sx={{ my: 2 }} />
                  <Stack spacing={2}>
                    <Box>
                      <Typography variant="body2" color="text.secondary">
                        Total Markers
                      </Typography>
                      <Typography variant="h5" color="primary">
                        {markers.length}
                      </Typography>
                    </Box>
                    <Box>
                      <Typography variant="body2" color="text.secondary">
                        Total Land Parcels
                      </Typography>
                      <Typography variant="h5" color="success.main">
                        {polygons.length}
                      </Typography>
                    </Box>
                    <Box>
                      <Typography variant="body2" color="text.secondary">
                        Total Area
                      </Typography>
                      <Typography variant="h5" color="warning.main">
                        {calculateTotalArea().toFixed(4)} km²
                      </Typography>
                    </Box>
                  </Stack>
                </CardContent>
              </Card>

              {/* Selected Info */}
              {selectedInfo && (
                <Card>
                  <CardContent>
                    <Typography variant="h6" gutterBottom>
                      Selected Item Info
                    </Typography>
                    <Divider sx={{ my: 2 }} />
                    <Typography
                      variant="body2"
                      sx={{ whiteSpace: 'pre-line' }}
                    >
                      {selectedInfo}
                    </Typography>
                  </CardContent>
                </Card>
              )}

              {/* Markers List */}
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <LocationIcon color="primary" />
                    Markers ({markers.length})
                  </Typography>
                  <Divider sx={{ my: 2 }} />
                  <Stack spacing={1}>
                    {markers.length === 0 ? (
                      <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center', py: 2 }}>
                        No markers added yet
                      </Typography>
                    ) : (
                      markers.map((marker) => (
                        <Paper
                          key={marker.id}
                          variant="outlined"
                          sx={{ p: 1.5, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}
                        >
                          <Box>
                            <Typography variant="body2" sx={{ fontWeight: 500 }}>
                              {marker.label}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              {formatCoordinates(marker.coordinates)}
                            </Typography>
                          </Box>
                          <Tooltip title="Remove">
                            <IconButton
                              size="small"
                              onClick={() => handleRemoveMarker(marker.id)}
                              color="error"
                            >
                              <DeleteIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        </Paper>
                      ))
                    )}
                  </Stack>
                </CardContent>
              </Card>

              {/* Polygons List */}
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <MapIcon color="success" />
                    Land Parcels ({polygons.length})
                  </Typography>
                  <Divider sx={{ my: 2 }} />
                  <Stack spacing={1}>
                    {polygons.length === 0 ? (
                      <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center', py: 2 }}>
                        No land parcels added yet
                      </Typography>
                    ) : (
                      polygons.map((polygon) => {
                        const area = calculatePolygonArea(polygon.coordinates[0]);
                        return (
                          <Paper
                            key={polygon.id}
                            variant="outlined"
                            sx={{ p: 1.5, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}
                          >
                            <Box>
                              <Typography variant="body2" sx={{ fontWeight: 500 }}>
                                {polygon.label}
                              </Typography>
                              <Typography variant="caption" color="text.secondary">
                                Area: {area.toFixed(4)} km²
                              </Typography>
                            </Box>
                            <Tooltip title="Remove">
                              <IconButton
                                size="small"
                                onClick={() => handleRemovePolygon(polygon.id)}
                                color="error"
                              >
                                <DeleteIcon fontSize="small" />
                              </IconButton>
                            </Tooltip>
                          </Paper>
                        );
                      })
                    )}
                  </Stack>
                </CardContent>
              </Card>
            </Stack>
          </Grid>
        </Grid>
      </Stack>
    </Box>
  );
};

export default MapDemo;