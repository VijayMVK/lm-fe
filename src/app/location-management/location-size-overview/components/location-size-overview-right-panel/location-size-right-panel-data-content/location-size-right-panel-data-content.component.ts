import { Component, Input, OnInit } from '@angular/core';
import { BOH_FIELDS } from 'app/location-management/utils/boh-fields.constants';
import { LOCATION_TYPES } from 'app/location-management/utils/location-management-form.constants';
import { UNMAPPED_SPACE_FORMULA_TOOLTIP } from 'app/location-management/utils/location-management-messages.constants';
import { LocationManagementTrackByService } from 'app/location-management/utils/location-management-track-by.service';
import { ILocationSqmInfo } from 'app/location-management/utils/location-sqm-info.model';
import { OTHER_FOH_FIELDS } from 'app/location-management/utils/other-foh-sqm-fields.constants';
import { UNMAPPED_SPACE_FIELDS } from 'app/location-management/utils/unmapped-space-fields.constants';
import { ILocationSizeRightPanelField } from 'app/location-management/utils/models/form-field.model';

@Component({
    selector: 'jhi-location-size-right-panel-data-content',
    templateUrl: './location-size-right-panel-data-content.component.html',
    styleUrls: ['../../../../location-management.scss']
})
export class LocationSizeRightPanelDataContentComponent implements OnInit {
    @Input() locationSqmData: ILocationSqmInfo;
    @Input() unitOfMeasure: string;

    UNMAPPED_SPACE_FORMULA_TOOLTIP = UNMAPPED_SPACE_FORMULA_TOOLTIP;
    locationSizeOtherFohFields: ILocationSizeRightPanelField[];
    locationSizeBohFields: ILocationSizeRightPanelField[];
    locationSizeUnmappedSpaceFields: ILocationSizeRightPanelField[];

    constructor(public locationManagementTrackByService: LocationManagementTrackByService) {}

    ngOnInit() {
        this.locationSizeOtherFohFields = OTHER_FOH_FIELDS;
        this.locationSizeBohFields = BOH_FIELDS;
        this.locationSizeUnmappedSpaceFields = UNMAPPED_SPACE_FIELDS;
    }

    isTradingOrNonTradingArea(): boolean {
        return (
            !!this.locationSqmData &&
            !!this.locationSqmData.location &&
            [LOCATION_TYPES.TRADING_AREA, LOCATION_TYPES.NON_TRADING_AREA].includes(this.locationSqmData.location.locationType)
        );
    }
}
