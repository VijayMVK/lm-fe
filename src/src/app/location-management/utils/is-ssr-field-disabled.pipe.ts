import { Pipe, PipeTransform } from '@angular/core';
import { ReportConfigurationFormField } from 'app/location-management/utils/models/form-field.model';
import { ReportConfigurationComponent } from '../self-service-reporting/reporting/report-panel/report-configuration/report-configuration.component';

@Pipe({
    name: 'IsSSRFieldDisabled',
    pure: false
})
export class IsSSRFieldDisabledPipe implements PipeTransform {
    transform(
        field: ReportConfigurationFormField,
        context: ReportConfigurationComponent
    ): boolean {
        if (field?.inputType === 'label') {
            return false;
        }
        if (field?.alwaysDisabled) {
            return true;
        }
        if (context?.fieldHasParent(field) && context?.parentFieldIsEmpty(field)) {
            return true;
        }
        switch (field?.inputType) {
            case 'multiselect':
                return context?.isAllLocationChecked() || context[field?.options]?.length === 1
                
                 ;
            case 'date':
            case 'month':
                return context?.isFullHistoricalChecked();
        }
        return false;
    }
}
