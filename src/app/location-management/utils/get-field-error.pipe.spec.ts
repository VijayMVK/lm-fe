import { GetFieldErrorPipe } from './get-field-error.pipe';
import { ConfigurationFormService } from '../configuration/configuration-form.service';
import { UntypedFormGroup } from '@angular/forms';
import { CityFormField } from 'app/location-management/utils/models/form-field.model';

describe('GetFieldErrorPipe', () => {
    let pipe: GetFieldErrorPipe;
    let mockConfigService: jest.Mocked<ConfigurationFormService>;

    beforeEach(() => {
        mockConfigService = {
            getCellErrorMessage: jest.fn(),
            hasFormValidationErrors: jest.fn(),
            getFormValidationErrors: jest.fn()
        } as unknown as jest.Mocked<ConfigurationFormService>;

        pipe = new GetFieldErrorPipe(mockConfigService);
    });

    const field: CityFormField = {
        field: 'name',
        inputType: 'text'
    } as CityFormField;

    const mockForm = {} as UntypedFormGroup;

    it('should return backend error if present', () => {
        mockConfigService.getCellErrorMessage.mockReturnValue('Backend error');
        mockConfigService.hasFormValidationErrors.mockReturnValue(false);
        mockConfigService.getFormValidationErrors.mockReturnValue(null);
        const result = pipe.transform(field, [], true, mockForm);
        expect(result).toBe('Backend error');
        expect(mockConfigService.getCellErrorMessage).toHaveBeenCalled();
    });

    it('should return frontend error if backend error is not present', () => {
        mockConfigService.getCellErrorMessage.mockReturnValue(null);
        mockConfigService.hasFormValidationErrors.mockReturnValue(true);
        mockConfigService.getFormValidationErrors.mockReturnValue('Frontend error');
        const result = pipe.transform(field, [], true, mockForm);
        expect(result).toBe('Frontend error');
        expect(mockConfigService.getFormValidationErrors).toHaveBeenCalled();
    });

    it('should return null if no errors present', () => {
        mockConfigService.getCellErrorMessage.mockReturnValue(null);
        mockConfigService.hasFormValidationErrors.mockReturnValue(false);
        mockConfigService.getFormValidationErrors.mockReturnValue(null);
        const result = pipe.transform(field, [], true, mockForm);
        expect(result).toBeNull();
    });

    it('should return null if inputType is multiple-lines and index is undefined', () => {
        const multiLineField: CityFormField = {
            field: 'description',
            inputType: 'multiple-lines'
        } as CityFormField;
        const result = pipe.transform(multiLineField, [], true, mockForm);
        expect(result).toBeNull();
    });

    it('should still run if inputType is multiple-lines but index is provided', () => {
        const multiLineField: CityFormField = {
            field: 'description',
            inputType: 'multiple-lines'
        } as CityFormField;
        mockConfigService.getCellErrorMessage.mockReturnValue('Line error');
        mockConfigService.hasFormValidationErrors.mockReturnValue(false);
        mockConfigService.getFormValidationErrors.mockReturnValue(null);
        const result = pipe.transform(multiLineField, [], true, mockForm, 0);
        expect(result).toBe('Line error');
    });
});
