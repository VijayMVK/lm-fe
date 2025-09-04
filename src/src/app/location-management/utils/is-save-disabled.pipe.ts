import { Pipe, PipeTransform } from '@angular/core';
import { FormGroup } from '@angular/forms';

@Pipe({
    name: 'isSaveDisabled',
    pure: false
})
export class IsSaveDisabledPipe implements PipeTransform {
    transform(form: FormGroup, mandatoryFields: string[]): boolean {
        return !mandatoryFields.every(field =>
            !!form.controls[field] && !form.controls[field].invalid
        );
    }
}
