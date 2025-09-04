import { IManagementCountry } from 'app/location-management/utils/models/country.model';
import { ITerminal } from '../utils/terminal.model';
import { ICity } from './city.model';

export interface ITransitLocation {
    id?: number;
    description?: string;
    type?: any;
    iata?: string;
    name?: string;
    country?: IManagementCountry;
    cities?: ICity[];
    terminals?: ITerminal[];
}
