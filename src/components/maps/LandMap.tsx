import { useEffect, useRef } from 'react';
import { Box, Typography } from '@mui/material';
import 'ol/ol.css';
import Map from 'ol/Map';
import View from 'ol/View';
import TileLayer from 'ol/layer/Tile';
import OSM from 'ol/source/OSM';
import VectorLayer from 'ol/layer/Vector';
import VectorSource from 'ol/source/Vector';
import GeoJSON from 'ol/format/GeoJSON';
import { fromLonLat } from 'ol/proj';
import { Fill, Stroke, Style } from 'ol/style';

interface LandMapProps {
  geoJsonData?: unknown;
  center?: [number, number];
  zoom?: number;
}

export default function LandMap({ geoJsonData, center = [11.5, 3.8], zoom = 6 }: LandMapProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstance = useRef<Map | null>(null);

  useEffect(() => {
    if (!mapRef.current) return;

    // Initialize map
    const vectorSource = new VectorSource();
    const vectorLayer = new VectorLayer({
      source: vectorSource,
      style: new Style({
        fill: new Fill({
          color: 'rgba(25, 118, 210, 0.3)',
        }),
        stroke: new Stroke({
          color: '#1976d2',
          width: 2,
        }),
      }),
    });

    mapInstance.current = new Map({
      target: mapRef.current,
      layers: [
        new TileLayer({
          source: new OSM(),
        }),
        vectorLayer,
      ],
      view: new View({
        center: fromLonLat(center),
        zoom: zoom,
      }),
    });

    // Add GeoJSON data if provided
    if (geoJsonData) {
      const features = new GeoJSON().readFeatures(geoJsonData, {
        featureProjection: 'EPSG:3857',
      });
      vectorSource.addFeatures(features);

      // Fit to bounds
      const extent = vectorSource.getExtent();
      mapInstance.current.getView().fit(extent, { padding: [50, 50, 50, 50] });
    }

    return () => {
      mapInstance.current?.setTarget(undefined);
    };
  }, [geoJsonData, center, zoom]);

  return (
    <Box sx={{ position: 'relative', width: '100%', height: '100%' }}>
      <div ref={mapRef} style={{ width: '100%', height: '100%', minHeight: '400px' }} />
      {!geoJsonData && (
        <Box
          sx={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            bgcolor: 'background.paper',
            p: 2,
            borderRadius: '8px',
            boxShadow: 2,
          }}
        >
          <Typography variant="body2" color="text.secondary">
            Map of Cameroon - Land parcel boundaries will be displayed here
          </Typography>
        </Box>
      )}
    </Box>
  );
}