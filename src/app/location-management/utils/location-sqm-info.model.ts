import { getFirstDayOfMonth } from 'ngx-bootstrap/chronos';
import { ILocationDetails } from '../models/location-details.model';
import { IBohSqm } from './boh-sqm.model';
import { ILocationSqmCategory } from './location-sqm-category.model';
import { IOtherFohSqm } from './other-foh-sqm.model';
import { ILocationSizeGeneralInfo } from '../models/location-size-general-info.model';

export interface ILocationSqmInfo {
    id?: number;
    location?: ILocationDetails;
    period?: Date | string;
    totalSqm?: number;
    totalCategorySpace?: number;
    totalFrontOfHouseSqm?: number;
    totalOtherSqm?: number;
    totalBackOfHouseSqm?: number;
    otherFohSqm?: IOtherFohSqm;
    locationSqmCategories?: ILocationSqmCategory[];
    bohSqm?: IBohSqm;
    unmappedSpace?: number;
    unmappedSpaceDisplayed?: number;
    unmappedSpaceReason?: string;
    changeReason?: string;
    effectiveDate?: string | Date;
}

export class LocationSqmInfo implements ILocationSqmInfo {
    constructor(
        public id?: number,
        public location?: ILocationDetails,
        public period?: Date,
        public totalSqm?: number,
        public totalFrontOfHouseSqm?: number,
        public totalOtherSqm?: number,
        public totalBackOfHouseSqm?: number,
        public otherFohSqm?: IOtherFohSqm,
        public locationSqmCategories?: ILocationSqmCategory[],
        public bohSqm?: IBohSqm,
        public unmappedSpace?: number,
        public unmappedSpaceReason?: string
    ) {
        this.id = id;
        this.location = location;
        this.period = period || getFirstDayOfMonth(new Date());
        this.totalSqm = totalSqm || 0;
        this.totalFrontOfHouseSqm = totalFrontOfHouseSqm || 0;
        this.totalOtherSqm = totalOtherSqm || 0;
        this.totalBackOfHouseSqm = totalBackOfHouseSqm || 0;
        this.otherFohSqm = otherFohSqm || {};
        (this.locationSqmCategories = locationSqmCategories || []), (this.bohSqm = bohSqm || {});
        this.unmappedSpace = unmappedSpace || 0;
        this.unmappedSpaceReason = unmappedSpaceReason || '';
    }
}

export interface ILocationSizeReasonData {
    reason: string;
    effectiveDate: string | Date;
    locationSizeConfirmed: boolean;
    dataValidation: string;
}

export interface IDataAccuracyParam {
    totalLocationSize: number;
    totalOperationalSpace: number;
    unmappedSpace: number;
    unmappedSpaceReason: string;
}

export interface IDataAccuracyResponse {
    dataAccuracyStatus: string;
}