import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PaxTabRibbonComponent } from './pax-tab-ribbon.component';
import { IPaxOverviewSelection } from 'app/location-management/utils/pax-overview-selection.model';
import { IPaxPeriod } from 'app/location-management/utils/pax-period.model';
import { NO_ERRORS_SCHEMA } from '@angular/core';

describe('PaxTabRibbonComponent', () => {
    let component: PaxTabRibbonComponent;
    let fixture: ComponentFixture<PaxTabRibbonComponent>;

    beforeEach(() => {
        TestBed.configureTestingModule({
            declarations: [PaxTabRibbonComponent],
            schemas: [NO_ERRORS_SCHEMA]
        }).compileComponents();

        fixture = TestBed.createComponent(PaxTabRibbonComponent);
        component = fixture.componentInstance;
    });

    afterEach(() => {
        jest.clearAllMocks();
    });

    it('should create the component', () => {
        expect(component).toBeTruthy();
    });

    it('should update period and emit onPeriodUpdate', () => {
        const mockPeriod: IPaxPeriod = { startDate: new Date(), endDate: new Date() };

        jest.spyOn(component.onPeriodUpdate, 'emit');

        component.updatePeriod(mockPeriod);

        expect(component.period).toEqual(mockPeriod);
        expect(component.onPeriodUpdate.emit).toHaveBeenCalledWith(mockPeriod);
    });

    it('should update granularity and emit onGranularityUpdate', () => {
        const mockGranularity = 'daily';

        jest.spyOn(component.onGranularityUpdate, 'emit');

        component.updateGranularity(mockGranularity);

        expect(component.granularity).toEqual(mockGranularity);
        expect(component.onGranularityUpdate.emit).toHaveBeenCalledWith(mockGranularity);
    });

    it('should emit refresh grid event', () => {
        jest.spyOn(component.onGridRefresh, 'emit');

        component.emitRefreshGrid();

        expect(component.onGridRefresh.emit).toHaveBeenCalled();
    });

    it('should accept input properties', () => {
        const mockConfiguration: IPaxOverviewSelection = { subregions: [], companies: [], countries: [] };
        component.configuration = mockConfiguration;
        fixture.detectChanges();

        expect(component.configuration).toEqual(mockConfiguration);
    });

    it('should handle ngOnInit lifecycle', () => {
        expect(component.period).toBeUndefined();
        expect(component.granularity).toBeUndefined();
    });
});
