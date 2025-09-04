import { Component, Input } from '@angular/core';
import { LIST_MODE_VALUE, THUMBNAIL_MODE_VALUE } from '../location-layout-action-bar/location-layout-view-mode.constants';
import { ILayoutVersion } from 'app/location-management/models/layouts-versions.model';
import { ILayoutFile } from 'app/location-management/models/layouts-files.model';
import { LocationLayoutEditViewDataService } from '../location-layout-edit-view-data.service';

@Component({
    selector: 'jhi-location-layout-uploaded-files',
    templateUrl: './location-layout-uploaded-files.component.html',
    styleUrls: ['../../../location-layout.scss']
})
export class LocationLayoutUploadedFilesComponent {
    @Input() viewMode: string;
    @Input() selectedLayout: ILayoutVersion;
    @Input() isPageInEditMode: boolean;

    LIST_MODE_VALUE = LIST_MODE_VALUE;
    THUMBNAIL_MODE_VALUE = THUMBNAIL_MODE_VALUE;
    constructor(private readonly locationLayoutEditViewDataService: LocationLayoutEditViewDataService) {}

    receiveSelectedFiles($event: ILayoutFile[]): void {
        this.locationLayoutEditViewDataService.setSelectedFiles($event);
    }
}
