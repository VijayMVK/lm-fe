import { HistoryClassPipe } from './history-class.pipe';
import { CompanyManagementHistoryDialogService } from '../company-management-history-dialog/company-management-history-dialog.service';
import { CompanyAddEditFormField } from './models/form-field.model';

describe('HistoryClassPipe', () => {
    let pipe: HistoryClassPipe;
    let mockService: jest.Mocked<CompanyManagementHistoryDialogService>;

    beforeEach(() => {
        mockService = {
            fieldSupportsHistory: jest.fn()
        } as any;

        pipe = new HistoryClassPipe(mockService);
    });

    const mockField = (overrides: Partial<CompanyAddEditFormField> = {}): CompanyAddEditFormField => ({
        field: 'test',
        label: 'Test Field',
        hideHistory: false,
        ...overrides
    });

    it('should return "history-tooltip" when field does not hide history and supports history', () => {
        const field = mockField({ hideHistory: false });
        mockService.fieldSupportsHistory.mockReturnValue(true);

        const result = pipe.transform(field);
        expect(result).toBe('history-tooltip');
        expect(mockService.fieldSupportsHistory).toHaveBeenCalledWith(field);
    });

    it('should return "invisible" when field hides history', () => {
        const field = mockField({ hideHistory: true });
        const result = pipe.transform(field);

        expect(result).toBe('invisible');
        expect(mockService.fieldSupportsHistory).not.toHaveBeenCalled();
    });

    it('should return "invisible" when field does not support history', () => {
        const field = mockField({ hideHistory: false });
        mockService.fieldSupportsHistory.mockReturnValue(false);

        const result = pipe.transform(field);
        expect(result).toBe('invisible');
        expect(mockService.fieldSupportsHistory).toHaveBeenCalledWith(field);
    });
});
