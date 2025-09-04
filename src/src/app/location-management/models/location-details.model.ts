import { ILocationGeneralInfo } from './location-general-info.model';
import { ILookup } from '../utils/models/lookup.model';
import { IGpsInformation } from './gps-information-model';
import { IWsrl3 } from './wsrl3-field-model';
import { ISharedFieldsLocationTransfer } from './shared-fields-location-transfer.model';

export interface ILocationDetails extends ILocationGeneralInfo, ISharedFieldsLocationTransfer {
    reportingActiveStatus?: string;
    reportingAttribute2?: string;
    reportingAttribute3?: string;
    reportingAttribute4?: string;
    reportingAttribute5?: string;
    securityZone?: ILookup;
    concourse?: string;
    gate?: string;
    schengen?: ILookup;
    serviceFormat?: ILookup;
    kitchenConcept?: ILookup;
    locationBrand?: string;
    avoltaBrand?: string;
    avoltaFbBrand?: string;
    avoltaHybridBrand?: string;
    retailMonoBrand?: ILookup;
    fbMonoBrand?: ILookup;
    localStoreCodeFB?: string;
    posTechType?: ILookup;
    posNo?: number;
    address?: string;
    postCode?: string;
    contactNumberPrefix?: string;
    contactNumber?: string;
    contactEmail?: string;
    gpsInformation?: IGpsInformation;
    contractEndDate?: Date;
    isFranchise?: boolean;
    wsrl3?: IWsrl3;
    group?: string;
    dataAccuracyStatus?: string;
}
