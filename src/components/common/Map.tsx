import { useEffect, useRef, useState } from 'react';
import { Map as OLMap, View } from 'ol';
import TileLayer from 'ol/layer/Tile';
import OSM from 'ol/source/OSM';
import { fromLonLat, toLonLat } from 'ol/proj';
import { defaults as defaultControls, Attribution } from 'ol/control';
import VectorLayer from 'ol/layer/Vector';
import VectorSource from 'ol/source/Vector';
import { Feature } from 'ol';
import { Point, Polygon } from 'ol/geom';
import { Style, Icon, Fill, Stroke, Text } from 'ol/style';
import { Box, Paper, IconButton, Tooltip, Stack } from '@mui/material';
import { 
  MyLocation as MyLocationIcon,
  ZoomIn as ZoomInIcon,
  ZoomOut as ZoomOutIcon,
} from '@mui/icons-material';

export interface MapMarker {
  id: string;
  coordinates: [number, number]; // [longitude, latitude]
  label?: string;
  color?: string;
  onClick?: () => void;
}

export interface MapPolygon {
  id: string;
  coordinates: [number, number][][]; // Array of [longitude, latitude] pairs
  label?: string;
  fillColor?: string;
  strokeColor?: string;
  onClick?: () => void;
}

export interface MapProps {
  center?: [number, number]; // [longitude, latitude]
  zoom?: number;
  height?: string | number | Record<string, string | number>;
  width?: string | number | Record<string, string | number>;
  markers?: MapMarker[];
  polygons?: MapPolygon[];
  onMapClick?: (coordinates: [number, number]) => void;
}

const Map: React.FC<MapProps> = ({
  center = [0, 0],
  zoom = 12,
  height = 500,
  width = '100%',
  markers = [],
  polygons = [],
  onMapClick,
}) => {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<OLMap | null>(null);
  const markerLayerRef = useRef<VectorLayer<VectorSource> | null>(null);
  const polygonLayerRef = useRef<VectorLayer<VectorSource> | null>(null);
  const [isMapReady, setIsMapReady] = useState(false);

  // Initialize map
  useEffect(() => {
    if (!mapRef.current || mapInstanceRef.current) return;

    // Create marker layer
    const markerSource = new VectorSource();
    const markerLayer = new VectorLayer({
      source: markerSource,
      style: new Style({
        image: new Icon({
          anchor: [0.5, 1],
          src: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="24" height="36" viewBox="0 0 24 36"><path fill="%234682b4" d="M12 0C7.58 0 4 3.58 4 8c0 5.25 8 16 8 16s8-10.75 8-16c0-4.42-3.58-8-8-8zm0 11c-1.66 0-3-1.34-3-3s1.34-3 3-3 3 1.34 3 3-1.34 3-3 3z"/></svg>',
          scale: 1,
        }),
      }),
    });
    markerLayerRef.current = markerLayer;

    // Create polygon layer
    const polygonSource = new VectorSource();
    const polygonLayer = new VectorLayer({
      source: polygonSource,
    });
    polygonLayerRef.current = polygonLayer;

    // Create map
    const map = new OLMap({
      target: mapRef.current,
      layers: [
        new TileLayer({
          source: new OSM(),
        }),
        polygonLayer,
        markerLayer,
      ],
      view: new View({
        center: fromLonLat(center),
        zoom: zoom,
      }),
      controls: defaultControls({
        attribution: false,
        zoom: false,
      }).extend([
        new Attribution({
          collapsible: false,
        }),
      ]),
    });

    // Add click handler
    if (onMapClick) {
      map.on('click', (event) => {
        const coordinates = toLonLat(event.coordinate) as [number, number];
        onMapClick(coordinates);
      });
    }

    mapInstanceRef.current = map;
    setIsMapReady(true);

    return () => {
      map.setTarget(undefined);
      mapInstanceRef.current = null;
    };
  }, []);

  // Update center when prop changes
  useEffect(() => {
    if (mapInstanceRef.current) {
      const view = mapInstanceRef.current.getView();
      view.setCenter(fromLonLat(center));
    }
  }, [center]);

  // Update zoom when prop changes
  useEffect(() => {
    if (mapInstanceRef.current) {
      const view = mapInstanceRef.current.getView();
      view.setZoom(zoom);
    }
  }, [zoom]);

  // Update markers
  useEffect(() => {
    if (!isMapReady || !markerLayerRef.current) return;

    const source = markerLayerRef.current.getSource();
    if (!source) return;

    source.clear();

    markers.forEach((marker) => {
      const feature = new Feature({
        geometry: new Point(fromLonLat(marker.coordinates)),
        id: marker.id,
        label: marker.label,
      });

      if (marker.color) {
        feature.setStyle(
          new Style({
            image: new Icon({
              anchor: [0.5, 1],
              src: `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="24" height="36" viewBox="0 0 24 36"><path fill="${marker.color}" d="M12 0C7.58 0 4 3.58 4 8c0 5.25 8 16 8 16s8-10.75 8-16c0-4.42-3.58-8-8-8zm0 11c-1.66 0-3-1.34-3-3s1.34-3 3-3 3 1.34 3 3-1.34 3-3 3z"/></svg>`,
              scale: 1,
            }),
            text: marker.label
              ? new Text({
                  text: marker.label,
                  offsetY: -40,
                  fill: new Fill({ color: '#000' }),
                  stroke: new Stroke({ color: '#fff', width: 3 }),
                  font: 'bold 12px Inter',
                })
              : undefined,
          })
        );
      }

      source.addFeature(feature);
    });

    // Add click handlers for markers
    if (mapInstanceRef.current) {
      mapInstanceRef.current.on('click', (event) => {
        mapInstanceRef.current?.forEachFeatureAtPixel(event.pixel, (feature) => {
          const markerId = feature.get('id');
          const marker = markers.find((m) => m.id === markerId);
          if (marker?.onClick) {
            marker.onClick();
          }
        });
      });
    }
  }, [markers, isMapReady]);

  // Update polygons
  useEffect(() => {
    if (!isMapReady || !polygonLayerRef.current) return;

    const source = polygonLayerRef.current.getSource();
    if (!source) return;

    source.clear();

    polygons.forEach((polygon) => {
      const coordinates = polygon.coordinates.map((ring) =>
        ring.map((coord) => fromLonLat(coord))
      );

      const feature = new Feature({
        geometry: new Polygon(coordinates),
        id: polygon.id,
        label: polygon.label,
      });

      feature.setStyle(
        new Style({
          fill: new Fill({
            color: polygon.fillColor || 'rgba(70, 130, 180, 0.3)',
          }),
          stroke: new Stroke({
            color: polygon.strokeColor || '#4682b4',
            width: 2,
          }),
          text: polygon.label
            ? new Text({
                text: polygon.label,
                fill: new Fill({ color: '#000' }),
                stroke: new Stroke({ color: '#fff', width: 3 }),
                font: 'bold 14px Inter',
              })
            : undefined,
        })
      );

      source.addFeature(feature);
    });

    // Add click handlers for polygons
    if (mapInstanceRef.current) {
      mapInstanceRef.current.on('click', (event) => {
        mapInstanceRef.current?.forEachFeatureAtPixel(event.pixel, (feature) => {
          const polygonId = feature.get('id');
          const polygon = polygons.find((p) => p.id === polygonId);
          if (polygon?.onClick) {
            polygon.onClick();
          }
        });
      });
    }
  }, [polygons, isMapReady]);

  // Zoom controls
  const handleZoomIn = () => {
    if (mapInstanceRef.current) {
      const view = mapInstanceRef.current.getView();
      const currentZoom = view.getZoom();
      if (currentZoom !== undefined) {
        view.animate({ zoom: currentZoom + 1, duration: 250 });
      }
    }
  };

  const handleZoomOut = () => {
    if (mapInstanceRef.current) {
      const view = mapInstanceRef.current.getView();
      const currentZoom = view.getZoom();
      if (currentZoom !== undefined) {
        view.animate({ zoom: currentZoom - 1, duration: 250 });
      }
    }
  };

  const handleRecenter = () => {
    if (mapInstanceRef.current) {
      const view = mapInstanceRef.current.getView();
      view.animate({
        center: fromLonLat(center),
        zoom: zoom,
        duration: 500,
      });
    }
  };

  return (
    <Box sx={{ position: 'relative', width, height: typeof height === 'object' ? height : { xs: height, sm: height } }}>
      <Paper
        ref={mapRef}
        sx={{
          width: '100%',
          height: '100%',
          overflow: 'hidden',
          '& .ol-attribution': {
            fontSize: '10px',
            bottom: '4px',
            right: '4px',
          },
          '& .ol-control': {
            background: 'transparent',
            padding: 0,
          },
        }}
      />
      
      {/* Custom controls */}
      <Stack
        spacing={1}
        sx={{
          position: 'absolute',
          top: 16,
          right: 16,
          zIndex: 1000,
        }}
      >
        <Tooltip title="Zoom In" placement="left">
          <Paper elevation={2}>
            <IconButton onClick={handleZoomIn} size="small">
              <ZoomInIcon />
            </IconButton>
          </Paper>
        </Tooltip>
        
        <Tooltip title="Zoom Out" placement="left">
          <Paper elevation={2}>
            <IconButton onClick={handleZoomOut} size="small">
              <ZoomOutIcon />
            </IconButton>
          </Paper>
        </Tooltip>
        
        <Tooltip title="Reset View" placement="left">
          <Paper elevation={2}>
            <IconButton onClick={handleRecenter} size="small">
              <MyLocationIcon />
            </IconButton>
          </Paper>
        </Tooltip>
      </Stack>
    </Box>
  );
};

export default Map;