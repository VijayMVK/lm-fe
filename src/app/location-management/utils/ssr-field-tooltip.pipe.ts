import { Pipe, PipeTransform } from '@angular/core';
import { ReportConfigurationFormField } from 'app/location-management/utils/models/form-field.model';
import { ReportConfigurationComponent } from '../self-service-reporting/reporting/report-panel/report-configuration/report-configuration.component';

@Pipe({
    name: 'ssrFieldTooltip',
    pure: false
})
export class SSRFieldTooltipPipe implements PipeTransform {
    transform(field: ReportConfigurationFormField, context: ReportConfigurationComponent): string | null {
        if (context?.fieldHasParent(field) && context?.parentFieldIsEmpty(field)) {
            const parentFieldName = field.parentField;
            const parentField = context?.fields?.find(f => f.field === parentFieldName);
            return `First you will need to choose a ${parentField?.label || 'value'}.`;
        }
        const isMultiselectBlocked =
            context?.isAllLocationChecked() && field?.inputType === 'multiselect';
        const isDateOrMonthBlocked =
            context?.isFullHistoricalChecked() &&
            (field?.inputType === 'date' || field?.inputType === 'month');

        if (isMultiselectBlocked || isDateOrMonthBlocked) {
            return 'This field is not applicable.';
        }
        return null;
    }
}
