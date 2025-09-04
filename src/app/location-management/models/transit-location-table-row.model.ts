import { ICountry } from 'app/location-management/utils/models/country.model';
import { ITerminal } from '../utils/terminal.model';
import { ICity } from './city.model';

export interface ITransitLocationRow {
    id?: number;
    name?: string;
    type?: any;
    iata?: string;
    country?: ICountry;
    cities?: ICity[];
    terminals?: ITerminal[];
}
