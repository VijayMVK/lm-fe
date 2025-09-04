import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LocationSizeOverviewInteractiveKpisComponent } from './location-size-overview-interactive-kpis.component';
import { LocationSizeOverviewDataService } from '../../location-size-overview-data.service';
import { LocationSizeOverviewService } from '../../location-size-overview.service';
import { DatePipe } from '@angular/common';
import { Router } from '@angular/router';
import { of } from 'rxjs';
import { UnitSymbolPipe } from 'app/location-management/utils/unit-symbol.pipe';
import { UnitConversionPipe } from 'app/location-management/utils/unit-conversion.pipe';
import { NO_ERRORS_SCHEMA } from '@angular/core';

describe('LocationSizeOverviewInteractiveKpisComponent', () => {
    let component: LocationSizeOverviewInteractiveKpisComponent;
    let fixture: ComponentFixture<LocationSizeOverviewInteractiveKpisComponent>;
    let locationSizeOverviewDataService: jest.Mocked<LocationSizeOverviewDataService>;
    let locationSizeOverviewService: jest.Mocked<LocationSizeOverviewService>;
    let router: jest.Mocked<Router>;
    let datePipe: DatePipe;

    beforeEach(() => {
        locationSizeOverviewDataService = {
            getSelectedPeriod: jest.fn(() => of(new Date())),
            getTableParamsSubject: jest.fn(() => of({})),
            getKpisRefresh: jest.fn(() => of(void 0)),
            setTableParamsSubject: jest.fn()
        } as any;

        locationSizeOverviewService = {
            getKpiInfo: jest.fn(() => of({ body: { totalSqm: 0, warnings: [] } }))
        } as any;

        router = {
            getCurrentNavigation: jest.fn(() => ({
                extras: { state: { period: new Date() } }
            }))
        } as any;

        datePipe = new DatePipe('en-US');

        TestBed.configureTestingModule({
            declarations: [LocationSizeOverviewInteractiveKpisComponent, UnitConversionPipe, UnitSymbolPipe],
            schemas: [NO_ERRORS_SCHEMA],
            providers: [
                { provide: LocationSizeOverviewDataService, useValue: locationSizeOverviewDataService },
                { provide: LocationSizeOverviewService, useValue: locationSizeOverviewService },
                { provide: Router, useValue: router },
                { provide: DatePipe, useValue: datePipe },
                UnitConversionPipe
            ]
        }).compileComponents();

        fixture = TestBed.createComponent(LocationSizeOverviewInteractiveKpisComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should get KPI info on init', () => {
        jest.clearAllMocks();
        component.ngOnInit();
        fixture.detectChanges();
        expect(locationSizeOverviewService.getKpiInfo).toHaveBeenCalledWith({
            period: datePipe.transform(new Date(), 'dd/MM/yyyy')
        });
        expect(component.kpiInfo).toEqual({ totalSqm: 0, warnings: [] });
    });

    it('should update selectedKPI based on table params', () => {
        const tableParams = { totalSqm: null };
        locationSizeOverviewDataService.getTableParamsSubject.mockReturnValue(of(tableParams));
        component.ngOnInit();
        fixture.detectChanges();
        expect(component.selectedKPI).toBe(component.noSqmKpi);
    });

    it('should call getKpiInfo when period changes', () => {
        const newPeriod = new Date();
        locationSizeOverviewDataService.getSelectedPeriod.mockReturnValue(of(newPeriod));
        jest.spyOn(component, 'getKpiInfo');
        component.ngOnInit();
        fixture.detectChanges();
        expect(component.getKpiInfo).toHaveBeenCalled();
    });

    it('should clear and set table params for various KPI types', () => {
        jest.clearAllMocks();
        component.getLocationsWithWarnings();
        fixture.detectChanges();
        expect(locationSizeOverviewDataService.setTableParamsSubject).toHaveBeenCalledWith({ warnings: true });
        component.getLocationsWithNoSqm();
        fixture.detectChanges();
        expect(locationSizeOverviewDataService.setTableParamsSubject).toHaveBeenCalledWith({ totalSqm: null });
    });

    afterEach(() => {
        fixture.destroy();
    });
});
