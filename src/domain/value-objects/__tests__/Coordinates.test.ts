import { Coordinates } from '../Coordinates';

describe('Value Object: Coordinates', () => {
  it('tworzy poprawną instancję dla prawidłowych danych geograficznych', () => {
    const coords = new Coordinates(54.352, 18.646, 5.0);

    expect(coords.latitude).toBe(54.352);
    expect(coords.longitude).toBe(18.646);
    expect(coords.accuracy).toBe(5.0);
  });

  it('rzuca wyjątek przy próbie utworzenia współrzędnych spoza zakresu', () => {
    expect(() => new Coordinates(95, 18.0)).toThrow('Nieprawidłowa szerokość');
    expect(() => new Coordinates(-91, 18.0)).toThrow('Nieprawidłowa szerokość');
    expect(() => new Coordinates(54.0, 185)).toThrow('Nieprawidłowa długość');
    expect(() => new Coordinates(54.0, -181)).toThrow('Nieprawidłowa długość');
    expect(() => new Coordinates(NaN, 18.0)).toThrow();
  });

  it('porównuje współrzędne metodą equals()', () => {
    const point1 = new Coordinates(54.352, 18.646);
    const point2 = new Coordinates(54.352, 18.646);
    const point3 = new Coordinates(54.37, 18.61);

    expect(point1.equals(point2)).toBe(true);
    expect(point1.equals(point3)).toBe(false);
    expect(point1.equals(null)).toBe(false);
  });

  it('oblicza odległość za pomocą wzoru Haversine (distanceToInMeters)', () => {
    const gdanskGlowny = new Coordinates(54.352, 18.646);
    const sopotStacja = new Coordinates(54.4418, 18.56);

    expect(gdanskGlowny.distanceToInMeters(gdanskGlowny)).toBe(0);

    const distance = gdanskGlowny.distanceToInMeters(sopotStacja);
    expect(distance).toBeGreaterThan(11000);
    expect(distance).toBeLessThan(12000);
  });
});