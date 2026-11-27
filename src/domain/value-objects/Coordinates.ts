export class Coordinates {
    constructor(
        public readonly latitude: number,
        public readonly longitude: number
    ) {}

    public equals(other: Coordinates): boolean {
        return (
            this.latitude === other.latitude &&
            this.longitude === other.longitude
        );
    }
}
