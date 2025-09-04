import { ICompany } from 'app/location-management/utils/models/company.model';
import { IRegion } from 'app/location-management/utils/models/region.model'
import { ICountry } from 'app/location-management/utils/models/country.model';
import { ICluster } from './cluster.model';
import { IOperation } from '../utils/operation.model';
import { IAirport } from '../utils/airport.model';
import { ITerminal } from '../utils/terminal.model';

export interface ILocationSizeGeneralInfo {
    locationId?: number;
    name?: string;
    locationType?: string;
    globalShopCode?: string;
    localShopCode?: string;
    hfmShopCode?: string;
    cluster?: ICluster;
    region?: IRegion;
    subregion?: IRegion;
    country?: ICountry;
    company?: ICompany;
    locationStatus?: string;
    totalSqm?: number;
    totalFrontOfHouseSqm?: number;
    totalBackOfHouseSqm?: number;
    totalCommercialSpace?: number;
    shopGrade?: string;
    operation?: IOperation;
    airport?: IAirport;
    terminal?: ITerminal;
    unmappedSpace?: number;
    lastModifiedBy?: string;
    lastModifiedDate?: Date;
    dataAccuracyStatus?: string;
    determinedClass?: string;
}
