import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
    name: 'removeUnderscorePipe'
})
export class StatusPipe implements PipeTransform {
    transform(value: string): string {
        if (!value) {
            return null;
        }

        return value
            .toString()
            .split('_')
            .join(' ');
    }
}
