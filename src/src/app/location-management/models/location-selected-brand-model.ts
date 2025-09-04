import { ILookup } from "../utils/models/lookup.model";

export interface ILocationSelectedBrand {
    locationBrand?: string;
    avoltaBrand?: string;
    avoltaFbBrand?: string;
    avoltaHybridBrand?: string;
    retailMonoBrand?: ILookup;
    fbMonoBrand?: ILookup;
};