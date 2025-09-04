import { HttpErrorResponse } from '@angular/common/http';
import { Component, DestroyRef, inject, Inject, OnInit } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { ILayoutVersion } from 'app/location-management/models/layouts-versions.model';
import { AlertService } from 'app/location-management/utils/services/alert.service';
import {moment} from '../../../../utils/moment-util';
import { LocationLayoutEditViewService } from '../../location-layout-edit-view.service';
import { ILocationDetails } from 'app/location-management/models/location-details.model';
import { LocationLayoutEditViewDataService } from '../../location-layout-edit-view-data.service';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
    selector: 'jhi-end-date-dialog',
    templateUrl: './end-date-dialog.component.html',
    styleUrls: ['../../../../location-layout.scss']
})
export class EndDateDialogComponent implements OnInit{
    endDate;
    minDate = new Date();
    private readonly destroyRef = inject(DestroyRef);

    constructor(
        private readonly locationLayoutEditViewDataService: LocationLayoutEditViewDataService,
        private readonly locationLayoutEditViewService: LocationLayoutEditViewService,
        private readonly dialogRef: MatDialogRef<EndDateDialogComponent>,
        @Inject(MAT_DIALOG_DATA) public data: { layout: ILayoutVersion; locationDetails: ILocationDetails },
        private readonly alertService: AlertService
    ) {}

    ngOnInit() {
        if (this.data?.layout?.startDate) {
            const dates = [this.minDate, new Date(this.data.layout.startDate)];
            this.minDate = new Date(Math.max(...dates.map(date => date.getTime())));
        }
        const minDate = moment(this.minDate).add(1, 'days');
        this.minDate = new Date(minDate.year(), minDate.month(), minDate.date());
    }

    save(): void {
        const layout: ILayoutVersion = this.data.layout;
        layout.endDate = moment(this.endDate).toDate();
        const params = {
            locationId: this.data.locationDetails.id
        };
        this.locationLayoutEditViewService.saveLocationLayout(layout, params)
        .pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
            next: () => {
                this.onSuccess();
                this.locationLayoutEditViewDataService.setVersionsTreeRefresh();
                this.close();
            },
            error: (err: HttpErrorResponse) => {
                if (err?.error?.message) {
                    this.onError(err.error.message);
                }
            }
        });        
    }

    onSuccess(): void {
        const successMessage = `Layout ${this.data.layout.versionName} end date was successfully updated!`;
        this.alertService.success(successMessage, null, null);
    }

    onError(message?: string): void {
        const errorMessage = message || `Layout ${this.data.layout.versionName} end date was not successfully updated!`;
        this.alertService.error(errorMessage, null, null);
    }

    close(): void {
        this.dialogRef.close();
    }
}
