import { Pipe, PipeTransform } from '@angular/core';
import { MandatoryForDraftService } from '../mandatory-for-draft.service';
import { UntypedFormGroup } from '@angular/forms';
import { ILocationDetails } from '../../models/location-details.model';
import { IRowError } from 'app/location-management/utils/models/row-error.model';

@Pipe({
  name: 'saveAsDraft'
})
export class SaveAsDraftPipe implements PipeTransform {
  constructor(
    private mandatoryForDraftService: MandatoryForDraftService
  ) {}

  transform(addEditForm: UntypedFormGroup, requestData: ILocationDetails, formErrors: IRowError[]): unknown {
    return !this.mandatoryForDraftService.mandatoryForDraftFieldsAreCompleted(addEditForm, requestData, formErrors);
  }

}
