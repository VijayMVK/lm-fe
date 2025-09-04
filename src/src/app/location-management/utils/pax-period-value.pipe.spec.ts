import { PaxPeriodValuePipe } from './pax-period-value.pipe';
import { PaxGridService } from '../pax-management/pax-overview/pax-grid.service';
import { IPaxByTerminalGridColumn } from 'app/location-management/utils/pax-by-terminal-column.model';
import { IPaxData } from 'app/location-management/utils/pax-configuration-selection.model';

describe('PaxPeriodValuePipe', () => {
    let pipe: PaxPeriodValuePipe;
    let paxGridService: PaxGridService;

    beforeEach(() => {
        paxGridService = { getColumnHeader: jest.fn() } as any; // Mock PaxGridService
        pipe = new PaxPeriodValuePipe(paxGridService);
    });

    it('should return 0 if rowData or periods is undefined', () => {
        const result = pipe.transform(undefined, {} as any, {} as any);
        expect(result).toBe(0);

        const result2 = pipe.transform({ periods: undefined }, {} as any, {} as any);
        expect(result2).toBe(0);
    });

    it('should return the value from the current period', () => {
        const mockRowData = {
            periods: [
                { value: 100, header: 'columnHeader1' },
                { value: 200, header: 'columnHeader2' }
            ]
        };
        const mockColumn: IPaxByTerminalGridColumn = { header: 'columnHeader2' } as any;
        const mockGranularity: IPaxData = {} as any;

        paxGridService.getColumnHeader = jest.fn().mockReturnValue('columnHeader2'); // Mock the return value of getColumnHeader

        const result = pipe.transform(mockRowData, mockColumn, mockGranularity);
        expect(result).toBe(100); // Should return the value of the matching column

        const result2 = pipe.transform(mockRowData, { header: 'nonExistingHeader' } as any, mockGranularity);
        expect(result2).toBe(0); // Should return 0 for non-existing column header
    });

    it('should return 0 if currentPeriod value is undefined', () => {
        const mockRowData = {
            periods: [
                { value: undefined, header: 'columnHeader1' },
            ]
        };
        const mockColumn: IPaxByTerminalGridColumn = { header: 'columnHeader1' } as any;
        const mockGranularity: IPaxData = {} as any;

        paxGridService.getColumnHeader = jest.fn().mockReturnValue('columnHeader1');

        const result = pipe.transform(mockRowData, mockColumn, mockGranularity);
        expect(result).toBe(0); // Should return 0 for undefined value
    });
});
