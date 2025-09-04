import { Pipe, PipeTransform } from '@angular/core';
import { LocationAddEditFormField } from 'app/location-management/utils/models/form-field.model';
import { MIS_BACKOFFICE_CODE, MIS_BRANCH_CODE, MIS_COUNTRY_CODE, MIS_STORE_CODE_FIELD } from '../location-management-form-sections/location-reporting-attributes-section';

@Pipe({
  name: 'placeholder'
})
export class PlaceholderPipe implements PipeTransform {
  transform(field: LocationAddEditFormField): string {
    const noPlaceholderFields: string[] = [MIS_STORE_CODE_FIELD, MIS_COUNTRY_CODE, MIS_BRANCH_CODE, MIS_BACKOFFICE_CODE].map(field => {
      return field.field;
    });

    if (noPlaceholderFields.includes(field.field)) {
      return '';
    }

    switch(field.inputType) {
      case 'autocomplete':
        return 'Type to Search';
      case 'multiselect':
        return 'Select...';
      case 'text':
      case 'number':
        return 'Type...';
    }
    return '';
  }

}
