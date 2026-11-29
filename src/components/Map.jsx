// src/components/Map.jsx
// Mapa interativo de São Paulo (DA08): React-Leaflet com tiles do OpenStreetMap e pinos
// agrupados (clustering) para manter o mapa legível e rápido com milhares de lugares.
// O componente só desenha: quem busca os dados é o hook usePlacesInBounds, que recebe
// os limites visíveis por `onBoundsChange` a cada movimento ou zoom.
import { useEffect, useMemo, useState } from 'react';
import L from 'leaflet';
import {
  MapContainer,
  Marker,
  Polyline,
  Popup,
  TileLayer,
  ZoomControl,
  useMap,
  useMapEvents,
} from 'react-leaflet';
import { Link } from 'react-router-dom';
import { placePath } from '../services/places';
import MarkerClusterGroup from 'react-leaflet-cluster';
import 'leaflet/dist/leaflet.css';
import 'react-leaflet-cluster/dist/assets/MarkerCluster.css';
import { MAX_BOUNDS, SAO_PAULO_CENTER } from '../services/geo';
import MapLocateControl from './MapLocateControl';
import MapPopupCard from './MapPopupCard';
import MapSearchArea from './MapSearchArea';
import styles from './Map.module.css';

const DEFAULT_ZOOM = 13;
const MIN_ZOOM = 10;
const MAX_ZOOM = 18;

const TILE_URL = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
const TILE_ATTRIBUTION =
  '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';

// Ícones em HTML/CSS: evitam as imagens padrão do Leaflet, que quebram com o bundler do Vite.
// O Leaflet posiciona o ícone via `transform` inline, então a gota girada fica num filho.
const pinIcon = L.divIcon({
  html: `<span class="${styles.pinShape}"></span>`,
  className: styles.pin,
  iconSize: [28, 28],
  iconAnchor: [14, 34], // ponta da gota girada: 14 + 14·√2 px abaixo do topo
  popupAnchor: [0, -32],
});

function createClusterIcon(cluster) {
  const count = cluster.getChildCount();
  const size = count < 10 ? 'small' : count < 100 ? 'medium' : 'large';
  return L.divIcon({
    html: `<span>${count}</span>`,
    className: `${styles.cluster} ${styles[size]}`,
    iconSize: [40, 40],
  });
}

// Informa os limites visíveis ao montar, ao mover/dar zoom e quando o contêiner muda de
// tamanho (ex.: seção redimensionada), já que o Leaflet só observa a janela.
function BoundsWatcher({ onBoundsChange }) {
  const map = useMap();
  useMapEvents({
    moveend: () => onBoundsChange?.(map.getBounds()),
    resize: () => onBoundsChange?.(map.getBounds()),
  });

  useEffect(() => {
    onBoundsChange?.(map.getBounds());
    const observer = new ResizeObserver(() => map.invalidateSize());
    observer.observe(map.getContainer());
    return () => observer.disconnect();
  }, [map, onBoundsChange]);

  return null;
}

function defaultPopup(place) {
  return <MapPopupCard place={place} />;
}

// Se o popup fechar com o foco dentro dele (botão de fechar, Esc), o foco volta ao pino
// em vez de se perder no <body>. Fechamentos por clique em outro ponto já movem o foco.
function returnFocusToMarker(event) {
  const popupElement = event.popup.getElement();
  if (popupElement?.contains(document.activeElement)) {
    event.target.getElement()?.focus({ preventScroll: true });
  }
}

// O React-Leaflet mantém o conteúdo do popup montado depois da primeira abertura. Por isso
// só o popup aberto recebe conteúdo: o card é montado a cada abertura (e pega o foco) e
// não fica um card por pino já clicado. `placeId` chega ao Leaflet como opção do Marker.
function useOpenPlace() {
  const [openPlaceId, setOpenPlaceId] = useState(null);
  const markerEvents = useMemo(
    () => ({
      popupopen: (event) => {
        // O Leaflet rotula o botão de fechar em inglês ("Close popup").
        event.popup
          .getElement()
          ?.querySelector('.leaflet-popup-close-button')
          ?.setAttribute('aria-label', 'Fechar card');
        setOpenPlaceId(event.target.options.placeId);
      },
      popupclose: (event) => {
        returnFocusToMarker(event);
        const closedId = event.target.options.placeId;
        setOpenPlaceId((current) => (current === closedId ? null : current));
      },
    }),
    [],
  );
  return { openPlaceId, markerEvents };
}

// O Leaflet só trata Esc com o foco no próprio contêiner do mapa; com o foco dentro do
// card (que o recebe ao abrir), o Esc é tratado aqui.
function CloseOnEscape({ children }) {
  const map = useMap();
  const onKeyDown = (event) => {
    if (event.key !== 'Escape') return;
    event.stopPropagation();
    map.closePopup();
  };
  return <div onKeyDown={onKeyDown}>{children}</div>;
}

// Paradas de roteiro (#89): círculo com o número da ordem de visita, centrado no ponto.
// Um ícone por número, reaproveitado: recriá-lo a cada render faria o Leaflet trocá-lo.
const stopIcons = new Map();
function stopIcon(number) {
  if (!stopIcons.has(number)) {
    stopIcons.set(
      number,
      L.divIcon({
        html: `<span class="${styles.stopNumber}">${Number(number)}</span>`,
        className: styles.stopMarker,
        iconSize: [34, 34],
        iconAnchor: [17, 17],
        popupAnchor: [0, -18],
      }),
    );
  }
  return stopIcons.get(number);
}

// Linha tracejada: é uma reta entre as paradas, não o caminho pelas ruas nem do ônibus.
// Cor: --color-green (o Leaflet desenha em SVG e não lê variáveis CSS nas opções).
const ROUTE_STYLE = { color: '#1B3B2B', weight: 3, opacity: 0.85, dashArray: '8 8' };
const SINGLE_STOP_ZOOM = 15;

// Enquadra todas as paradas sempre que elas mudam (adicionar, remover, reordenar).
function FitToStops({ positions }) {
  const map = useMap();
  const key = JSON.stringify(positions);
  useEffect(() => {
    const points = JSON.parse(key);
    if (points.length === 1) map.setView(points[0], SINGLE_STOP_ZOOM);
    else if (points.length > 1) map.fitBounds(points, { padding: [40, 40], maxZoom: 16 });
  }, [map, key]);
  return null;
}

// itineraryStops: [{ key, number, name, placeId, position, startTime }], só com posição.
// Sem agrupamento: num roteiro, juntar marcadores esconderia a sequência da visita.
function ItineraryLayer({ stops }) {
  const positions = stops.map((stop) => stop.position);
  return (
    <>
      <FitToStops positions={positions} />
      {positions.length > 1 && <Polyline positions={positions} pathOptions={ROUTE_STYLE} />}
      {stops.map((stop) => (
        <Marker
          // O React-Leaflet não atualiza o `title` de um marcador existente: com o número
          // na chave, reordenar recria o marcador e o título acompanha a nova posição.
          key={`${stop.key}-${stop.number}`}
          position={stop.position}
          icon={stopIcon(stop.number)}
          title={`Parada ${stop.number}: ${stop.name}`}
        >
          <Popup className={styles.popup} minWidth={180} maxWidth={260}>
            <p className={styles.stopPopupLabel}>Parada {stop.number}</p>
            <p className={styles.stopPopupName}>
              <Link to={placePath(stop.placeId)}>{stop.name}</Link>
            </p>
            {stop.startTime && (
              <p className={styles.stopPopupTime}>Chegada às {stop.startTime.slice(0, 5)}</p>
            )}
          </Popup>
        </Marker>
      ))}
    </>
  );
}

// places: [{ id, name, category, position: [lat, lng], badges }] (services/places.js).
// renderPopup(place): conteúdo do card ao clicar no pino; padrão: MapPopupCard (#26).
// searchArea: { center, radiusKm, label } desenha o círculo da busca por proximidade (#3).
// onLocate: com ele, aparece o botão "Usar minha localização" abaixo do zoom.
// itineraryStops: paradas de um roteiro (#89), numeradas e ligadas por uma linha; o mapa
// se enquadra nelas. Sem a prop, o mapa é o de exploração de sempre.
export default function PlacesMap({
  places = [],
  onBoundsChange,
  renderPopup = defaultPopup,
  center = SAO_PAULO_CENTER,
  zoom = DEFAULT_ZOOM,
  searchArea = null,
  onLocate,
  locating = false,
  itineraryStops = null,
  label = 'Mapa de espaços culturais de São Paulo',
  className = '',
}) {
  const { openPlaceId, markerEvents } = useOpenPlace();
  return (
    <div role="region" aria-label={label} className={`${styles.wrapper} ${className}`}>
      <MapContainer
        center={center}
        zoom={zoom}
        minZoom={MIN_ZOOM}
        maxZoom={MAX_ZOOM}
        maxBounds={MAX_BOUNDS}
        maxBoundsViscosity={1}
        zoomControl={false}
        className={styles.map}
      >
        <TileLayer url={TILE_URL} attribution={TILE_ATTRIBUTION} />
        {/* Botões de zoom no canto superior direito, como no protótipo. */}
        <ZoomControl position="topright" zoomInTitle="Aproximar" zoomOutTitle="Afastar" />
        {onLocate && <MapLocateControl onLocate={onLocate} busy={locating} />}
        <BoundsWatcher onBoundsChange={onBoundsChange} />
        {searchArea && <MapSearchArea {...searchArea} />}
        {itineraryStops && <ItineraryLayer stops={itineraryStops} />}
        <MarkerClusterGroup chunkedLoading iconCreateFunction={createClusterIcon}>
          {places.map((place) => (
            <Marker
              key={place.id}
              position={place.position}
              icon={pinIcon}
              title={place.name}
              placeId={place.id}
              eventHandlers={markerEvents}
            >
              <Popup className={styles.popup} minWidth={200} maxWidth={280}>
                {openPlaceId === place.id && (
                  <CloseOnEscape>{renderPopup(place)}</CloseOnEscape>
                )}
              </Popup>
            </Marker>
          ))}
        </MarkerClusterGroup>
      </MapContainer>
    </div>
  );
}
