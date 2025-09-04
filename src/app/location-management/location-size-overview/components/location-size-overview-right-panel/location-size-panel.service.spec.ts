import { TestBed } from '@angular/core/testing';
import { DecimalPipe } from '@angular/common';
import { LocationSizePanelService } from './location-size-panel.service';

describe('LocationSizePanelService', () => {
    let service: LocationSizePanelService;
    let decimalPipe: DecimalPipe;

    beforeEach(() => {
        TestBed.configureTestingModule({
            providers: [LocationSizePanelService, DecimalPipe]
        });

        service = TestBed.inject(LocationSizePanelService);
        decimalPipe = TestBed.inject(DecimalPipe);
    });

    describe('computeDifference', () => {
        it('should compute the difference and format it with a positive sign if greater than 0', () => {
            jest.spyOn(decimalPipe, 'transform').mockReturnValue('10.00');
            const result = service.computeDifference(20, 10);
            expect(result).toBe('(+10.00)');
        });

        it('should compute the difference and format it with a negative sign if less than 0', () => {
            jest.spyOn(decimalPipe, 'transform').mockReturnValue('(-10.00)');
            const result = service.computeDifference(10, 20);
            expect(result).toBe('((-10.00))');
        });

        it('should handle cases where totalCommercialSpace or totalSqm is undefined', () => {
            jest.spyOn(decimalPipe, 'transform').mockReturnValue('0.00');
            const result1 = service.computeDifference(undefined, 10);
            const result2 = service.computeDifference(20, undefined);
            expect(result1).toBe('(0.00)');
            expect(result2).toBe('(+0.00)');
        });
    });

    describe('getDisplayClass', () => {
        it('should return "green" if totalCommercialSpace is equal to totalSqm', () => {
            const result = service.getDisplayClass(20, 20);
            expect(result).toBe('green');
        });

        it('should return "red" if totalCommercialSpace is not equal to totalSqm', () => {
            const result = service.getDisplayClass(20, 10);
            expect(result).toBe('red');
        });

        it('should handle cases where totalCommercialSpace or totalSqm is undefined', () => {
            const result1 = service.getDisplayClass(undefined, 10);
            const result2 = service.getDisplayClass(20, undefined);
            expect(result1).toBe('red');
            expect(result2).toBe('red');
        });
    });
});
