// src/infrastructure/storage/mappers/SqliteStopMapper.ts
import { Stop } from '../../../domain/entities/Stop';
import { Coordinates } from '../../../domain/value-objects/Coordinates';
import { SqliteStopRowDto } from '../dto/SqliteStopRowDto';

export class SqliteStopMapper {
  public static toEntity(row: SqliteStopRowDto): Stop {
    const coordinates = new Coordinates(row.stopLat, row.stopLon);

    return new Stop(
      row.stopId,
      row.stopName,
      coordinates,
      row.stopDesc || undefined,
      row.notes || undefined
    );
  }

  public static toRow(entity: Stop): SqliteStopRowDto {
    return {
      stopId: entity.stopId,
      stopName: entity.stopName,
      stopDesc: entity.stopDesc || null,
      stopLat: entity.coordinates.latitude,
      stopLon: entity.coordinates.longitude,
      notes: entity.notes || null,
    };
  }
}