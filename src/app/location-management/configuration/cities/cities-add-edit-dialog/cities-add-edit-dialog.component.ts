import { HttpErrorResponse } from '@angular/common/http';
import { Component, DestroyRef, inject, Inject } from '@angular/core';
import { UntypedFormBuilder, UntypedFormControl, UntypedFormGroup } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { ICity } from 'app/location-management/models/city.model';
import { FIELDS_CORRECTLY_FILLED_IN } from 'app/location-management/utils/location-management-messages.constants';
import { LocationManagementTrackByService } from 'app/location-management/utils/location-management-track-by.service';
import { ITEMS_PER_PAGE } from '../../../utils/constants/pagination.constants';
import { CityFormField } from 'app/location-management/utils/models/form-field.model';
import { IRowError } from 'app/location-management/utils/models/row-error.model';
import { IManagementCountry } from 'app/location-management/utils/models/country.model';
import { AlertService } from 'app/location-management/utils/services/alert.service';
import { HelperService } from 'app/location-management/utils/services/helper.service';
import { ConfigurationFormService } from '../../configuration-form.service';
import { CitiesService } from '../cities.service';
import { CITIES_FORM_FIELDS } from './cities-add-edit-form-fields.constants';
import { _cloneDeep } from 'app/lodash-utils/utils';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
    selector: 'jhi-cities-add-edit-dialog',
    templateUrl: './cities-add-edit-dialog.component.html',
    styleUrls: ['../../configuration-management.scss']
})
export class CitiesAddEditDialogComponent {
    private readonly destroyRef = inject(DestroyRef);
    
    city: ICity;
    dialogTitle: string;
    fields: CityFormField[];
    formErrors: IRowError[] = [];
    addEditForm: UntypedFormGroup = new UntypedFormGroup({});
    countries: IManagementCountry[];
    FIELDS_CORRECTLY_FILLED_IN = FIELDS_CORRECTLY_FILLED_IN;

    constructor(
        public locationManagementTrackByService: LocationManagementTrackByService,
        private readonly dialogRef: MatDialogRef<CitiesAddEditDialogComponent>,
        public configurationFormService: ConfigurationFormService,
        @Inject(MAT_DIALOG_DATA) public data: { city: ICity },
        private readonly alertService: AlertService,
        private readonly citiesService: CitiesService,
        public helperService: HelperService,
        readonly formBuilder: UntypedFormBuilder
    ) {
        this.initializeDialog();
    }

    initializeDialog(): void {
        if (this.data?.city?.id) {
            this.city = this.data.city;
        } else {
            this.city = {};
        }
        this.fields = _cloneDeep(CITIES_FORM_FIELDS);
        this.addEditForm = this.configurationFormService.initFormControls(this.fields, this.city, this.formBuilder);
        this.listenToFormChanges();

        if (this.isCityExistent()) {
            this.dialogTitle = `Edit City: ${this.city.name}`;
            this.disableEntityExistentFields();
        } else {
            this.dialogTitle = 'Add A New City';
        }
    }

    listenToFormChanges(): void {
        this.addEditForm.valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(val => {
            this.city = {
                ...this.city,
                ...val
            };
        });
    }

    save(): void {
        if (this.isCityExistent()) {
            this.updateExistingCity();
        } else {
            this.saveNewCity();
        }
    }

    updateExistingCity(): void {
        this.citiesService.updateExistingCity(this.city).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
            next: () => {
                this.onSuccess();
                this.formErrors = [];
            },
            error: (err: HttpErrorResponse) => {
                this.onError();
                this.formErrors = this.configurationFormService.mapErrorMessages(err);
            }
        });
    }

    saveNewCity(): void {
        this.citiesService.saveNewCity(this.city).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
            next: () => {
                this.onSuccess();
                this.clearForm();
                this.formErrors = [];
            },
            error: (err: HttpErrorResponse) => {
                this.onError();
                this.formErrors = this.configurationFormService.mapErrorMessages(err);
            }
        });
    }

    onSuccess(): void {
        const successMessage = `City ${this.city.name} was successfully ${this.isCityExistent() ? 'updated!' : 'created!'}`;
        this.alertService.success(successMessage, null, null);
        this.close(true);
    }

    onError(): void {
        const errorMessage = this.isCityExistent() ? `City ${this.city.name} was not updated!` : 'City was not created!';
        this.alertService.error(errorMessage, null, null);
    }

    clearForm() {
        this.city = {};
        this.fields.forEach(f => this.clearField(f));
    }

    disableEntityExistentFields(): void {
        const fieldsDisabledOnExistentEntity = this.fields.filter(f => f.disabledIfEntityExistent);
        fieldsDisabledOnExistentEntity.forEach(f => this.addEditForm.controls[f.field].disable());
    }

    clearField(field: CityFormField, event?: any): void {
        if (event && event.target.value === '') {
            return;
        }

        this.helperService.resetField(field, this.addEditForm);
    }

    isCityExistent(): boolean {
        return !!this.city && !!this.city.id;
    }

    onAutocompleteSearch(field: CityFormField, event: any): void {
        if (!field.onSearch) {
            return;
        }
        this[field.onSearch](event);
    }

    onCountrySearch(event: any): void {
        const params = {
            page: 0,
            size: ITEMS_PER_PAGE,
            query: event.target.value
        };

        this.citiesService
            .getCountries(params)
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(resp => {
                this.countries = this.helperService.addLabelAndSortByCode(resp.body['content'], ['code', 'name']);
            });
    }

    onFieldBlur(field: any, event: any, fieldValue?: any, index?: number, col?: any): void {
        if (this.shouldReturnOnBlur(event)) {
            return;
        }
    
        this.handleTextInputBlur(field, event);
    
        if (field.onBlur) {
            this.invokeCustomOnBlur(field, event, fieldValue, index);
        }
    
        const control = this.getControl(field, index, col);
        const inputType = col ? col.inputType : field.inputType;
    
        this.handleInputValue(control, inputType, event, field);
    }
    
    shouldReturnOnBlur(event: any): boolean {
        return event.relatedTarget && event.relatedTarget.nodeName === 'MAT-OPTION';
    }
    
    handleTextInputBlur(field: any, event: any): void {
        if (field.inputType === 'text') {
            const formValue = this.addEditForm.controls[field.formControlName].value;
            this.addEditForm.controls[field.formControlName].setValue((formValue || '').trim());
        }
    }
    
    invokeCustomOnBlur(field: any, event: any, fieldValue?: any, index?: number): void {
        this[field.onBlur](field, event, fieldValue, index);
    }
    
    getControl(field: any, index?: number, col?: any): UntypedFormControl {
        let control: UntypedFormControl;
        if (isNaN(index)) {
            control = field.formControl;
        } else {
            control = field.formControl.controls[index];
            if (field.table && col) {
                control = control['controls'][col.field];
            }
        }
        return control;
    }
    
    handleInputValue(control: UntypedFormControl, inputType: string, event: any, field: any): void {
        if (inputType === 'text' && event?.target?.value === '') {
            control.setValue(null);
        } else if (inputType === 'number') {
            this.handleNumberInputValue(control, event);
        }
    }
    
    handleNumberInputValue(control: UntypedFormControl, event: any): void {
        if (Number(control.value) < 0) {
            control.setValue(Math.abs(control.value));
        }
    
        if (!isNaN(parseInt(event?.target?.value, 10))) {
            if (event?.target?.value === '') {
                control.setValue(null);
            }
        }
    }

    private onAutocompleteBlur(field: CityFormField, event, fieldValue: any, index?: any): void {
        if (typeof fieldValue === 'string') {
            this.clearField(field);
        }
    }

    close(refresh?: boolean): void {
        this.dialogRef.close(refresh);
    }
}
