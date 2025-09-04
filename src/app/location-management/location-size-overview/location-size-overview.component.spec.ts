import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LocationSizeOverviewComponent } from './location-size-overview.component';
import { UnitsOfMeasureBroadcastService } from '../units-of-measure/units-of-measure-broadcast.service';
import { LocationSizeOverviewService } from './location-size-overview.service';
import { UnitsOfMeasureService } from '../units-of-measure/units-of-measure.service';
import { MatDialog } from '@angular/material/dialog';
import { DatePipe } from '@angular/common';
import { Subject, of } from 'rxjs';
import { NO_ERRORS_SCHEMA } from '@angular/core';

describe('LocationSizeOverviewComponent', () => {
    let component: LocationSizeOverviewComponent;
    let fixture: ComponentFixture<LocationSizeOverviewComponent>;
    let mockUnitsOfMeasureBroadcastService: jest.Mocked<UnitsOfMeasureBroadcastService>;
    let mockLocationSizeOverviewService: jest.Mocked<LocationSizeOverviewService>;
    let mockUnitsOfMeasureService: jest.Mocked<UnitsOfMeasureService>;
    let mockDialog: jest.Mocked<MatDialog>;

    beforeEach(async () => {
        mockUnitsOfMeasureBroadcastService = {
            onUnitOfMeasureChanged: jest.fn().mockReturnValue(of({})),
            emitForbidUnitOfMeasureChange: jest.fn(),
        } as unknown as jest.Mocked<UnitsOfMeasureBroadcastService>;

        mockLocationSizeOverviewService = {
            deactivateLock: jest.fn().mockReturnValue(of({}))
        } as unknown as jest.Mocked<LocationSizeOverviewService>;

        mockUnitsOfMeasureService = {
            getUnitOfMeasure: jest.fn().mockReturnValue(of({ body: 'm²' }))
        } as unknown as jest.Mocked<UnitsOfMeasureService>;

        mockDialog = {
            open: jest.fn()
        } as unknown as jest.Mocked<MatDialog>;

        await TestBed.configureTestingModule({
            schemas: [NO_ERRORS_SCHEMA],
            declarations: [
                LocationSizeOverviewComponent
            ],
            providers: [
                { provide: UnitsOfMeasureBroadcastService, useValue: mockUnitsOfMeasureBroadcastService },
                { provide: LocationSizeOverviewService, useValue: mockLocationSizeOverviewService },
                { provide: UnitsOfMeasureService, useValue: mockUnitsOfMeasureService },
                { provide: MatDialog, useValue: mockDialog },
                DatePipe
            ]
        }).compileComponents();

        fixture = TestBed.createComponent(LocationSizeOverviewComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    afterEach(() => {
        jest.clearAllMocks();
    });

    it('should create the component', () => {
        expect(component).toBeTruthy();
    });

    it('should get unit of measure on init', () => {
        component.ngOnInit();

        expect(mockUnitsOfMeasureService.getUnitOfMeasure).toHaveBeenCalled();
        expect(component.unitOfMeasure).toBe('m²');
    });

    it('should listen to unit of measure changes', () => {
        const unitChange$ = new Subject<void>();
        mockUnitsOfMeasureBroadcastService.onUnitOfMeasureChanged.mockReturnValue(unitChange$.asObservable());

        component.listenToUnitOfMeasureChanges();
        expect(mockUnitsOfMeasureBroadcastService.onUnitOfMeasureChanged).toHaveBeenCalled();

        unitChange$.next();
        expect(mockUnitsOfMeasureService.getUnitOfMeasure).toHaveBeenCalledTimes(3);
    });

    it('should set right panel parameters and emit unit change based on mode', () => {
        const eventMock = {
            period: new Date(),
            openingMode: 'EDIT',
            location: { locationId: 'LOC001' }
        };

        component.setRightPanelParams(eventMock);

        expect(component.period).toEqual(eventMock.period);
        expect(component.openingMode).toBe('EDIT');
        expect(component.location).toEqual(eventMock.location);
        expect(mockUnitsOfMeasureBroadcastService.emitForbidUnitOfMeasureChange).toHaveBeenCalled();
    });

    it('should deactivate lock when deactivateLock is called', () => {
        component.location = { locationId: 'LOC001' } as any;
        component.period = new Date();
        const params = {
            locationId: 'LOC001',
            period: new DatePipe('en').transform(component.period, 'dd/MM/yyyy')
        };

        component.deactivateLock();

        expect(mockLocationSizeOverviewService.deactivateLock).toHaveBeenCalledWith(params);
    });

    it('should emit false on ngOnDestroy for forbidding unit change', () => {
        component.ngOnDestroy();
        expect(mockUnitsOfMeasureBroadcastService.emitForbidUnitOfMeasureChange).toHaveBeenCalledWith(false);
    });
});
