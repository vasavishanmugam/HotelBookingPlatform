export interface Room {
    id: number;
    roomNumber: string;
    roomType: string;
    pricePerNight: number;
    isAvailable: boolean;
}

export interface PagedResult<T> {
    items: T[];
    totalCount: number;
    pageNumber: number;
    pageSize: number;
    totalPages: number;
}

export interface RoomQueryParams {
    roomType?: string;
    minPrice?: number;
    maxPrice?: number;
    isAvailable?: boolean;
    sortBy?: string,
    pageNumber: number;
    pageSize: number;
}