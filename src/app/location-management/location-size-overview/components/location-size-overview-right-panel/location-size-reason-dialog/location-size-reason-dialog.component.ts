import { Component, DestroyRef, inject, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { REASON_RGB_VALUE } from 'app/location-management/utils/right-panel-reasons.constants';
import { IDataAccuracyParam, ILocationSizeReasonData, ILocationSqmInfo } from 'app/location-management/utils/location-sqm-info.model';
import { DATA_ACCURACY_STATUS } from 'app/location-management/utils/location-size-data-accuracy-status.constants';
import { LocationSizeOverviewService } from 'app/location-management/location-size-overview/location-size-overview.service';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
    selector: 'jhi-location-size-reason-dialog',
    templateUrl: './location-size-reason-dialog.component.html',
    styleUrls: ['../../../../location-management.scss']
})
export class LocationSizeReasonDialogComponent implements OnInit {
    private readonly destroyRef = inject(DestroyRef);
    
    REASON_RGB_VALUE = REASON_RGB_VALUE;
    DATA_ACCURACY_STATUS = DATA_ACCURACY_STATUS;
    dataAccuracyStatus: string = '';
    reasonsOptions: string[];
    reasonForm: FormGroup;
    minEffectiveDate;

    constructor(
        private readonly dialogRef: MatDialogRef<LocationSizeReasonDialogComponent>,
        private readonly locationSizeOverviewService: LocationSizeOverviewService,
        @Inject(MAT_DIALOG_DATA) public data: ILocationSqmInfo,
        private readonly fb: FormBuilder
    ) {}

    getChangeReasons(event: KeyboardEvent | FocusEvent): void {
        const target = (event.target as HTMLInputElement);
        const params = {query: target ? target?.value : ''};
        this.locationSizeOverviewService.getChangeReasons(params)?.subscribe(resp => {
            this.reasonsOptions = resp?.body ?? [];
        });
    }

    ngOnInit() {
        this.createForm();
        this.getDataAccuracyStatus();
        this.minEffectiveDate = this.data?.period;
    }

    onAutocompleteBlur(): void {
        const value = this.reasonForm.get('reason').value;
        if (!this.reasonsOptions?.includes(value)) {
            this.reasonForm.get('reason').reset();
        }
    }

    createForm(): void {
        const effectiveDate = this.data?.location?.locationOperationalSize?.effectiveDate;
        this.reasonForm = this.fb.group({
            reason: [null, Validators.required],
            effectiveDate: [null, effectiveDate ? Validators.required : []],
            locationSizeConfirmed: [false, effectiveDate ? Validators.requiredTrue : []]
        });
    }

    getDataAccuracyStatus(): void {
        const parameter: IDataAccuracyParam = {
            totalLocationSize: this.data?.totalSqm || 0,
            totalOperationalSpace: this.data?.location?.locationOperationalSize?.totalOperationalSpace || 0,
            unmappedSpace: this.data?.unmappedSpace || 0,
            unmappedSpaceReason: this.data?.unmappedSpaceReason || ''
        };
        this.locationSizeOverviewService.getDataAccuracyStatus(parameter)
            .pipe(takeUntilDestroyed(this.destroyRef)).subscribe(resp => {
                this.dataAccuracyStatus = resp?.dataAccuracyStatus
            });
    }

    useRecommendedDate() {
        this.reasonForm?.controls?.effectiveDate?.setValue(new Date(this.data?.location?.locationOperationalSize?.effectiveDate));
    }

    clear(field: string, event: Event): void {
        this.reasonForm?.controls?.[field]?.reset();
        event?.stopPropagation();
    }

    close(reason?: ILocationSizeReasonData): void {
        if (reason) {
            reason.dataValidation = this.dataAccuracyStatus;
        }
        this.dialogRef.close(reason);
    }
}
