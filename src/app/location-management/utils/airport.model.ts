import { ICountry } from 'app/location-management/utils/models/country.model';
import {ICity} from '../models/city.model';
import { IAirportType } from '../models/airport-type.model';

export interface IAirport {
    id?: number;
    iata?: string;
    name?: string;
    city?: ICity;
    country?: ICountry;
    countryCodeIso3?: string;
    label?: string;
    type?: IAirportType;
}
