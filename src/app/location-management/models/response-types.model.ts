import { IRegion } from 'app/location-management/utils/models/region.model'

export interface ICompanyRegionResponseType {
    countryId: number;
    regions: IRegion[];
}

export interface ICompanySubregionResponseType {
    countryId: number;
    subregions: IRegion[];
}
