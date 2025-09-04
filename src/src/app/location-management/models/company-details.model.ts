import { ICurrency } from 'app/location-management/utils/models/currency.model';
import { ICompanyGeneralInfo } from './company-general-info.model';

export interface ICompanyDetails extends ICompanyGeneralInfo {
    companyLegalName?: string;
    companyLegalRepresentative?: string;
    companyRegisterNumber?: string;
    taxNumber?: string;
    address?: string;
    postCode?: string;
    contactPhoneNumber?: string;
    contactNumberPrefix?: string;
    countryISO?: string;
    contactEmail?: string;
    currency?: ICurrency;
    reportingCurrency?: ICurrency;
    fieldsWithErrors?: any;
    alreadyInSubmitStatus?: boolean;
}
