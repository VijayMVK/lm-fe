import { ICompany } from 'app/location-management/utils/models/company.model';
import { IManagementCountry } from 'app/location-management/utils/models/country.model';
import { ITransitLocation } from './transit-location.model';

export interface IOperationRow {
    id?: number;
    code?: string;
    name?: string;
    country?: IManagementCountry;
    companies?: ICompany[];
    transitLocations?: ITransitLocation[];
    type?: any;
}
