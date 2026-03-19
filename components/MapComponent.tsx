import { MapContainer, TileLayer, Marker, Popup, Polyline, Polygon } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import type { Secteur, Ressource, Installation, Centre, Agence, Adduction, CompteurHydraulique, CompteurEnergie, GroupeElectropompe, Province } from '@/types/backend.types';

// Fix for default marker icons in React-Leaflet
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Custom icons for entities
const secteurIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-blue.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

const ressourceIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-green.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

const installationIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

const compteurIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-violet.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

const gepIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-yellow.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

// Colors for polygons and polylines
const POLYGON_COLORS = {
  province: { fill: 'hsl(220, 70%, 50%)', stroke: 'hsl(220, 70%, 40%)' },
  agence: { fill: 'hsl(200, 70%, 50%)', stroke: 'hsl(200, 70%, 40%)' },
  centre: { fill: 'hsl(180, 70%, 50%)', stroke: 'hsl(180, 70%, 40%)' },
};

const ADDUCTION_COLOR = 'hsl(30, 90%, 50%)'; // Orange for adductions

// Helper function to parse polygon coordinates from GeoJSON
const parsePolygonCoordinates = (geom: any): [number, number][] | null => {
  if (!geom) return null;
  try {
    const parsed = typeof geom === 'string' ? JSON.parse(geom) : geom;
    if (parsed?.type === 'Polygon' && parsed?.coordinates?.[0]) {
      // GeoJSON is [lng, lat], Leaflet needs [lat, lng]
      return parsed.coordinates[0].map(([lng, lat]: [number, number]) => [lat, lng]);
    }
  } catch {
    return null;
  }
  return null;
};

// Helper function to parse LineString coordinates from GeoJSON
const parseLineStringCoordinates = (geom: any): [number, number][] | null => {
  if (!geom) return null;
  try {
    const parsed = typeof geom === 'string' ? JSON.parse(geom) : geom;
    if (parsed?.type === 'LineString' && parsed?.coordinates) {
      // GeoJSON is [lng, lat], Leaflet needs [lat, lng]
      return parsed.coordinates.map(([lng, lat]: [number, number]) => [lat, lng]);
    }
  } catch {
    return null;
  }
  return null;
};

interface MapComponentProps {
  // Entities
  secteurs?: Secteur[];
  centres?: Centre[];
  agences?: Agence[];
  provinces?: Province[];
  // Infrastructure
  ressources?: Ressource[];
  installations?: Installation[];
  adductions?: Adduction[];
  compteursHydrauliques?: CompteurHydraulique[];
  compteursEnergie?: CompteurEnergie[];
  geps?: GroupeElectropompe[];
  // Map settings
  center?: [number, number];
  zoom?: number;
}

export const MapComponent = ({ 
  secteurs = [], 
  centres = [],
  agences = [],
  provinces = [],
  ressources = [], 
  installations = [],
  adductions = [],
  compteursHydrauliques = [],
  compteursEnergie = [],
  geps = [],
  center = [31.2357, 30.0444],
  zoom = 12,
}: MapComponentProps) => {
  return (
    <MapContainer
      center={center}
      zoom={zoom}
      style={{ height: '500px', width: '100%', borderRadius: '0.5rem' }}
      className="z-0"
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      
      {/* Provinces (Polygon) */}
      {provinces.map((province) => {
        const coordinates = parsePolygonCoordinates(province.geom);
        if (!coordinates) return null;
        return (
          <Polygon
            key={`province-${province.id}`}
            positions={coordinates}
            pathOptions={{
              color: POLYGON_COLORS.province.stroke,
              fillColor: POLYGON_COLORS.province.fill,
              fillOpacity: 0.2,
              weight: 2,
            }}
          >
            <Popup>
              <div className="p-2">
                <h3 className="font-bold text-sm">{province.nomProvince}</h3>
                <p className="text-xs text-muted-foreground">Code: {province.codeProvince}</p>
              </div>
            </Popup>
          </Polygon>
        );
      })}

      {/* Agences (Polygon) */}
      {agences.map((agence) => {
        const coordinates = parsePolygonCoordinates(agence.geom);
        if (!coordinates) return null;
        return (
          <Polygon
            key={`agence-${agence.id}`}
            positions={coordinates}
            pathOptions={{
              color: POLYGON_COLORS.agence.stroke,
              fillColor: POLYGON_COLORS.agence.fill,
              fillOpacity: 0.25,
              weight: 2,
            }}
          >
            <Popup>
              <div className="p-2">
                <h3 className="font-bold text-sm">{agence.nomAgence}</h3>
                <p className="text-xs text-muted-foreground">Code: {agence.codeAgence}</p>
              </div>
            </Popup>
          </Polygon>
        );
      })}

      {/* Centres (Polygon) */}
      {centres.map((centre) => {
        const coordinates = parsePolygonCoordinates(centre.geom);
        if (!coordinates) return null;
        return (
          <Polygon
            key={`centre-${centre.id}`}
            positions={coordinates}
            pathOptions={{
              color: POLYGON_COLORS.centre.stroke,
              fillColor: POLYGON_COLORS.centre.fill,
              fillOpacity: 0.3,
              weight: 2,
            }}
          >
            <Popup>
              <div className="p-2">
                <h3 className="font-bold text-sm">{centre.nomCentre}</h3>
                <p className="text-xs text-muted-foreground">Code: {centre.codeCentre}</p>
              </div>
            </Popup>
          </Polygon>
        );
      })}

      {/* Secteurs (Point marker) */}
      {secteurs.map((secteur) => {
        if (!secteur.geom?.coordinates) return null;
        const [lng, lat] = secteur.geom.coordinates;
        return (
          <Marker key={`secteur-${secteur.id}`} position={[lat, lng]} icon={secteurIcon}>
            <Popup>
              <div className="p-2">
                <h3 className="font-bold text-sm">{secteur.nomSecteur}</h3>
                <p className="text-xs text-muted-foreground">Code: {secteur.codeSecteur}</p>
                <p className="text-xs">Linéaire: {secteur.lineraireReseau} km</p>
                <p className="text-xs">Branchements: {secteur.nombreBranchements}</p>
              </div>
            </Popup>
          </Marker>
        );
      })}

      {/* Adductions (LineString) */}
      {adductions.map((adduction) => {
        const coordinates = parseLineStringCoordinates(adduction.geom);
        if (!coordinates) return null;
        return (
          <Polyline
            key={`adduction-${adduction.id}`}
            positions={coordinates}
            pathOptions={{
              color: ADDUCTION_COLOR,
              weight: 4,
              opacity: 0.8,
            }}
          >
            <Popup>
              <div className="p-2">
                <h3 className="font-bold text-sm">{adduction.nomAdduction}</h3>
                <p className="text-xs text-muted-foreground">Code: {adduction.codeAdduction}</p>
                <p className="text-xs">Type: {adduction.typeAdduction}</p>
                <p className="text-xs">Longueur: {adduction.longueur} km</p>
              </div>
            </Popup>
          </Polyline>
        );
      })}

      {/* Ressources */}
      {ressources.map((ressource) => {
        if (!ressource.geom?.coordinates) return null;
        const [lng, lat] = ressource.geom.coordinates;
        return (
          <Marker key={`ressource-${ressource.id}`} position={[lat, lng]} icon={ressourceIcon}>
            <Popup>
              <div className="p-2">
                <h3 className="font-bold text-sm">{ressource.nomRessource}</h3>
                <p className="text-xs text-muted-foreground">Code: {ressource.codeRessource}</p>
                <p className="text-xs">Type: {ressource.typeRessource}</p>
                <p className="text-xs">Débit: {ressource.debitExploitable} m³/h</p>
              </div>
            </Popup>
          </Marker>
        );
      })}

      {/* Installations */}
      {installations.map((installation) => {
        if (!installation.geom?.coordinates) return null;
        const [lng, lat] = installation.geom.coordinates;
        return (
          <Marker key={`installation-${installation.id}`} position={[lat, lng]} icon={installationIcon}>
            <Popup>
              <div className="p-2">
                <h3 className="font-bold text-sm">{installation.libelleInstallation}</h3>
                <p className="text-xs text-muted-foreground">Code: {installation.codeInstallation}</p>
                <p className="text-xs">Type: {installation.typeInstallation}</p>
              </div>
            </Popup>
          </Marker>
        );
      })}

      {/* Compteurs Hydrauliques */}
      {compteursHydrauliques.map((compteur) => {
        if (!compteur.geom) return null;
        try {
          const geom = typeof compteur.geom === 'string' ? JSON.parse(compteur.geom) : compteur.geom;
          if (!geom?.coordinates) return null;
          const [lng, lat] = geom.coordinates;
          return (
            <Marker key={`cpt-hyd-${compteur.id}`} position={[lat, lng]} icon={compteurIcon}>
              <Popup>
                <div className="p-2">
                  <h3 className="font-bold text-sm">{compteur.libelleCompteur}</h3>
                  <p className="text-xs text-muted-foreground">Code: {compteur.codeCompteur}</p>
                  <p className="text-xs">Type: {compteur.typeComptage}</p>
                  <p className="text-xs">Diamètre: {compteur.diametre} mm</p>
                </div>
              </Popup>
            </Marker>
          );
        } catch {
          return null;
        }
      })}

      {/* Compteurs Énergie */}
      {compteursEnergie.map((compteur) => {
        if (!compteur.geom) return null;
        try {
          const geom = typeof compteur.geom === 'string' ? JSON.parse(compteur.geom) : compteur.geom;
          if (!geom?.coordinates) return null;
          const [lng, lat] = geom.coordinates;
          return (
            <Marker key={`cpt-enr-${compteur.id}`} position={[lat, lng]} icon={compteurIcon}>
              <Popup>
                <div className="p-2">
                  <h3 className="font-bold text-sm">{compteur.libelleCompteur}</h3>
                  <p className="text-xs text-muted-foreground">Code: {compteur.codeCompteur}</p>
                  <p className="text-xs">Type: {compteur.typeTension}</p>
                  <p className="text-xs">Fournisseur: {compteur.fournisseur}</p>
                </div>
              </Popup>
            </Marker>
          );
        } catch {
          return null;
        }
      })}

      {/* GEPs */}
      {geps.map((gep) => {
        if (!gep.geom) return null;
        try {
          const geom = typeof gep.geom === 'string' ? JSON.parse(gep.geom) : gep.geom;
          if (!geom?.coordinates) return null;
          const [lng, lat] = geom.coordinates;
          return (
            <Marker key={`gep-${gep.id}`} position={[lat, lng]} icon={gepIcon}>
              <Popup>
                <div className="p-2">
                  <h3 className="font-bold text-sm">{gep.libelleGroupe}</h3>
                  <p className="text-xs text-muted-foreground">Code: {gep.codeGroupe}</p>
                  <p className="text-xs">Puissance: {gep.puissance} kW</p>
                  <p className="text-xs">Débit: {gep.debit} m³/h</p>
                </div>
              </Popup>
            </Marker>
          );
        } catch {
          return null;
        }
      })}
    </MapContainer>
  );
};
