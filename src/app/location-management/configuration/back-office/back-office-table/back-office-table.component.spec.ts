import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ChangeDetectorRef } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { LocationManagementTrackByService } from 'app/location-management/utils/location-management-track-by.service';
import { OverviewPageSessionStorageService } from 'app/location-management/utils/overview-page-session-storage.service';
import { HelperService } from 'app/location-management/utils/services/helper.service';
import { TableModule } from 'primeng/table';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { of } from 'rxjs';
import { HttpResponse } from '@angular/common/http';
import { BackOfficeTableComponent } from './back-office-table.component';
import { BackOfficeDataService } from '../back-office-data.service';
import { BackOfficeService } from '../back-office.service';

describe('BackOfficeTableComponent', () => {
    let component: BackOfficeTableComponent;
    let fixture: ComponentFixture<BackOfficeTableComponent>;
    let backOfficeDataService: BackOfficeDataService;
    let backOfficeService: BackOfficeService;
    let overviewPageSessionStorageService: OverviewPageSessionStorageService;

    beforeEach(() => {
        TestBed.configureTestingModule({
            declarations: [ BackOfficeTableComponent ],
            providers: [
                { provide: Router, useValue: { url: '/some-path/back-office' } },
                OverviewPageSessionStorageService,
                { provide: LocationManagementTrackByService, useValue: {} },
                { provide: MatDialog, useValue: {} },
                { provide: ChangeDetectorRef, useValue: { markForCheck: jest.fn() } },
                HelperService
            ],
            imports: [TableModule, HttpClientTestingModule]
        }).compileComponents();

        fixture = TestBed.createComponent(BackOfficeTableComponent);
        component = fixture.componentInstance;
        backOfficeDataService = TestBed.inject(BackOfficeDataService);
        backOfficeService = TestBed.inject(BackOfficeService);
        overviewPageSessionStorageService = TestBed.inject(OverviewPageSessionStorageService);
    });

    it('should listen to search changes on init', () => {
        const getCurrentSearchSpy = jest.spyOn(backOfficeDataService, 'getCurrentSearch');

        component.ngOnInit();

        expect(getCurrentSearchSpy).toHaveBeenCalledTimes(1);
    });

    it('should clear filters when listening to search', () => {
        const clearFiltersSpy = jest.spyOn(component, 'clearFilters');

        component.ngOnInit();
        component.lazyLoadEvent = {rows: 20};
        backOfficeDataService.setCurrentSearch('abc');

        expect(clearFiltersSpy).toHaveBeenCalled();
    });

    it('should populate operations table when lazy loading', () => {
        const populateSpy = jest.spyOn(backOfficeService, 'getBackOffice');
        jest.spyOn(overviewPageSessionStorageService,'isObjectInSessionStorage').mockReturnValue(true);
        jest.spyOn(overviewPageSessionStorageService, 'readFromSessionStorage').mockReturnValue({sort: ['id,desc']});

        jest.useFakeTimers();
        component.ngOnInit();
        component.lazyLoad({});
        jest.runAllTimers();

        expect(populateSpy).toHaveBeenCalled();
    });

    it('should set records when populating', () => {
        const body = {content: [], totalElements: 0, types: [], countries: [], cities: []};
        jest.spyOn(backOfficeService, 'getBackOffice').mockReturnValue(of(new HttpResponse({body})));
        const emitTableDataSpy = jest.spyOn(component, 'emitTableData');

        component.ngOnInit();
        component.lazyLoad({});

        expect(emitTableDataSpy).toHaveBeenCalled();
    });
});