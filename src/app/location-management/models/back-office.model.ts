import { ICompany } from 'app/location-management/utils/models/company.model';
import { ICountry } from 'app/location-management/utils/models/country.model';
import {IBranch} from './branch.model';

export interface IBackOffice {
    id?: number;
    code?: string;
    codeSmall?: string;
    name?: string;
    description?: string;
    label?: string;
    draft?: boolean;
    branchId?: number;
    country?: ICountry;
    company?: ICompany;
    branch?: IBranch;
    backOffice?: IBackOffice;
}

export interface IManagementBackOffice extends IBackOffice {
    codeIso?: string;
    codeAlternative?: string;
}
