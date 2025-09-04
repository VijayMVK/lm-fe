import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ChangeDetectorRef } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { TransitLocationsTableComponent } from './transit-locations-table.component';
import { LocationManagementTrackByService } from 'app/location-management/utils/location-management-track-by.service';
import { OverviewPageSessionStorageService } from 'app/location-management/utils/overview-page-session-storage.service';
import { HelperService } from 'app/location-management/utils/services/helper.service';
import { TransitLocationsDataService } from '../transit-locations-data.service';
import { TransitLocationsService } from '../transit-locations.service';
import {IGridColumn} from 'app/location-management/utils/models/grid-column.model';
import { TableModule } from 'primeng/table';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { HttpResponse } from '@angular/common/http';
import { of } from 'rxjs';

describe('TransitLocationsTableComponent', () => {
    let component: TransitLocationsTableComponent;
    let fixture: ComponentFixture<TransitLocationsTableComponent>;
    let transitLocationsDataService: TransitLocationsDataService;
    let transitLocationsService: TransitLocationsService;
    let overviewPageSessionStorageService: OverviewPageSessionStorageService;

    beforeEach(() => {
        TestBed.configureTestingModule({
            declarations: [ TransitLocationsTableComponent ],
            providers: [
                { provide: Router, useValue: { url: '/some-path/transit-locations' } },
                OverviewPageSessionStorageService,
                { provide: LocationManagementTrackByService, useValue: {} },
                { provide: MatDialog, useValue: {} },
                { provide: ChangeDetectorRef, useValue: { markForCheck: jest.fn() } },
                HelperService
            ],
            imports: [TableModule, HttpClientTestingModule]
        }).compileComponents();

        fixture = TestBed.createComponent(TransitLocationsTableComponent);
        component = fixture.componentInstance;
        transitLocationsDataService = TestBed.inject(TransitLocationsDataService);
        transitLocationsService = TestBed.inject(TransitLocationsService);
        overviewPageSessionStorageService = TestBed.inject(OverviewPageSessionStorageService);
    });

    it('should listen to search changes on init', () => {
        const getCurrentSearchSpy = jest.spyOn(transitLocationsDataService, 'getCurrentSearch');

        component.ngOnInit();

        expect(getCurrentSearchSpy).toHaveBeenCalledTimes(1);
    });

    it('should clear filters when listening to search', () => {
        const clearFiltersSpy = jest.spyOn(component, 'clearFilters');

        component.ngOnInit();
        component.lazyLoadEvent = {rows: 20};
        transitLocationsDataService.setCurrentSearch('abc');

        expect(clearFiltersSpy).toHaveBeenCalled();
    });

    it('should populate transit location table when lazy loading', () => {
        const populateSpy = jest.spyOn(transitLocationsService, 'getTransitLocations');
        jest.spyOn(overviewPageSessionStorageService,'isObjectInSessionStorage').mockReturnValue(true);
        jest.spyOn(overviewPageSessionStorageService, 'readFromSessionStorage').mockReturnValue({sort: ['id,desc']});

        component.ngOnInit();
        component.lazyLoad({});

        expect(populateSpy).toHaveBeenCalled();
    });

    it('should set records when populating', () => {
        const body = {transitLocations: {content: [], totalElements: 0}, types: [], countries: [], cities: []};
        jest.spyOn(transitLocationsService, 'getTransitLocations').mockReturnValue(of(new HttpResponse({body})));
        const emitTableDataSpy = jest.spyOn(component, 'emitTableData');

        component.ngOnInit();
        component.lazyLoad({});

        expect(emitTableDataSpy).toHaveBeenCalled();
    });

    it('should select all on page', () => {
        const selectItemSpy = jest.spyOn(component, 'selectItem');

        component.ngOnInit();
        component.lazyLoadEvent = {};
        component.tableRows = [{id: 1},{id: 2},{id: 3}];

        component.selectAllOnPage({checked: true, source: null});

        expect(selectItemSpy).toHaveBeenCalledTimes(3);
    });

    describe('getFilterParams', () => {
        it('should call the appropriate multiselect and text filter methods', () => {
            const params = {};
            component.filters = { type: [{ label: 'Warehouse' }] } as any;
            component.allCols = [
                { filterType: 'text', filterField: 'name' },
                { filterType: 'multiselect', filterField: 'type', type: 'simple' },
            ] as IGridColumn[];
            jest.spyOn(component as any, 'hasEmptyFilters').mockReturnValue(false);
            jest.spyOn(component as any, 'getParamsFromSimpleMultiselect');
            (component as any).getFilterParams(params);
            expect((component as any).getParamsFromSimpleMultiselect).toHaveBeenCalledWith(
                expect.objectContaining({ filterField: 'type' }), params
            );
        });
    });

    describe('getParamsFromSimpleMultiselect', () => {
        it('should map filters for simple multiselects', () => {
            const col = { filterField: 'type' } as IGridColumn;
            const params = {};
            component.filters = { type: [{ label: 'Warehouse' }] } as any;
            (component as any).getParamsFromSimpleMultiselect(col, params);
            expect(params).toEqual({ types: ['Warehouse'] });
        });
    });

    describe('mapMultiselectFilters', () => {
        it('should call the appropriate mapping methods for each column', () => {
            const column = { filterField: 'type', filterType: 'multiselect', type: 'simple', filterOptions: 'typeOptions' } as IGridColumn;
            const responseValues = ['Warehouse', 'Port'];
            const resp = { type: responseValues };
            component.allCols = [column];
            component.filters = { type: [] } as any;
            (component as any).typeOptions = [];
            jest.spyOn(component as any, 'mapSimpleMultiselectFilters');
            (component as any).mapMultiselectFilters(resp);
            expect((component as any).mapSimpleMultiselectFilters).toHaveBeenCalled();
        });
    });

    describe('mapSimpleMultiselectFilters', () => {
        it('should update filters and options for a simple column', () => {
            const column = { filterField: 'type', filterOptions: 'typeOptions' } as IGridColumn;
            const responseValues = ['Warehouse', 'Port'];
            component.filters = { type: [] } as any;
            (component as any).mapSimpleMultiselectFilters(column, responseValues);
            expect((component as any)[column.filterOptions]).toEqual([
                { id: 0, label: 'Warehouse' },
                { id: 1, label: 'Port' },
            ]);
        });
    });

    describe('mapObjectMultiselectFilters', () => {
        it('should update filters and options for an object column', () => {
            const column = { filterField: 'location', labelComposition: ['code'], filterOptions: 'locationOptions' } as IGridColumn;
            const responseValues = [{ id: 1, code: 'LOC001' }, { id: 2, code: 'LOC002' }];
            component.filters = { location: [{ id: 1 }] } as any;
            const helperService = TestBed.inject(HelperService);
            helperService.addLabelAndSortByCode = jest.fn().mockReturnValue([{ id: 1, label: 'LOC001' }, { id: 2, label: 'LOC002' }]);
            (component as any).mapObjectMultiselectFilters(column, responseValues);
            expect((component as any)[column.filterOptions]).toEqual([
                { id: 1, label: 'LOC001' },
                { id: 2, label: 'LOC002' },
            ]);
        });
    });
});
