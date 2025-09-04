import { Component, Input } from '@angular/core';
import { DATA_ACCURACY_STATUS } from 'app/location-management/utils/location-size-data-accuracy-status.constants';

@Component({
    selector: 'jhi-location-size-status-indicator',
    templateUrl: './location-size-status-indicator.component.html',
    styleUrls: ['../../../../location-management.scss']
})
export class LocationSizeStatusIndicatorComponent {
    _dataAccuracyStatus: string = DATA_ACCURACY_STATUS.UNVERIFIED;
    _dataAccuracyStatusClass: string = DATA_ACCURACY_STATUS.UNVERIFIED.toLocaleLowerCase();
    @Input() isDialog: boolean = false;
    @Input() isInfo: boolean = false;
    @Input() set dataAccuracyStatus(value: string) {
        this._dataAccuracyStatus = value || this._dataAccuracyStatus;
    }
    @Input() set dataAccuracyStatusClass(value: string) {
        this._dataAccuracyStatusClass = value || this._dataAccuracyStatusClass;
    }
}
