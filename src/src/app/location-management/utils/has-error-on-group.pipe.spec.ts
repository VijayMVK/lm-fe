import { HasErrorOnGroupPipe } from './has-error-on-group.pipe';
import { CompanyFormService } from './company-form.service';
import { CompanyFormSection } from './models/form-section.model';
import { IRowError } from 'app/location-management/utils/models/row-error.model';

describe('HasErrorOnGroupPipe', () => {
  let pipe: HasErrorOnGroupPipe;
  let mockService: jest.Mocked<CompanyFormService>;

  beforeEach(() => {
    mockService = {
      hasErrorOnGroup: jest.fn()
    } as any;

    pipe = new HasErrorOnGroupPipe(mockService);
  });

  it('should call hasErrorOnGroup with correct arguments and return true', () => {
    const sectionName = 'section1';
    const sections: CompanyFormSection[] = [{ name: 'section1', fields: [] }];
    const formErrors: IRowError[] = [{ field: 'someField', message: 'error' }];

    mockService.hasErrorOnGroup.mockReturnValue(true);

    const result = pipe.transform(sectionName, sections, formErrors);

    expect(mockService.hasErrorOnGroup).toHaveBeenCalledWith(sectionName, sections, formErrors);
    expect(result).toBe(true);
  });

  it('should return false when hasErrorOnGroup returns false', () => {
    mockService.hasErrorOnGroup.mockReturnValue(false);

    const result = pipe.transform('sectionX', [], []);
    expect(result).toBe(false);
  });
});
