import { Pipe, PipeTransform } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { CompanyFormService } from './company-form.service';
import { CompanyManagementEditabilityService } from '../company-management-add-edit/company-management-editability.service';
import { CompanyAddEditFormField } from './models/form-field.model';
import { ICompanyDetails } from '../models/company-details.model';
import { CompanyManagementFormData } from '../company-management-add-edit/company-management-add-edit.data';

@Pipe({
    name: 'isCompanyDisabled',
    pure: true
})
export class IsCompanyDisabledPipe implements PipeTransform {
    constructor(
        private companyFormService: CompanyFormService,
        private companyManagementEditabilityService: CompanyManagementEditabilityService
    ) { }

    transform(
        field: CompanyAddEditFormField,
        requestData: ICompanyDetails,
        form: FormGroup,
        companyManagementFormData: CompanyManagementFormData
    ): boolean {
        if (
            this.companyFormService.isFormInFinalStatus(requestData) &&
            !this.companyFormService.isEditableInFinalStatus(field)
        ) {
            return true;
        }

        if (field?.alwaysDisabled) {
            return true;
        }

        if (field?.parentField) {
            const parentCtrl = form.controls[field.parentField];
            if (!parentCtrl?.value) {
                return true;
            }
        }
        if (
            (field?.field === 'region' || field?.field === 'subregion') &&
            field?.options &&
            companyManagementFormData[field.options]?.length === 1
        ) {
            return true;
        }
        if (field?.field === 'group') {
            return !this.companyManagementEditabilityService.isGroupEditable(requestData);
        }
        return false;
    }
}
