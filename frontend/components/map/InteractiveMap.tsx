'use client';

import { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Provider, Clinic } from '@/types/provider.types';
import { Badge } from '@/components/ui/badge';
import { MapPin } from 'lucide-react';

// Fix for Leaflet marker icons in Next.js
const DefaultIcon = L.icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

L.Marker.prototype.options.icon = DefaultIcon;

// Custom icons for different categories
const getIcon = (color: string) => L.divIcon({
  html: `<div class="bg-white p-1 rounded-full shadow-lg border-2" style="border-color: ${color}">
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>
         </div>`,
  className: '',
  iconSize: [24, 24],
  iconAnchor: [12, 12],
});

const Icons = {
  Doctor: getIcon('#ef4444'), // Red
  Clinic: getIcon('#3b82f6'), // Blue
  Pharmacy: getIcon('#10b981'), // Green
  Lab: getIcon('#8b5cf6'), // Purple
  Hospital: getIcon('#f59e0b'), // Amber
  Default: getIcon('#64748b'), // Slate
};

interface InteractiveMapProps {
  providers: Provider[];
  clinics: Clinic[];
  center?: [number, number];
  zoom?: number;
}

function ChangeView({ center, zoom }: { center: [number, number]; zoom: number }) {
  const map = useMap();
  useEffect(() => {
    map.setView(center, zoom);
  }, [center, zoom, map]);
  return null;
}

export default function InteractiveMap({ 
  providers, 
  clinics, 
  center = [36.8065, 10.1815], // Tunis
  zoom = 12 
}: InteractiveMapProps) {
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  if (!isMounted) return <div className="h-[400px] w-full bg-slate-100 animate-pulse rounded-xl" />;

  const getProviderIcon = (p: Provider) => {
    const cat = p.categorie_prestataire.toLowerCase();
    if (cat.includes('officine') || cat.includes('pharmacie')) return Icons.Pharmacy;
    if (cat.includes('médecin') || cat.includes('cabinet medical')) return Icons.Doctor;
    if (cat.includes('laboratoire')) return Icons.Lab;
    if (cat.includes('hôpital public')) return Icons.Hospital;
    if (cat.includes('sage-femme') || cat.includes('infirmier')) return Icons.Doctor;
    return Icons.Default;
  };

  return (
    <div className="h-[400px] w-full rounded-xl overflow-hidden border relative shadow-inner">
      <MapContainer 
        center={center} 
        zoom={zoom} 
        style={{ height: '100%', width: '100%' }}
        scrollWheelZoom={false}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        
        <ChangeView center={center} zoom={zoom} />

        {providers.map((p) => p.latitude && p.longitude && (
          <Marker 
            key={`provider-${p.id}`} 
            position={[p.latitude, p.longitude]}
            icon={getProviderIcon(p)}
          >
            <Popup className="rounded-lg">
              <div className="p-2 space-y-1 max-w-[220px]">
                <div className="flex flex-col">
                  <h4 className="font-bold text-slate-900 leading-tight">{p.name || `${p.prenom} ${p.nom}`}</h4>
                  {p.nameAr && <span className="text-[10px] text-right text-slate-400 font-arabic">{p.nameAr}</span>}
                </div>
                <p className="text-xs font-semibold text-blue-600">{p.specialite || p.subCategory}</p>
                <p className="text-[10px] text-slate-500 line-clamp-2">{p.fullAddress || p.adresse}</p>
                <div className="flex flex-wrap gap-1 pt-1">
                  <Badge variant={p.conventionne === 'O' ? "success" : "secondary"} className="text-[8px] px-1">
                    {p.conventionne === 'O' ? "Conventionné" : "Non Conv."}
                  </Badge>
                  {p.apc === 'APC' && <Badge variant="default" className="text-[8px] px-1">APC</Badge>}
                </div>
              </div>
            </Popup>
          </Marker>
        ))}

        {clinics.map((c) => c.latitude && c.longitude && (
          <Marker 
            key={`clinic-${c.id}`} 
            position={[c.latitude, c.longitude]}
            icon={Icons.Clinic}
          >
            <Popup>
              <div className="p-2 space-y-1 max-w-[220px]">
                <div className="flex flex-col">
                  <h4 className="font-bold text-slate-900 leading-tight">{c.name}</h4>
                  {c.nameAr && <span className="text-[10px] text-right text-slate-400 font-arabic">{c.nameAr}</span>}
                </div>
                <p className="text-xs text-slate-500 italic">Clinique Privée</p>
                <div className="flex flex-wrap gap-1 pt-1">
                  {c.services.map(s => (
                    <Badge key={s} variant="outline" className="text-[8px] px-1 capitalize">{s}</Badge>
                  ))}
                </div>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>

      {/* Floating labels overlay (simulated as in the reference image) */}
      <div className="absolute top-4 left-1/2 -translate-x-1/2 z-[1000] pointer-events-none">
        <div className="bg-white/90 backdrop-blur px-4 py-2 rounded-full border shadow-sm flex flex-col items-center">
            <span className="text-sm font-bold text-slate-900">Carte Interactive</span>
            <span className="text-xs text-slate-500">{providers.length + clinics.length} prestataires sur la carte</span>
        </div>
      </div>
    </div>
  );
}
