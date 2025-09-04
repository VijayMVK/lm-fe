import { Component, DestroyRef, EventEmitter, inject, Input, Output, ViewChild } from '@angular/core';
import { ILocationDetails } from 'app/location-management/models/location-details.model';
import { LocationLayoutEditViewService } from '../location-layout-edit-view.service';
import { ILayoutVersion } from 'app/location-management/models/layouts-versions.model';
import { AlertService } from 'app/location-management/utils/services/alert.service';
import { BYTES, MEGA_BYTES } from 'app/location-management/utils/file-size.constants';
import { CAD_OPTIONS, LAYOUT_STATUS_OPTIONS } from './location-layout-details.constants';
import { LOCATION_LAYOUT_PERMISSION_DENIED_TOOLTIP } from 'app/location-management/utils/location-management-messages.constants';
import { LocationLayoutPermissionsService } from 'app/location-management/utils/location-layout-permissions.service';
import { LocationLayoutEditViewDataService } from '../location-layout-edit-view-data.service';
import { isLayoutArchived } from 'app/location-management/utils/location-layout-general.constants';
import { IsArchiveVersionsNodeSelectedPipe } from 'app/location-management/utils/view-pipes/is-archive-versions-node-selected.pipe';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NgForm } from '@angular/forms';

@Component({
    selector: 'jhi-location-layout-details',
    templateUrl: './location-layout-details.component.html',
    styleUrls: ['../../../location-layout.scss']
})
export class LocationLayoutDetailsComponent {
    @Input() layoutDetails: ILayoutVersion;
    @Input() locationDetails: ILocationDetails;
    @Input() isPageInEditMode: boolean;
    @Output() onLayoutDetailsSave: EventEmitter<ILayoutVersion> = new EventEmitter();
    @Output() onLayoutDetailsClose: EventEmitter<void> = new EventEmitter();
    @ViewChild('layoutDetailForm') layoutDetailForm: NgForm;

    BYTES = BYTES;
    MEGA_BYTES = MEGA_BYTES;

    layoutStatusOptions = LAYOUT_STATUS_OPTIONS;
    cadOptions = CAD_OPTIONS;
    LOCATION_LAYOUT_PERMISSION_DENIED_TOOLTIP = LOCATION_LAYOUT_PERMISSION_DENIED_TOOLTIP;
    private readonly destroyRef = inject(DestroyRef);

    constructor(
        private readonly alertService: AlertService,
        public locationLayoutEditViewDataService: LocationLayoutEditViewDataService,
        private readonly locationLayoutEditViewService: LocationLayoutEditViewService,
        private readonly locationLayoutPermissionsService: LocationLayoutPermissionsService,
        private readonly isArchiveVersionsNodeSelectedPipe: IsArchiveVersionsNodeSelectedPipe
    ) {}

    updateLocationLayout(): void {
        this.locationLayoutEditViewService.updateLocationLayout(this.layoutDetails)
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe({
            next: (resp) => {
                this.layoutDetails = resp.body;
                this.onLayoutDetailsSave.next(this.layoutDetails);
                this.locationLayoutEditViewDataService.setVersionsTreeRefresh();
                this.onSuccess();
            },
            error: (err) => {
                if (err?.error?.message) {
                    this.onError(err.error.message);
                }
            }
        });
    }

    isGuestAtMost(): boolean {
        return this.locationLayoutPermissionsService.isGuestAtMost();
    }

    onSuccess() {
        this.alertService.success(`The layout has been successfully updated!`, null, null);
    }

    onError(message?: string) {
        const errorMessage = message || `The layout could not be updated!`;
        this.alertService.error(errorMessage, null, null);
    }

    isSaveVisible(): boolean {
        return (
            !this.isArchiveVersionsNodeSelectedPipe.transform(this.layoutDetails) &&
            !this.isLayoutArchived() &&
            !this.isGuestAtMost() &&
            this.isPageInEditMode
        );
    }

    closeLayoutDetails(): void {
        this.onLayoutDetailsClose.next();
    }

    isLayoutArchived(): boolean {
        return isLayoutArchived(this.layoutDetails);
    }
}