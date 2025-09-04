import { Component, DestroyRef, HostListener, inject, OnInit, QueryList, ViewChild, ViewChildren } from '@angular/core';
import { FormBuilder, FormControl, FormGroup } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { ActivatedRoute, Router } from '@angular/router';
import { CompanyFormSection } from '../utils/models/form-section.model';
import { CompanyAddEditFormField } from '../utils/models/form-field.model';
import { IRowError } from 'app/location-management/utils/models/row-error.model';
import { IRegion } from 'app/location-management/utils/models/region.model'
import { ICountry } from 'app/location-management/utils/models/country.model';
import { PreventUnwantedKeysDirective } from '../utils/directives/prevent-unwanted-keys.directive';
import { CountryISO } from '../utils/constants/country-iso.enum';
import { Subject } from 'rxjs';
import { CompanyManagementHistoryDialogService } from '../company-management-history-dialog/company-management-history-dialog.service';
import { ICompanyDetails } from '../models/company-details.model';
import { IOptionGroup } from '../models/option-group.model';
import { CompanyFormService } from '../utils/company-form.service';
import { COMPANY_ACTIONS, COMPANY_STATUS } from '../utils/company-management-general.constants';
import { FIELDS_CORRECTLY_FILLED_IN } from '../utils/location-management-messages.constants';
import { LocationManagementTrackByService } from '../utils/location-management-track-by.service';
import { StickyHeaderService } from '../utils/sticky-header.service';
import { CompanyManagementFormData } from './company-management-add-edit.data';
import { CompanyManagementAddEditService } from './company-management-add-edit.service';
import { ILocationDataSubject } from '../models/data-subject.model';
import { CompanyManagementEditabilityService } from './company-management-editability.service';
import { MatSelect } from '@angular/material/select';
import { HelperService } from 'app/location-management/utils/services/helper.service';
import { AlertService } from 'app/location-management/utils/services/alert.service';
import { NgxMatIntlTelInputComponent } from 'ngx-mat-intl-tel-input';
import { ICompanyRequestParameter } from '../models/company-general-info.model';
import { CompanyManagementActionsService } from '../utils/company-management-actions.service';
import { _cloneDeep } from 'app/lodash-utils/utils';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
    selector: 'jhi-company-management-add-edit',
    templateUrl: './company-management-add-edit.component.html',
    styleUrls: ['../location-management.scss']
})
export class CompanyManagementAddEditComponent implements OnInit {
    @ViewChildren('dropdown') dropdownList: QueryList<MatSelect>;
    @ViewChild('phoneNumberInput') phoneNumberInput: NgxMatIntlTelInputComponent;

    private readonly destroyRef = inject(DestroyRef);

    sections: CompanyFormSection[];
    expandedTabs: boolean[] = [];
    fields: CompanyAddEditFormField[];
    companyManagementFormData: CompanyManagementFormData;
    addEditForm: FormGroup = new FormGroup({});
    requestData: ICompanyDetails = {};
    companyId: number;
    companyDescription: string;
    formErrors: IRowError[] = [];
    COMPANY_ACTIONS = COMPANY_ACTIONS;
    dialogWidth = '500px';
    headers = [{ id: 1, name: 'stickyHeader' }, { id: 2, name: 'nonStickyHeader' }];
    mandatoryFieldsToSaveAsDraft: string[] = ['name', 'code', 'companyLegalName', 'group', 'country', 'region', 'subregion', 'division', 'cluster'];
    defaultPhoneCountry: string = CountryISO.Switzerland;
    leavePageAutomatically: boolean;
    companyTitle: string;
    FIELDS_CORRECTLY_FILLED_IN = FIELDS_CORRECTLY_FILLED_IN;
    dataSubject$ = new Subject<ILocationDataSubject>();
    isApproveVisible: boolean;
    isSubmitForApprovalVisible: boolean;

    @HostListener('window:scroll', ['$event'])
    onWindowScroll($event) {
        this.companyFormService.closeSelectableFields(this.dropdownList, $event);
        this.stickyHeaderService.switchBetweenStickyAndNonStickyHeader();
    }

    constructor(
        public companyFormService: CompanyFormService,
        public companyManagementAddEditService: CompanyManagementAddEditService,
        public locationManagementTrackByService: LocationManagementTrackByService,
        public companyManagementEditabilityService: CompanyManagementEditabilityService,
        public companyManagementHistoryDialogService: CompanyManagementHistoryDialogService,
        private readonly companyManagementActionsService: CompanyManagementActionsService,
        private alertService: AlertService,
        public helperService: HelperService,
        private activatedRoute: ActivatedRoute,
        public stickyHeaderService: StickyHeaderService,
        private formBuilder: FormBuilder,
        public dialog: MatDialog,
        private router: Router
    ) {
        this.companyManagementFormData = new CompanyManagementFormData(
            this.companyManagementAddEditService,
            this.helperService,
            this.dataSubject$
        );
    }

    ngOnInit() {
        this.dataSubject$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(resp => {
            this.listenToDataChanges(resp);
        });
        this.activatedRoute.params.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((data: any) => {
            if (data.id) {
                this.companyId = data.id;
            }
            this.getCompanyDetails();
        });
    }

    getCompanyDetails(): void {
        if (this.isCompanyExistent()) {
            this.companyManagementAddEditService.getCompanyDetails(this.companyId).pipe(takeUntilDestroyed(this.destroyRef)).subscribe(resp => {
                this.mapCompanyDetailsToForm(resp);
                this.companyDescription = resp.name;
                this.formErrors = this.companyFormService.getFormErrors(resp.fieldsWithErrors);
                this.companyTitle = this.companyFormService.getTitle(this.isCompanyExistent(), this.companyDescription);
                this.getSectionsAndFields();
                this.disableNonFinalStatusFields();
                this.mapCountryToContactPhoneNumber();
                this.setFieldsEditability();
                this.setActionsVisibility();
            });
        } else {
            this.companyTitle = this.companyFormService.getTitle(this.isCompanyExistent(), this.companyDescription);
            this.getSectionsAndFields();
            this.mapCountryToContactPhoneNumber();
            this.setFieldsEditability();
            this.setEquityCompanyDefaultValue();
            this.setPaxIncludedDefaultValue();
            this.setActionsVisibility();
        }
    }

    setFieldsEditability(): void {
        this.setGroupEditability();
    }

    setGroupEditability(): void {
        if (this.companyManagementEditabilityService.isGroupEditable(this.requestData)) {
            this.addEditForm.controls['group'].enable();
        } else {
            this.addEditForm.controls['group'].disable();
        }
    }

    setEquityCompanyDefaultValue(): void {
        const equityCompanyCtrl = this.addEditForm.get('isEquity');
        const equityCompanyField = this.fields.find(f => f.field === 'isEquity');
        equityCompanyCtrl?.setValue(equityCompanyField.defaultValue);
    }

    setPaxIncludedDefaultValue(): void {
        const paxIncludedCtrl = this.addEditForm.get('isPaxIncluded');
        const paxIncludedField = this.fields?.find(f => f.field === 'isPaxIncluded');
        paxIncludedCtrl?.setValue(paxIncludedField?.defaultValue);
    }

    mapCompanyDetailsToForm(resp: ICompanyDetails): void {
        this.requestData = resp;

        if (this.requestData.country) {
            this.requestData.country.label = this.helperService.setLabelOnEntity(resp.country, ['code', 'name']);
        }

        if (this.requestData.region) {
            this.requestData.region.label = this.helperService.setLabelOnEntity(resp.region, ['code', 'name'], 'shortName');
        }

        if (this.requestData.subregion) {
            this.requestData.subregion.label = this.helperService.setLabelOnEntity(resp.subregion, ['code', 'name'], 'shortName');
        }

        if (this.requestData.currency) {
            this.requestData.currency.label = this.helperService.setLabelOnEntity(resp.currency, ['code', 'description']);
        }

        if (this.requestData.reportingCurrency) {
            this.requestData.reportingCurrency.label = this.helperService.setLabelOnEntity(resp.currency, ['code', 'description']);
        }

        if (this.requestData?.contactPhoneNumber?.length > 1 && this.requestData.contactNumberPrefix && !this.requestData.contactPhoneNumber.startsWith(this.requestData.contactNumberPrefix)) {
            this.requestData.contactPhoneNumber = this.requestData.contactNumberPrefix + this.requestData.contactPhoneNumber;
        }
    }

    getSectionsAndFields(): void {
        this.sections = _cloneDeep(this.companyFormService.getFormSections());
        this.expandedTabs = this.helperService.initializeExpandedTabs(this.sections.length);
        this.fields = [].concat(...this.sections.map(s => s.fields));
        this.addEditForm = this.companyFormService.initFormControls(this.fields, this.requestData, this.formBuilder);
        this.companyManagementFormData.loadInitialData(this.requestData);
        this.disableAllChildFields();
        this.onFormChange();
        this.removeErrorsOnOptionalFields();
    }

    private disableAllChildFields(): void {
        const childFields = this.fields.filter(f => f.parentField && !f.alwaysDisabled);
        childFields.forEach(childField => {
            if (this.parentFieldIsEmpty(childField)) {
                this.addEditForm.controls[childField.formControlName].disable();
            }
        });
    }

    private listenToDataChanges(resp: ILocationDataSubject): void {
        const regionCtrl = this.addEditForm.controls['region'];
        const subregionCtrl = this.addEditForm.controls['subregion'];

        switch (resp.field) {
            case 'region':
                if (resp.value) {
                    regionCtrl.disable();
                    regionCtrl.setValue(resp.value);
                    const regionField = this.fields.find(field => field.field === resp.field);
                    this.removeFormError(regionField);
                }
                this.onRegionChange(resp.value);
                break;

            case 'subregion':
                if (resp.value) {
                    if (resp.initial) {
                        subregionCtrl.disable();
                    }
                    subregionCtrl.setValue(resp.value);
                    const subregionField = this.fields.find(field => field.field === resp.field);
                    this.removeFormError(subregionField);
                }
                break;
        }
    }

    onFormChange(): void {
        this.addEditForm.valueChanges?.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(val => {
            this.requestData = {
                ...this.requestData,
                ...val
            };
            if (this.phoneNumberInput?.selectedCountry?.dialCode) {
                this.requestData.contactNumberPrefix = '+' + this.phoneNumberInput.selectedCountry.dialCode;
            }
            this.companyManagementEditabilityService.setRequestData(this.requestData);
        });
    }

    private removeFormError(field: CompanyAddEditFormField): void {
        const fieldName = field.field;
        const isMandatory = this.isFieldMandatory(field);
        const fieldCtrl = this.addEditForm.controls?.[fieldName];
        if (!fieldCtrl || (!fieldCtrl.value && isMandatory)) {
            return;
        }
        const remainingErrors = this.formErrors.filter(err => err.fieldName !== fieldName);
        this.formErrors = remainingErrors;
    }

    private removeErrorsOnOptionalFields(): void {
        const conditionalFieldThatAreNotMandatory = this.fields.filter(field => !this.isFieldMandatory(field));
        conditionalFieldThatAreNotMandatory.forEach(field => this.removeFormError(field));
    }

    isCompanyExistent(): boolean {
        return !!this.companyId;
    }

    isFieldMandatory(field: CompanyAddEditFormField): boolean {
        return this.companyFormService.isFieldMandatory(field);
    }

    isFieldDisabled(field: CompanyAddEditFormField): boolean {
        if (this.companyFormService.isFormInFinalStatus(this.requestData) && !this.companyFormService.isEditableInFinalStatus(field)) {
            return true;
        }

        if (field.alwaysDisabled) {
            return true;
        }

        if (!!this.fieldHasParent(field) && this.parentFieldIsEmpty(field)) {
            return true;
        }

        if (this.fieldHasSingleOption(field)) {
            return true;
        }

        if (field.field === 'group') {
            return !this.companyManagementEditabilityService.isGroupEditable(this.requestData);
        }

        return false;
    }

    private disableNonFinalStatusFields(): void {
        if (!this.companyFormService.isFormInFinalStatus(this.requestData)) {
            return;
        }
        this.fields.filter(f => !this.companyFormService.isEditableInFinalStatus(f)).forEach(f => this.addEditForm.controls[f.field].disable());
    }

    mapCountryToContactPhoneNumber(): void {
        const twoDigitCodesCountries: string[] = Object.keys(CountryISO).map(key => CountryISO[key].toLowerCase());
        const countryCtrl = this.addEditForm.controls['country'];
        const countryValue: ICountry = countryCtrl.value;

        if (!countryValue) {
            this.requestData.countryISO = this.defaultPhoneCountry;
            return;
        }

        if (twoDigitCodesCountries.includes(countryValue.code.toLowerCase())) {
            this.requestData.countryISO = countryValue.code.toLowerCase();
        } else {
            this.requestData.countryISO = this.defaultPhoneCountry;
        }
    }

    getSelectedCountry(): any {
        let defaultCountry = {
            name: 'Switzerland (Schweiz)',
            iso2: 'ch',
            dialCode: '41',
            priority: 0,
            flagClass: 'CH',
        };

        if (!this.phoneNumberInput) {
            return;
        }
            const selectedCountry = this.phoneNumberInput.allCountries.find(country => {
                return country.iso2 === this.requestData.countryISO;
            });
            this.phoneNumberInput.selectedCountry = selectedCountry ?? defaultCountry;

    }

    private fieldHasSingleOption(field: CompanyAddEditFormField): boolean {
        return (
            (field.field === 'region' || field.field === 'subregion') &&
            this.companyManagementFormData[field.options] &&
            this.companyManagementFormData[field.options].length === 1
        );
    }

    private fieldHasParent(field: CompanyAddEditFormField): boolean {
        return !!field.parentField;
    }

    private parentFieldIsEmpty(field: CompanyAddEditFormField): boolean {
        const parentFieldCtrl = this.addEditForm.controls[field.parentField];
        return !parentFieldCtrl.value;
    }

    historyClass(field: CompanyAddEditFormField): string {
        return !field.hideHistory && this.companyManagementHistoryDialogService.fieldSupportsHistory(field)
            ? 'history-tooltip'
            : 'invisible';
    }

    onFieldChange(field: CompanyAddEditFormField, eventValue: any, index?: number): void {
        this.removeFormError(field);
        this.removeErrorsOnOptionalFields();
        if (!field.onChange) {
            return;
        }
        if (field.inputType === 'dropdown' && eventValue.value === undefined) {
            return;
        }
        this[field.onChange](eventValue.target ? eventValue.target.value : eventValue.value, index);
    }

    onCountryChange(countryValue: ICountry): void {
        this.resetChildFields('country');
        this.enableOrDisableChildFields('country');
        this.mapCountryToContactPhoneNumber();
        this.companyManagementFormData.loadRegions(countryValue.id);
    }

    onRegionChange(regionValue: IRegion): void {
        this.resetChildFields('region');
        this.enableOrDisableChildFields('region');
        const countryValue: ICountry = this.addEditForm.controls['country'].value;
        this.companyManagementFormData.loadSubregions(countryValue.id, regionValue.id, this.requestData.subregion);
    }

    onPhoneNumberUpdate(phoneNumber: string) {
        const contactPhoneControl = this.addEditForm.controls['contactPhoneNumber'];
        if (phoneNumber && !contactPhoneControl.value) {
            contactPhoneControl.setValue(phoneNumber);
        }
        if (phoneNumber.length > 15) {
            contactPhoneControl.setValue(phoneNumber.slice(0, 15) , { emitEvent: false });
        }
    }

    private enableOrDisableChildFields(parentFieldName: string): void {
        const childFields = this.fields.filter(f => f.parentField === parentFieldName && !f.alwaysDisabled);
        if (!childFields.length) {
            return;
        }
        childFields.forEach(childField => {
            if (this.isFieldDisabled(childField)) {
                this.addEditForm.controls[childField.formControlName].reset();
                this.addEditForm.controls[childField.formControlName].disable();
            } else {
                this.addEditForm.controls[childField.formControlName].enable();
            }
            this.enableOrDisableChildFields(childField.field);
        });
    }

    private resetChildFields(fieldName: string): void {
        this.fields
            .filter(f => f.parentField === fieldName)
            .forEach(f => {
                this.resetField(f.field);
                this.clearFieldOptions(f);
            });
    }

    private resetField(fieldName: string): void {
        const field = this.fields.find(f => f.field === fieldName);
        this.helperService.resetField(field, this.addEditForm);
        this.resetChildFields(fieldName);
    }

    onFieldBlur(field: any, event: any, fieldValue?: any, index?: number, col?: any): void {
        if (this.isRelatedTargetMatOption(event)) return;
        if (field.inputType === 'text') {
            this.trimTextFieldValue(field);
            fieldValue = (fieldValue ?? '').trim();
        }
        this.checkAsyncField(field, fieldValue);
        this.callOnBlurCallbacks(field, event, fieldValue, index, col);
        const control = this.getFormControl(field, index, col);
        this.handleControlValue(control, event, field, col);
    }

    private isRelatedTargetMatOption(event: any): boolean {
        return event.relatedTarget?.nodeName === 'MAT-OPTION';
    }

    private trimTextFieldValue(field: any): void {
        const control = this.addEditForm.controls[field.formControlName];
        const formValue = control?.value;
        control?.setValue((formValue ?? '').trim());
    }

    private callOnBlurCallbacks(field: any, event: any, fieldValue: any, index?: number, col?: any): void {
        if (field.onBlur) {
            this[field.onBlur](field, event, fieldValue, index);
        }
        if (field.table && col?.onBlur) {
            this[col.onBlur](field, event, fieldValue, index, col);
        }
    }

    private getFormControl(field: any, index?: number, col?: any): FormControl {
        if (isNaN(index)) {
            return field.formControl;
        }
        let control = field.formControl.controls[index];
        if (field.table && col) {
            control = control.controls[col.field];
        }
        return control;
    }

    private handleControlValue(control: FormControl, event: any, field: any, col?: any): void {
        const inputType = col ? col.inputType : field.inputType;
        if (inputType === 'text' && event.target.value === '') {
            control.setValue(null);
            return;
        }
        if (inputType === 'number') {
            const value = Number(control.value);
            if (value < 0) {
                control.setValue(Math.abs(value));
            }
            if (!isNaN(parseInt(event.target.value, 10)) && event.target.value === '') {
                control.setValue(null);
            }
        }
    }  

    checkAsyncField(field: CompanyAddEditFormField, fieldValue: string): void {
        const fieldsWithDuplicates = ['name', 'code', 'sapCode', 'hfmCode'];
        if (!fieldsWithDuplicates.includes(field.field) || !fieldValue) {
            return;
        }

        const params = {
            fieldName: field.field,
            value: fieldValue,
            ...(this.isCompanyExistent() ? { id: this.companyId } : {})
        };

        this.companyManagementAddEditService.checkDuplicateFieldAsync(params).pipe(takeUntilDestroyed(this.destroyRef)).subscribe((resp: any) => {
            this.formErrors = this.formErrors.filter((err: IRowError) => err.fieldName !== field.field);
            if (resp.body) {
                this.formErrors.push({
                    fieldName: resp.body.fieldName,
                    errorMessage: resp.body.errorMessage
                });
            }
        });
    }

    onAutocompleteSearch(field: CompanyAddEditFormField, event: any): void {
        if (field.onSearch) {
            this[field.onSearch](field, event);
        }
    }

    onFEFilteringSearch(field: CompanyAddEditFormField, event: any): void {
        const unwantedKeysDirective = new PreventUnwantedKeysDirective();
        if (!!event.key && unwantedKeysDirective.unwantedKeys.includes(event.key.toLowerCase())) {
            return;
        }

        const query = event.target.value;
        if (field.isGrouped) {
            this.companyManagementFormData.autocompleteOptions = this.companyManagementFormData[field.options]
                .map((group: IOptionGroup) => {
                    const mappedGroup: IOptionGroup = {
                        groupLetter: group.groupLetter,
                        options: group.options.filter(option => {
                            const value = field.labelToDisplay ? option[field.labelToDisplay] : option;
                            return value.toLowerCase().includes(query.toLowerCase());
                        })
                    };
                    return mappedGroup;
                })
                .filter((group: IOptionGroup) => !!group.options && !!group.options.length);
        } else {
            this.companyManagementFormData.autocompleteOptions = this.companyManagementFormData[field.options].filter(option =>
                option.label.toLowerCase().includes(query.toLowerCase())
            );
        }
    }

    private onAutocompleteBlur(field: CompanyAddEditFormField, event, fieldValue: any, index?: any): void {
        if (typeof fieldValue === 'string') {
            this.helperService.resetField(field, this.addEditForm);
        }
    }

    saveCompany(action: string): void {
        let method: string = '';

        switch (action) {
            case COMPANY_ACTIONS.SAVE_AS_DRAFT:
                method = 'saveCompanyAsDraft';
                break;
            case COMPANY_ACTIONS.SAVE_SUBMITTED:
                method = 'saveCompanyAsSubmit';
                break;
            case COMPANY_ACTIONS.APPROVE:
                method = 'saveCompanyAsApprove';
                break;
            default:
                return;
        }

        const commpanyDetail: ICompanyDetails = this.mapFormToCompanyDetails(this.addEditForm.getRawValue());
        const requestParam: ICompanyRequestParameter = { totalFields: this.getTotalFields() };
        const id = this.isCompanyExistent() ? this.companyId : undefined;

        this.companyManagementAddEditService[method](commpanyDetail, requestParam, id)
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe({
                next: (resp) => {
                    this.updateAfterSave(resp);
                },
                error: err => {
                    this.formErrors = this.companyFormService.mapErrorMessages(err);
                    this.onError();
                }
            });
    }

    setActionsVisibility(): void {
        this.isSubmitForApprovalVisible = this.companyManagementActionsService.isSubmitForApprovalVisible(this.requestData);
        this.isApproveVisible = this.companyManagementActionsService.isApproveVisible(this.requestData);
    }

    updateAfterSave(resp: any): void {
        this.onSuccess();
        this.requestData = resp.body;
        this.companyId = resp.body.id;
        this.companyDescription = resp.body.name;
        this.companyTitle = this.companyFormService.getTitle(this.isCompanyExistent(), this.companyDescription);
        if ([COMPANY_STATUS.SUBMITTED, COMPANY_STATUS.NEW_PENDING_APPROVAL, COMPANY_STATUS.CHANGE_PENDING_APPROVAL].includes(this.requestData.requestStatus)) {
            this.leavePageAutomatically = true;
            this.router.navigate(['/companies/overview']);
            return;
        }
        this.disableNonFinalStatusFields();
        this.mapCountryToContactPhoneNumber();
        this.setFieldsEditability();
        this.setActionsVisibility();
        this.formErrors = this.companyFormService.getFormErrors(resp.body.fieldsWithErrors);
    }

    getTotalFields(): number {
        return this.fields.length;
    }

    mapFormToCompanyDetails(requestData: ICompanyDetails): any {
        this.trimSpacesFromFreeTextFields(requestData);
        return {
            ...requestData,
            contactNumberPrefix: '+' + this.phoneNumberInput.selectedCountry.dialCode,
            contactPhoneNumber: this.phoneNumberInput.phoneNumber?.length ? this.phoneNumberInput.phoneNumber : null,
            fieldsWithErrors: {}
        };
    }

    trimSpacesFromFreeTextFields(data: ICompanyDetails) {
        Object.keys(data).forEach(key => {
            const field = this.fields.find(f => f.field === key);

            if (field?.inputType === 'text' && !!data[key]) {
                data[key] = data[key].trim();
            }
        });
    }

    clearField(field: CompanyAddEditFormField, event: any): void {
        if (event && event.target.value === '') {
            return;
        }

        this.helperService.resetField(field, this.addEditForm);
        this.enableOrDisableChildFields(field.field);
    }

    private clearFieldOptions(field: CompanyAddEditFormField) {
        this.companyManagementFormData[field.options] = null;
    }

    private onSuccess(): void {
        const successMessage = `The company ${this.requestData.name} was successfully ${this.isCompanyExistent() ? 'updated!' : 'created!'
            }`;
        this.alertService.success(successMessage, null, null);
    }

    onError(): void {
        const errorMessage = this.isCompanyExistent()
            ? `The company ${this.requestData.name} was not updated!`
            : `Company was not created!`;
        this.alertService.error(errorMessage, null, null);
    }

    // trackById(index, item) {
    //     return item.id;
    //   }

    //   trackByName(index, item) {
    //     return item.name;
    //   }

    //   trackByGroupLetter(index, item) {
    //     return item.groupLetter;
    //   }

    //   trackByObjectItself(index, item) {
    //     return item;
    //   }

    //   trackByVariousProperties(index, item) {
    //     if (item.id) {
    //       return item.id;
    //     } else if (item.name) {
    //       return item.name;
    //     } else {
    //       return item;
    //     }
    //   }

    navigateBack(): void {
        this.companyFormService.navigateBack();
    }
}