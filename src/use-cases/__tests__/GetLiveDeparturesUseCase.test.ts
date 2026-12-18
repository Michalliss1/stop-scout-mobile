import { Departure } from '../../domain/entities/Departure';
import { IZtmApiRepository } from '../../domain/repositories/IZtmApiRepository';
import { GetLiveDeparturesUseCase } from '../GetLiveDeparturesUseCase';

describe('GetLiveDeparturesUseCase', () => {
  let mockApiRepo: jest.Mocked<IZtmApiRepository>;
  let useCase: GetLiveDeparturesUseCase;

  beforeEach(() => {
    jest.useFakeTimers();
    jest.setSystemTime(new Date('2026-10-15T12:00:00'));

    mockApiRepo = {
      fetchStopsFromApi: jest.fn(),
      fetchDepartures: jest.fn(),
    };

    useCase = new GetLiveDeparturesUseCase(mockApiRepo);
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('odrzuca kursy starsze niż 2 minuty, a zachowuje te z ostatnich 2 minut i przyszłe', async () => {
    const rawData: Departure[] = [
      new Departure('1', 2, 'Jelitkowo', '11:57', undefined, 0),    // 3 min temu -> ODRZUCIĆ
      new Departure('2', 6, 'Łostowice', '11:58', undefined, 0),    // 2 min temu -> ZOSTAWIĆ
      new Departure('3', 9, 'Strzyża', '11:59', undefined, 0),      // 1 min temu -> ZOSTAWIĆ
      new Departure('4', 10177, 'Migowo', '12:05', undefined, 0),   // przyszłość -> ZOSTAWIĆ
    ];

    mockApiRepo.fetchDepartures.mockResolvedValue(rawData);

    const result = await useCase.execute(2072);

    expect(mockApiRepo.fetchDepartures).toHaveBeenCalledWith(2072);
    expect(result).toHaveLength(3);
    expect(result.map((d) => d.routeNumber.value)).toEqual(['6', '9', '177']);
  });

  it('daje priorytet estimatedTime przed theoreticalTime przy sprawdzaniu reguły 2 minut', async () => {
    const rawData: Departure[] = [
      new Departure('1', 8, 'Stogi', '11:55', '12:03', 480),
    ];

    mockApiRepo.fetchDepartures.mockResolvedValue(rawData);

    const result = await useCase.execute(2072);
    expect(result).toHaveLength(1);
    expect(result[0].routeNumber.value).toBe('8');
  });
});