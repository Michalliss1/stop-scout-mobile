import { Coordinates } from "./Coordinates";

export class GeoBoundingBox {
    constructor(
        public readonly northEast: Coordinates,
        public readonly southWest: Coordinates
    ) {}

    public contains(point: Coordinates): boolean {
        return (
            point.latitude <= this.northEast.latitude &&
            point.latitude >= this.southWest.latitude &&
            point.longitude <= this.northEast.longitude &&
            point.longitude >= this.southWest.longitude
        );
    }
}