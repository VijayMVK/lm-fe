import { LocationManagementViewSizeDetailsDialogComponent } from './location-management-view-size-details-dialog.component';
import { of } from 'rxjs';
import { DatePipe } from '@angular/common';
import { HttpResponse } from '@angular/common/http';


describe('LocationManagementViewSizeDetailsDialogComponent', () => {
    let component: LocationManagementViewSizeDetailsDialogComponent;

    const mockDialogRef = { close: jest.fn() };
    const mockLocationSizeOverviewService = {
        getLocationSize: jest.fn().mockReturnValue(of(new HttpResponse({ body: {} }))),
    };
    const mockUnitsOfMeasureService = {
        getUnitOfMeasure: jest.fn().mockReturnValue(of({ body: 'sqm' })),
    };
    const mockLocationSizeDataMappingService = {
        mapLocationCategoriesOnReceive: jest.fn(),
        mapOtherFohSqmOnReceive: jest.fn(),
        mapBohSqmOnReceive: jest.fn(),
        mapUnmappedSpaceOnReceive: jest.fn(),
        mapLocationDetailsOnReceive: jest.fn(),
        getTotalCategories: jest.fn().mockReturnValue(0),
        getOtherFoh: jest.fn().mockReturnValue(0),
        getTotalBoh: jest.fn().mockReturnValue(0),
        getTotalUnmappedSpace: jest.fn().mockReturnValue(10),
        getTotalSqm: jest.fn().mockReturnValue(10),
    };
    const mockLocationSizePanelService = {
        computeDifference: jest.fn().mockReturnValue('-40'),
        getDisplayClass: jest.fn().mockReturnValue('negative'),
    };
    const mockUnitConversionPipe = {};
    const mockHelperService = {};
    const mockDatePipe = new DatePipe('en');

    beforeEach(() => {
        component = new LocationManagementViewSizeDetailsDialogComponent(
            mockDialogRef as any,
            mockLocationSizeOverviewService as any,
            { locationId: 123, unitOfMeasure: 'sqm' } as any,
            mockUnitsOfMeasureService as any,
            mockLocationSizeDataMappingService as any,
            mockUnitConversionPipe as any,
            mockHelperService as any,
            mockDatePipe,
            mockLocationSizePanelService as any
        );
    });

    it('should create the component', () => {
        expect(component).toBeTruthy();
    });

    it('should initialize with correct values', () => {
        expect(component.locationId).toBe(123);
        expect(component.unitOfMeasure).toBe('sqm');
    });

    it('should fetch unit of measure and location size data on init', () => {
        component.ngOnInit();
        expect(mockUnitsOfMeasureService.getUnitOfMeasure).toHaveBeenCalled();
        expect(mockLocationSizeOverviewService.getLocationSize).toHaveBeenCalledWith(
            123,
            expect.objectContaining({ period: expect.any(String) })
        );
    });

    it('should close the dialog', () => {
        component.close();
        expect(mockDialogRef.close).toHaveBeenCalled();
    });
});