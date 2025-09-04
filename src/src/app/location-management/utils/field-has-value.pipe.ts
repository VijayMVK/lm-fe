import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
    name: 'fieldHasValue'
})
export class FieldHasValuePipe implements PipeTransform {
    transform(controlValue): boolean {
        return controlValue != null;
    }
}
