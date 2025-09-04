import { ICountry } from 'app/location-management/utils/models/country.model';

export interface ICompanyOverviewFilters {
    companyCode?: string;
    companyDescription?: string;
    companyTypes?: any[];
    country?: ICountry[];
    completionRange?: number[];
    lastModifiedDate?: Date[];
    requestStatuses?: any[];
    activeStatuses?: any[];
}

export class CompanyOverviewFilters implements ICompanyOverviewFilters {
    constructor(
        public companyCode?: string,
        public companyDescription?: string,
        public companyTypes?: any[],
        public country?: ICountry[],
        public completionRange?: number[],
        public lastModifiedDate?: Date[],
        public requestStatuses?: any[],
        public activeStatuses?: any[]
    ) {
        this.companyCode = companyCode;
        this.companyDescription = companyDescription;
        this.companyTypes = companyTypes;
        this.country = country;
        this.completionRange = completionRange || [0, 100];
        this.lastModifiedDate = lastModifiedDate;
        this.requestStatuses = [];
        this.activeStatuses = [];
    }
}

export function getValuesFromConstant(constant: any, ignoredValues?: any[]): any[] {
    const allValues = Object.keys(constant).map(key => constant[key]);
    return ignoredValues ? allValues.filter(key => !ignoredValues.includes(key)) : allValues;
}
