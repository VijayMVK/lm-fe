import { ILookup } from "../utils/models/lookup.model";

export interface IFlightInfo {
    securityZone?: ILookup,
    concourse?: string,
    gate?: string,
    schengen?: ILookup
};