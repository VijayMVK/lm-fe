import { ICompany } from 'app/location-management/utils/models/company.model';
import { IManagementCountry } from 'app/location-management/utils/models/country.model';
import { IOperation } from '../utils/operation.model';
import { ITransitLocation } from './transit-location.model';

export interface IManagementOperation extends IOperation {
    country?: IManagementCountry;
    companies?: ICompany[];
    transitLocations?: ITransitLocation[];
}
