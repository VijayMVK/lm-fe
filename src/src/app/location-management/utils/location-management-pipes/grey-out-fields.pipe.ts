import { Pipe, PipeTransform } from '@angular/core';
import { UntypedFormGroup } from '@angular/forms';
import { LocationAddEditFormField } from 'app/location-management/utils/models/form-field.model';

@Pipe({
  name: 'greyOutField',
  pure: false
})
export class GreyOutFieldsPipe implements PipeTransform {
  transform(field: LocationAddEditFormField, addEditForm: UntypedFormGroup): boolean {
    const cfinUnknownCtrl = addEditForm.controls['cfinUnknown'];
    return field.adjacentField && cfinUnknownCtrl?.value;
  }
}
