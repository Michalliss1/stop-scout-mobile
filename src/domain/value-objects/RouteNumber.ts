export class RouteNumber {
    public readonly value: string;

    constructor(rawRouteId: string | number) {
        this.value = this.normalize(rawRouteId);
    }

    private normalize(rawRouteId: string | number): string {
        const routeId = String(rawRouteId);

        if (/^\d+$/.test(routeId) && routeId.length > 3) {
            return routeId.slice(-3);
        }

        return routeId;
    }

    public equals(other: RouteNumber): boolean {
        return this.value === other.value;
    }
}