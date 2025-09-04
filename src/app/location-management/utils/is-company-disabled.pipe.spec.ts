import { IsCompanyDisabledPipe } from './is-company-disabled.pipe';
import { CompanyFormService } from './company-form.service';
import { CompanyManagementEditabilityService } from '../company-management-add-edit/company-management-editability.service';
import { FormGroup, FormControl } from '@angular/forms';
import { CompanyAddEditFormField } from './models/form-field.model';
import { ICompanyDetails } from '../models/company-details.model';
import { CompanyManagementFormData } from '../company-management-add-edit/company-management-add-edit.data';

describe('IsCompanyDisabledPipe', () => {
  let pipe: IsCompanyDisabledPipe;
  let mockFormService: jest.Mocked<CompanyFormService>;
  let mockEditabilityService: jest.Mocked<CompanyManagementEditabilityService>;

  beforeEach(() => {
    mockFormService = {
      isFormInFinalStatus: jest.fn(),
      isEditableInFinalStatus: jest.fn()
    } as any;

    mockEditabilityService = {
      isGroupEditable: jest.fn()
    } as any;

    pipe = new IsCompanyDisabledPipe(mockFormService, mockEditabilityService);
  });

  const requestData: ICompanyDetails = {} as any;
  const baseField = (overrides: Partial<CompanyAddEditFormField> = {}): CompanyAddEditFormField => ({
    field: 'name',
    label: 'Name',
    ...overrides
  });

  it('should return true if form is in final status and field is not editable', () => {
    mockFormService.isFormInFinalStatus.mockReturnValue(true);
    mockFormService.isEditableInFinalStatus.mockReturnValue(false);

    const form = new FormGroup({});
    const field = baseField();

    const result = pipe.transform(field, requestData, form, {} as any);
    expect(result).toBe(true);
  });

  it('should return true if field is alwaysDisabled', () => {
    mockFormService.isFormInFinalStatus.mockReturnValue(false);

    const field = baseField({ alwaysDisabled: true });
    const form = new FormGroup({});

    const result = pipe.transform(field, requestData, form, {} as any);
    expect(result).toBe(true);
  });

  it('should return true if parent field control has no value', () => {
    const form = new FormGroup({
      parentField: new FormControl('')
    });

    const field = baseField({ parentField: 'parentField' });

    const result = pipe.transform(field, requestData, form, {} as any);
    expect(result).toBe(true);
  });

  it('should return true if field is "region" with only one option', () => {
    const field = baseField({ field: 'region', options: 'regionOptions' });

    const form = new FormGroup({});
    const companyManagementFormData: CompanyManagementFormData = {
      regionOptions: ['only-option']
    } as any;

    const result = pipe.transform(field, requestData, form, companyManagementFormData);
    expect(result).toBe(true);
  });

  it('should return true if field is "subregion" with one option', () => {
    const field = baseField({ field: 'subregion', options: 'subregionOptions' });

    const form = new FormGroup({});
    const companyManagementFormData: CompanyManagementFormData = {
      subregionOptions: ['only-option']
    } as any;

    const result = pipe.transform(field, requestData, form, companyManagementFormData);
    expect(result).toBe(true);
  });

  it('should return true if field is "group" and isGroupEditable returns false', () => {
    mockEditabilityService.isGroupEditable.mockReturnValue(false);

    const field = baseField({ field: 'group' });
    const form = new FormGroup({});

    const result = pipe.transform(field, requestData, form, {} as any);
    expect(result).toBe(true);
  });

  it('should return false when all conditions fail', () => {
    mockFormService.isFormInFinalStatus.mockReturnValue(false);

    const field = baseField();
    const form = new FormGroup({});

    const result = pipe.transform(field, requestData, form, {} as any);
    expect(result).toBe(false);
  });
});
