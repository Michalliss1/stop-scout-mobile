import { ZtmDepartureDto } from '../../dto/ZtmDepartureDto';
import { ZtmStopDto } from '../../dto/ZtmStopDto';
import { ZtmApiMapper } from '../ZtmApiMapper';

describe('Mapper: ZtmApiMapper', () => {
  it('generuje unikalne identyfikatory encji Departure nawet przy zduplikowanym dto.id z API ZTM', () => {
    const duplicateApiPayload: ZtmDepartureDto[] = [
      {
        id: 'TRIP_9981',
        routeId: 10177,
        headsign: 'Brętowo PKM',
        theoreticalTime: '2026-10-15T12:10:00Z',
        delayInSeconds: 60,
      },
      {
        id: 'TRIP_9981', // Celowy duplikat ID z API
        routeId: 10177,
        headsign: 'Brętowo PKM',
        theoreticalTime: '2026-10-15T12:10:00Z',
        delayInSeconds: 60,
      },
    ];

    const entities = duplicateApiPayload.map((dto, index) =>
      ZtmApiMapper.toDepartureEntity(dto, index)
    );

    expect(entities).toHaveLength(2);
    expect(entities[0].id).not.toBe(entities[1].id);
    expect(entities[0].routeNumber.value).toBe('177');
  });

  it('tworzy bezpieczny identyfikator oraz nazwę zastępczą przy brakujących polach DTO', () => {
    const rawDeparture: ZtmDepartureDto = {
      routeId: 6,
      headsign: 'Łostowice Świętokrzyska',
      theoreticalTime: '12:30',
    };

    const rawStop: ZtmStopDto = {
      stopId: 2072,
      stopName: null,
      stopDesc: null,
      stopLat: 54.352,
      stopLon: 18.646,
    };

    const departure = ZtmApiMapper.toDepartureEntity(rawDeparture, 0);
    const stop = ZtmApiMapper.toStopEntity(rawStop);

    expect(departure.id).toBe('6-12:30-0');
    expect(stop.stopName).toBe('Przystanek #2072');
  });
});