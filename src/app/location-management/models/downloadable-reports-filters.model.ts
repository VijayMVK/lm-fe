import { ICountry } from 'app/location-management/utils/models/country.model';

export interface IDownloadableReportsFilters {
    code?: string;
    name?: string;
    country?: ICountry[];
}

export class DownloadableReportsFilters implements IDownloadableReportsFilters {
    constructor(public code?: string, public name?: string, public country?: ICountry[]) {
        this.code = code;
        this.name = name;
        this.country = country;
    }
}

export function getValuesFromConstant(constant: any, ignoredValues?: any[]): any[] {
    const allValues = Object.keys(constant).map(key => constant[key]);
    return ignoredValues ? allValues.filter(key => !ignoredValues.includes(key)) : allValues;
}
