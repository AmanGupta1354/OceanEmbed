import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import {
  DOMAIN,
  FIELD_OPACITY,
  GRATICULE_STEP_DEG,
  MAP_CENTER,
  MAP_LABELS,
  MAP_MAX_BOUNDS,
  MAP_ZOOM,
  REGIME_OPACITY,
  SIGMA_CONTOUR_LEVELS,
  TILE_ATTRIBUTION,
  MAP_FIT_PADDING_PX,
  TILE_URL_DARK,
  TILE_URL_LIGHT,
} from '../lib/constants.js';
import { contourSegments } from '../lib/contour.js';
import { renderFieldImage } from '../lib/fieldImage.js';
import { cellIndex, getCoastline, inDomain } from '../lib/geo.js';
import { fmt, fmtLat, fmtLon } from '../lib/formatters.js';
import { basemapAvailable } from '../lib/tiles.js';

const BOUNDS = [[DOMAIN.latMin, DOMAIN.lonMin], [DOMAIN.latMax, DOMAIN.lonMax]];
const PANES = [['field', 250], ['regimes', 255], ['coast', 300], ['graticule', 310], ['contours', 400], ['marks', 450]];

function diamond(rank) {
  return L.divIcon({
    className: '',
    html: `<div style="width:20px;height:20px;transform:rotate(45deg);background:#E8F1F8;border:2px solid #04121F;box-sizing:border-box;display:flex;align-items:center;justify-content:center"><span style="transform:rotate(-45deg);font:600 12px 'IBM Plex Mono',monospace;color:#04121F">${rank}</span></div>`,
    iconSize: [20, 20],
    iconAnchor: [10, 10],
  });
}

function graticuleLayer() {
  const g = L.layerGroup();
  const style = { pane: 'graticule', color: '#9DB6CB', weight: 1, opacity: 0.28, interactive: false, dashArray: '2 4' };
  for (let lat = DOMAIN.latMin; lat <= DOMAIN.latMax; lat += GRATICULE_STEP_DEG) {
    L.polyline([[lat, DOMAIN.lonMin], [lat, DOMAIN.lonMax]], style).addTo(g);
    L.marker([lat, DOMAIN.lonMin], { pane: 'graticule', interactive: false, icon: L.divIcon({ className: 'grat-label', html: `<span>${lat}&deg;N</span>`, iconSize: [40, 16], iconAnchor: [-4, 8] }) }).addTo(g);
  }
  for (let lon = DOMAIN.lonMin; lon <= DOMAIN.lonMax; lon += GRATICULE_STEP_DEG) {
    L.polyline([[DOMAIN.latMin, lon], [DOMAIN.latMax, lon]], style).addTo(g);
    L.marker([DOMAIN.latMin, lon], { pane: 'graticule', interactive: false, icon: L.divIcon({ className: 'grat-label', html: `<span>${lon}&deg;E</span>`, iconSize: [40, 16], iconAnchor: [20, 20] }) }).addTo(g);
  }
  return g;
}

export function OceanMap({ field, colormap, regimes, sigma, argo, tracks, activeStorm, targets, layersOn, point, onSelect, label, theme = 'dark' }) {
  const light = theme === 'light';
  const host = useRef(null);
  const state = useRef({});
  const handlers = useRef({});
  const [cursor, setCursor] = useState(null);
  const [tilesOk, setTilesOk] = useState(true);

  useEffect(() => {
    handlers.current = { onSelect, field };
  });

  useEffect(() => {
    const map = L.map(host.current, {
      center: MAP_CENTER,
      zoom: MAP_ZOOM.initial,
      minZoom: MAP_ZOOM.min,
      zoomDelta: 0.5,
      maxZoom: MAP_ZOOM.max,
      maxBounds: MAP_MAX_BOUNDS,
      maxBoundsViscosity: 1,
      zoomSnap: 0,
      attributionControl: true,
      zoomControl: true,
      keyboard: true,
    });
    PANES.forEach(([name, z]) => {
      map.createPane(name).style.zIndex = z;
    });
    map.getPane('field').style.pointerEvents = 'none';
    map.attributionControl.setPrefix(false);
    let tiles = null;
    let alive = true;
    basemapAvailable().then((ok) => {
      if (!alive) return;
      if (ok) {
        tiles = L.tileLayer(light ? TILE_URL_LIGHT : TILE_URL_DARK, { attribution: TILE_ATTRIBUTION, maxZoom: MAP_ZOOM.max, maxNativeZoom: 16 }).addTo(map);
        tiles.bringToBack();
      } else {
        setTilesOk(false);
      }
    });
    const labels = L.layerGroup().addTo(map);
    MAP_LABELS.forEach((l) => {
      L.marker([l.lat, l.lon], { pane: 'graticule', interactive: false, keyboard: false, icon: L.divIcon({ className: 'map-label map-label-' + l.kind, html: '<span>' + l.text + '</span>', iconSize: [120, 16], iconAnchor: [60, 8] }) }).addTo(labels);
    });
    const coast = L.geoJSON(getCoastline(), { pane: 'coast', interactive: false, style: { color: light ? '#1B5E96' : '#86BDE6', weight: 0.8, opacity: 0.7, fillColor: light ? '#DCEBF7' : '#0B2B49', fillOpacity: 1 } }).addTo(map);
    graticuleLayer().addTo(map);
    const fit = () => {
      map.invalidateSize();
      const pad = L.point(MAP_FIT_PADDING_PX, MAP_FIT_PADDING_PX);
      map.setMinZoom(MAP_ZOOM.min);
      map.fitBounds(BOUNDS, { animate: false, paddingTopLeft: pad, paddingBottomRight: pad });
      map.setMinZoom(map.getZoom());
    };
    fit();
    map.on('click', (e) => handlers.current.onSelect?.({ lat: e.latlng.lat, lon: e.latlng.lng }));
    let frame = 0;
    map.on('mousemove', (e) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const { lat, lng } = e.latlng;
        if (!inDomain(lat, lng)) {
          setCursor(null);
          return;
        }
        setCursor({ lat, lon: lng });
      });
    });
    map.on('mouseout', () => setCursor(null));
    const ro = new ResizeObserver(fit);
    ro.observe(host.current);
    state.current = { map, coast, groups: {} };
    return () => {
      alive = false;
      cancelAnimationFrame(frame);
      ro.disconnect();
      map.remove();
    };
  }, [light]);

  useEffect(() => {
    const { coast } = state.current;
    coast.setStyle({ fillOpacity: tilesOk ? 0 : 1 });
  }, [tilesOk]);

  const setGroup = (name, build) => {
    const { map, groups } = state.current;
    if (groups[name]) map.removeLayer(groups[name]);
    groups[name] = build();
    if (groups[name]) groups[name].addTo(map);
  };

  useEffect(() => {
    setGroup('field', () => (field ? L.imageOverlay(renderFieldImage(field.values, { colormap, range: field.range, hideZero: field.layer === 'heatwave' }), BOUNDS, { pane: 'field', opacity: FIELD_OPACITY, interactive: false }) : null));
  }, [field, colormap]);

  useEffect(() => {
    setGroup('regimes', () => (layersOn.regimes && regimes ? L.imageOverlay(renderFieldImage(regimes.values, { range: [0, 1], categorical: true }), BOUNDS, { pane: 'regimes', opacity: REGIME_OPACITY, interactive: false }) : null));
  }, [regimes, layersOn.regimes]);

  useEffect(() => {
    setGroup('contours', () => {
      if (!layersOn.sigma || !sigma) return null;
      const g = L.layerGroup();
      SIGMA_CONTOUR_LEVELS.forEach((lv, n) => {
        L.polyline(contourSegments(sigma.values, lv), { pane: 'contours', color: '#E8F1F8', weight: 1 + n * 0.5, opacity: 0.85, dashArray: n === 0 ? '1 4' : n === 1 ? '6 4' : null, interactive: false, smoothFactor: 1.5 }).addTo(g);
      });
      return g;
    });
  }, [sigma, layersOn.sigma]);

  useEffect(() => {
    setGroup('argo', () => {
      if (!layersOn.argo || !argo) return null;
      const g = L.layerGroup();
      argo.forEach((f) => {
        L.circleMarker([f.lat, f.lon], { pane: 'marks', radius: 3.5, color: '#04121F', weight: 1, fillColor: '#86BDE6', fillOpacity: 1 })
          .bindTooltip(`Argo ${f.id}<br>cycle ${f.cycle}, ${f.lastProfileDaysAgo} d ago`, { direction: 'top' })
          .addTo(g);
      });
      return g;
    });
  }, [argo, layersOn.argo]);

  useEffect(() => {
    setGroup('tracks', () => {
      if (!layersOn.tracks || !tracks) return null;
      const g = L.layerGroup();
      const ink = light ? '#0B2038' : '#E8F1F8';
      const edge = light ? '#F4F8FB' : '#04121F';
      tracks.forEach((s) => {
        const on = activeStorm && activeStorm.storm.id === s.id;
        const ll = s.points.map((p) => [p.lat, p.lon]);
        L.polyline(ll, { pane: 'marks', color: ink, weight: on ? 2.5 : 1.5, opacity: on ? 1 : 0.6, dashArray: '6 5' }).bindTooltip(`${s.name} ${s.year}, ${s.peakClass}`, { sticky: true }).addTo(g);
        s.points.forEach((p) => {
          L.circleMarker([p.lat, p.lon], { pane: 'marks', radius: on ? 3.5 : 2.5, color: edge, weight: 1, fillColor: ink, fillOpacity: 1 })
            .bindTooltip(`${s.name} ${p.time.slice(0, 16).replace('T', ' ')} UTC<br>${p.wind ?? '–'} kt, ${p.pres ?? '–'} hPa`)
            .addTo(g);
        });
      });
      if (activeStorm && activeStorm.position) {
        L.circleMarker([activeStorm.position.lat, activeStorm.position.lon], { pane: 'marks', radius: 7, color: ink, weight: 2, fillColor: '#E8833A', fillOpacity: 1 }).bindTooltip(`${activeStorm.storm.name}, current position`).addTo(g);
      }
      return g;
    });
  }, [tracks, activeStorm, layersOn.tracks, light]);

  useEffect(() => {
    setGroup('targets', () => {
      if (!layersOn.targets || !targets) return null;
      const g = L.layerGroup();
      targets.forEach((t) => {
        L.marker([t.lat, t.lon], { pane: 'marks', icon: diamond(t.rank), keyboard: false })
          .bindTooltip(`Target ${t.rank}: ${t.region}<br>σ ${t.sigma.toFixed(2)} °C, ${t.category}`, { direction: 'top', offset: [0, -8] })
          .addTo(g);
      });
      return g;
    });
  }, [targets, layersOn.targets]);

  useEffect(() => {
    setGroup('point', () => (point ? L.circleMarker([point.lat, point.lon], { pane: 'marks', radius: 6, color: '#E8F1F8', weight: 2, fillColor: '#2878B5', fillOpacity: 1, interactive: false }) : null));
  }, [point]);

  const cursorValue = cursor && field && !Number.isNaN(field.values[cellIndex(cursor.lat, cursor.lon)]) ? field.values[cellIndex(cursor.lat, cursor.lon)] : null;

  return (
    <div className={`relative isolate h-full w-full ${light ? 'map-light' : ''}`} role="application" aria-label={onSelect ? `Map of ${label}. Click to select a profile location.` : `Map of ${label}`}>
      <div ref={host} className="h-full w-full" />
      <div className="num pointer-events-none absolute bottom-1 left-1 z-[500] border border-line bg-navy-950/90 px-1 text-xs text-ink" aria-live="off">
        {cursor ? `${fmtLat(cursor.lat)} ${fmtLon(cursor.lon)}${field ? `  ${cursorValue === null ? 'land' : `${fmt(cursorValue, 2)} ${field.unit}`}` : ''}` : (onSelect ? 'Click the map to select a location' : 'Hover for coordinates')}
      </div>
    </div>
  );
}
