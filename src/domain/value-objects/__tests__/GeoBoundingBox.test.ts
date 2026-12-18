import { Coordinates } from '../Coordinates';
import { GeoBoundingBox } from '../GeoBoundingBox';

describe('Value Object: GeoBoundingBox', () => {
  it('rzuca wyjątek, jeśli minLat > maxLat lub minLon > maxLon', () => {
    expect(() => new GeoBoundingBox(55.0, 54.0, 18.0, 19.0, 15)).toThrow(
      'Wartość minLat nie może być większa niż maxLat.'
    );
    expect(() => new GeoBoundingBox(54.0, 55.0, 19.0, 18.0, 15)).toThrow(
      'Wartość minLon nie może być większa niż maxLon.'
    );
  });

  it('włącza renderowanie markerów tylko od wymaganego poziomu przybliżenia (zoom >= 15)', () => {
    const boxLowZoom = new GeoBoundingBox(54.3, 54.4, 18.6, 18.7, 14);
    const boxMinZoom = new GeoBoundingBox(54.3, 54.4, 18.6, 18.7, 15);
    const boxHighZoom = new GeoBoundingBox(54.3, 54.4, 18.6, 18.7, 18);

    expect(boxLowZoom.shouldRenderMarkers()).toBe(false);
    expect(boxMinZoom.shouldRenderMarkers()).toBe(true);
    expect(boxHighZoom.shouldRenderMarkers()).toBe(true);
  });

  it('sprawdza, czy punkt Coordinates mieści się wewnątrz wycinka mapy', () => {
    const box = new GeoBoundingBox(54.3, 54.4, 18.5, 18.7, 16);

    const inside = new Coordinates(54.35, 18.6);
    const onBorder = new Coordinates(54.3, 18.5);
    const outsideLat = new Coordinates(54.45, 18.6);
    const outsideLon = new Coordinates(54.35, 18.8);

    expect(box.contains(inside)).toBe(true);
    expect(box.contains(onBorder)).toBe(true);
    expect(box.contains(outsideLat)).toBe(false);
    expect(box.contains(outsideLon)).toBe(false);
  });
});