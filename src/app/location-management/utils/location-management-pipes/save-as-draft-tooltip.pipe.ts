import { Pipe, PipeTransform } from '@angular/core';
import { UntypedFormGroup } from '@angular/forms';
import { ILocationDetails } from 'app/location-management/models/location-details.model';
import { IRowError } from 'app/location-management/utils/models/row-error.model';
import { MandatoryForDraftService } from '../mandatory-for-draft.service';
import { LocationAddEditFormField } from 'app/location-management/utils/models/form-field.model';

@Pipe({
  name: 'saveAsDraftTooltip'
})
export class SaveAsDraftTooltipPipe implements PipeTransform {
  constructor(
    private mandatoryForDraftService: MandatoryForDraftService
  ) { }

  transform(addEditForm: UntypedFormGroup, requestData: ILocationDetails, formErrors: IRowError[], fields: LocationAddEditFormField[]): unknown {
    if (!this.mandatoryForDraftService.mandatoryForDraftFieldsAreCompleted(addEditForm, requestData, formErrors)) {
      let tooltip = 'For this action at least ';
      let mandatoryFields: string[] = this.mandatoryForDraftService.getMandatoryForDraftFields(addEditForm, requestData);
      mandatoryFields = mandatoryFields.map(field => this.getFieldLabel(field, fields));
      tooltip = tooltip.concat(mandatoryFields.join(', '));
      tooltip = tooltip.concat(' must be filled.');
      return tooltip;
    }

    return null;

  }

  private getFieldLabel(field: string, fields: LocationAddEditFormField[]): string {
    return fields.find(f => f.field === field)?.label;
  }
}
