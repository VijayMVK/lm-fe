import { ICategory } from 'app/location-management/utils/models/category.model';
import { GetFieldValueViewPipe } from './get-field-value-view.pipe';

describe('GetFieldValueViewPipe', () => {
  it('create an instance', () => {
    const pipe = new GetFieldValueViewPipe();
    expect(pipe).toBeTruthy();
  });
  it('should return selection value when selection is provided', () => {
    const pipe = new GetFieldValueViewPipe();
    const field = { labelToDisplay: 'label' } as any;
    const locationDetails = {} as any;
    const selection: ICategory = {code: 'TestCode', description:'Test Selection', label: 'TestCode - TestDescription'};
    expect(pipe.transform(field, locationDetails, selection)).toBe('TestCode - TestDescription');
  });

  it('should return field value when no selection or fieldContainer is provided', () => {
    const pipe = new GetFieldValueViewPipe();
    const field = { field: 'field', labelToDisplay: 'label' } as any;
    const locationDetails = { field: { label: 'Test Value' } } as any;
    expect(pipe.transform(field, locationDetails)).toBe('Test Value');
  });
});
