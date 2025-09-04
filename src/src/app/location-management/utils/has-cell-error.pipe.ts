import { Pipe, PipeTransform } from '@angular/core';
import { UntypedFormGroup } from '@angular/forms';
import { IFormField } from 'app/location-management/utils/models/form-field.model';
import { IRowError } from 'app/location-management/utils/models/row-error.model';

@Pipe({
    name: 'hasCellError',
    pure: true
})
export class HasCellErrorPipe implements PipeTransform {
    transform(
        field: IFormField,
        errors: IRowError[] | null,
        form: UntypedFormGroup
    ): boolean {
        return !!errors && Array.isArray(errors) &&
            !!errors.find(error => error.fieldName === field.field);
    }
}
