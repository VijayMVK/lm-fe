import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'minEffectiveDateCalendar'
})
export class MinEffectiveDateCalendarPipe implements PipeTransform {

  transform(id: number, minEffectiveDate: Date): Date {
    return id ? minEffectiveDate: null;
  }

}
