import { ICompany } from 'app/location-management/utils/models/company.model';
import { IManagementCountry } from 'app/location-management/utils/models/country.model';

export interface IDownloadableReportsRow {
    id?: number;
    code?: string;
    name?: string;
    country?: IManagementCountry;
    companies?: ICompany[];
    type?: any;
}
