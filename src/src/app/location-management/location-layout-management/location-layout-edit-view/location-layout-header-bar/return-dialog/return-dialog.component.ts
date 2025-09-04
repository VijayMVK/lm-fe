import { Component, DestroyRef, inject, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { ILayoutVersion } from 'app/location-management/models/layouts-versions.model';
import { LAYOUT_STATUS } from 'app/location-management/utils/location-layout-general.constants';
import { AlertService } from 'app/location-management/utils/services/alert.service';
import { LocationLayoutEditViewDataService } from '../../location-layout-edit-view-data.service';
import { LocationLayoutOverviewService } from 'app/location-management/location-layout-management/location-layout-overview/location-layout-overview.service';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
    selector: 'jhi-return-dialog',
    templateUrl: './return-dialog.component.html',
    styleUrls: ['../../../../location-layout.scss']
})
export class ReturnDialogComponent {
    layout: ILayoutVersion;
    maxLength = 100;
    returnReason: string;
    private readonly destroyRef = inject(DestroyRef);

    constructor(
        private readonly alertService: AlertService,
        @Inject(MAT_DIALOG_DATA) public data: ILayoutVersion,
        private readonly dialogRef: MatDialogRef<ReturnDialogComponent>,
        private readonly locationLayoutEditViewDataService: LocationLayoutEditViewDataService,
        private readonly locationLayoutOverviewService: LocationLayoutOverviewService
    ) {
        this.layout = this.data;
    }

    returnLayout(): void {
        const params = {
            newStatus: LAYOUT_STATUS.NOT_APPROVED,
            layoutIds: this.layout.id,
            reason: this.returnReason
        };

        this.locationLayoutOverviewService.updateStatus(params)
        .pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
            next: (resp) => {
                this.onSuccess();
                this.locationLayoutEditViewDataService.setVersionsTreeRefresh();
                this.close();
            },
            error: (err) => {
                this.onError();
            }
        });        
    }

    onSuccess(): void {
        const successMessage = 'Layout has been successfully returned!';
        this.alertService.success(successMessage, null, null);
    }

    onError(): void {
        const errorMessage = 'Layout could not be returned.';
        this.alertService.error(errorMessage, null, null);
    }

    close(): void {
        this.dialogRef.close();
    }
}
