import { GreyOutFieldsPipe } from './grey-out-fields.pipe';
import { UntypedFormGroup, UntypedFormControl } from '@angular/forms';
import { LocationAddEditFormField } from 'app/location-management/utils/models/form-field.model';

describe('GreyOutFieldsPipe', () => {
  let pipe: GreyOutFieldsPipe;

  beforeEach(() => {
    pipe = new GreyOutFieldsPipe();
  });

  it('should return true when adjacentField is true and cfinUnknown control value is true', () => {
    const field: LocationAddEditFormField = { adjacentField: 'cfinUnknown' };
    const form = new UntypedFormGroup({
      cfinUnknown: new UntypedFormControl(true),
    });

    expect(pipe.transform(field, form)).toBe(true);
  });

  it('should return false when adjacentField is false and cfinUnknown control value is true', () => {
    const field: LocationAddEditFormField = { adjacentField: '' };
    const form = new UntypedFormGroup({
      cfinUnknown: new UntypedFormControl(true),
    });

    expect(pipe.transform(field, form)).toBe('');
  });

  it('should return false when adjacentField is true and cfinUnknown control value is false', () => {
    const field: LocationAddEditFormField = { adjacentField: 'cfinUnknown' };
    const form = new UntypedFormGroup({
      cfinUnknown: new UntypedFormControl(false),
    });

    expect(pipe.transform(field, form)).toBe(false);
  });

  it('should return false when cfinUnknown control is missing', () => {
    const field: LocationAddEditFormField = { adjacentField: 'cfinUnknown' };
    const form = new UntypedFormGroup({});

    expect(pipe.transform(field, form)).toBe(undefined);
  });
});
