import { Pipe, PipeTransform } from '@angular/core';
import { CompanyFormService } from './company-form.service';
import { FormGroup } from '@angular/forms';
import { CompanyAddEditFormField } from './models/form-field.model';
import { ICompanyDetails } from '../models/company-details.model';

@Pipe({
    name: 'dependentFieldTooltip',
    pure: true
})
export class DependentFieldTooltipPipe implements PipeTransform {
    constructor(private companyFormService: CompanyFormService) { }

    transform(
        field: CompanyAddEditFormField,
        requestData: ICompanyDetails,
        form: FormGroup,
        fields: CompanyAddEditFormField[]
    ): string | null {
        if (
            this.companyFormService.isFormInFinalStatus(requestData) &&
            !this.companyFormService.isEditableInFinalStatus(field)
        ) {
            return `${field.label} is not editable if the company is in a final status.`;
        }
        const hasParent = field.parentField;
        const parentCtrl = field.parentField ? form.controls[field.parentField] : null;
        const parentIsEmpty = hasParent && (!parentCtrl?.value || parentCtrl.value === '');
        const parentFieldMeta = fields.find(f => f.field === field.parentField);
        if (hasParent && parentIsEmpty && parentFieldMeta?.label) {
            return `First you will need to choose a ${parentFieldMeta.label}.`;
        }
        return null;
    }
}
