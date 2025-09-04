import { Pipe, PipeTransform } from '@angular/core';
import { CompanyFormService } from './company-form.service';
import { CompanyAddEditFormField } from './models/form-field.model';

@Pipe({
    name: 'isCompanyFieldMandatory',
    pure: true
})
export class IsCompanyFieldMandatoryPipe implements PipeTransform {
    constructor(private companyFormService: CompanyFormService) { }

    transform(field: CompanyAddEditFormField): boolean {
        return this.companyFormService.isFieldMandatory(field);
    }
}
