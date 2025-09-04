import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
    name: 'yesNo',
    standalone: true
})
export class YesNoPipe implements PipeTransform {
    transform(value) {
        if (value === true) {
            return 'Yes';
        } else if (value === false) {
            return 'No';
        }
        return value;
    }
}
