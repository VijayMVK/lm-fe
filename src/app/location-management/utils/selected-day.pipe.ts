import { Pipe, PipeTransform } from '@angular/core';
import { IWorkingDay } from '../models/working-days.model';

@Pipe({
    name: 'selectedDay',
    pure: true
})
export class SelectedDayPipe implements PipeTransform {
    transform(allDays: IWorkingDay[], dayToMatch: IWorkingDay): IWorkingDay | undefined {
        return allDays?.find(day => day?.workingDay === dayToMatch?.workingDay);
    }
}