import { IWorkingDay } from './working-days.model';
import { ILookup } from '../utils/models/lookup.model';

export interface ILoyaltyRightPanelResponse {
    location: ILoyaltyLocation,
    loyalty: ILoyalty
};

export interface ILoyaltyLocation {
    locationId: number;
    globalCode?: string;
    localCode?: string;
    storeName?: string;
    brandType?: string;
    brands?: number;
    country?: string;
    categories?: ILookup[];
    locationType?: string;
    transitLocationCode?: string;
    transitLocationName?: string;
    terminalCode?: string;
    concourse?: string;
    gate?: string;
    security?: string;
    gps?: string;
    locationStatus?: string;
    openingHours?: IWorkingDay[];
    is24Hours?: boolean;
    serviceType?: string;
    cuisineType?: string;
    activeStatus?: string;
};

export interface ILoyalty {
    id: number;
    locationId: number;
    dietaryTypes?: ILookup[];
    locationLongDescription?: string;
    locationPhone?: string;
    loyaltyParticipation?: boolean;
    insertDateClubAvolta?: Date | string;
    menuUrl?: string;
    openTableId?: string;
    preOrder?: boolean;
};