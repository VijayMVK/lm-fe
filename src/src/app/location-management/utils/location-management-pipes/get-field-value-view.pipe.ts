import { Pipe, PipeTransform } from '@angular/core';
import { LocationAddEditFormField } from 'app/location-management/utils/models/form-field.model';
import { ILocationDetails } from '../../models/location-details.model';
import { ICategory } from 'app/location-management/utils/models/category.model';

@Pipe({
  name: 'getFieldValueView'
})
export class GetFieldValueViewPipe implements PipeTransform {

  transform(field: LocationAddEditFormField, locationDetails: ILocationDetails, selection?: ICategory): string {
    if (selection) {
      return field.labelToDisplay ? selection[field.labelToDisplay] : selection as any;
    } else {
      return field.labelToDisplay && locationDetails?.[field.field]?.[field.labelToDisplay]
        ? locationDetails[field.field][field.labelToDisplay]
        : locationDetails[field.field];
    }
  }

}
