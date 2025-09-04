import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { OrganicGrowthOverviewActionsComponent } from './organic-growth-overview-actions.component';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { of, throwError } from 'rxjs';
import { MatDialogRef } from '@angular/material/dialog';
import { OrganicGrowthOverviewDataService } from '../organic-growth-overview-data.service';
import { OrganicGrowthOverviewService } from '../organic-growth-overview.service';
import { LocationManagementTrackByService } from 'app/location-management/utils/location-management-track-by.service';
import { ParsingInProgressService } from 'app/location-management/parsing-in-progress-dialog/parsing-in-progress.service';
import { AlertService } from 'app/location-management/utils/services/alert.service';
import { OrganicGrowthUtilsService } from '../organic-growth-utils.service';
import { IOrganicGrowthPeriod } from 'app/location-management/models/organic-growth.model';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatTooltipModule } from '@angular/material/tooltip';
import { PeriodPipe } from 'app/location-management/utils/organic-growth-period.pipe';
import { DatePipe } from '@angular/common';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';

describe('OrganicGrowthOverviewActionsComponent', () => {
    let component: OrganicGrowthOverviewActionsComponent;
    let fixture: ComponentFixture<OrganicGrowthOverviewActionsComponent>;

    let dataServiceMock: any;
    let overviewServiceMock: any;
    let parsingDialogServiceMock: any;
    let alertServiceMock: any;
    let utilsServiceMock: any;
    const mockPeriods: IOrganicGrowthPeriod[] = [
        { id: 1, period: 202401 },
        { id: 2, period: 202402 },
        { id: 3, period: 202403 }
    ];

    const mockDialogRef = { close: jest.fn() };
    const mockFileReader = {
        onLoad: jest.fn()
    };

    beforeEach(async () => {
        dataServiceMock = {
            setCurrentFilterType: jest.fn(),
            setCurrentPeriod: jest.fn(),
            getRefreshedPeriod: jest.fn().mockReturnValue(of(123)),
            getTableData: jest.fn().mockReturnValue(of({ exportParams: {}, ids: [1, 2] })),
        };

        overviewServiceMock = {
            getPeriods: jest.fn().mockReturnValue(of([{ id: 1 }, { id: 2 }])),
            getFilterTypes: jest.fn().mockReturnValue(of({ body: [{ id: 5, name: 'All Locations' }] })),
            exportExcel: jest.fn().mockReturnValue(of({ body: new Blob(), headers: new Map([['filename', 'test.xlsx']]) })),
        };

        parsingDialogServiceMock = {
            openParsingInProgressDialog: jest.fn().mockReturnValue(mockDialogRef),
        };

        alertServiceMock = {
            error: jest.fn(),
        };

        utilsServiceMock = {
            sortPeriods: jest.fn(periods => periods),
        };

        await TestBed.configureTestingModule({
            declarations: [OrganicGrowthOverviewActionsComponent, PeriodPipe],
            imports: [BrowserAnimationsModule, ReactiveFormsModule, MatSelectModule, MatFormFieldModule, MatTooltipModule],
            providers: [
                DatePipe,
                { provide: OrganicGrowthOverviewDataService, useValue: dataServiceMock },
                { provide: OrganicGrowthOverviewService, useValue: overviewServiceMock },
                { provide: ParsingInProgressService, useValue: parsingDialogServiceMock },
                { provide: AlertService, useValue: alertServiceMock },
                { provide: OrganicGrowthUtilsService, useValue: utilsServiceMock },
                { provide: LocationManagementTrackByService, useValue: {} },
                { provide: MatDialogRef, useValue: mockDialogRef },
                { provide: FileReader, useValue: mockFileReader }
            ]
        }).compileComponents();

        fixture = TestBed.createComponent(OrganicGrowthOverviewActionsComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should instantiate controls', () => {
        component['instantiateControls']();
        expect(component.filterTypeControl).toBeDefined();
        expect(component.selectedPeriodControl).toBeDefined();
    });

    it('should call setCurrentFilterType on filterTypeControl change', () => {
        component.filterTypeControl.setValue(5);
        expect(dataServiceMock.setCurrentFilterType).toHaveBeenCalledWith(5);
    });

    it('should call setCurrentPeriod on selectedPeriodControl change', () => {
        const period: IOrganicGrowthPeriod = { id: 1 } as any;
        component.selectedPeriodControl.setValue(period);
        expect(dataServiceMock.setCurrentPeriod).toHaveBeenCalledWith(period);
    });

    it('should refresh periods on getRefreshedPeriod emit', () => {
        const spy = jest.spyOn(component as any, 'getOGPeriods');
        component.listenToPeriodRefreshChanges();
        expect(spy).toHaveBeenCalledWith(123);
    });

    it('should update requestParam on table data change', () => {
        component.listenToExportParamsChange();
        expect(component.requestParam).toEqual({ exportParams: {}, ids: [1, 2] });
    });

    it('should open parsing dialog', () => {
        component.displayParsingInProgressDialog();
        expect(parsingDialogServiceMock.openParsingInProgressDialog).toHaveBeenCalled();
    });

    it('should handle export error and show alert', fakeAsync(() => {
        const errorBlob = new Blob(['Export failed']);
        const mockError = {
            error: errorBlob
        } as any;

        overviewServiceMock.exportExcel.mockReturnValueOnce(throwError(() => mockError));
        component.displayParsingInProgressDialog();
        component.requestParam = {
            exportParams: {
                exportParams: undefined
            }, ids: [1]
        };

        const readerSpy = jest.spyOn(FileReader.prototype, 'readAsText').mockImplementation(function () {
            this.onload?.({ target: { result: 'Export failed' } } as any);
        });

        component.exportExcel();
        tick();

        expect(mockDialogRef.close).toHaveBeenCalled();
        expect(readerSpy).toHaveBeenCalled();
    }));

    it('should show error message in alert', () => {
        const reader = { result: 'Some error' } as FileReader;
        component.displayAlertByReaderText(reader);
        expect(alertServiceMock.error).toHaveBeenCalledWith('Some error', null, null);
    });

    it('should get filter types and set default value', () => {
        component['getFilterTypeOptions']();
        expect(component.filterTypes).toEqual([{ id: 5, name: 'All Locations' }]);
        expect(component.filterTypeControl.value).toBe(5);
    });

    it('should get periods and set selected period (default)', () => {
        jest.useFakeTimers();
        jest.setSystemTime(new Date('2023-01-01T12:00:00Z'));

        component['getOGPeriods']();
        expect(component.periods.length).toBeGreaterThan(0);
        expect(component.selectedPeriodControl.value).toEqual({ id: 1 });

        jest.useRealTimers();
    });

    it('should fetch periods and set default period with provided periodId', () => {
        const sortedPeriods = [...mockPeriods].sort((a, b) => b.id - a.id);
        jest.spyOn(overviewServiceMock, 'getPeriods').mockReturnValue(of(mockPeriods));
        (component as any).organicGrowthUtilsService = {
            sortPeriods: jest.fn().mockReturnValue(sortedPeriods)
        };
        component.selectedPeriodControl = new FormControl();
        const setDefaultSpy = jest.spyOn((component as any), 'setDefaultPeriod');
        (component as any).getOGPeriods(2);
        expect(overviewServiceMock.getPeriods).toHaveBeenCalled();
        expect(component['organicGrowthUtilsService'].sortPeriods).toHaveBeenCalledWith(mockPeriods);
        expect(component.periods).toEqual(sortedPeriods);
        expect(setDefaultSpy).toHaveBeenCalledWith(2);
    });

    it('should set default period when periodId is provided and matches a period', () => {
        const mockPeriod: IOrganicGrowthPeriod[] = [
            { id: 1, period: 202401 },
            { id: 2, period: 202402 }
        ];
        component.periods = mockPeriod;
        component.selectedPeriodControl = new FormControl();
        (component as any).setDefaultPeriod(2);
        expect(component.selectedPeriodControl.value).toEqual(mockPeriod[1]);
    });

    it('should set default period to second latest when dayOfMonth is 1-7', () => {
        jest.spyOn(global.Date.prototype, 'getDate').mockReturnValue(5); // 1st week
        const sorted = [...mockPeriods].sort((a, b) => b.id - a.id);
        component.periods = sorted;
        component.selectedPeriodControl = new FormControl();
        (component as any).setDefaultPeriod();
        expect(component.selectedPeriodControl.value).toEqual(sorted[1]);
    });

    it('should set default period to latest when dayOfMonth is after 7', () => {
        jest.spyOn(global.Date.prototype, 'getDate').mockReturnValue(15); // after 1st week
        const sorted = [...mockPeriods].sort((a, b) => b.id - a.id);
        component.periods = sorted;
        component.selectedPeriodControl = new FormControl();
        (component as any).setDefaultPeriod();
        expect(component.selectedPeriodControl.value).toEqual(sorted[0]);
    });
});
