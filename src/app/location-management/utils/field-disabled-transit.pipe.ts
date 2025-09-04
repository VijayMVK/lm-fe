import { Pipe, PipeTransform } from '@angular/core';
import { FormControl, UntypedFormGroup } from '@angular/forms';

@Pipe({
    name: 'isFieldDisabledTransit',
    pure: true,
})
export class IsFieldDisabledTransit implements PipeTransform {
    transform(fieldName: string, addEditForm: UntypedFormGroup, countryValue): boolean {
        if (!fieldName || !addEditForm?.controls) {
            return false;
        }

        switch (fieldName) {
            case 'cities':
                return addEditForm.controls[fieldName]?.disabled || !countryValue;

            case 'terminals':
                return false;

            default:
                return addEditForm.controls[fieldName]?.disabled ?? false;
        }
    }
}
