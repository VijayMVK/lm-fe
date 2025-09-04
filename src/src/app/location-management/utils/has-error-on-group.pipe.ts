import { Pipe, PipeTransform } from '@angular/core';
import { CompanyFormService } from './company-form.service';
import { CompanyFormSection } from './models/form-section.model';
import { IRowError } from 'app/location-management/utils/models/row-error.model';

@Pipe({
    name: 'hasErrorOnGroup',
    pure: true
})
export class HasErrorOnGroupPipe implements PipeTransform {

    constructor(private companyFormService: CompanyFormService) { }

    transform(sectionName: string, sections: CompanyFormSection[], formErrors: IRowError[]): boolean {
        return this.companyFormService.hasErrorOnGroup(sectionName, sections, formErrors);
    }
}
