import {HttpErrorResponse} from '@angular/common/http';
import {Component, DestroyRef, inject, Inject} from '@angular/core';
import {UntypedFormBuilder, UntypedFormGroup} from '@angular/forms';
import {IBranch} from 'app/location-management/models/branch.model';
import {FIELDS_CORRECTLY_FILLED_IN} from 'app/location-management/utils/location-management-messages.constants';
import {LocationManagementTrackByService} from 'app/location-management/utils/location-management-track-by.service';
import { ITEMS_PER_PAGE } from '../../../utils/constants/pagination.constants';
import { BranchFormField } from 'app/location-management/utils/models/form-field.model';
import { IRowError } from 'app/location-management/utils/models/row-error.model';
import { IManagementCountry } from 'app/location-management/utils/models/country.model';
import {ConfigurationFormService} from '../../configuration-form.service';
import {BranchService} from '../branch.service';
import {BRANCH_FORM_FIELDS} from './branch-add-edit-form-fields.constants';
import {BranchDataService} from '../branch-data.service';
import { AlertService } from 'app/location-management/utils/services/alert.service';
import { HelperService } from 'app/location-management/utils/services/helper.service';
import {MatAutocompleteSelectedEvent} from '@angular/material/autocomplete';
import {MAT_DIALOG_DATA, MatDialogRef} from '@angular/material/dialog';
import { _cloneDeep } from 'app/lodash-utils/utils';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
    selector: 'jhi-branch-add-edit-dialog',
    templateUrl: './branch-add-edit-dialog.component.html',
    styleUrls: ['../../configuration-management.scss']
})
export class BranchAddEditDialogComponent {
    private readonly destroyRef = inject(DestroyRef);
    
    branch: IBranch;
    dialogTitle: string;
    fields: BranchFormField[];
    formErrors: IRowError[] = [];
    addEditForm: UntypedFormGroup = new UntypedFormGroup({});
    countries: IManagementCountry[];
    FIELDS_CORRECTLY_FILLED_IN = FIELDS_CORRECTLY_FILLED_IN;

    constructor(
        public locationManagementTrackByService: LocationManagementTrackByService,
        private readonly dialogRef: MatDialogRef<BranchAddEditDialogComponent>,
        public configurationFormService: ConfigurationFormService,
        @Inject(MAT_DIALOG_DATA) public data: { branch: IBranch },
        private readonly branchDataService: BranchDataService,
        private readonly alertService: AlertService,
        private readonly branchService: BranchService,
        public helperService: HelperService,
        readonly formBuilder: UntypedFormBuilder
    ) {
        this.initializeDialog();
    }

    initializeDialog(): void {
        if (this.data?.branch?.id) {
            this.branch = this.data.branch;
        } else {
            this.branch = {};
        }
        this.fields = _cloneDeep(BRANCH_FORM_FIELDS);
        this.addEditForm = this.configurationFormService.initFormControls(this.fields, this.branch, this.formBuilder);
        this.listenToFormChanges();

        if (this.isBranchExistent()) {
            this.dialogTitle = `Edit Branch: ${this.branch.name}`;
            this.disableEntityExistentFields();
        } else {
            this.dialogTitle = 'Add A New Branch';
        }
    }

    listenToFormChanges(): void {
        this.addEditForm.valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(val => {
            this.branch = {
                ...this.branch,
                ...val
            };
        });
    }

    save(): void {
        if (this.isBranchExistent()) {
            this.updateExistingBranch();
        } else {
            this.saveNewBranch();
        }
    }

    updateExistingBranch(): void {
        const branchCode = this.addEditForm.controls['branch']['controls'].code;
        this.branch.code = branchCode.value;
        this.branch.name = this.branch.branch.name;
        this.branchService.updateExistingBranch(this.branch).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
            next: () => {
                this.updateAfterSave();
            },
            error: (err: HttpErrorResponse) => {
                this.formErrors = this.configurationFormService.mapErrorMessages(err);
            }
        });
    }

    saveNewBranch(): void {
        this.branch.code = this.branch.branch.code;
        this.branch.name = this.branch.branch.name;
        this.branchService.saveNewBranch(this.branch).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
            next: () => {
                this.updateAfterSave();
            },
            error: (err: HttpErrorResponse) => {
                this.formErrors = this.configurationFormService.mapErrorMessages(err);
            }
        });
    }

    updateAfterSave(): void {
        this.onSuccess();
        this.formErrors = [];
        this.branchDataService.setTableRowsRefresh();
        this.close();
    }

    onSuccess(): void {
        const successMessage = `Branch ${this.branch.name} was successfully ${this.isBranchExistent() ? 'updated!' : 'created!'}`;
        this.alertService.success(successMessage, null, null);
    }

    disableEntityExistentFields(fields = this.fields): void {
        fields.forEach(f => {
            if (f.disabledIfEntityExistent) {
                if (f.parentField) {
                    this.addEditForm.controls[f.parentField]['controls'][f.field].disable();
                } else {
                    this.addEditForm.controls[f.field].disable();
                }
                f.tooltip = f.field === 'country' ? 'Branch Country' : f.tooltip;
            }
            if (f?.subFields?.length) {
                this.disableEntityExistentFields(f.subFields);
            }
        });
    }

    clearField(field: BranchFormField, event?: any): void {
        if (event && event.target.value === '') {
            return;
        }

        this.helperService.resetField(field, this.addEditForm);
    }

    isBranchExistent(): boolean {
        return !!this.branch && !!this.branch.id;
    }

    onAutocompleteSearch(field: BranchFormField, event: any): void {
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

        this.branchService
            .getCountries(params)
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(resp => {
                this.countries = this.helperService.addLabelAndSortByCode(resp.body['content'], ['code', 'name']);
            });
    }

    onCountryChange(event: MatAutocompleteSelectedEvent, field: BranchFormField) {
        const country = this.addEditForm.controls['country'].value;
        const branchCode = this.addEditForm.controls['branch']['controls'].code;
        const params = {
            countryId: country.id
        };

        this.branchService
            .getBranchCode(params)
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(res => {
                let code = '' + res.body;
                code = '000'.substring(0, '000'.length - code.length) + code;
                branchCode.setValue(code);
            });
    }

    onFieldSelect(event: MatAutocompleteSelectedEvent, field: BranchFormField) {
        if (field.onChange && !this.isBranchExistent()) {
            this[field.onChange](event, field);
        }
    }

    onFieldBlur(field: any, event: any, fieldValue?: any, index?: number, col?: any): void {
        if (event.relatedTarget && event.relatedTarget.nodeName === 'MAT-OPTION') {
            return;
        }

        if (field.inputType === 'text') {
            if (field.parentField) {
                const formValue = this.addEditForm.controls[field.parentField]['controls'][field.formControlName].value;
                this.addEditForm.controls[field.parentField]['controls'][field.formControlName].setValue((formValue || '').trim());
            } else {
                const formValue = this.addEditForm.controls[field.formControlName].value;
                this.addEditForm.controls[field.formControlName].setValue((formValue || '').trim());
            }
        }

        if (field.inputType === 'number') {
            if (field.parentField) {
                fieldValue = '' + fieldValue;
                fieldValue = '000'.substring(0, '000'.length - fieldValue.length) + fieldValue;
                this.addEditForm.controls[field.parentField]['controls'][field.formControlName].setValue(fieldValue || 0);
            } else {
                const formValue = this.addEditForm.controls[field.formControlName].value;
                this.addEditForm.controls[field.formControlName].setValue((formValue || '').trim());
            }
        }

        if (field.onBlur) {
            this[field.onBlur](field, event, fieldValue, index);
        }
    }

    onAutocompleteBlur(field: BranchFormField, event, fieldValue: any, index?: any): void {
        if (typeof fieldValue === 'string') {
            this.clearField(field);
        }
    }

    close(): void {
        this.dialogRef.close();
    }
}
