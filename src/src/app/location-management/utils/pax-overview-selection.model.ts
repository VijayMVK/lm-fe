import { ICompany } from 'app/location-management/utils/models/company.model';
import { IRegion } from 'app/location-management/utils/models/region.model';
import { ICountry } from 'app/location-management/utils/models/country.model';

export interface IPaxOverviewSelection {
    subregions?: IRegion[];
    countries?: ICountry[];
    companies?: ICompany[];
}
