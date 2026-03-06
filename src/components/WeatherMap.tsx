import React, { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap, LayersControl } from 'react-leaflet';
import { motion } from 'motion/react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix for default marker icon
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

let DefaultIcon = L.icon({
    iconUrl: icon,
    shadowUrl: iconShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41]
});

L.Marker.prototype.options.icon = DefaultIcon;

interface WeatherMapProps {
  lat: number;
  lon: number;
  city: string;
}

function ChangeView({ center }: { center: [number, number] }) {
  const map = useMap();
  map.setView(center, 10);
  return null;
}

export const WeatherMap: React.FC<WeatherMapProps> = ({ lat, lon, city }) => {
  const position: [number, number] = [lat, lon];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.4 }}
      className="bg-white/5 backdrop-blur-md border border-white/10 rounded-[2rem] overflow-hidden h-[300px] md:h-[400px] relative z-0"
    >
      <div className="absolute top-4 left-4 z-[1000] bg-black/50 backdrop-blur-md px-3 py-1 rounded-full text-xs font-medium text-white/80 border border-white/10">
        Weather Map
      </div>
      
      <MapContainer center={position} zoom={10} scrollWheelZoom={false} style={{ height: '100%', width: '100%' }}>
        <ChangeView center={position} />
        
        <LayersControl position="topright">
          <LayersControl.BaseLayer checked name="OpenStreetMap">
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
          </LayersControl.BaseLayer>
          
          <LayersControl.BaseLayer name="Dark Matter">
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
              url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
            />
          </LayersControl.BaseLayer>

          <LayersControl.Overlay name="Precipitation">
            <TileLayer
              url="/api/tiles/precipitation_new/{z}/{x}/{y}"
              opacity={0.7}
            />
          </LayersControl.Overlay>

          <LayersControl.Overlay name="Clouds">
            <TileLayer
              url="/api/tiles/clouds_new/{z}/{x}/{y}"
              opacity={0.7}
            />
          </LayersControl.Overlay>

          <LayersControl.Overlay name="Temperature">
            <TileLayer
              url="/api/tiles/temp_new/{z}/{x}/{y}"
              opacity={0.7}
            />
          </LayersControl.Overlay>
          
           <LayersControl.Overlay name="Wind">
            <TileLayer
              url="/api/tiles/wind_new/{z}/{x}/{y}"
              opacity={0.7}
            />
          </LayersControl.Overlay>
        </LayersControl>

        <Marker position={position}>
          <Popup>
            {city}
          </Popup>
        </Marker>
      </MapContainer>
    </motion.div>
  );
};
