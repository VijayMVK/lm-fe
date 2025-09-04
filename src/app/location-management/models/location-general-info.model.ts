import { ICompany } from 'app/location-management/utils/models/company.model';
import { ICurrency } from 'app/location-management/utils/models/currency.model';
import { IRegion } from 'app/location-management/utils/models/region.model'
import { ICountry } from 'app/location-management/utils/models/country.model';
import { IDivision } from '../utils/models/division.model';
import { IAirport } from '../utils/airport.model';
import { IOperation } from '../utils/operation.model';
import { ITerminal } from '../utils/terminal.model';
import { IBackOffice } from './back-office.model';
import { IBranch } from './branch.model';
import { ICity } from './city.model';
import { ICluster } from './cluster.model';
import { ILookup } from '../utils/models/lookup.model';


export interface ILocationGeneralInfo {
    // fields that are also present in the grid
    id?: number;
    locationId?: number;
    locationStatus?: string | ILookup;
    globalName?: string;
    locationType?: string;
    globalCode?: string;
    localShopCode?: string;
    sapSiteCode?: string;
    groupName?: string;
    businessType?: string;
    localStoreName?: string;
    hfmShopCode?: string;
    region?: IRegion;
    subregion?: IRegion;
    cluster?: ICluster;
    division?: IDivision;
    company?: ICompany;
    country?: ICountry;
    city?: ICity;
    operation?: IOperation;
    airport?: IAirport;
    terminal?: ITerminal;
    supplyChainRegion?: string;
    branch?: IBranch;
    backOffice?: IBackOffice;
    salesType?: string;
    channel?: ILookup;
    terminalPassengerType?: string | ILookup;
    shopType?: string | ILookup;
    financialShopType?: ILookup;
    shopGrade?: string | ILookup;
    taxationType?: string;
    erpType?: string;
    posTech?: ILookup;
    localSellingCurrency?: ICurrency;
    localReportingCurrency?: ICurrency;
    is24Hours?: boolean;
    wsrl1?: string;
    wsrl2?: string;
    locationMisCode?: string;
    countryMisCode?: string;
    branchMisCode?: string;
    backofficeMisCode?: string;
    requestStatus?: string;
    lastModifiedDate?: Date;
    lastModifiedBy?: string;
    shopStatus?: number;
    totalCommercialSpace?: number;
    totalContractualSpace?: number;
    totalSqm?: number;
}
