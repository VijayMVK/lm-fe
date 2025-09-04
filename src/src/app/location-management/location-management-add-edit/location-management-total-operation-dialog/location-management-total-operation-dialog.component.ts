import { AfterViewInit, Component, ElementRef, Inject, ViewChild } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { ITotalOperationDialog } from 'app/location-management/models/shop-size.model';
import { LocationFormService } from 'app/location-management/utils/location-form.service';
import { LocationManagementMandatoryService } from 'app/location-management/utils/location-management-mandatory.service';
import { LocationAddEditFormField } from 'app/location-management/utils/models/form-field.model';
import { HelperService } from 'app/location-management/utils/services/helper.service';
import { LOCATION_CHARACTERISTICS_SECTION } from '../../utils/location-management-form-sections/location-characteristics-section';

@Component({
    selector: 'jhi-location-management-total-operation-dialog',
    templateUrl: './location-management-total-operation-dialog.component.html',
    styleUrls: ['../../location-management.scss']
})
export class LocationManagementTotalOperationDialogComponent implements AfterViewInit {
    field: LocationAddEditFormField;
    effectiveDate: FormControl;
    totalCommercialSpace: FormControl;
    @ViewChild('totalCommercialSpaceInput') totalCommercialSpaceInput!: ElementRef<HTMLInputElement>;

    constructor(
        public helperService: HelperService,
        public locationFormService: LocationFormService,
        @Inject(MAT_DIALOG_DATA) public data: ITotalOperationDialog,
        private readonly locationManagementMandatoryService: LocationManagementMandatoryService,
        private readonly dialogRef: MatDialogRef<LocationManagementTotalOperationDialogComponent>,
    ) {
        this.field = data.field;
        const effectiveDateValue = data?.requestData?.locationOperationalSize?.effectiveDate;
        this.effectiveDate = new FormControl(effectiveDateValue, Validators.required);
        this.totalCommercialSpace = this.data?.addEditForm?.get('shopSize')?.get('totalCommercialSpace') as FormControl;
    }

    ngAfterViewInit() {
        this.formatValue(this.data?.requestData?.locationOperationalSize?.totalOperationalSpace);
    }

    get isSaveDisabled(): boolean {
        return !this.effectiveDate?.value ||
            !!this.locationFormService.getFieldError(this.field, this.data.formErrors, this.data.isLocationExistent, this.data.addEditForm);
    }

    get isMandatoryStarDisplayed(): boolean {
        return this.locationManagementMandatoryService.isFieldMandatory(this.field, this.data.requestData);
    }

    get getFieldLabelWithMandatoryStar(): string {
        return `${this.field?.label}<span class="red">*</span>`;
    }

    removeZero($event: any): void {
        const subfield = this.data.field;
        const field = LOCATION_CHARACTERISTICS_SECTION.fields.find(f => f.field === 'shopSize');
        this.locationFormService.removeZero($event, this.data.addEditForm, field, subfield);
    }

    formatValue(totalCommercialSpace: number): void {
        let value = Number(totalCommercialSpace || 0.0);
        value = this.locationFormService.handleNegativeValue(value, this.field);
        value = this.locationFormService.handleNumberOfDigits(value, this.field);
        this.setValue(value);
    }

    private setValue(value: number) {
        if (this.totalCommercialSpaceInput?.nativeElement) {
            this.totalCommercialSpaceInput.nativeElement.value = value.toString();
        }
    }

    save(): void {
        const effectiveDate = this.effectiveDate.getRawValue();
        const parentControl = this.data.addEditForm.controls['shopSize'] as FormGroup;
        this.data.requestData.locationOperationalSize.totalOperationalSpace = parentControl.controls[this.field.field]?.value;
        this.data.requestData.locationOperationalSize.totalOperationalSpace = this.locationFormService.handleNumberOfDigits(
            this.data.requestData.locationOperationalSize.totalOperationalSpace,
            this.data.field);

        this.data.requestData.locationOperationalSize.totalOperationalSpace = this.locationFormService.handleNegativeValue(
            this.data.requestData.locationOperationalSize.totalOperationalSpace,
            this.data.field);

        this.data.requestData.locationOperationalSize.effectiveDate = typeof effectiveDate === 'string' ? effectiveDate : effectiveDate?.format('YYYY-MM-DD');
        this.dialogRef.close(this.data.requestData);
    }

    close(): void {
        this.dialogRef.close();
    }
}
