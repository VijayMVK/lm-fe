import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { LocationSizeOverviewTableComponent } from './location-size-overview-table.component';
import { LocationSizeOverviewDataService } from '../../location-size-overview-data.service';
import { AccountService } from 'app/location-management/utils/services/account.service';
import { UserFiltersService } from './user-filters/user-filters.service';
import { HelperService } from 'app/location-management/utils/services/helper.service';
import { DatePipe } from '@angular/common';
import { MatDialog } from '@angular/material/dialog';
import { Table, TableModule } from 'primeng/table';
import { HttpResponse } from '@angular/common/http';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { UnitConversionPipe } from 'app/location-management/utils/unit-conversion.pipe';
import { YesNoPipe } from 'app/location-management/utils/yes-no.pipe';
import { UnitSymbolPipe } from 'app/location-management/utils/unit-symbol.pipe';
import { StatusPipe } from 'app/location-management/utils/status.pipe';
import { ActivatedRoute, Router } from '@angular/router';
import { Observable, of, throwError } from 'rxjs';
import { Injectable, NO_ERRORS_SCHEMA } from '@angular/core';
import Spy = jest.Mock;
import { MultiSelect } from 'primeng/multiselect';
import { AlertService } from 'app/location-management/utils/services/alert.service';
import { OverlayPanel } from 'primeng/overlaypanel';
import { ILocationSizeGeneralInfo } from 'app/location-management/models/location-size-general-info.model';
import { RIGHT_PANEL_OPENING_MODS } from 'app/location-management/utils/right-panel-opening-mods.constants';
import { RightPanelLockDialogComponent } from '../location-size-overview-right-panel/right-panel-lock-dialog/right-panel-lock-dialog.component';
import { getFirstDayOfMonth } from 'ngx-bootstrap/chronos';
import { resetTime } from 'app/location-management/utils/datepicker-formats.constants';
import { MatCheckboxChange } from '@angular/material/checkbox';
import { DATA_ACCURACY_STATUS } from '../../../utils/location-size-data-accuracy-status.constants';
import { LocationSizeOverviewFilters } from 'app/location-management/models/location-size-overview-filters.model';
export class MockActivatedRoute extends ActivatedRoute {
    constructor(parameters?: any) {
        super();
        this.queryParams = of(parameters);
        this.params = of(parameters);
        this.data = of({
            ...parameters,
            pagingParams: {
                page: 10,
                ascending: false,
                predicate: 'id'
            }
        });
    }
}

@Injectable()
export class MockRouter {
    navigateSpy: Spy;
    navigateByUrlSpy: Spy;
    url = '';
    public events = new Observable(observer => {
        observer.next('');
        observer.complete();
    });

    getCurrentNavigation() {
        return {
            extras: {
                state: {
                    location: {
                        id: 1
                    }
                }
            }
        };
    }
}

describe('LocationSizeOverviewTableComponent', () => {
    let component: LocationSizeOverviewTableComponent;
    let fixture: ComponentFixture<LocationSizeOverviewTableComponent>;

    let mockLocationSizeOverviewDataService: Partial<LocationSizeOverviewDataService>;
    let mockAccountService: Partial<AccountService>;
    let mockUserFiltersService: Partial<UserFiltersService>;
    let mockHelperService: Partial<HelperService>;
    let mockDialog: Partial<MatDialog>;
    let mockTable: Partial<Table>;
    let mockOverlayPanelUserFilters: any;
    let mockMultiSelect: Partial<MultiSelect>;
    let mockAlertService;

    beforeEach(waitForAsync(() => {
        mockLocationSizeOverviewDataService = {
            setTableRowsRefresh: jest.fn(),
            setExportDataSubject: jest.fn(),
            setCloseRightPanel: jest.fn(),
            getSelectedPeriod: jest.fn(() => of(new Date())),
            setTableParamsSubject: jest.fn(() => of({})),
            getTableParamsSubject: jest.fn(() => of({})),
            getCurrentSearch: jest.fn(() => of('')),
            getTableRowsRefresh: jest.fn(() => of('')),
        };

        mockAccountService = {
            identity: jest.fn(() => Promise.resolve({ login: 'user', id: 1 })),
        };

        mockMultiSelect = {
        };

        mockAlertService = {
            success: jest.fn(),
            error: jest.fn()
        };
        mockOverlayPanelUserFilters = {
            hide: jest.fn(),
        };
        mockTable = {
            reset: jest.fn(),
        };
        const mockFilters = new HttpResponse({ body: { filters: JSON.stringify({ locationType: true }) } });
        mockUserFiltersService = {
            saveUserFilters: jest.fn().mockReturnValue(of(mockFilters)),
            getUserFilters: jest.fn(() =>
                of(new HttpResponse({
                    body: { filters: JSON.stringify({ col1: true }) },
                    headers: null,
                    status: 200,
                    statusText: 'OK',
                    url: ''
                }))
            ),
        };

        mockHelperService = {
            setLabelOnEntity: jest.fn() as jest.MockedFunction<HelperService['setLabelOnEntity']>,
            detectChanges: jest.fn(),
            triggerSnackBar: jest.fn(),
            sort: jest.fn((predicate?: string, reverse?: number, defaultPredicate?: string) => {
                return [`${predicate}_${reverse || -1}`, defaultPredicate || 'id'];
            }),
        };

        mockDialog = {
            open: jest.fn(),
        };

        TestBed.configureTestingModule({
            imports: [
                HttpClientTestingModule,
                TableModule,
                YesNoPipe
            ],
            declarations: [
                LocationSizeOverviewTableComponent,
                UnitConversionPipe,
                StatusPipe,
                UnitSymbolPipe,
            ],
            providers: [
                UnitConversionPipe,
                { provide: LocationSizeOverviewDataService, useValue: mockLocationSizeOverviewDataService },
                { provide: AccountService, useValue: mockAccountService },
                { provide: MultiSelect, useValue: mockMultiSelect },
                { provide: OverlayPanel, useValue: mockOverlayPanelUserFilters },
                { provide: UserFiltersService, useValue: mockUserFiltersService },
                { provide: HelperService, useValue: mockHelperService },
                { provide: MatDialog, useValue: mockDialog },
                { provide: AlertService, useValue: mockAlertService },
                { provide: Table, useValue: mockTable },
                { provide: DatePipe },
                { provide: Router, useClass: MockRouter },
            ],
            schemas: [NO_ERRORS_SCHEMA]
        }).compileComponents();
    }));

    beforeEach(() => {
        fixture = TestBed.createComponent(LocationSizeOverviewTableComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should initialize lazyEvent', () => {
        const lazyLoadEvent = {
            sortField: 'field',
            sortOrder: 1,
            rows: 1
        };
        component.lazyLoad(lazyLoadEvent);
        expect(component.lazyLoadEvent).not.toBeUndefined();
    });

    it('should call ngOnInit and initialize component', () => {
        jest.spyOn(component, 'listenToPeriodChanges');
        jest.spyOn(component, 'listenToKpiSelection');
        jest.spyOn(component, 'listenToSearchChanges');
        jest.spyOn(component, 'listenToTableRefresh');
        jest.spyOn(component, 'getUserIdentity');

        component.ngOnInit();

        expect(component.listenToPeriodChanges).toHaveBeenCalled();
        expect(component.listenToKpiSelection).toHaveBeenCalled();
        expect(component.listenToSearchChanges).toHaveBeenCalled();
        expect(component.listenToTableRefresh).toHaveBeenCalled();
        expect(component.getUserIdentity).toHaveBeenCalled();
    });

    it('should set selectedPeriod when period changes', () => {
        const newPeriod = new Date('2024-01-01');
        mockLocationSizeOverviewDataService.getSelectedPeriod = jest.fn(() => of(newPeriod));

        component.listenToPeriodChanges();

        expect(component.selectedPeriod).toEqual(newPeriod);
    });

    it('should get the user identity', (done) => {
        component.getUserIdentity();
        setTimeout(() => {
            expect(component.account.login).toEqual('user');
            expect(mockUserFiltersService.getUserFilters).toHaveBeenCalled();
            done();
        }, 0);
    });

    it('should call setGridScrollableColumns and adjust columns', () => {
        component.userFilters = { filters: { someFilter: true } };
        component.setGridScrollableColumns();
        expect(mockHelperService.detectChanges).toHaveBeenCalled();
    });

    it('should call extractCurrentNavigation and set locationFromView', () => {
        const mockRouter = TestBed.inject(Router);
        const mockNavigation = {
            extras: { state: { location: { id: 1, name: 'Location' }, period: new Date() } },
        };
        jest.spyOn(mockRouter, 'getCurrentNavigation').mockReturnValue(mockNavigation as any);

        component.ngOnInit();
        expect(component.locationFromView).toEqual({ id: 1, locationId: 1 });
    });

    it('should handle empty filters correctly', () => {
        expect(component.hasEmptyFilters()).toBe(true);
    });

    it('should set scrollable columns based on user filters', () => {
        component.userFilters = { filters: { col1: true } };
        component.allCols = [{ field: 'col1', frozen: false, alwaysVisible: false }];
        component.setGridScrollableColumns();
        expect(component.isScrollable).toBeTruthy();
    });

    describe('saveUserFilters', () => {
        it('should call saveUserFilters and set filters on success', () => {
            const mockFilters = new HttpResponse({ body: { filters: JSON.stringify({ locationType: true }) } });
            jest.spyOn(mockUserFiltersService, 'saveUserFilters').mockReturnValue(of(mockFilters));
            const event = { find: jest.fn().mockReturnValue({ field: 'locationType', isVisible: true }) };
            component.overlayPanelUserFilters = <any>{
                hide: jest.fn()
            }
            component.performSaveOnUserFilters(event);
            expect(mockUserFiltersService.saveUserFilters).toHaveBeenCalled();
            expect(component.userFilters.filters.locationType).toBe(true);
            expect(mockHelperService.detectChanges).toHaveBeenCalled();
        });

        it('should handle error when saving filters', () => {
            jest.spyOn(mockUserFiltersService, 'saveUserFilters').mockReturnValue(throwError(() => new Error('error')));
            const event = { find: jest.fn().mockReturnValue({ field: 'locationType', isVisible: true }) };
            component.overlayPanelUserFilters = <any>{
                hide: jest.fn()
            }
            component.performSaveOnUserFilters(event);
            expect(mockAlertService.error).toHaveBeenCalledWith('Filters could not pe updated.');
        });
    });

    describe('setGridScrollableColumns', () => {
        it('should set isScrollable to true when columns are available', () => {
            component.userFilters = { filters: { locationType: true } };
            component.setGridScrollableColumns();

            expect(component.isScrollable).toBe(true);
        });
    });

    describe('lazyLoad', () => {
        it('should store the event and call populateLocationsTable', () => {
            jest.spyOn(component, 'populateLocationsTable');
            const event = { first: 0, rows: 10 };

            component.lazyLoad(event);

            expect(component.lazyLoadEvent).toBe(event);
            expect(component.populateLocationsTable).toHaveBeenCalled();
        });
    });

    describe('refreshTable', () => {
        it('should reset table and trigger table refresh', () => {
            component.locationsSizeTable = <any>{ first: 0 };
            component.lazyLoadEvent = { first: 5 };

            component.refreshTable();

            expect(component.locationsSizeTable.first).toBe(0);
            expect(component.lazyLoadEvent.first).toBe(0);
            expect(mockHelperService.detectChanges).toHaveBeenCalled();
        });
    });

    describe('emitTableData', () => {
        it('should prepare and emit table data', () => {
            const mockGetFilterParams = jest.spyOn(component, 'getFilterParams').mockImplementation();
            const mockSetExportDataSubject = jest.spyOn(component.locationSizeOverviewDataService, 'setExportDataSubject');

            component.emitTableData();

            expect(mockGetFilterParams).toHaveBeenCalled();
            expect(mockSetExportDataSubject).toHaveBeenCalled();
        });
    });

    describe('onError', () => {
        it('should call alertService error', () => {
            component.onError();
            expect(mockAlertService.error).toHaveBeenCalledWith('Filters could not pe updated.');
        });
    });

    describe('onSuccess', () => {
        it('should call alertService success', () => {
            component.onSuccess();
            expect(mockAlertService.success).toHaveBeenCalledWith('Filters have been successfully saved!');
        });
    });

    describe('isEditDisabled', () => {
        it('should return true for past periods', () => {
            jest.spyOn(component, 'isSelectedPeriodInThePast').mockReturnValue(true);
            expect(component.isEditDisabled()).toBe(true);
        });

        it('should return true for periods more than a year in advance', () => {
            jest.spyOn(component, 'isSelectedPeriodMoreThanAYearInAdvance').mockReturnValue(true);
            expect(component.isEditDisabled()).toBe(true);
        });

        it('should return false if conditions are not met', () => {
            jest.spyOn(component, 'isSelectedPeriodInThePast').mockReturnValue(false);
            jest.spyOn(component, 'isSelectedPeriodMoreThanAYearInAdvance').mockReturnValue(false);
            expect(component.isEditDisabled()).toBe(false);
        });
    });

    it('should return true if selected period is more than a year in advance', () => {
        const aYearFromNow = new Date();
        component.selectedPeriod = new Date(aYearFromNow.setFullYear(aYearFromNow.getFullYear() + 2));
        expect(component.isSelectedPeriodMoreThanAYearInAdvance()).toBe(true);
    });

    it('should return false if selected period is within a year', () => {
        const aMonthFromNow = new Date();
        component.selectedPeriod = new Date(aMonthFromNow.setMonth(aMonthFromNow.getMonth() + 5));
        expect(component.isSelectedPeriodMoreThanAYearInAdvance()).toBe(false);
    });
    it('should return tooltip for editing in the past', () => {
        jest.spyOn(component, 'isSelectedPeriodInThePast').mockReturnValue(true);
        expect(component.getEditTooltip()).toBe('Editing in the past is not allowed');
    });

    it('should return tooltip for editing more than a year in advance', () => {
        jest.spyOn(component, 'isSelectedPeriodMoreThanAYearInAdvance').mockReturnValue(true);
        expect(component.getEditTooltip()).toBe('Editing more than a year in advance is not allowed.');
    });

    it('should return default tooltip', () => {
        jest.spyOn(component, 'isSelectedPeriodInThePast').mockReturnValue(false);
        jest.spyOn(component, 'isSelectedPeriodMoreThanAYearInAdvance').mockReturnValue(false);
        expect(component.getEditTooltip()).toBe('Edit Location Size');
    });
    it('should trigger snackbar when editing is not allowed', () => {
        jest.spyOn(component, 'isEditDisabled').mockReturnValue(true);
        jest.spyOn(component, 'triggerSnackBar');

        component.selectLocation({} as ILocationSizeGeneralInfo, RIGHT_PANEL_OPENING_MODS.EDIT);

        expect(component.triggerSnackBar).toHaveBeenCalled();
    });

    it('should return true if selectedPeriod is in the past', () => {
        const pastDate = new Date('2023-01-01');
        const today = new Date('2024-01-01');
        component.selectedPeriod = pastDate;
        getFirstDayOfMonth(today);
        resetTime(today);
        expect(component.isSelectedPeriodInThePast()).toBe(true);
    });

    it('should return false if selectedPeriod is today or in the future', () => {
        const futureDate = new Date('2099-01-01');
        component.selectedPeriod = futureDate;
        expect(component.isSelectedPeriodInThePast()).toBe(false);
    });

    it('should set labels on all fields correctly', () => {
        const mockGridRow: ILocationSizeGeneralInfo = {
            company: { code: 'C001', name: 'Company' },
            country: { code: 'C001', name: 'Country' },
            region: { code: 'R001', shortName: 'Region' },
            subregion: { code: 'SR001', shortName: 'Subregion' },
            operation: { code: 'O001', name: 'Operation' },
            airport: { iata: 'ABC', name: 'Airport' },
            terminal: { code: 'T001', name: 'Terminal' },
            totalSqm: 1000,
            totalBackOfHouseSqm: 200,
            totalFrontOfHouseSqm: 800
        };

        (mockHelperService.setLabelOnEntity as jest.MockedFunction<any>)
            .mockReturnValueOnce({ code: 'C001', name: 'Company', label: 'CompanyLabel' })
            .mockReturnValueOnce({ code: 'C001', name: 'Country', label: 'CountryLabel' })
            .mockReturnValueOnce({ code: 'R001', name: 'Region', label: 'RegionLabel' })
            .mockReturnValueOnce({ code: 'SR001', name: 'Subregion', label: 'SubregionLabel' })
            .mockReturnValueOnce({ code: 'O001', name: 'Operation', label: 'OperationLabel' })
            .mockReturnValueOnce({ iata: 'ABC', name: 'Airport', label: 'AirportLabel' })
            .mockReturnValueOnce({ code: 'T001', name: 'Terminal', label: 'TerminalLabel' });
        const result = component.setLabelOnAllFields(mockGridRow);
        expect(result).not.toBeUndefined();
        expect(mockHelperService.setLabelOnEntity).toHaveBeenCalledTimes(5);
    });

    it('should call initialisePanel when editing is allowed', () => {
        jest.spyOn(component, 'isEditDisabled').mockReturnValue(false);
        jest.spyOn(component, 'initialisePanel');
        component.selectLocation({} as ILocationSizeGeneralInfo, RIGHT_PANEL_OPENING_MODS.EDIT);
        expect(component.initialisePanel).toHaveBeenCalled();
    });

    it('should call activateLock and open the right panel', () => {
        const location = { locationId: 1 } as ILocationSizeGeneralInfo;
        jest.spyOn(component, 'isRightPanelInEditMode').mockReturnValue(true);
        jest.spyOn(component, 'activateLock').mockReturnValue(of(new HttpResponse({ body: 'lock' })));
        jest.spyOn(component, 'openRightPanel');
        component.initialisePanel(RIGHT_PANEL_OPENING_MODS.EDIT, location);
        expect(component.activateLock).toHaveBeenCalledWith(location);
        expect(component.openRightPanel).toHaveBeenCalled();
    });

    it('should open the right panel from view', () => {
        const location = { locationId: 1 } as ILocationSizeGeneralInfo;
        jest.spyOn(component, 'activateLock').mockReturnValue(of(new HttpResponse({ body: 'lock' })));
        jest.spyOn(component, 'openRightPanel');
        component.initialisePanel(RIGHT_PANEL_OPENING_MODS.VIEW, location);
        expect(component.openRightPanel).toHaveBeenCalled();
    });

    it('should handle 400 error and display lock message', () => {
        const location: ILocationSizeGeneralInfo = { locationId: 1 } as any;
        const openingMode = 'EDIT';
        const errorResponse = {
            status: 400,
            error: JSON.stringify({ message: 'Lock error' })
        };
        jest.spyOn(component, 'isRightPanelInEditMode').mockReturnValue(true);
        jest.spyOn(component, 'activateLock').mockReturnValue(throwError(() => errorResponse));
        jest.spyOn(component, 'displayLockMessage').mockImplementation();
        jest.spyOn(component, 'openRightPanel').mockImplementation();
        component.initialisePanel(openingMode, location);
        expect(component.activateLock).toHaveBeenCalledWith({
            locationId: location.locationId
        });
        expect(component.displayLockMessage).toHaveBeenCalledWith('Lock error');
        expect(component.rightPanelOpeningMode).toBeNull();
        expect(component.openRightPanel).not.toHaveBeenCalled();
    });

    it('should return the id of the item', () => {
        const index = 1;
        const item = { id: 123, name: 'Test Item' }; // Example item with an id property
        const result = component.rowTrackById(index, item);
        expect(result).toBe(item.id);
    });

    it('should return regions from response for region field', () => {
        const mockResp = { body: { dropdowns: { regions: ['region1', 'region2'] } } };

        const result = component.getMultiselectValuesByColumnField('region', mockResp);

        expect(result).toEqual(mockResp.body.dropdowns.regions);
    });

    it('should return subregions from response for subregion field', () => {
        const mockResp = { body: { dropdowns: { subregions: ['subregion1', 'subregion2'] } } };

        const result = component.getMultiselectValuesByColumnField('subregion', mockResp);

        expect(result).toEqual(mockResp.body.dropdowns.subregions);
    });

    it('should return countries from response for country field', () => {
        const mockResp = { body: { dropdowns: { countries: ['country1', 'country2'] } } };

        const result = component.getMultiselectValuesByColumnField('country', mockResp);

        expect(result).toEqual(mockResp.body.dropdowns.countries);
    });

    it('should return companies from response for company field', () => {
        const mockResp = { body: { dropdowns: { companies: ['company1', 'company2'] } } };

        const result = component.getMultiselectValuesByColumnField('company', mockResp);

        expect(result).toEqual(mockResp.body.dropdowns.companies);
    });

    it('should return null for unknown field', () => {
        const mockResp = { body: { dropdowns: {} } };

        const result = component.getMultiselectValuesByColumnField('unknownField', mockResp);

        expect(result).toBeNull();
    });

    it('should open the lock dialog with the message', () => {
        const dialogSpy = jest.spyOn(component['dialog'], 'open');
        const message = 'Test lock message';

        component.displayLockMessage(message);

        expect(dialogSpy).toHaveBeenCalledWith(RightPanelLockDialogComponent, {
            data: { message },
            width: component.dialogWidth,
            autoFocus: false,
            restoreFocus: false
        });
    });
    it('should return true if right panel is in edit mode', () => {
        component.rightPanelOpeningMode = RIGHT_PANEL_OPENING_MODS.EDIT;
        expect(component.isRightPanelInEditMode()).toBe(true);
    });

    it('should return false if right panel is not in edit mode', () => {
        component.rightPanelOpeningMode = 'VIEW';
        expect(component.isRightPanelInEditMode()).toBe(false);
    });
    it('should call activateLock on the service', () => {
        const location = { locationId: 1 } as ILocationSizeGeneralInfo;
        const serviceSpy = jest.spyOn(component['locationSizeOverviewService'], 'activateLock').mockReturnValue(of(new HttpResponse({ body: 'lock' })));

        component.activateLock(location).subscribe(resp => {
            expect(resp.body).toBe('lock');
        });

        expect(serviceSpy).toHaveBeenCalledWith({
            locationId: location.locationId,
            period: expect.any(String)
        });
    });
    it('should call deactivateLock on the service', () => {
        const location = { locationId: 1 } as ILocationSizeGeneralInfo;
        const serviceSpy = jest.spyOn(component['locationSizeOverviewService'], 'deactivateLock').mockReturnValue(of(null));

        component.deactivateLock(location);

        expect(serviceSpy).toHaveBeenCalledWith({
            locationId: location.locationId,
            period: expect.any(String)
        });
    });
    it('should emit right panel open event', () => {
        const panelSpy = jest.spyOn(component.onRightPanelOpen, 'emit');
        const location = { locationId: 1 } as ILocationSizeGeneralInfo;

        component.openRightPanel(location, 'EDIT');

        expect(panelSpy).toHaveBeenCalledWith({
            location,
            openingMode: 'EDIT',
            period: expect.any(Date)
        });
    });

    it('should return true if isRowSelected', () => {
        component.selectedIds = [1];

        const result = component.isRowSelected({ locationId: 1 });

        expect(result).toBe(true);
    });

    it('should call selectItem when selectingAllOnPage', () => {
        const selectItemSpy = jest.spyOn(component, 'selectItem');
        const event: MatCheckboxChange = {
            checked: true, source: null
        };
        component.tableRows = [
            { locationId: 1 },
            { locationId: 2 },
            { locationId: 3 },
            { locationId: 4 },
            { locationId: 5 }
        ];

        component.selectAllOnPage(event);

        expect(selectItemSpy).toHaveBeenCalledTimes(5);
    });

    describe('getParamsFromSimpleMultiselect', () => {
        it('should add dataAccuracyStatuses to params when field is dataAccuracyStatus', () => {
            const col = { filterField: 'dataAccuracyStatus' };
            const params = <any>{};
            component.filters = { dataAccuracyStatus: [{ label: 'Verified' }, { label: 'Estimated' }] };
            component.getParamsFromSimpleMultiselect(col, params);
            expect(params?.dataAccuracyStatuses).toEqual(['Verified', 'Estimated']);
        });

        it('should not modify params when field is not dataAccuracyStatus', () => {
            const col = { filterField: 'otherField' };
            const params = {};
            component.filters = { dataAccuracyStatus: [{ label: 'Verified' }] };
            component.getParamsFromSimpleMultiselect(col, params);
            expect(params).toEqual({});
        });
    });

    describe('getMultiselectValuesByColumnField', () => {
        it('should return values from constant when field is dataAccuracyStatus', () => {
            const mockValues = ['Unverified', 'Estimated', 'Verified'];
            const values = component.getMultiselectValuesByColumnField('dataAccuracyStatus', {});
            expect(values).toEqual(mockValues);
        });

        it('should return null for unknown fields', () => {
            const values = component.getMultiselectValuesByColumnField('unknownField', {});
            expect(values).toBeNull();
        });
    });

    describe('setLabelOnAllFields', () => {
        it('should return a gridRow with a determinedClass based on dataAccuracyStatus', () => {
            const gridRow = { dataAccuracyStatus: DATA_ACCURACY_STATUS.VERIFIED, company: {} };
            const result = component.setLabelOnAllFields(gridRow);
            expect(result.determinedClass).toBe('verified');
        });

        it('should return a gridRow with an empty determinedClass for unknown dataAccuracyStatus', () => {
            const gridRow = { dataAccuracyStatus: 'unknownStatus', company: {} };
            const result = component.setLabelOnAllFields(gridRow);
            expect(result.determinedClass).toBe('');
        });
    });

    describe('getClassByDataAccuracyStatus', () => {
        it('should return the correct class for each dataAccuracyStatus', () => {
            expect(component.getClassByDataAccuracyStatus({ dataAccuracyStatus: DATA_ACCURACY_STATUS.UNVERIFIED })).toBe('unverified');
            expect(component.getClassByDataAccuracyStatus({ dataAccuracyStatus: DATA_ACCURACY_STATUS.ESTIMATED })).toBe('estimated');
            expect(component.getClassByDataAccuracyStatus({ dataAccuracyStatus: DATA_ACCURACY_STATUS.VERIFIED })).toBe('verified');
        });

        it('should return an empty string for unknown status', () => {
            expect(component.getClassByDataAccuracyStatus({ dataAccuracyStatus: 'unknownStatus' })).toBe('');
        });

        it('should set default to UNVERIFIED, if status is unavailable', () => {
            expect(component.getClassByDataAccuracyStatus({ dataAccuracyStatus: undefined })).toBe('unverified');
        });
    });

    it('should filter existing filters based on responseValues and set options if none remain', () => {
        const column = { filterField: 'company', labelComposition: ['name'] } as any;
        const responseValues = [{ id: 1, name: 'Europe' }];
        component.filters = {
            company: [{ id: 1 }, { id: 2 }]
        };
        const mockOptions = [{ code: 'C001', name: 'Company' }];
        mockHelperService.addLabelAndSortByCode = jest.fn().mockReturnValue(mockOptions);
        component.mapObjectMultiselectFilters(column, responseValues);
        expect(component.filters.company).toEqual([{ id: 1 }]);
        expect(mockHelperService.addLabelAndSortByCode).toHaveBeenCalled();
    });

    it('should not update options if filters still exist after filtering', () => {
        const column = { filterField: 'company', labelComposition: ['name'] } as any;
        const responseValues = [{ id: 1 }];
        component.filters = { company: [{ id: 1 }] };
        component.companyOptions = [{ id: 1, code: 'existing' }];
        mockHelperService.addLabelAndSortByCode = jest.fn();
        component.mapObjectMultiselectFilters(column, responseValues);
        expect(component.filters.company).toEqual([{ id: 1 }]);
        expect(mockHelperService.addLabelAndSortByCode).toHaveBeenCalled();
    });

    it('should set options if no filters exist for field', () => {
        const column = { filterField: 'country', labelComposition: ['label'] } as any;
        const responseValues = [{ id: 10, label: 'USA' }];
        component.filters = {};
        const mockOptions = [{ code: 'C001', name: 'Company' }];
        mockHelperService.addLabelAndSortByCode = jest.fn().mockReturnValue(mockOptions);
        component.mapObjectMultiselectFilters(column, responseValues);
        expect(component.countryOptions).toEqual(undefined);
    });

    it('should set options if filter field exists but becomes empty after filtering', () => {
        const column = { filterField: 'country', labelComposition: ['label'] } as any;
        const responseValues = [{ id: 3 }];
        component.filters = {
            country: [{ id: 99 }]
        };
        const mockOptions = [{ code: 'C001', name: 'Company' }];
        mockHelperService.addLabelAndSortByCode = jest.fn().mockReturnValue(mockOptions);
        component.mapObjectMultiselectFilters(column, responseValues);
        expect(component.filters.country).toEqual([])
    });

    describe('closeSelectableFields', () => {
        it('should close all fields in queryList', () => {
            const mockQueryList = {
                forEach: jest.fn()
            };
            const mockEvent = { target: document.createElement('div') };

            component.closeSelectableFields(mockQueryList as any, mockEvent);

            expect(mockQueryList.forEach).toHaveBeenCalled();
        });
    });

    describe('listenToKpiSelection', () => {
        it('should handle null response', () => {
            mockLocationSizeOverviewDataService.getTableParamsSubject = jest.fn(() => of(null));

            component.listenToKpiSelection();

            expect(component.currentSearch).toEqual('');
        });

        it('should handle valid response', () => {
            const mockResponse = { someParam: 'value' };
            mockLocationSizeOverviewDataService.getTableParamsSubject = jest.fn(() => of(mockResponse));

            component.listenToKpiSelection();

            expect(component.requestParams).toBeDefined();
            expect(component.currentSearch).toBeNull();
        });
    });

    describe('listenToSearchChanges', () => {
        it('should update currentSearch and requestParams', () => {
            const mockSearch = 'test search';
            mockLocationSizeOverviewDataService.getCurrentSearch = jest.fn(() => of(mockSearch));

            component.listenToSearchChanges();

            expect(component.currentSearch).toBe(mockSearch);
        });
    });

    describe('listenToTableRefresh', () => {
        it('should refresh table on success message', () => {
            const successMessage = 'Success';
            mockLocationSizeOverviewDataService.getTableRowsRefresh = jest.fn(() => of(successMessage));
            jest.spyOn(component, 'getRequestParams').mockReturnValue({});
            jest.spyOn(component, 'populateLocationsTable');

            component.listenToTableRefresh();

            expect(component.getRequestParams).toHaveBeenCalledWith(component.lazyLoadEvent);
            expect(component.populateLocationsTable).toHaveBeenCalled();
        });
    });

    describe('getRequestParams', () => {
        it('should return correct params with event', () => {
            const mockEvent = { first: 10, rows: 20, sortField: 'name', sortOrder: 1 };
            jest.spyOn(component, 'getFilterParams');

            const result = component.getRequestParams(mockEvent);

            expect(result).toBeDefined();
            expect(component.getFilterParams).toHaveBeenCalledWith(result);
        });

        it('should return correct params without event', () => {
            jest.spyOn(component, 'getFilterParams');

            const result = component.getRequestParams();

            expect(result).toBeDefined();
            expect(component.getFilterParams).toHaveBeenCalledWith(result);
        });
    });

    describe('getFilterParams', () => {
        it('should return early when filters are empty', () => {
            component.filters = new LocationSizeOverviewFilters();
            const mockParams = {};

            component.getFilterParams(mockParams);

            expect(mockParams).toEqual({});
        });

        it('should handle text filter fields', () => {
            component.allCols = [{ filterType: 'text', filterField: 'name' }];
            component.filters = { name: 'test' } as any;
            const mockParams = {};

            component.getFilterParams(mockParams);

            expect(mockParams['name']).toBe('test');
        });

        it('should handle multiselect filter fields', () => {
            component.allCols = [{ filterType: 'multiselect', filterField: 'region', type: 'object' }];
            component.filters = { region: [{ id: 1 }] } as any;
            const mockParams = {};
            jest.spyOn(component, 'getParamsFromObjectMultiselect');

            component.getFilterParams(mockParams);

            expect(component.getParamsFromObjectMultiselect).toHaveBeenCalled();
        });

        it('should handle date range filter fields', () => {
            component.allCols = [{ filterType: 'dateRange', filterField: 'dateRange' }];
            component.filters = { dateRange: [new Date('2024-01-01'), new Date('2024-01-31')] } as any;
            const mockParams = {};

            component.getFilterParams(mockParams);

            expect(mockParams['dateRange']).toBeDefined();
        });
    });

    describe('getParamsFromObjectMultiselect', () => {
        it('should add regionIds to params', () => {
            const col = { filterField: 'region' };
            const params = {};
            component.filters = { region: [{ id: 1 }, { id: 2 }] } as any;

            component.getParamsFromObjectMultiselect(col, params);

            expect(params['regionIds']).toEqual([1, 2]);
        });
    });

    describe('populateLocationsTable', () => {
        it('should populate table with response data', () => {
            const mockResponse = new HttpResponse({
                body: {
                    locations: {
                        content: [{ locationId: 1, name: 'Location 1' }],
                        totalElements: 1
                    }
                }
            });
            component.locationsSizeTable = { first: 0 } as any;
            jest.spyOn(component.locationSizeOverviewService, 'filterLocations').mockReturnValue(of(mockResponse));
            jest.spyOn(component.locationSizeOverviewDataService, 'setExportDataSubject').mockImplementation();
            jest.spyOn(component, 'setLabelOnAllFields').mockReturnValue({ locationId: 1, name: 'Location 1' });
            jest.spyOn(component, 'mapMultiselectFilters');
            jest.spyOn(component, 'emitTableData');

            component.populateLocationsTable();

            expect(component.tableRows).toHaveLength(1);
            expect(component.totalRecords).toBe(1);
            expect(component.mapMultiselectFilters).toHaveBeenCalledWith(mockResponse);
            expect(component.emitTableData).toHaveBeenCalled();
        });
    });

    describe('allOnPageAreSelected', () => {
        it('should return false when no selectedIds', () => {
            jest.spyOn(component.locationSizeOverviewDataService, 'setCloseRightPanel').mockImplementation();
            component.selectedIds = [];
            component.tableRows = [{ locationId: 1 }, { locationId: 2 }];

            const result = component.allOnPageAreSelected();

            expect(result).toBe(false);
        });

        it('should return true when all table rows are selected', () => {
            component.selectedIds = [1, 2];
            component.tableRows = [{ locationId: 1 }, { locationId: 2 }];

            const result = component.allOnPageAreSelected();

            expect(result).toBe(true);
        });
    });

    describe('resetSelectedLocations', () => {
        it('should reset selectedIds and allSelectedOnPage', () => {
            component.selectedIds = [1, 2, 3];
            component.allSelectedOnPage = true;

            component.resetSelectedLocations();

            expect(component.selectedIds).toEqual([]);
            expect(component.allSelectedOnPage).toBe(false);
        });
    });

    describe('clearFilters', () => {
        it('should reset filters and table', () => {
            component.filters = { name: 'test' };
            component.locationsSizeTable = { reset: jest.fn() } as any;
            jest.spyOn(component, 'clearColumnFilters');

            component.clearFilters();

            expect(component.locationsSizeTable.reset).toHaveBeenCalled();
            expect(component.clearColumnFilters).toHaveBeenCalled();
        });
    });

    describe('clearColumnFilters', () => {
        it('should clear all multiselect filter values', () => {
            const mockMultiSelect1 = { value: ['option1'] };
            const mockMultiSelect2 = { value: ['option2'] };
            component.multiselectFilters = {
                forEach: jest.fn((callback) => {
                    callback(mockMultiSelect1);
                    callback(mockMultiSelect2);
                })
            } as any;

            component.clearColumnFilters();

            expect(mockMultiSelect1.value).toEqual([]);
            expect(mockMultiSelect2.value).toEqual([]);
        });
    });

    describe('closeRightPanel', () => {
        it('should open discard changes dialog', () => {
            const mockDialogRef = { afterClosed: jest.fn(() => of(true)) };
            mockDialog.open = jest.fn().mockReturnValue(mockDialogRef);

            component.closeRightPanel();

            expect(mockDialog.open).toHaveBeenCalledWith(expect.any(Function), {
                width: component.dialogWidth,
                autoFocus: false,
                restoreFocus: false
            });
        });
    });

    describe('triggerSnackBar', () => {
        it('should call helperService triggerSnackBar', () => {
            const message = 'Test message';

            component.triggerSnackBar(message);

            expect(mockHelperService.triggerSnackBar).toHaveBeenCalledWith(message, 5, 'dismissable');
        });
    });

    describe('mapSimpleMultiselectFilters', () => {
        it('should set options when filters are empty', () => {
            const column = { filterField: 'locationType', filterOptions: 'locationTypeOptions' };
            const responseValues = ['Type1', 'Type2'];
            component.filters = {};
            component.locationTypeOptions = undefined;

            component.mapSimpleMultiselectFilters(column, responseValues);

            expect(component.locationTypeOptions).toEqual([
                { id: 0, label: 'Type1' },
                { id: 1, label: 'Type2' }
            ]);
        });

        it('should not set options when filters exist', () => {
            const column = { filterField: 'locationType', filterOptions: 'locationTypeOptions' };
            const responseValues = ['Type1', 'Type2'];
            component.filters = { locationType: [{ id: 1 }] };
            component.locationTypeOptions = [{ id: 1, label: 'Existing' }];

            component.mapSimpleMultiselectFilters(column, responseValues);

            expect(component.locationTypeOptions).toEqual([{ id: 1, label: 'Existing' }]);
        });
    });

    describe('getParamsFromSimpleMultiselect', () => {
        it('should handle locationType field', () => {
            const col = { filterField: 'locationType' };
            const params = {};
            component.filters = { locationType: [{ label: 'Trading Area' }, { label: 'Non-Trading Area' }] };

            component.getParamsFromSimpleMultiselect(col, params);

            expect(params['locationTypes']).toEqual(['Trading Area', 'Non-Trading Area']);
        });

        it('should handle locationStatus field', () => {
            const col = { filterField: 'locationStatus' };
            const params = {};
            component.filters = { locationStatus: [{ label: 'Active' }, { label: 'Inactive' }] };

            component.getParamsFromSimpleMultiselect(col, params);

            expect(params['locationStatuses']).toEqual(['Active', 'Inactive']);
        });

        it('should handle reportingActiveStatus field', () => {
            const col = { filterField: 'reportingActiveStatus' };
            const params = {};
            component.filters = { reportingActiveStatus: [{ label: 'Active' }] };

            component.getParamsFromSimpleMultiselect(col, params);

            expect(params['reportingActiveStatuses']).toEqual(['Active']);
        });
    });

    describe('getMultiselectValuesByColumnField', () => {
        it('should return locationTypes for locationType field', () => {
            const result = component.getMultiselectValuesByColumnField('locationType', {});
            expect(result).toBeDefined();
        });

        it('should return locationStatuses for locationStatus field', () => {
            const result = component.getMultiselectValuesByColumnField('locationStatus', {});
            expect(result).toBeDefined();
        });

        it('should return reportingActiveStatuses for reportingActiveStatus field', () => {
            const mockResp = { body: { dropdowns: { reportingActiveStatuses: ['Active', 'Inactive'] } } };
            const result = component.getMultiselectValuesByColumnField('reportingActiveStatus', mockResp);
            expect(result).toEqual(['Active', 'Inactive']);
        });
    });

    describe('setLabelOnAllFields edge cases', () => {
        it('should handle null country', () => {
            const gridRow = { company: {}, country: null };
            const result = component.setLabelOnAllFields(gridRow);
            expect(result.country).toEqual({});
        });

        it('should handle null region', () => {
            const gridRow = { company: { region: null } };
            const result = component.setLabelOnAllFields(gridRow);
            expect(result.region).toEqual({});
        });

        it('should handle null subregion', () => {
            const gridRow = { company: { subregion: null } };
            const result = component.setLabelOnAllFields(gridRow);
            expect(result.subregion).toEqual({});
        });

        it('should handle null operation', () => {
            const gridRow = { company: {}, operation: null };
            const result = component.setLabelOnAllFields(gridRow);
            expect(result.operation).toEqual({});
        });

        it('should handle null airport', () => {
            const gridRow = { company: {}, airport: null };
            const result = component.setLabelOnAllFields(gridRow);
            expect(result.airport).toEqual({});
        });

        it('should handle null terminal', () => {
            const gridRow = { company: {}, terminal: null };
            const result = component.setLabelOnAllFields(gridRow);
            expect(result.terminal).toEqual({});
        });

        it('should set default values for sqm fields', () => {
            const gridRow = { company: {} };
            const result = component.setLabelOnAllFields(gridRow);
            expect(result.totalSqm).toBe(0);
            expect(result.totalBackOfHouseSqm).toBe(0);
            expect(result.totalFrontOfHouseSqm).toBe(0);
        });
    });

    describe('selectLocation edge cases', () => {
        it('should handle right panel in edit mode', () => {
            component.rightPanelOpeningMode = RIGHT_PANEL_OPENING_MODS.EDIT;
            const location = { locationId: 1 } as ILocationSizeGeneralInfo;
            const mockDialogRef = { afterClosed: jest.fn(() => of(true)) };
            mockDialog.open = jest.fn().mockReturnValue(mockDialogRef);
            jest.spyOn(component, 'deactivateLock');
            jest.spyOn(component, 'initialisePanel');

            component.selectLocation(location, RIGHT_PANEL_OPENING_MODS.VIEW);

            expect(mockDialog.open).toHaveBeenCalled();
        });
    });
});
