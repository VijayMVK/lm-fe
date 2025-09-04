import { IsCompanyFieldMandatoryPipe } from './is-company-field-mandatory.pipe';
import { CompanyFormService } from './company-form.service';
import { CompanyAddEditFormField } from './models/form-field.model';

describe('IsCompanyFieldMandatoryPipe', () => {
    let pipe: IsCompanyFieldMandatoryPipe;
    let mockService: jest.Mocked<CompanyFormService>;

    beforeEach(() => {
        mockService = {
            isFieldMandatory: jest.fn()
        } as any;

        pipe = new IsCompanyFieldMandatoryPipe(mockService);
    });

    const field: CompanyAddEditFormField = {
        field: 'testField',
        label: 'Test Field'
    };

    it('should return true when field is mandatory', () => {
        mockService.isFieldMandatory.mockReturnValue(true);

        const result = pipe.transform(field);
        expect(result).toBe(true);
        expect(mockService.isFieldMandatory).toHaveBeenCalledWith(field);
    });

    it('should return false when field is not mandatory', () => {
        mockService.isFieldMandatory.mockReturnValue(false);

        const result = pipe.transform(field);
        expect(result).toBe(false);
        expect(mockService.isFieldMandatory).toHaveBeenCalledWith(field);
    });
});
