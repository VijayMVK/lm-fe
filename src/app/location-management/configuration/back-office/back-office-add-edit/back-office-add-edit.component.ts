import { HttpErrorResponse } from '@angular/common/http';
import { Component, DestroyRef, inject, OnInit } from '@angular/core';
import { UntypedFormBuilder, UntypedFormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { IBackOffice } from 'app/location-management/models/back-office.model';
import { IBranch } from 'app/location-management/models/branch.model';
import { FIELDS_CORRECTLY_FILLED_IN } from 'app/location-management/utils/location-management-messages.constants';
import { LocationManagementTrackByService } from 'app/location-management/utils/location-management-track-by.service';
import { ITEMS_PER_PAGE } from '../../../utils/constants/pagination.constants';
import { ICompany } from 'app/location-management/utils/models/company.model';
import { BackOfficeFormField } from 'app/location-management/utils/models/form-field.model';
import { IRowError } from 'app/location-management/utils/models/row-error.model';
import { IManagementCountry } from 'app/location-management/utils/models/country.model';
import { IManagementBackOffice } from '../../../models/back-office.model';
import { ConfigurationFormService } from '../../configuration-form.service';
import { BackOfficeService } from '../back-office.service';
import { BACK_OFFICE_FORM_FIELDS } from './back-office-form-fields.constants';
import { MatAutocompleteSelectedEvent } from '@angular/material/autocomplete';
import { MatDialog } from '@angular/material/dialog';
import { HelperService } from 'app/location-management/utils/services/helper.service';
import { AlertService } from 'app/location-management/utils/services/alert.service';
import { _cloneDeep } from 'app/lodash-utils/utils';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
@Component({
    selector: 'jhi-back-office-add-edit',
    templateUrl: './back-office-add-edit.component.html',
    styleUrls: ['../../configuration-management.scss']
})
export class BackOfficeAddEditComponent implements OnInit {
    private readonly destroyRef = inject(DestroyRef);

    fields: BackOfficeFormField[];
    FIELDS_CORRECTLY_FILLED_IN = FIELDS_CORRECTLY_FILLED_IN;
    addEditForm: UntypedFormGroup = new UntypedFormGroup({});
    backOfficeDescription: string;
    formErrors: IRowError[] = [];
    countries: IManagementCountry[];
    companies: ICompany[];
    branches?: IBranch[];
    backOfficeId: number;
    requestData: IManagementBackOffice = {};
    discardDialogWidth = '500px';

    constructor(
        public configurationFormService: ConfigurationFormService,
        public locationManagementTrackByService: LocationManagementTrackByService,
        public backOfficeService: BackOfficeService,
        public alertService: AlertService,
        public activatedRoute: ActivatedRoute,
        private readonly formBuilder: UntypedFormBuilder,
        public dialog: MatDialog,
        public helperService: HelperService,
        public router: Router
    ) {}

    ngOnInit() {
        this.fields = _cloneDeep(BACK_OFFICE_FORM_FIELDS);
        this.activatedRoute.params.subscribe((data: any) => {
            if (data.id) {
                this.backOfficeId = data.id;
                this.getBackOfficeDetails();
            } else {
                this.addEditForm = this.configurationFormService.initFormControls(this.fields, this.requestData, this.formBuilder);
                this.listenToFormChanges();
                this.backOfficeDescription = 'New BackOffice';
            }
        });
    }

    getBackOfficeDetails(): void {
        this.backOfficeService
            .getBackOfficeDetails(this.backOfficeId)
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(resp => {
                this.requestData = this.setLabelOnAllFields(resp.body);
                this.addEditForm = this.configurationFormService.initFormControls(this.fields, this.requestData, this.formBuilder);
                this.addEditForm.controls['backOffice']['controls'].code.setValue(this.requestData.codeSmall);
                this.backOfficeDescription = `Edit BackOffice: ${this.requestData.name}`;
                this.listenToFormChanges();
                this.disableEntityExistentFields();
            });
    }

    private setLabelOnAllFields(requestData: IBackOffice): IBackOffice {
        return {
            ...requestData,
            country: { ...requestData.country, label: this.helperService.setLabelOnEntity(requestData.country, ['codeIso', 'name']) },
            company: { ...requestData.company, label: this.helperService.setLabelOnEntity(requestData.company, ['code', 'name']) },
            branch: { ...requestData.branch, label: this.helperService.setLabelOnEntity(requestData.branch, ['code', 'name']) },
            backOffice: { ...requestData.backOffice, label: this.helperService.setLabelOnEntity(requestData, ['code', 'name']) }
        };
    }

    listenToFormChanges(): void {
        this.addEditForm.valueChanges.subscribe(val => {
            this.requestData = {
                ...this.requestData,
                ...val
            };
        });
    }

    save(): void {
        if (this.isBackOfficeExistent()) {
            this.updateExistingBackOffice();
        } else {
            this.saveNewBackOffice();
        }
    }

    saveNewBackOffice(): void {
        this.requestData.code = this.requestData.backOffice.code;
        this.requestData.name = this.requestData.backOffice.name;
        this.backOfficeService
            .saveNewBackOffice(this.requestData)
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe({
                next: (resp: IManagementBackOffice) => {
                    this.disableEntityExistentFields();
                    this.onSuccess();
                    this.backOfficeId = resp.id;
                    this.formErrors = [];
                },
                error: (err: HttpErrorResponse) => {
                    this.updateAfterError(err);
                }
            });
    }

    onSuccess(): void {
        const successMessage = `BackOffice ${this.requestData.name} was successfully ${
            this.isBackOfficeExistent() ? 'updated!' : 'created!'
        }`;
        this.alertService.success(successMessage, null, null);
    }

    onError(message?: string): void {
        const errorMessage = this.isBackOfficeExistent()
            ? `BackOffice ${this.requestData.name} was not updated!`
            : 'BackOffice was not created!';
        this.alertService.error(message || errorMessage, null, null);
    }

    updateExistingBackOffice(): void {
        const backOfficeCode = this.addEditForm.controls['backOffice']['controls'].code;
        const requestData = {
            code: backOfficeCode.value,
            name: this.requestData.backOffice.name,
            company: { id: this.requestData.company.id },
            country: { id: this.requestData.country.id },
            branch: { id: this.requestData.branch.id }
        };
        this.backOfficeService
            .saveExistingBackOffice(this.backOfficeId, requestData)
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe({
                next: (resp) => {
                    this.backOfficeDescription = `Edit BackOffice: ${this.requestData.name}`;
                    this.onSuccess();
                    this.formErrors = [];
                },
                error: (err: HttpErrorResponse) => {
                    this.updateAfterError(err);
                }
            });
    }

    updateAfterError(err: HttpErrorResponse): void {
        const error = err.error;
        if (error.code === 400) {
            this.onError(error.message);
        } else {
            this.onError();
        }
    }

    onFieldChange(event: MatAutocompleteSelectedEvent, field: BackOfficeFormField) {
        if (!field.onChange) {
            return;
        }

        this[field.onChange](event);
    }

    onCountryChange(event: any): void {
        const companyField = this.fields.find(f => f.field === 'company');
        this.clearField(companyField);
        this.enableField(companyField);

        const branchField = this.fields.find(f => f.field === 'branch');
        this.clearField(branchField);
        this.enableField(branchField);
    }

    onCompanyChange(event: any): void {
        this.setBackOfficeCode();
    }

    enableField(field: BackOfficeFormField): void {
        this.addEditForm.controls[field.formControlName].enable();
    }

    disableField(field: BackOfficeFormField): void {
        this.addEditForm.controls[field.formControlName].disable();
    }

    onFieldBlur(field: BackOfficeFormField, event: any, fieldValue?: any, index?: number, col?: any): void {
        if (event.relatedTarget && event.relatedTarget.nodeName === 'MAT-OPTION') {
            return;
        }

        if (field.inputType === 'text') {
            if (field.parentField) {
                const fieldData = this.addEditForm.controls[field.parentField]['controls'][field.formControlName].value;
                this.addEditForm.controls[field.parentField]['controls'][field.formControlName].setValue((fieldData || '').trim());
            }
        }

        if (field.inputType === 'number' && !!field.formControl.value) {
            if (field.parentField) {
                const codePattern = '000';
                fieldValue = codePattern.substring(0, codePattern.length - fieldValue.toString().length) + fieldValue.toString();
                this.addEditForm.controls[field.parentField]['controls'][field.formControlName].setValue(fieldValue.trim());
            }
        }

        if (field.onBlur) {
            this[field.onBlur](field, event, fieldValue, index);
        }
    }

    onAutocompleteSearch(field: BackOfficeFormField, event: any): void {
        if (!field.onSearch) {
            return;
        }
        this[field.onSearch](event);
    }

    onAutocompleteBlur(field: BackOfficeFormField, event, fieldValue: any, index?: any): void {
        if (typeof fieldValue === 'string') {
            this.clearField(field);
        }
    }

    clearField(field: BackOfficeFormField, event?: any): void {
        if (event && event.target.value === '') {
            return;
        }

        field.formControl.reset();

        if (field.field === 'country') {
            const companyField = this.fields.find(f => f.field === 'company');
            this.clearField(companyField);
            this.disableField(companyField);

            const branchField = this.fields.find(f => f.field === 'branch');
            this.clearField(branchField);
            this.disableField(branchField);
        }
    }

    onCountrySearch(event: any): void {
        const params = {
            page: 0,
            size: ITEMS_PER_PAGE,
            query: event.target.value
        };

        this.backOfficeService
            .getCountries(params)
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(resp => {
                this.countries = this.helperService.addLabelAndSortByCode(resp.body['content'], ['codeIso', 'name']);
            });
    }

    onCompanySearch(event: any): void {
        const country = this.addEditForm.controls['country'].value;

        const params = {
            page: 0,
            size: ITEMS_PER_PAGE,
            query: !!event && !!event.target ? event.target.value : event,
            countryId: country.id || 0
        };

        this.backOfficeService
            .getCompaniesByCountry(params)
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(resp => {
                this.companies = this.helperService.addLabelAndSortByCode(resp.body, ['code', 'name']);
            });
    }

    onBranchSearch(event: any): void {
        const country = this.addEditForm.controls['country'].value;

        const params = {
            page: 0,
            size: ITEMS_PER_PAGE,
            query: !!event && !!event.target ? event.target.value : event,
            countryId: country.id || 0
        };

        this.backOfficeService
            .getBranchesCompany(params)
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(resp => {
                this.branches = this.helperService.addLabelAndSortByCode(resp['content'], ['code', 'name']);
            });
    }

    onBranchChange(event: MatAutocompleteSelectedEvent, field: BackOfficeFormField) {
        this.setBackOfficeCode();
    }

    private setBackOfficeCode(): void {
        const company = this.addEditForm.controls['company'].value;
        const branch = this.addEditForm.controls['branch'].value;
        const backOfficeCode = this.addEditForm.controls['backOffice']['controls'].code;

        if (!company || !branch) {
            return;
        }

        const params = {
            branchId: branch.id,
            companyId: company.id
        };

        this.backOfficeService
            .getBackOfficeCode(params)
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(res => {
                backOfficeCode.setValue(res.body);
            });
    }

    disableEntityExistentFields(fields = this.fields): void {
        fields.forEach(f => {
            if (f.disabledIfEntityExistent) {
                if (f.parentField) {
                    this.addEditForm.controls[f.parentField]['controls'][f.field].disable();
                } else {
                    this.addEditForm.controls[f.field].disable();
                }
            }
            if (f?.subFields?.length) {
                this.disableEntityExistentFields(f.subFields);
            }
        });
    }

    isBackOfficeExistent(): boolean {
        return !!this.backOfficeId;
    }

    navigateBack(): void {
        this.router.navigate(['/configuration/back-office']);
    }
}
