import { ICompany } from 'app/location-management/utils/models/company.model';
import { IRegion } from 'app/location-management/utils/models/region.model';
import { ICountry } from 'app/location-management/utils/models/country.model';
import { IOperation } from './operation.model';
import { IPaxPeriodColumn } from './pax-table-period.model';

export interface IPaxByDestinationRow {
    id?: number;
    subregion?: IRegion;
    country?: ICountry;
    company?: ICompany;
    operation?: IOperation;
    destinationCountry?: ICountry;
    periods?: IPaxPeriodColumn[];
}
