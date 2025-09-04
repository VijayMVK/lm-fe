import { ICountry } from 'app/location-management/utils/models/country.model';

export interface IBranch {
    id?: number;
    code?: string;
    name?: string;
    description?: string;
    draft?: boolean;
    label?: string;
    country?: ICountry;
    branch?: IBranch;
}
