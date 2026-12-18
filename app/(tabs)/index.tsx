import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { container } from '../../src/di/container';
import { Departure } from '../../src/domain/entities/Departure';
import { Stop } from '../../src/domain/entities/Stop';
import { useStore } from '../../src/store/useStore';

export default function HomeScreen() {
  const user = useStore((state) => state.user);
  const favoriteStops = useStore((state) => state.favoriteStops);
  const logout = useStore((state) => state.logout);

  const [selectedStop, setSelectedStop] = useState<Stop | null>(null);
  const [departures, setDepartures] = useState<Departure[]>([]);
  const [loading, setLoading] = useState(false);

  const loadDepartures = useCallback(async (stopId: number) => {
    try {
      setLoading(true);

      const result =
        await container.liveDeparturesUseCase.execute(stopId);

      setDepartures(result);
    } catch (error) {
      console.error('Błąd pobierania odjazdów:', error);
      Alert.alert(
        'Błąd ZTM',
        'Nie udało się pobrać odjazdów.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (user) {
      useStore.getState().loadFavorites(container.stopRepository)
        .catch((error) => {
          console.error('Błąd ładowania ulubionych:', error);
        });
    }
  }, [user]);

  useEffect(() => {
    if (
      selectedStop &&
      !favoriteStops.some(
        (stop) => stop.stopId === selectedStop.stopId
      )
    ) {
      setSelectedStop(null);
      setDepartures([]);
    }
  }, [favoriteStops, selectedStop]);

  const selectStop = (stop: Stop) => {
    setSelectedStop(stop);
    loadDepartures(stop.stopId);
  };

  const removeFavorite = async (stopId: number) => {
    await useStore.getState().removeFavoriteOptimistic(
      stopId,
      container.stopRepository
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>🚋 Stop Scout</Text>

        <Pressable onPress={logout}>
          <Text style={styles.logout}>Wyloguj</Text>
        </Pressable>
      </View>

      <Text style={styles.sectionTitle}>
        ⭐ Ulubione przystanki
      </Text>

      {favoriteStops.length === 0 ? (
        <Text style={styles.empty}>
          Nie masz jeszcze ulubionych przystanków.
          Dodaj przystanek na mapie.
        </Text>
      ) : (
        <View style={styles.favoritesList}>
          <FlatList
            data={favoriteStops}
            keyExtractor={(item) => String(item.stopId)}
            renderItem={({ item }) => (
              <View style={styles.stopRow}>
                <Pressable
                  style={styles.stopButton}
                  onPress={() => selectStop(item)}
                >
                  <Text style={styles.stopName}>
                    {item.stopName}
                  </Text>
                  <Text style={styles.stopId}>
                    ID: {item.stopId}
                  </Text>
                </Pressable>

                <Pressable
                  onPress={() => removeFavorite(item.stopId)}
                  style={styles.removeButton}
                >
                  <Text style={styles.removeText}>Usuń</Text>
                </Pressable>
              </View>
            )}
          />
        </View>
      )}

      <Text style={styles.sectionTitle}>
        🚋 Odjazdy na żywo
      </Text>

      {!selectedStop ? (
        <Text style={styles.empty}>
          Wybierz ulubiony przystanek, aby zobaczyć odjazdy.
        </Text>
      ) : (
        <>
          <Text style={styles.selectedStop}>
            {selectedStop.stopName}
          </Text>

          <Pressable
            style={styles.refreshButton}
            onPress={() => loadDepartures(selectedStop.stopId)}
          >
            <Text style={styles.refreshText}>
              🔄 Odśwież odjazdy
            </Text>
          </Pressable>

          {loading ? (
            <ActivityIndicator
              size="large"
              color="#2563EB"
            />
          ) : departures.length === 0 ? (
            <Text style={styles.empty}>
              Brak aktualnych odjazdów.
            </Text>
          ) : (
            <ScrollView style={styles.departuresList}>
              {departures.map((departure) => (
                <View
                  key={departure.id}
                  style={styles.departureCard}
                >
                  <View style={styles.routeBadge}>
                    <Text style={styles.routeText}>
                      {departure.routeNumber.value}
                    </Text>
                  </View>

                  <View style={styles.departureInfo}>
                    <Text style={styles.headsign}>
                      {departure.headsign}
                    </Text>

                    <Text style={styles.time}>
                      {new Date(departure.theoreticalTime).toLocaleTimeString('pl-PL', {
                        hour: '2-digit',
                        minute: '2-digit',
                        timeZone: 'Europe/Warsaw',
                      })}
                    </Text>
                  </View>

                  <Text
                    style={[
                      styles.delay,
                      departure.delay.severity === 'MAJOR' &&
                        styles.majorDelay,
                    ]}
                  >
                    {departure.delay.formattedText}
                  </Text>
                </View>
              ))}
            </ScrollView>
          )}
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: '#F9FAFB',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#2563EB',
  },
  logout: {
    color: '#DC2626',
    fontWeight: 'bold',
  },
  sectionTitle: {
    fontSize: 19,
    fontWeight: 'bold',
    marginBottom: 12,
    color: '#1F2937',
  },
  empty: {
    color: '#6B7280',
    marginBottom: 20,
  },
  favoritesList: {
    maxHeight: 200,
    marginBottom: 20,
  },
  stopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    padding: 12,
    marginBottom: 8,
    borderRadius: 10,
    elevation: 2,
  },
  stopButton: {
    flex: 1,
  },
  stopName: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  stopId: {
    color: '#6B7280',
    fontSize: 12,
  },
  removeButton: {
    padding: 8,
  },
  removeText: {
    color: '#DC2626',
    fontWeight: 'bold',
  },
  selectedStop: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  refreshButton: {
    backgroundColor: '#2563EB',
    padding: 12,
    borderRadius: 10,
    alignItems: 'center',
    marginBottom: 16,
  },
  refreshText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  departuresList: {
    flex: 1,
  },
  departureCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    padding: 12,
    borderRadius: 10,
    marginBottom: 8,
  },
  routeBadge: {
    backgroundColor: '#2563EB',
    padding: 10,
    borderRadius: 8,
    minWidth: 48,
    alignItems: 'center',
  },
  routeText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  departureInfo: {
    flex: 1,
    marginLeft: 12,
  },
  headsign: {
    fontWeight: 'bold',
    fontSize: 15,
  },
  time: {
    color: '#6B7280',
    marginTop: 4,
  },
  delay: {
    color: '#059669',
    fontWeight: 'bold',
  },
  majorDelay: {
    color: '#DC2626',
  },
});