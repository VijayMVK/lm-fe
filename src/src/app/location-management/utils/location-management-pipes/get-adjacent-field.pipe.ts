import { Pipe, PipeTransform } from '@angular/core';
import { LocationAddEditFormField } from '../models/form-field.model';

@Pipe({
  name: 'getAdjacentField',
  pure: true
})
export class GetAdjacentFieldPipe implements PipeTransform {
  transform(fields: LocationAddEditFormField[], field: string): LocationAddEditFormField {
    return fields?.find(f => f.field === field);
  }
}
