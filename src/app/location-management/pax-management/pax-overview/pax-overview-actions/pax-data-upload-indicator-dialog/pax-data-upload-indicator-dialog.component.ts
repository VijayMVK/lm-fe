import { Component, DestroyRef, inject, Inject, OnInit, ViewChild } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { IPaxData, IPaxDataUploadIndicator, IPaxQuarterIndicator } from 'app/location-management/utils/pax-configuration-selection.model';
import { IPaxOverviewSelection } from 'app/location-management/utils/pax-overview-selection.model';
import { PAX_DATA_SELECTION, QUARTER_VALIDATION, PAX_UPLOAD_VALIDATION } from 'app/location-management/utils/pax-data-upload-indicator-options.constants';
import { StepperSelectionEvent } from '@angular/cdk/stepper';
import { MatStepper } from '@angular/material/stepper';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ICompany } from 'app/location-management/utils/models/company.model';
import { IRegion } from 'app/location-management/utils/models/region.model'
import { ICountry } from 'app/location-management/utils/models/country.model';
import { PaxOverviewParamsService } from '../../pax-overview-params.service';
import { PaxOverviewService } from '../../pax-overview.service';
import { AlertService } from 'app/location-management/utils/services/alert.service';
import { SAVE_TOOLTIP, SKIP_TOOLTIP } from '../../../../utils/pax-messages.constants';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
    selector: 'jhi-pax-data-upload-indicator-dialog',
    templateUrl: './pax-data-upload-indicator-dialog.component.html',
    styleUrls: ['../../../../pax-management.scss']
})
export class PaxDataUploadIndicatorDialogComponent implements OnInit {
    @ViewChild('stepper') public paxStepper: MatStepper;

    private readonly destroyRef = inject(DestroyRef);

    public PAX_DATA_SELECTION = PAX_DATA_SELECTION;
    public QUARTER_VALIDATION = QUARTER_VALIDATION;
    public PAX_UPLOAD_VALIDATION = PAX_UPLOAD_VALIDATION;
    SKIP_TOOLTIP = SKIP_TOOLTIP;
    SAVE_TOOLTIP = SAVE_TOOLTIP;


    atLeastOneSuccessfulFile: boolean;
    uploadIndicators: IPaxDataUploadIndicator[] = [];
    updatedIndicators: IPaxQuarterIndicator[] = [];
    selectedIndicator: IPaxDataUploadIndicator;
    formGroup: FormGroup;

    constructor(
        @Inject(MAT_DIALOG_DATA) public data: { configuration: IPaxOverviewSelection; paxDataType: IPaxData; dataGranularity: IPaxData },
        private readonly dialogRef: MatDialogRef<PaxDataUploadIndicatorDialogComponent>,
        private readonly paxOverviewService: PaxOverviewService,
        public alertService: AlertService,
        private readonly formBuilder: FormBuilder,
        public paxOverviewParamsService: PaxOverviewParamsService
    ) { }

    ngOnInit(): void {
        this.initFormControls();
        this.uploadIndicators = this.getUploadIndicators();
        this.selectedIndicator = this.uploadIndicators[0];
    }

    getUploadIndicators(): IPaxDataUploadIndicator[] {
        return [
            {
                label: PAX_DATA_SELECTION.label,
                value: PAX_DATA_SELECTION.value,
                isCompleted: false,
                isVisible: true,
                showBack: false,
                showNext: true
            },
            {
                label: QUARTER_VALIDATION.label,
                value: QUARTER_VALIDATION.value,
                isCompleted: false,
                isVisible: this.paxOverviewParamsService.getIsMonthlyParam(this.data.dataGranularity),
                showSkip: true,
                showBack: true,
                showSave: true,
                showNext: false
            },
            {
                label: PAX_UPLOAD_VALIDATION.label,
                value: PAX_UPLOAD_VALIDATION.value,
                isCompleted: false,
                isVisible: true,
                showBack: true,
                showNext: false
            }
        ];
    }

    private initFormControls(): void {
        this.formGroup = this.formBuilder.group({
            granularity: [this.data.dataGranularity, Validators.required],
            selectedSubregions: [<IRegion>[], Validators.required],
            selectedCountries: [<ICountry>[], Validators.required],
            selectedCompanies: [<ICompany>[], Validators.required],
            startDate: ['', Validators.required],
            endDate: ['', Validators.required]
        })
    }

    onSelectionChange(event: StepperSelectionEvent): void {
        if (event?.selectedStep?.label) {
            this.selectedIndicator = this.uploadIndicators.find(indicator => indicator.label === event.selectedStep.label);
        }
        if (this.uploadIndicators[event?.previouslySelectedIndex]) {
            this.uploadIndicators[event?.previouslySelectedIndex].isCompleted = true;
        }
    }

    updateFormData(formGroup: FormGroup): void {
        this.formGroup = formGroup;
        const granularity: IPaxData = this.formGroup.controls.granularity.value;
        const quarterValidation = this.uploadIndicators.find(indicator => indicator.value === QUARTER_VALIDATION.value);
        quarterValidation.isVisible = this.paxOverviewParamsService.getIsMonthlyParam(granularity);
    }

    updateIndicator(updatedIndicators: IPaxQuarterIndicator[]): void {
        // Use JSON methods for deep cloning simple, serializable objects.
        // This is fast and avoids additional dependencies
        this.updatedIndicators = JSON.parse(JSON.stringify(updatedIndicators));
    }

    save(): void {
        this.updatedIndicators.forEach((indicator) => {
            delete indicator.indicators;
            delete indicator.period;
            delete indicator.tooltip;
        });

        this.paxOverviewService.savePaxUploadIndicators(this.updatedIndicators)
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe({
                next: (response) => {
                    this.updatedIndicators = [];
                    this.paxStepper.next();
                    const successMessage = `PAX upload indicator was successfully 'saved'`;
                    this.alertService.success(successMessage, null, null);
                },
                error: (error) => {
                    this.alertService.error(error?.message, null, null);
                }
            });
    }

    close(): void {
        this.dialogRef.close(this.atLeastOneSuccessfulFile);
    }
}
