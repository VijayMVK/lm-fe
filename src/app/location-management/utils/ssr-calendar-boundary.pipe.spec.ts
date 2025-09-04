import { SSRCalendarBoundaryPipe } from './ssr-calendar-boundary.pipe';
import { ReportConfigurationComponent } from '../self-service-reporting/reporting/report-panel/report-configuration/report-configuration.component';

describe('SSRCalendarBoundaryPipe', () => {
    let pipe: SSRCalendarBoundaryPipe;
    let mockContext: Partial<ReportConfigurationComponent>;

    beforeEach(() => {
        pipe = new SSRCalendarBoundaryPipe();

        mockContext = {
            getFieldValue: jest.fn(),
            currentDate: new Date('2025-04-22')
        };
    });

    it('should return startDate from context.getFieldValue', () => {
        (mockContext.getFieldValue as jest.Mock).mockReturnValue('2024-01-01');

        const result = pipe.transform('startDate', mockContext as ReportConfigurationComponent);
        expect(mockContext.getFieldValue).toHaveBeenCalledWith('startDate');
        expect(result).toBe('2024-01-01');
    });

    it('should return endDate from context.getFieldValue', () => {
        (mockContext.getFieldValue as jest.Mock).mockReturnValue('2024-12-31');

        const result = pipe.transform('endDate', mockContext as ReportConfigurationComponent);
        expect(mockContext.getFieldValue).toHaveBeenCalledWith('endDate');
        expect(result).toBe('2024-12-31');
    });

    it('should return currentDate from context', () => {
        const result = pipe.transform('currentDate', mockContext as ReportConfigurationComponent);
        expect(result).toEqual(new Date('2025-04-22'));
    });

    it('should return null for unknown boundary', () => {
        const result = pipe.transform('invalidKey', mockContext as ReportConfigurationComponent);
        expect(result).toBeNull();
    });
});
