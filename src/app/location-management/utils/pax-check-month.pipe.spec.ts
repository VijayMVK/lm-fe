import { PaxCheckMonthPipe } from './pax-check-month.pipe';
import { PaxOverviewParamsService } from '../pax-management/pax-overview/pax-overview-params.service';
import { IPaxData } from 'app/location-management/utils/pax-configuration-selection.model';
import { DatePipe } from '@angular/common';

describe('PaxCheckMonthPipe', () => {
    let pipe: PaxCheckMonthPipe;
    let paxOverviewParamsServiceMock: jest.Mocked<PaxOverviewParamsService>;
    let datePipeMock: jest.Mocked<DatePipe>;

    beforeEach(() => {
        // Mock DatePipe
        datePipeMock = { transform: jest.fn() } as any;

        // Create a full mock of PaxOverviewParamsService
        paxOverviewParamsServiceMock = {
            storedPeriod: {} as any,  // Mock the storedPeriod (or any structure you expect)
            storedGranularity: {},  // Mock the storedGranularity (or any structure you expect)
            minimumPaxDate: new Date(2016, 0, 1),  // Mock the minimumPaxDate
            getIsMonthlyParam: jest.fn(),  // Mock getIsMonthlyParam
            getPeriodParam: jest.fn(),  // Mock getPeriodParam if needed
            getMonthlyPeriodParam: jest.fn(),  // Mock getMonthlyPeriodParam if needed
            getWeeklyPeriodParam: jest.fn(),  // Mock getWeeklyPeriodParam if needed
            getWeekNumberFormat: jest.fn(),  // Mock getWeekNumberFormat if needed
            updateCornerCaseDates: jest.fn(),  // Mock updateCornerCaseDates if needed
            getIsPaxByTerminalParam: jest.fn(),  // Mock getIsPaxByTerminalParam if needed
            isLowestYear: jest.fn(),  // Mock isLowestYear if needed
            hasTheSameWeekNumber: jest.fn(),  // Mock hasTheSameWeekNumber if needed
            getStoredPeriod: jest.fn(),  // Mock getStoredPeriod if needed
            setStoredPeriod: jest.fn(),  // Mock setStoredPeriod if needed
            getStoredGranularity: jest.fn(),  // Mock getStoredGranularity if needed
            setStoredGranularity: jest.fn(),  // Mock setStoredGranularity if needed
            datePipe: datePipeMock,  // Provide the mocked DatePipe
        };

        // Instantiate the pipe with the mocked service and mocked DatePipe
        pipe = new PaxCheckMonthPipe(paxOverviewParamsServiceMock);
    });

    it('should return true when granularity is monthly', () => {
        const granularity: IPaxData = {
            value: 'monthly',
            label: '',
            id: ''
        };  // Adjust this based on your actual structure
        paxOverviewParamsServiceMock.getIsMonthlyParam.mockReturnValue(true);

        const result = pipe.transform(granularity);

        expect(result).toBe(true);
        expect(paxOverviewParamsServiceMock.getIsMonthlyParam).toHaveBeenCalledWith(granularity);
    });

    it('should return false when granularity is not monthly', () => {
        const granularity: IPaxData = {
            value: 'weekly',
            label: '',
            id: ''
        };  // Adjust this based on your actual structure
        paxOverviewParamsServiceMock.getIsMonthlyParam.mockReturnValue(false);

        const result = pipe.transform(granularity);

        expect(result).toBe(false);
        expect(paxOverviewParamsServiceMock.getIsMonthlyParam).toHaveBeenCalledWith(granularity);
    });

    it('should return false when granularity is undefined', () => {
        const granularity: IPaxData = undefined;

        const result = pipe.transform(granularity);

        expect(result).toBe(false);
        expect(paxOverviewParamsServiceMock.getIsMonthlyParam).not.toHaveBeenCalled();
    });
});
