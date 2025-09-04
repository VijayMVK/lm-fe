import { Component } from '@angular/core';
import { EXCLUDED_LOCATIONS_DESCRIPTION, INACTIVE_SHOPS_FILTERS } from 'app/location-management/utils/location-management-messages.constants';

@Component({
    selector: 'jhi-location-size-table-overlay-panel',
    templateUrl: './location-size-table-overlay-panel.component.html',
    styleUrls: ['../../../../location-management.scss']
})
export class LocationSizeTableOverlayPanelComponent {
    EXCLUDED_LOCATIONS_DESCRIPTION = EXCLUDED_LOCATIONS_DESCRIPTION;
    INACTIVE_SHOPS_FILTERS = INACTIVE_SHOPS_FILTERS;
    constructor() {}
}
