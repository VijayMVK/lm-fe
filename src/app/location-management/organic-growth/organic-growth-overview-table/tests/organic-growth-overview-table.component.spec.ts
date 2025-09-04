import { ComponentFixture, TestBed } from '@angular/core/testing';
import { OrganicGrowthOverviewTableComponent } from './../organic-growth-overview-table.component';
import { OrganicGrowthPermissionsService } from '../../../utils/organic-growth-permissions.service';
import { YesNoPipe } from 'app/location-management/utils/yes-no.pipe';
import { CONFIRMATION_OPTIONS } from 'app/location-management/utils/constants/binary-options.constants';
import { ITEMS_PER_PAGE } from '../../../utils/constants/pagination.constants';
import {IGridColumn} from 'app/location-management/utils/models/grid-column.model';
import { IDropdowns, IOrganicGrowthGeneralInfo } from 'app/location-management/models/organic-growth-general-info.model';
import { RIGHT_PANEL_OPENING_MODS } from 'app/location-management/utils/right-panel-opening-mods.constants';
import { PeriodPipe } from 'app/location-management/utils/organic-growth-period.pipe';
import { LazyLoadEvent } from 'primeng/api';
import { ORGANIC_GROWTH_ALL_COLUMNS } from './../organic-growth-overview-table.constants';
import { TableModule } from 'primeng/table';
import { LocationOverviewFilters } from '../../../models/location-overview-filters.model';
import { ApplicationInsightsService } from '../../../utils/services/application-insights.service';
import { AccountService } from 'app/location-management/utils/services/account.service';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { DatePipe } from '@angular/common';
import { OrganicGrowthReviewDialogComponent } from '../../organic-growth-review-dialog/organic-growth-review-dialog.component';


describe('OrganicGrowthOverviewTableComponent', () => {
    let component: OrganicGrowthOverviewTableComponent;
    let fixture: ComponentFixture<OrganicGrowthOverviewTableComponent>;
    let organicGrowthData: IOrganicGrowthGeneralInfo = { id: 1 };
    let rightPanelOpeningMode = RIGHT_PANEL_OPENING_MODS.EDIT;

    const INCLUDED_COLUMN: IGridColumn = {
        field: 'isIncluded',
        filterType: 'multiselect',
        type: 'boolean',
        filterField: 'exclusionOptions',
        filterOptions: 'exclusionOptions'
    };

    const LOCATION_STATUS_COLUMN: IGridColumn = {
        field: 'locationStatus',
        filterType: 'multiselect',
        type: 'string',
        filterField: 'status',
        filterOptions: 'locationStatusOptions'
    };

    const MOCK_COLUMNS: IGridColumn[] = [
        LOCATION_STATUS_COLUMN,
        INCLUDED_COLUMN
    ];

    const OrganicGrowthPermissionServiceMock = {
        isGuest: jest.fn(),
        isContributor: jest.fn()
    }

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            declarations: [OrganicGrowthOverviewTableComponent, OrganicGrowthReviewDialogComponent],
            providers: [
                { provide: OrganicGrowthPermissionsService, useValue: OrganicGrowthPermissionServiceMock },
                AccountService,
                PeriodPipe,
                DatePipe,
                AccountService,
                ApplicationInsightsService
            ],
            imports: [HttpClientTestingModule, TableModule, YesNoPipe]
        }).compileComponents();
    });

    beforeEach(() => {
        fixture = TestBed.createComponent(OrganicGrowthOverviewTableComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create the component', () => {
        expect(component).toBeTruthy();
    });

    it('should listen to events', () => {
        jest.spyOn(component, 'listenToTableRefresh');
        jest.spyOn(component, 'listenToSearchChanges');
        jest.spyOn(component, 'listenToPeriodChanges');
        jest.spyOn(component, 'listenToFilterTypeChanges');
        jest.spyOn(component, 'listenToDiscrepanciesChanges');

        component.ngOnInit();

        expect(component.listenToTableRefresh).toHaveBeenCalled();
        expect(component.listenToSearchChanges).toHaveBeenCalled();
        expect(component.listenToPeriodChanges).toHaveBeenCalled();
        expect(component.listenToFilterTypeChanges).toHaveBeenCalled();
        expect(component.listenToDiscrepanciesChanges).toHaveBeenCalled();
    });

    it('should filter by OG status', () => {
        const getRequestParamsSpy: jest.SpyInstance = jest.spyOn(component, 'getRequestParams');
        const hasEmptyFiltersSpy: jest.SpyInstance = jest.spyOn(component, 'hasEmptyFilters').mockReturnValue(false);

        component.allCols = ORGANIC_GROWTH_ALL_COLUMNS;
        component.filters['ogStatuses'] = [{ id: 0, label: 'Open' }];
        const lazyLoadEvent: LazyLoadEvent = { first: 1, rows: ITEMS_PER_PAGE };
        const params = component.getRequestParams(lazyLoadEvent);

        expect(getRequestParamsSpy).toHaveBeenCalled();
        expect(hasEmptyFiltersSpy).toHaveBeenCalled();
        expect(params).toBeDefined();
        expect(params['ogStatuses']).toEqual(['Open']);
    });

    it('should call openRightPanel method', () => {
        jest.spyOn(component, 'openRightPanel');
        component.openRightPanel(organicGrowthData.id, rightPanelOpeningMode);
        expect(component.openRightPanel).toHaveBeenCalledWith(organicGrowthData.id, rightPanelOpeningMode);
    });

    it('should call openReviewDialog method', () => {
        jest.spyOn(component, 'openReviewDialog');
        component.openReviewDialog(organicGrowthData);
        expect(component.openReviewDialog).toHaveBeenCalledWith(organicGrowthData);
    });

    it('should clear filters on ShowDiscrepancies change', () => {
        const clearFiltersSpy: jest.SpyInstance = jest.spyOn(component, 'clearFilters');
        component.showDiscrepanciesControl.setValue(true);
        expect(clearFiltersSpy).toHaveBeenCalled();
    });

    it('should clear the filters and reset table on clearFilters call', () => {
        const clearColumnFiltersSpy: jest.SpyInstance = jest.spyOn(component, 'clearColumnFilters');
        const resetTableSpy: jest.SpyInstance = jest.spyOn(component.organicGrowthTable, 'reset');

        component.filters = { name: 'abc' };
        component.ngOnInit();
        component.clearFilters();

        expect(component.filters).toEqual(new LocationOverviewFilters());
        expect(resetTableSpy).toHaveBeenCalled();
        expect(clearColumnFiltersSpy).toHaveBeenCalled();
    });

    describe('mapMultiselectFilters', () => {
        it('should correctly map multiselect filters for simple column types', () => {
            const mockResponse = {
                dropdowns: { locationStatuses: ['Active', 'Inactive'] }
            };
            component.allCols = MOCK_COLUMNS;
            component.filters = {};
            (component as any).mapMultiselectFilters(mockResponse);
            expect(component.locationStatusOptions).toEqual([
                { id: 0, label: 'Active' },
                { id: 1, label: 'Inactive' }
            ]);
        });

        it('should map reverse boolean filters using YesNoPipe', () => {
            const mockResponse = {
                dropdowns: <IDropdowns>{
                    exclusionOptions: [true, false]
                }
            };
            component.allCols = MOCK_COLUMNS;
            component.filters = {};
            (component as any).mapMultiselectFilters(mockResponse);
            expect(component.exclusionOptions).toEqual([
                { id: 0, label: 'No' },
                { id: 1, label: 'Yes' }
            ]);
        });

        it ('should negate values for exclusion options', () => {
            component.allCols = MOCK_COLUMNS;
            component.filters.exclusionOptions = [{id:0, label: CONFIRMATION_OPTIONS.YES}, {id: 1, label: CONFIRMATION_OPTIONS.NO}];

            const requestParams = component.getRequestParams({});

            expect(requestParams.exclusionOptions).toEqual([CONFIRMATION_OPTIONS.NO, CONFIRMATION_OPTIONS.YES]);
        });

        it('should not override existing filters if they already exist', () => {
            const mockResponse = {
                dropdowns: {
                    exclusionOptions: [true, false]
                }
            };
            component.allCols = MOCK_COLUMNS;
            component.filters = { exclusionOptions: [true] };
            (component as any).mapMultiselectFilters(mockResponse);
            expect(component.exclusionOptions).toStrictEqual([{ id: 0, label: "No" }, { id: 1, label: "Yes" }]);
        });
    });

    describe('getMultiselectValuesByColumnField', () => {
        it('should return exclusion options for isIncluded field', () => {
            const mockResponse = {
                dropdowns: <IDropdowns>{ exclusionOptions: [true, false] }
            };
            const result = (component as any).getMultiselectValuesByColumnField('isIncluded', mockResponse);
            expect(result).toEqual([true, false]);
        });

        it('should return null if isExcluded field is not present in dropdowns', () => {
            const mockResponse = {
                dropdowns: {}
            };
            const result = (component as any).getMultiselectValuesByColumnField('isIncluded', mockResponse);
            expect(result).toStrictEqual([]);
        });
    });
});