import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'effectiveDateLowerThanMin'
})
export class EffectiveDateLowerThanMinPipe implements PipeTransform {

  transform(operationalSizeEffectiveDate: Date, minEffectiveDate: Date): boolean {
    return operationalSizeEffectiveDate < minEffectiveDate;
  }

}
