import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { ChangeDetectorRef, NO_ERRORS_SCHEMA, QueryList } from '@angular/core';
import { Router } from '@angular/router';
import { ReactiveFormsModule } from '@angular/forms';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { HttpResponse } from '@angular/common/http';
import { of, Subject } from 'rxjs';
import { CountriesTableComponent } from './countries-table.component';
import { OverviewPageSessionStorageService } from 'app/location-management/utils/overview-page-session-storage.service';
import { CountriesDataService } from '../countries-data.service';
import { HelperService } from 'app/location-management/utils/services/helper.service';
import { CountriesService } from '../countries.service';
import { LocationManagementTrackByService } from 'app/location-management/utils/location-management-track-by.service';
import { IManagementCountry } from 'app/location-management/utils/models/country.model';
import { MultiSelect } from 'primeng/multiselect';

class FakeTable {
    reset = jest.fn();
    first = 0;
}

describe('CountriesTableComponent', () => {
    let component: CountriesTableComponent;
    let fixture: ComponentFixture<CountriesTableComponent>;
    let overviewPageSessionStorageService: OverviewPageSessionStorageService;
    let locationManagementTrackByService: LocationManagementTrackByService;
    let countriesDataService: CountriesDataService;
    let countriesService: CountriesService;
    let helperService: HelperService;
    let cdr: ChangeDetectorRef;
    let router: Router;

    beforeEach(async () => {
        cdr = { detectChanges: jest.fn() } as unknown as ChangeDetectorRef;

        await TestBed.configureTestingModule({
            declarations: [CountriesTableComponent],
            imports: [ReactiveFormsModule, HttpClientTestingModule],
            providers: [
                OverviewPageSessionStorageService,
                CountriesDataService,
                CountriesService,
                HelperService,
                { provide: ChangeDetectorRef, useValue: cdr },
                Router,
            ],
            schemas: [NO_ERRORS_SCHEMA],
        }).compileComponents();

        fixture = TestBed.createComponent(CountriesTableComponent);
        component = fixture.componentInstance;
        overviewPageSessionStorageService = TestBed.inject(OverviewPageSessionStorageService);
        locationManagementTrackByService: TestBed.inject(LocationManagementTrackByService);
        countriesDataService = TestBed.inject(CountriesDataService);
        countriesService = TestBed.inject(CountriesService);
        helperService = TestBed.inject(HelperService);
        router = TestBed.inject(Router);

        component.countriesTable = new FakeTable() as any;
        component.multiselectFilters = new QueryList<any>();
        fixture.detectChanges();
    });

    it('should create the component', () => {
        expect(component).toBeTruthy();
    });

    it('should call setObjectName in constructor', () => {
        const spy = jest.spyOn(overviewPageSessionStorageService, 'setObjectName');
        const tempComp = new CountriesTableComponent(
            overviewPageSessionStorageService,
            locationManagementTrackByService,
            countriesDataService,
            countriesService,
            helperService,
            cdr,
            router,
        );
        expect(spy).toHaveBeenCalledWith(expect.anything());
    });

    it('should set innerWidth on ngOnInit (onResize)', () => {
        component.innerWidth = 0;
        component.ngOnInit();
        expect(component.innerWidth).toBe(window.innerWidth);
    });

    it('should listen to search changes and trigger logic', fakeAsync(() => {
        const resp = 'search-term';
        component.lazyLoadEvent = { rows: 10, first: 0 } as any;
        jest.spyOn(countriesDataService, 'getCurrentSearch').mockReturnValue(of(resp));
        const resetSpy = jest.spyOn(component, 'resetSelectedLocations');
        const clearFiltersSpy = jest.spyOn(component, 'clearFilters');
        const getParamsSpy = jest.spyOn(component as any, 'getRequestParams');

        component.listenToSearchChanges();
        tick();

        expect(component.currentSearch).toBe('search-term');
        expect(resetSpy).toHaveBeenCalled();
        expect(clearFiltersSpy).toHaveBeenCalled();
        expect(getParamsSpy).toHaveBeenCalled();
    }));

    it('should reset selectedIds on resetSelectedLocations', () => {
        component.selectedIds = [1, 2, 3];
        component.resetSelectedLocations();
        expect(component.selectedIds).toEqual([]);
    });

    it('should add id on selectItem if not present and checked', () => {
        component.selectedIds = [];
        component.lazyLoadEvent = { rows: 10, first: 0 } as any;
        const event = { checked: true } as any;
        const location = { id: 10 };
        jest.spyOn(component, 'emitTableData');

        component.selectItem(event, location);
        expect(component.selectedIds).toContain(10);
        expect(component.emitTableData).toHaveBeenCalled();
    });

    it('should remove id on selectItem if already present and unchecked', () => {
        component.selectedIds = [10];
        component.lazyLoadEvent = { rows: 10, first: 0 } as any;
        const event = { checked: false } as any;
        const location = { id: 10 };
        jest.spyOn(component, 'emitTableData');

        component.selectItem(event, location);
        expect(component.selectedIds).not.toContain(10);
        expect(component.emitTableData).toHaveBeenCalled();
    });

    it('should call clearColumnFilters when clearFilters is called', () => {
        component.filters = {} as any;
        component.multiselectFilters.reset([{ value: ['old'] }, { value: ['old'] }] as unknown as MultiSelect[]);

        component.clearFilters();

        component.multiselectFilters.forEach(filter => {
            expect(filter.value).toEqual([]);
        });
    });

    it('should handle event.first when isSearchFilter is true', () => {
        const event = { first: 5, rows: 10 } as any;
        component.lazyLoadEvent = event;
        component.isSearchFilter = true;

        const params = (component as any).getRequestParams(event);

        expect(event.first).toBe(0);
        expect(params.page).toBe(0);
    });

    it('should handle event.first when isSearchFilter is true and apply filters from text fields', () => {
        const event = { first: 5, rows: 10 } as any;
        component.lazyLoadEvent = event;
        component.isSearchFilter = true;

        component.filters = {
            name: 'value1',
            status: 'active',
            description: null,
        } as any;

        component.allCols = [
            { filterField: 'name', filterType: 'text' },
            { filterField: 'status', filterType: 'text' },
            { filterField: 'description', filterType: 'text' },
            { filterField: 'date', filterType: 'date' },
        ] as any;

        const params = (component as any).getRequestParams(event);

        expect(event.first).toBe(0);
        expect(params.page).toBe(0);
        expect(params.name).toBe('value1');
        expect(params.status).toBe('active');
        expect(params.description).toBeUndefined();
        expect(params.date).toBeUndefined();
    });

    it('should update requestParams and call populateCountriesTable on lazyLoad', () => {
        const event = { rows: 10, first: 0 } as any;
        jest.spyOn(component as any, 'getRequestParams').mockReturnValue({ page: 0 });
        const populateSpy = jest.spyOn(component as any, 'populateCountriesTable').mockImplementation(() => {});
        const checkSessionSpy = jest.spyOn(component as any, 'checkSessionStorage').mockImplementation(() => {});

        component.lazyLoad(event);

        expect(component.lazyLoadEvent).toBe(event);
        expect(component.requestParams).toEqual({ page: 0 });
        expect(checkSessionSpy).toHaveBeenCalled();
        expect(populateSpy).toHaveBeenCalled();
    });

    it('should populate countriesTable and call emitTableData and detectChanges', fakeAsync(() => {
        const response = new HttpResponse({
            body: {
                content: [
                    { id: 1, data: {} },
                    { id: 2, data: {} },
                ],
                totalElements: 2,
            },
            status: 200,
            statusText: 'OK',
        });
        component.lazyLoadEvent = { rows: 10, first: 0 } as any;

        jest.spyOn(countriesService, 'getCountries').mockReturnValue(of(response as unknown as HttpResponse<IManagementCountry[]>));
        jest.spyOn(component, 'emitTableData');
        jest.spyOn(helperService, 'detectChanges').mockImplementation(() => {});

        component.requestParams = {};
        (component as any).countriesTable = { first: 0 };
        component.cdr = cdr;
        (component as any).populateCountriesTable();

        tick();
        fixture.detectChanges();

        expect(component.tableRows.length).toBe(2);
        expect(component.totalRecords).toBe(2);
        expect(component.firstRecord).toBe(1);
        expect(component.lastRecord).toBe(2);
        expect(component.emitTableData).toHaveBeenCalled();
        expect(helperService.detectChanges).toHaveBeenCalledWith(cdr);
    }));

    it('should call selectItem for each tableRow in selectAllOnPage', () => {
        const event = { checked: true } as any;
        component.tableRows = [{ id: 1 }, { id: 2 }, { id: 3 }];
        component.lazyLoadEvent = { rows: 10, first: 0 } as any;
        const selectItemSpy = jest.spyOn(component, 'selectItem');

        component.selectAllOnPage(event);

        expect(selectItemSpy).toHaveBeenCalledTimes(3);
        expect(selectItemSpy).toHaveBeenNthCalledWith(1, event, { id: 1 });
        expect(selectItemSpy).toHaveBeenNthCalledWith(2, event, { id: 2 });
        expect(selectItemSpy).toHaveBeenNthCalledWith(3, event, { id: 3 });
    });

    it('should call writeToSessionStorage in ngOnDestroy', () => {
        const spy = jest.spyOn(overviewPageSessionStorageService, 'writeToSessionStorage');
        jest.spyOn(component as any, 'writeToSessionStorage').mockImplementation(() => {
            overviewPageSessionStorageService.writeToSessionStorage(component.requestParams);
        });
        component.ngOnDestroy();
        expect(spy).toHaveBeenCalledWith(component.requestParams);
    });

    it('should call overviewPageSessionStorageService session logic in checkSessionStorage', () => {
        jest.spyOn(overviewPageSessionStorageService, 'isObjectInSessionStorage').mockReturnValue(true);
        jest.spyOn(overviewPageSessionStorageService, 'readFromSessionStorage').mockReturnValue({
            sort: ['name,asc'],
            page: 1,
            size: 10,
        } as unknown as JSON);
        jest.spyOn(overviewPageSessionStorageService, 'updateFilters');
        jest.spyOn(overviewPageSessionStorageService, 'updateSorting');
        jest.spyOn(overviewPageSessionStorageService, 'updatePaginator');
        jest.spyOn(overviewPageSessionStorageService, 'clearObjectFromSessionStorage');

        (component as any).checkSessionStorage();

        expect(overviewPageSessionStorageService.readFromSessionStorage).toHaveBeenCalled();
        expect(overviewPageSessionStorageService.updateFilters).toHaveBeenCalled();
        expect(overviewPageSessionStorageService.updateSorting).toHaveBeenCalled();
        expect(overviewPageSessionStorageService.updatePaginator).toHaveBeenCalled();
        expect(overviewPageSessionStorageService.clearObjectFromSessionStorage).toHaveBeenCalled();
    });
});
