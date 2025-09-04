import { Component, DestroyRef, inject, OnInit } from '@angular/core';
import { AbstractControl, UntypedFormArray, UntypedFormBuilder, UntypedFormControl, UntypedFormGroup } from '@angular/forms';
import { MatCheckboxChange } from '@angular/material/checkbox';
import { MatDialog } from '@angular/material/dialog';
import { ActivatedRoute, Router } from '@angular/router';
import { IManagementOperation } from 'app/location-management/models/operation-management.model';
import { ITransitLocation } from 'app/location-management/models/transit-location.model';
import { FIELDS_CORRECTLY_FILLED_IN } from 'app/location-management/utils/location-management-messages.constants';
import { LocationManagementTrackByService } from 'app/location-management/utils/location-management-track-by.service';
import { ITEMS_PER_PAGE } from '../../../utils/constants/pagination.constants';
import { ICompany } from 'app/location-management/utils/models/company.model';
import { OperationFormField } from 'app/location-management/utils/models/form-field.model';
import { IRowError } from 'app/location-management/utils/models/row-error.model';
import { ICountry } from 'app/location-management/utils/models/country.model';
import { AlertService } from 'app/location-management/utils/services/alert.service';
import { HelperService } from 'app/location-management/utils/services/helper.service';
import { ConfigurationFormService } from '../../configuration-form.service';
import { CountriesService } from '../../countries/countries.service';
import { OperationsService } from '../operations.service';
import { OPERATIONS_FORM_FIELDS } from './operations-form-field.constants';
import { _cloneDeep } from 'app/lodash-utils/utils';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
    selector: 'jhi-operations-add-edit',
    templateUrl: './operations-add-edit.component.html',
    styleUrls: ['../../configuration-management.scss']
})
export class OperationsAddEditComponent implements OnInit {
    private readonly destroyRef = inject(DestroyRef);

    fields: OperationFormField[];
    operationId: number;
    requestData: IManagementOperation = {};
    addEditForm: UntypedFormGroup = new UntypedFormGroup({});
    formErrors: IRowError[] = [];
    countries: ICountry[];
    companies: ICompany[];
    transitLocations: ITransitLocation[];
    discardDialogWidth = '500px';
    transitLocationMultipleInput: ITransitLocation;
    numberOfTotalCompanies: number;
    operationDescription: string;
    FIELDS_CORRECTLY_FILLED_IN = FIELDS_CORRECTLY_FILLED_IN;

    constructor(
        public locationManagementTrackByService: LocationManagementTrackByService,
        public configurationFormService: ConfigurationFormService,
        public operationsService: OperationsService,
        public countriesService: CountriesService,
        public alertService: AlertService,
        public activatedRoute: ActivatedRoute,
        public helperService: HelperService,
        private readonly formBuilder: UntypedFormBuilder,
        public dialog: MatDialog,
        public router: Router
    ) {}

    ngOnInit() {
        this.fields = _cloneDeep(OPERATIONS_FORM_FIELDS);
        this.activatedRoute.params.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((data: any) => {
            if (data.id) {
                this.operationId = data.id;
                this.getTransitLocationDetails();
            } else {
                this.addEditForm = this.configurationFormService.initFormControls(this.fields, this.requestData, this.formBuilder);
                this.listenToFormChanges();
                this.operationDescription = 'New Avolta Operation';
            }
        });
    }

    listenToFormChanges(): void {
        this.addEditForm.valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(val => {
            this.requestData = {
                ...this.requestData,
                ...val
            };
        });
    }

    isOperationExistent(): boolean {
        return !!this.operationId;
    }

    getTransitLocationDetails(): void {
        this.operationsService
            .getOperationDetails(this.operationId)
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(resp => {
                this.mapOperationToForm(resp);
                this.addEditForm = this.configurationFormService.initFormControls(this.fields, this.requestData, this.formBuilder);
                this.operationDescription = `Edit Operation: ${this.requestData.name}`;
                this.listenToFormChanges();
                this.disableEntityExistentFields();
                this.enableCompaniesField();
            });
    }

    private enableCompaniesField(): void {
        if (this.requestData.country) {
            this.addEditForm.controls['companies'].enable();
            const params = {
                countryId: this.requestData.country.id
            };
            this.operationsService
                .getAllCompaniesByCountry(params)
                .pipe(takeUntilDestroyed(this.destroyRef))
                .subscribe(resp => {
                    this.numberOfTotalCompanies = resp.body.length;
                });
        }
    }

    mapOperationToForm(resp: IManagementOperation) {
        this.requestData = {
            ...resp,
            country: resp.country ? { ...resp.country, label: this.helperService.setLabelOnEntity(resp.country, ['code', 'name']) } : null,
            companies: this.helperService.addLabelAndSortByCode(resp.companies, ['code', 'name']),
            transitLocations: this.getSortedTransitLocations(resp.transitLocations)
        };
    }
    
    getSortedTransitLocations(transitLocations: ITransitLocation[]): ITransitLocation[] {
        return transitLocations.sort((a, b) => a.iata > b.iata ? 1 : -1);
    }

    disableEntityExistentFields(): void {
        const fieldsDisabledOnExistentEntity = this.fields.filter(f => f.disabledIfEntityExistent);
        fieldsDisabledOnExistentEntity.forEach(f => this.addEditForm.controls[f.field].disable());
    }

    getAddButtonTooltip(field: OperationFormField): string {
        if (!this.operationId) {
            return 'Make sure to save the operation first.';
        } else if (!this[field.multipleInputName]) {
            return `Field ${field.label} cannot be empty.`;
        }
    }

    isAddButtonDisabled(field: OperationFormField): boolean {
        return !this[field.multipleInputName] || !this.operationId;
    }

    onAutocompleteSearch(field: OperationFormField, event: any): void {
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

        this.countriesService.getCountries(params).pipe(takeUntilDestroyed(this.destroyRef)).subscribe(resp => {
            this.countries = this.helperService.addLabelAndSortByCode(resp.body['content'], ['code', 'name']);
        });
    }

    onCompanySearch(event: any): void {
        const params = {
            page: 0,
            size: ITEMS_PER_PAGE,
            query: event ? event.term : '',
            countryId: this.requestData.country.id
        };

        this.operationsService
            .getPagedCompaniesByCountry(params)
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(resp => {
                this.companies = this.helperService.addLabelAndSortByCode(resp.body, ['code', 'name']);
            });
    }

    onTransitLocationSearch(event: any): void {
        const params = {
            page: 0,
            size: ITEMS_PER_PAGE,
            query: event.target.value,
            countryId: this.requestData.country.id
        };

        this.operationsService
            .getTransitLocationsByCountry(params)
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(resp => {
                this.transitLocations = this.helperService.addLabelToElements(resp.body, ['iata', 'name']);
                this.transitLocations = this.helperService.sortByLabel(this.transitLocations);
            });
    }

    onFieldChange(field: OperationFormField, event: any): void {
        if (!field.onChange) {
            return;
        }
        this[field.onChange](event);
    }

    changeFieldType(field: string, fieldType: string): void {
        this.fields.find(f => f.field === field).inputType = fieldType;
    }

    onCountryChange(): void {
        const companyFieldName = 'companies';
        this.enableOrDisableField(companyFieldName, 'enable');

        const transitLocationFieldName = 'transitLocations';
        this.enableOrDisableField(transitLocationFieldName, 'enable');
    }

    private enableOrDisableField(field: string, method: string) {
        this.addEditForm.controls[field][method]();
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
    
        this.handleInputValue(control, inputType, event);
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
    
    handleInputValue(control: UntypedFormControl, inputType: string, event: any): void {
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

    onMultipleInputClear(field: OperationFormField, event, fieldValue: any, index?: any): void {
        if (typeof fieldValue === 'string') {
            delete this[field.multipleInputName];
        }
    }

    onAutocompleteBlur(field: OperationFormField, event, fieldValue: any, index?: any): void {
        if (typeof fieldValue === 'string') {
            this.clearField(field);
        }
    }

    onFieldSelectAll(field: OperationFormField, event: MatCheckboxChange): void {
        this.addEditForm.controls[field.field].reset();

        if (!field.onSelectAll) {
            return;
        }
        this[field.onSelectAll](event);
    }

    selectAllCompanies(event: MatCheckboxChange): void {
        const companiesField: OperationFormField = this.fields.find(f => f.field === 'companies');

        if (event.checked) {
            const params = {
                countryId: this.requestData.country.id
            };
            this.operationsService
                .getAllCompaniesByCountry(params)
                .pipe(takeUntilDestroyed(this.destroyRef))
                .subscribe(resp => {
                    const companiesCtrl: AbstractControl = companiesField.formControl;
                    companiesCtrl.setValue(resp.body);
                    this.numberOfTotalCompanies = resp.body.length;
                });
        } else {
            this.clearField(companiesField);
        }
    }

    allOptionsSelected(field: OperationFormField): boolean {
        if (!field.allOptionsSelected) {
            return;
        }
        return this[field.allOptionsSelected]();
    }

    allCompaniesAreSelected(): boolean {
        const companiesFormControl = this.addEditForm.controls['companies'];
        if (!companiesFormControl.value) {
            return false;
        }
        const numberOfSelectedCompanies = companiesFormControl.value.length;
        return numberOfSelectedCompanies === this.numberOfTotalCompanies;
    }

    isOptionSelected(field: OperationFormField, item: any): boolean {
        if (!field.isOptionSelected) {
            return;
        }
        return this[field.isOptionSelected](item);
    }

    isCompanySelected(item: any): boolean {
        return this.requestData?.companies?.map(c => c?.id)?.includes(item?.id);
    }

    save(): void {
        if (this.isOperationExistent()) {
            this.updateExistingOperation();
        } else {
            this.saveNewOperation();
        }
    }

    updateExistingOperation(): void {
        const mappedRequestData = this.mapFormToOperation();
        this.operationsService
            .saveExistingOperation(this.operationId, mappedRequestData)
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe({
                next: (resp) => {
                    this.requestData = resp.body;
                    this.operationDescription = `Edit Operation: ${this.requestData.name}`;
                    this.onSuccess();
                    this.formErrors = [];
                },
                error: (err) => {
                    this.onError();
                    this.formErrors = this.configurationFormService.mapErrorMessages(err);
                }
            });
    }

    saveNewOperation(): void {
        const mappedRequestData = this.mapFormToOperation();
        this.operationsService
            .saveNewOperation(mappedRequestData)
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe({
                next: (resp) => {
                    this.disableEntityExistentFields();
                    this.onSuccess();
                    this.requestData = resp.body;
                    this.operationId = resp.body.id;
                    this.operationDescription = `Edit Operation: ${this.requestData.name}`;
                },
                error: (err) => {
                    this.onError();
                    this.formErrors = this.configurationFormService.mapErrorMessages(err);
                }
            });
    }

    mapFormToOperation(): IManagementOperation {
        const mappedData: IManagementOperation = {
            ...this.requestData,
            companies: this.requestData.companies.map(c => {
                const { id, code, name } = c;
                return { id, code, name };
            })
        };
        return mappedData;
    }

    onSuccess(): void {
        const successMessage = `Operation ${this.requestData.name} was successfully ${
            this.isOperationExistent() ? 'updated!' : 'created!'
        }`;
        this.alertService.success(successMessage, null, null);
    }

    onError(): void {
        const errorMessage = this.isOperationExistent()
            ? `Operation ${this.requestData.name} was not updated!`
            : 'Operation was not created!';
        this.alertService.error(errorMessage, null, null);
    }

    navigateBack(): void {
        this.router.navigate(['/configuration/operations']);
    }

    clearField(field: OperationFormField, event?: any): void {
        if (event && event.target.value === '') {
            return;
        }

        if (field.field === 'country') {
            const companiesFieldName = 'companies';
            const companiesField = this.fields.find(f => f.field === companiesFieldName);
            this.clearField(companiesField);
            this.enableOrDisableField(companiesFieldName, 'disable');

            this.transitLocationMultipleInput = null;
        }

        this.helperService.resetField(field, this.addEditForm);
    }

    addInput(field: OperationFormField): void {
        this.pushToFormArray(field);
    }

    pushToFormArray(field: OperationFormField): void {
        if (!field.onPushToFormArray) {
            return;
        }

        this[field.onPushToFormArray]();
    }

    private onTransitLocationPushToFormArray() {
        const newTransitLocation: ITransitLocation = {
            ...this.transitLocationMultipleInput
        };

        this.createNewTransitLocation(newTransitLocation);
    }

    createNewTransitLocation(newTransitLocation: ITransitLocation): void {
        const params = {
            operationId: this.requestData.id,
            transitLocationId: newTransitLocation.id
        };

        this.operationsService
            .createNewTransitLocation(params)
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe({
                next: (resp) => {
                    newTransitLocation = resp.body;
                    const formArray = this.addEditForm.controls['transitLocations'] as UntypedFormArray;
                    formArray.push(new UntypedFormControl({ value: newTransitLocation, disabled: true }));
                    delete this.transitLocationMultipleInput;
                    this.onNewTransitLocationSuccess(newTransitLocation);
                },
                error: (err) => {
                    this.onNewTransitLocationError(err);
                }
            });
    }

    onNewTransitLocationSuccess(newTransitLocation: ITransitLocation): void {
        const successMessage = `Transit location ${newTransitLocation.name} was successfully added!`;
        this.alertService.success(successMessage, null, null);
    }

    onNewTransitLocationError(err: any): void {
        let errorMessage = 'Transit location was not added!';
        if (err?.error?.message) {
            errorMessage = errorMessage.concat(' ' + err.error.message);
        }
        this.alertService.error(errorMessage, null, null);
    }
}
