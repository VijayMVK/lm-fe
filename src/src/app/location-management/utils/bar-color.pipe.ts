import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
    name: 'barColor',
    pure: true
})
export class BarColorPipe implements PipeTransform {
    transform(completion: number): string {
        if (!completion || completion < 50) {
            return 'warn';
        } else if (completion === 100) {
            return 'primary';
        } else {
            return 'accent';
        }
    }
}
