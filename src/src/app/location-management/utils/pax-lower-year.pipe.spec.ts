import { PaxLowerYearPipe } from './pax-lower-year.pipe';
import { PaxOverviewParamsService } from '../pax-management/pax-overview/pax-overview-params.service';
import { Calendar } from 'primeng/calendar';

describe('PaxLowerYearPipe', () => {
    let pipe: PaxLowerYearPipe;
    let paxOverviewParamsService: PaxOverviewParamsService;

    beforeEach(() => {
        paxOverviewParamsService = { isLowestYear: jest.fn() } as any; // Mock PaxOverviewParamsService
        pipe = new PaxLowerYearPipe(paxOverviewParamsService);
    });

    it('should return false if calendar is undefined or null', () => {
        expect(pipe.transform(null)).toBe(false);
        expect(pipe.transform(undefined)).toBe(false);
    });

    it('should call paxOverviewParamsService.isLowestYear with the calendar', () => {
        const mockCalendar: Calendar = { currentYear: 2020 } as any; // Mocked Calendar object
        pipe.transform(mockCalendar);
        expect(paxOverviewParamsService.isLowestYear).toHaveBeenCalledWith(mockCalendar);
    });

    it('should return the result of paxOverviewParamsService.isLowestYear', () => {
        const mockCalendar: Calendar = { currentYear: 2020 } as any; // Mocked Calendar object
        paxOverviewParamsService.isLowestYear = jest.fn().mockReturnValue(true); // Mock implementation
        const result = pipe.transform(mockCalendar);
        expect(result).toBe(true);

        paxOverviewParamsService.isLowestYear = jest.fn().mockReturnValue(false); // Mock implementation
        const result2 = pipe.transform(mockCalendar);
        expect(result2).toBe(false);
    });
});
