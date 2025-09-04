import { Pipe, PipeTransform } from '@angular/core';
import { IOgDiscrepancy } from '../models/organic-growth-general-info.model';

@Pipe({ name: 'warning' })
export class WarningPipe implements PipeTransform {
    transform(discrepancies: IOgDiscrepancy[] | null): string {
        return discrepancies
            .map(discrepancy =>
                discrepancy?.reason?.message ? discrepancy.reason.message.replace('\\n', '\n') : ''
            )
            .filter(message => message)
            .join(' \n\n');
    }
}
