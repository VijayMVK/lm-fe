import { IRegion } from 'app/location-management/utils/models/region.model'
import { ICountry } from 'app/location-management/utils/models/country.model';
import { IDivision } from '../utils/models/division.model';
import { ICluster } from './cluster.model';

export interface ICompanyGeneralInfo {
    id?: number;
    code?: string;
    name?: string;
    companyType?: string;
    sapCode?: string;
    region?: IRegion;
    subregion?: IRegion;
    cluster?: ICluster;
    division?: IDivision;
    hfmCode?: string;
    country?: ICountry;
    requestStatus?: string;
    lastModifiedDate?: Date;
    completion?: number;
    activeStatus?: string;
    group?: string;
    companyCode?: string;
    companyName?: string;
    clusterFull?: string;
    divisionFull?: string;
    countryFull?: string;
}

export interface ICompanyOverviewTableRow extends ICompanyGeneralInfo {
    totalLocations?: number;
    approvedLocations?: number;
    openLocations?: number;
    plannedLocations?: number;
    closedLocations?: number;
}

export interface ICompanyRequestParameter {
    totalFields: number;
}
