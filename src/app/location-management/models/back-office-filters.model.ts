export interface IBackOfficeFilters {
    name?: string;
    iso2?: string;
    iso3?: string;
    alternateCode?: string;
}

export class BackOfficeFilters implements IBackOfficeFilters {
    constructor(public name?: string, public iso2?: string, public iso3?: string, public alternateCode?: string) {
        this.name = name;
        this.iso2 = iso2;
        this.iso3 = iso3;
        this.alternateCode = alternateCode;
    }
}

export function getValuesFromConstant(constant: any, ignoredValues?: any[]): any[] {
    const allValues = Object.keys(constant).map(key => constant[key]);
    return ignoredValues ? allValues.filter(key => !ignoredValues.includes(key)) : allValues;
}
