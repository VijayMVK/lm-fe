import { Injectable } from '@angular/core';
import {
    LOCATION_STATUS_FILTERED_VIEW,
    LOCATION_TYPE_FILTERED_VIEW,
    REPORTING_ACTIVE_STATUS_FILTERED_VIEW,
    SALES_TYPE_FILTERED_VIEW,
    SHOP_TYPE_FILTERED_VIEW
} from '../utils/location-size-filtered-view.constants';

@Injectable({
    providedIn: 'root'
})
export class LocationSizeSpecificFiltersService {
    constructor() {}

    addSpecificFilters(): any {
        return {
            locationStatuses: LOCATION_STATUS_FILTERED_VIEW,
            locationTypes: LOCATION_TYPE_FILTERED_VIEW,
            salesTypes: SALES_TYPE_FILTERED_VIEW,
            shopTypes: SHOP_TYPE_FILTERED_VIEW,
            reportingActiveStatus: REPORTING_ACTIVE_STATUS_FILTERED_VIEW
        };
    }
}
