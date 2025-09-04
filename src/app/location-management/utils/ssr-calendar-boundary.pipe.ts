import { Pipe, PipeTransform } from '@angular/core';
import { ReportConfigurationComponent } from '../self-service-reporting/reporting/report-panel/report-configuration/report-configuration.component';

@Pipe({
    name: 'ssrCalendarBoundary',
    pure: false
})
export class SSRCalendarBoundaryPipe implements PipeTransform {
    transform(boundary: string, context: ReportConfigurationComponent) {
        switch (boundary) {
            case 'startDate':
                return context?.getFieldValue('startDate');
            case 'endDate':
                return context?.getFieldValue('endDate');
            case 'currentDate':
                return context?.currentDate;
            default:
                return null;
        }
    }
}
