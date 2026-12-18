// app/(tabs)/two.tsx

import { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { WebView, WebViewMessageEvent } from 'react-native-webview';

import { container } from '../../src/di/container';
import { Stop } from '../../src/domain/entities/Stop';
import { Coordinates } from '../../src/domain/value-objects/Coordinates';
import { useStore } from '../../src/store/useStore';

export default function MapTabScreen() {
  const webViewRef = useRef<WebView>(null);

  const [loadingLoc, setLoadingLoc] = useState(false);
  const [loadingStops, setLoadingStops] = useState(true);
  const [stops, setStops] = useState<Stop[]>([]);

  // Pobieranie przystanków z API ZTM
  useEffect(() => {
    let active = true;

    const loadStops = async () => {
      try {
        const result =
          await container.ztmApiRepository.fetchStopsFromApi();

        if (active) {
          setStops(result);
          console.log('Pobrano przystanki ZTM:', result.length);
        }
      } catch (error) {
        if (active) {
          console.error('Błąd pobierania przystanków:', error);
          Alert.alert(
            'Błąd ZTM',
            'Nie udało się pobrać listy przystanków.'
          );
        }
      } finally {
        if (active) {
          setLoadingStops(false);
        }
      }
    };

    loadStops();

    return () => {
      active = false;
    };
  }, []);

  // Lokalizacja użytkownika
  const handleCenterOnUser = async () => {
    try {
      setLoadingLoc(true);

      const coords =
        await container.locationService.getCurrentPosition();

      if (!coords) {
        Alert.alert(
          'Wymagane uprawnienia',
          'Aplikacja potrzebuje dostępu do lokalizacji.'
        );
        return;
      }

      const jsCode = `
        if (window.userMarker) {
          map.removeLayer(window.userMarker);
        }

        window.userMarker = L.circleMarker(
          [${coords.latitude}, ${coords.longitude}],
          {
            radius: 9,
            fillColor: '#2563EB',
            color: '#FFFFFF',
            weight: 2,
            opacity: 1,
            fillOpacity: 0.9
          }
        ).addTo(map);

        window.userMarker
          .bindPopup('<b>Twoja lokalizacja</b>')
          .openPopup();

        map.setView(
          [${coords.latitude}, ${coords.longitude}],
          16
        );

        true;
      `;

      webViewRef.current?.injectJavaScript(jsCode);
    } catch (error) {
      Alert.alert(
        'Błąd GPS',
        'Nie udało się pobrać aktualnej pozycji urządzenia.'
      );
      console.error(error);
    } finally {
      setLoadingLoc(false);
    }
  };

  // Dodawanie przystanku do ulubionych
  const handleWebViewMessage = (event: WebViewMessageEvent) => {
    try {
      const data = JSON.parse(event.nativeEvent.data);

      if (data.type === 'ADD_FAVORITE') {
        const raw = data.stop;

        const stopEntity = new Stop(
          Number(raw.stopId),
          raw.name,
          new Coordinates(
            Number(raw.lat),
            Number(raw.lon)
          )
        );

        useStore.getState().addFavoriteOptimistic(
          stopEntity,
          container.stopRepository
        );

        Alert.alert(
          'Dodano',
          `Przystanek ${stopEntity.stopName} został dodany do ulubionych.`
        );
      }
    } catch (error) {
      console.error(
        'Błąd obsługi wiadomości WebView:',
        error
      );
    }
  };

  // Przygotowanie danych przystanków dla Leaflet
  const stopsData = stops
    .filter(
      (stop) =>
        Number.isFinite(stop.coordinates.latitude) &&
        Number.isFinite(stop.coordinates.longitude)
    )
    .map((stop) => ({
      id: stop.stopId,
      name: stop.stopName,
      lat: stop.coordinates.latitude,
      lon: stop.coordinates.longitude,
    }));

  const mapHtml = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta
          name="viewport"
          content="width=device-width, initial-scale=1.0, maximum-scale=1.0"
        />

        <link
          rel="stylesheet"
          href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"
        />

        <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>

        <style>
          html, body, #map {
            margin: 0;
            padding: 0;
            width: 100%;
            height: 100%;
          }

          .favorite-button {
            margin-top: 8px;
            padding: 8px;
            background: #2563EB;
            color: white;
            border: none;
            border-radius: 6px;
          }
        </style>
      </head>

      <body>
        <div id="map"></div>

        <script>
          var map = L.map('map').setView(
            [54.352, 18.646],
            14
          );

          L.tileLayer(
            'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
            {
              maxZoom: 19,
              attribution: '© OpenStreetMap'
            }
          ).addTo(map);

          var stops = ${JSON.stringify(stopsData).replace(/</g, '\\u003c')};

          var markersLayer = L.layerGroup().addTo(map);

          function handleFavoriteClick(id, name, lat, lon) {
            var payload = JSON.stringify({
              type: 'ADD_FAVORITE',
              stop: {
                stopId: id,
                name: name,
                lat: lat,
                lon: lon
              }
            });

            window.ReactNativeWebView.postMessage(payload);
          }

          function renderVisibleStops() {
            markersLayer.clearLayers();

            var bounds = map.getBounds();
            var displayed = 0;
            var maxMarkers = 200;

            for (var i = 0; i < stops.length; i++) {
              var stop = stops[i];

              if (!bounds.contains([stop.lat, stop.lon])) {
                continue;
              }

              var marker = L.marker([
                stop.lat,
                stop.lon
              ]);

              var popup = document.createElement('div');

              var title = document.createElement('strong');
              title.textContent = stop.name;

              var button = document.createElement('button');
              button.textContent = '⭐ Dodaj do ulubionych';
              button.className = 'favorite-button';

              button.addEventListener(
                'click',
                (function(s) {
                  return function() {
                    handleFavoriteClick(
                      s.id,
                      s.name,
                      s.lat,
                      s.lon
                    );
                  };
                })(stop)
              );

              popup.appendChild(title);
              popup.appendChild(document.createElement('br'));
              popup.appendChild(button);

              marker.bindPopup(popup);
              markersLayer.addLayer(marker);

              displayed++;

              if (displayed >= maxMarkers) {
                break;
              }
            }
          }

          map.on('moveend', renderVisibleStops);
          map.on('zoomend', renderVisibleStops);

          renderVisibleStops();
        </script>
      </body>
    </html>
  `;

  return (
    <View style={styles.container}>
      <WebView<{}>
        key={loadingStops ? 'loading' : 'loaded'}
        ref={webViewRef}
        originWhitelist={['*']}
        source={{ html: mapHtml }}
        style={styles.map}
        onMessage={handleWebViewMessage}
        javaScriptEnabled
        domStorageEnabled
      />

      {loadingStops && (
        <View style={styles.loadingBox}>
          <ActivityIndicator size="small" color="#2563EB" />
          <Text>Ładowanie przystanków ZTM...</Text>
        </View>
      )}

      <TouchableOpacity
        disabled={loadingLoc}
        onPress={handleCenterOnUser}
        style={styles.fabButton}
      >
        {loadingLoc ? (
          <ActivityIndicator
            color="#FFFFFF"
            size="small"
          />
        ) : (
          <Text style={styles.fabText}>
            📍 Zlokalizuj mnie
          </Text>
        )}
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  map: {
    width: '100%',
    height: '100%',
  },

  loadingBox: {
    position: 'absolute',
    top: 12,
    alignSelf: 'center',
    backgroundColor: '#FFFFFF',
    padding: 12,
    borderRadius: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    elevation: 3,
  },

  fabButton: {
    position: 'absolute',
    bottom: 24,
    right: 24,
    backgroundColor: '#2563EB',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 24,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },

  fabText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 14,
  },
});