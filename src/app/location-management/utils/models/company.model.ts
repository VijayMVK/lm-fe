import { IRegion } from './region.model';
export interface ICompany {
    id?: number;
    code?: string;
    group?: string;
    description?: string;
    name?: string;
    label?: string;
    region?: IRegion;
    subregion?: IRegion;
    countryId?: number;
    subregionId?: number;
}

export class Company implements ICompany {
    constructor(public id?: number, public code?: string, public description?: string, public label?: string) {}
}
