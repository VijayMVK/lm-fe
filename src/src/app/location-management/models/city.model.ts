import { ICountry } from 'app/location-management/utils/models/country.model';

export interface ICity {
    id?: number;
    name?: string;
    label?: string;
    country?: ICountry;
    draft?: boolean;
}
