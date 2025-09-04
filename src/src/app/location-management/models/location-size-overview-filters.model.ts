import { ICompany } from 'app/location-management/utils/models/company.model';
import { ICountry } from 'app/location-management/utils/models/country.model';
import { ICluster } from './cluster.model';
import { ILookup } from '../utils/models/lookup.model';

export interface ILocationSizeOverviewFilters {
    name?: string;
    dataAccuracyStatus?: ILookup[];
    reportingActiveStatus?: ILookup[];
    locationType?: any[];
    globalShopCode?: string;
    localShopCode?: string;
    hfmCode?: string;
    cluster?: ICluster[];
    country?: ICountry[];
    company?: ICompany[];
    locationStatus?: any[];
    shopGrade?: string;
    operation?: string;
    airport?: string;
    terminal?: string;
    totalCommercialSpace?: number;
    lastModifiedBy?: string;
    lastModifiedDate?: Date[];
}

export class LocationSizeOverviewFilters implements ILocationSizeOverviewFilters {
    constructor(
        public name?: string,
        public locationType?: any[],
        public globalShopCode?: string,
        public localShopCode?: string,
        public hfmShopCode?: string,
        public cluster?: ICluster[],
        public country?: ICountry[],
        public company?: ICompany[],
        public locationStatus?: any[],
        public shopGrade?: string,
        public operation?: string,
        public airport?: string,
        public terminal?: string,
        public totalCommercialSpace?: number,
        public lastModifiedBy?: string,
        public lastModifiedDate?: Date[]
    ) {
        this.name = name;
        this.locationType = locationType;
        this.globalShopCode = globalShopCode;
        this.localShopCode = localShopCode;
        this.hfmShopCode = hfmShopCode;
        this.cluster = cluster;
        this.country = country;
        this.company = company;
        this.locationStatus = locationStatus;
        this.shopGrade = shopGrade;
        this.operation = operation;
        this.airport = airport;
        this.terminal = terminal;
        this.totalCommercialSpace = totalCommercialSpace;
        this.lastModifiedBy = lastModifiedBy;
        this.lastModifiedDate = lastModifiedDate;
    }
}

export function getValuesFromConstant(constant: any, ignoredValues?: any[]): any[] {
    const allValues = Object.keys(constant).map(key => constant[key]);
    return ignoredValues ? allValues.filter(key => !ignoredValues.includes(key)) : allValues;
}
