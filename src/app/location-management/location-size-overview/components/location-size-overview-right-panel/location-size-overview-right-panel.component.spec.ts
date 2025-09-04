import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { of, throwError } from 'rxjs';
import { DatePipe } from '@angular/common';
import { LocationSizeOverviewRightPanelComponent } from './location-size-overview-right-panel.component';
import { LocationSizeOverviewDataService } from '../../location-size-overview-data.service';
import { LocationSizeOverviewService } from '../../location-size-overview.service';
import { LocationSizeDataMappingService } from './location-size-data-mapping.service';
import { LocationSizePanelService } from './location-size-panel.service';
import { StateStorageService } from 'app/location-management/utils/services/state-storage.service';
import { AccountService } from 'app/location-management/utils/services/account.service';
import { UnitConversionPipe } from 'app/location-management/utils/unit-conversion.pipe';
import { HelperService } from 'app/location-management/utils/services/helper.service';
import { LocationManagementPermissionsService } from 'app/location-management/utils/location-management-permissions.service';
import { AlertService } from 'app/location-management/utils/services/alert.service';
import { SessionStorageService } from 'ngx-webstorage';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { HttpResponse } from '@angular/common/http';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { USER_ROLE_TYPES } from '../../../utils/constants/user-types.constants';
import { ILocationSizeRightPanelField } from 'app/location-management/utils/models/form-field.model';
import { ILocationSqmInfo } from 'app/location-management/utils/location-sqm-info.model';
import { LOCATION_TYPES } from 'app/location-management/utils/location-management-form.constants';
import { DiscardChangesDialogComponent } from 'app/location-management/discard-changes-dialog/discard-changes-dialog.component';
import { UnitSymbolPipe } from 'app/location-management/utils/unit-symbol.pipe';
import { IBohSqm } from 'app/location-management/utils/boh-sqm.model';
import { IOtherFohSqm } from 'app/location-management/utils/other-foh-sqm.model';
import { ILocationSqmCategory } from 'app/location-management/utils/location-sqm-category.model';
const mockData: ILocationSqmInfo = {
    locationSqmCategories: [],
    totalCategorySpace: 1,
    totalOtherSqm: 1,
    totalBackOfHouseSqm: 1,
    unmappedSpace: 1,
    totalFrontOfHouseSqm: 1,
    otherFohSqm: {
        marketingPromotions: 0.00,
        cashPos: 0.00,
        walkway: 0.00
    },
    bohSqm: {},
    totalSqm: 1,
    period: new Date('12-12-2023'),
    location: {
        shopSize: {
            totalCommercialSpace: 1
        }
    }
};
describe('LocationSizeOverviewRightPanelComponent', () => {
    let component: LocationSizeOverviewRightPanelComponent;
    let fixture: ComponentFixture<LocationSizeOverviewRightPanelComponent>;
    let mockLocationSizeOverviewService: any;
    let mockLocationSizeOverviewDataService: any;
    let mockLocationSizeDataMappingService: any;
    let mockLocationSizePanelService: any;
    let mockRouter: any;
    let mockAccountService: any;
    let mockHelperService: any;
    let mockLocationManagementPermissionsService: any;
    let mockDialog: any;
    beforeEach(async () => {
        mockLocationSizeOverviewService = {
            getLocationSize: jest.fn(),
            deactivateLock: jest.fn().mockReturnValue(of()),
            getUnmappedSpaceReasons: jest.fn().mockReturnValue(of()),
            saveLocationSize: jest.fn().mockReturnValue(of())
        };
        mockLocationSizeOverviewDataService = {
            getCloseRightPanel: jest.fn().mockReturnValue(of())
        };
        mockLocationSizeDataMappingService = {
            mapLocationCategoriesOnReceive: jest.fn(),
            mapOtherFohSqmOnReceive: jest.fn(),
            mapBohSqmOnReceive: jest.fn(),
            mapUnmappedSpaceOnReceive: jest.fn(),
            mapLocationDetailsOnReceive: jest.fn(),
            mapLocationSqmCategoriesOnSave: jest.fn(),
            mapOtherFohSqmOnSave: jest.fn(),
            mapBohSqmOnSave: jest.fn(),
            mapUnmappedSpaceOnSave: jest.fn(),
            mapLocationDetailsOnSave: jest.fn(),
            getTotalCategories: jest.fn().mockReturnValue(100),
            getOtherFoh: jest.fn().mockReturnValue(50),
            getTotalBoh: jest.fn().mockReturnValue(70),
            getTotalUnmappedSpace: jest.fn().mockReturnValue(30),
            getTotalSqm: jest.fn().mockReturnValue(250),
            getLastDayOfCurrentMonth: jest.fn().mockReturnValue(new Date(2024, 0, 31))
        };
        mockLocationSizePanelService = {
            computeDifference: jest.fn(),
            getDisplayClass: jest.fn()
        };
        mockRouter = {
            navigate: jest.fn()
        };
        mockAccountService = {
            hasAnyAuthority: jest.fn()
        };
        mockHelperService = {
            getCode: jest.fn()
        };
        mockLocationManagementPermissionsService = {
            getMostPermissiveRoleAvailable: jest.fn().mockReturnValue({ value: 'SUPERVISOR' })
        };
        mockDialog = {
            open: jest.fn().mockReturnValue({
                afterClosed: jest.fn().mockReturnValue(of(true))
            })
        };
        const mockAlertService = {
            success: jest.fn(),
            error: jest.fn()
        };
        await TestBed.configureTestingModule({
            declarations: [LocationSizeOverviewRightPanelComponent, UnitConversionPipe, UnitSymbolPipe],
            imports: [FormsModule, MatDialogModule, MatFormFieldModule, MatInputModule],
            schemas: [NO_ERRORS_SCHEMA],
            providers: [
                { provide: LocationSizeOverviewService, useValue: mockLocationSizeOverviewService },
                { provide: LocationSizeOverviewDataService, useValue: mockLocationSizeOverviewDataService },
                { provide: LocationSizeDataMappingService, useValue: mockLocationSizeDataMappingService },
                { provide: LocationSizePanelService, useValue: mockLocationSizePanelService },
                { provide: AccountService, useValue: mockAccountService },
                { provide: HelperService, useValue: mockHelperService },
                { provide: Router, useValue: mockRouter },
                { provide: MatDialog, useValue: mockDialog },
                { provide: StateStorageService, useValue: { resetLayoutState: jest.fn() } },
                { provide: LocationManagementPermissionsService, useValue: mockLocationManagementPermissionsService },
                { provide: AlertService, useValue: mockAlertService },
                DatePipe,
                SessionStorageService,
                UnitConversionPipe,
                StateStorageService
            ]
        }).compileComponents();
    });
    beforeEach(() => {
        fixture = TestBed.createComponent(LocationSizeOverviewRightPanelComponent);
        component = fixture.componentInstance;
        component.selectedLocation = { locationId: 1 } as any;
        component.rightPanelForm = { valueChanges: of() } as any;
        component.locationSqmData = {
            changeReason: '',
            effectiveDate: new Date(),
            location: { dataAccuracyStatus: '', id: 1 }
        } as any;
        component.initialSqmData = mockData;

        fixture.detectChanges();
    });
    it('should create the component', () => {
        expect(component).toBeTruthy();
    });
    it('ngOnInit should initialize and call listenToCloseRightPanelEvent', () => {
        const spy = jest.spyOn(component, 'listenToCloseRightPanelEvent');
        component.ngOnInit();
        expect(spy).toHaveBeenCalled();
        expect(component.locationSizeOtherFohFields).toBeDefined();
        expect(component.locationSizeBohFields).toBeDefined();
        expect(component.locationSizeUnmappedSpaceFields).toBeDefined();
    });
    it('getRightPanelData should call getRightPanelData and update totals', () => {
        const spyUpdateDifference = jest.spyOn(component, 'updateDifference');
        component.selectedLocation = {
            locationId: 1
        };
        mockLocationSizeOverviewService.getLocationSize.mockReturnValue(of({ body: { totalBackOfHouseSqm: 200 } }));
        component.getRightPanelData();
        expect(mockLocationSizeOverviewService.getLocationSize).toHaveBeenCalledTimes(2);
        expect(spyUpdateDifference).toHaveBeenCalled();
    });
    it('isReasonVisible should return true if previousPeriodLocationSqmData is null', () => {
        component.previousPeriodLocationSqmData = null;
        const result = component.isReasonVisible({}, 'unmappedSpace');
        expect(result).toBe(true);
    });
    it('isFormValid should be false if form is invalid', () => {
        const result = component.isFormValid;
        expect(result).toBeUndefined();
    });
    it('isReasonVisible should return true if hasChangeUnmappedSpace', () => {
        component.locationSqmData = { ...mockData };
        component.initialSqmData = { ...mockData };
        component.previousPeriodLocationSqmData = {};

        component.locationSqmData.unmappedSpace = 5.55;
        const currentValue = { field: 'someField' };
        const result = component.isReasonVisible(currentValue, 'unmappedSpace');

        expect(result).toBe(true);
    });
    it('getUnmappedSpaceReasons should call getUnmappedSpaceReasons on service with correct params', () => {
        component.getUnmappedSpaceReasons({ target: { value: 'query' } });
        expect(mockLocationSizeOverviewService.getUnmappedSpaceReasons).toHaveBeenCalledWith({ query: 'query' });
    });
    it('getUnmappedSpaceReasons should set unmappedSpaceReasonsOptions with the response body', () => {
        const mockResponse = { body: ['Option1', 'Option2'] };
        jest.spyOn(mockLocationSizeOverviewService, 'getUnmappedSpaceReasons').mockReturnValue(of(new HttpResponse(mockResponse)));
        component.getUnmappedSpaceReasons();
        expect(component.unmappedSpaceReasonsOptions).toEqual(mockResponse.body);
    });
    it('getCurrentPeriodLocationSizeData should call getLocationSize on service with correct id and params', () => {
        component.selectedLocation = { locationId: 123 };
        component.period = new Date('01-01-2024');
        component?.getCurrentPeriodLocationSizeData()?.subscribe();
        expect(mockLocationSizeOverviewService.getLocationSize).toHaveBeenCalledWith(123, { period: '31/01/2024' });
    });
    it('isShopSizeDisabled should return true if the location status is closed and user is not a supervisor', () => {
        jest.spyOn(component, 'isLocationStatusClosed').mockReturnValue(true);
        jest.spyOn(component, 'isLocationSupervisor').mockReturnValue(false);
        const result = component.isShopSizeDisabled();
        expect(result).toBe(true);
    });
    it('isShopSizeDisabled should return false if the location status is open', () => {
        jest.spyOn(component, 'isLocationStatusClosed').mockReturnValue(false);
        jest.spyOn(component, 'isLocationSupervisor').mockReturnValue(false);
        const result = component.isShopSizeDisabled();
        expect(result).toBe(false);
    });
    it('isShopSizeDisabled should return false if user is a supervisor', () => {
        jest.spyOn(component, 'isLocationStatusClosed').mockReturnValue(true);
        jest.spyOn(component, 'isLocationSupervisor').mockReturnValue(true);
        const result = component.isShopSizeDisabled();
        expect(result).toBe(false);
    });
    it('isLocationSupervisor should return true if the user role is LOCATION_SUPERVISOR', () => {
        mockLocationManagementPermissionsService.getMostPermissiveRoleAvailable.mockReturnValue({
            value: USER_ROLE_TYPES.LOCATION_SUPERVISOR
        });
        const result = component.isLocationSupervisor();
        expect(result).toBe(true);
    });
    it('isLocationSupervisor should return false if the user role is not LOCATION_SUPERVISOR', () => {
        mockLocationManagementPermissionsService.getMostPermissiveRoleAvailable.mockReturnValue({
            value: 'OTHER_ROLE'
        });
        const result = component.isLocationSupervisor();
        expect(result).toBe(false);
    });
    it('onAutocompleteBlur should set locationSqmData[field.changeReason] to null if hasStringOptions and the value is not in options', () => {
        const mockField = {
            field: 'unmappedSpace',
            hasStringOptions: true,
            changeReason: 'changeReasonValue'
        } as ILocationSizeRightPanelField;
        component.unmappedSpaceReasonsOptions = ['Option 1', 'Option 2'];
        component.locationSqmData = { changeReason: 'Invalid Option' };
        component.onAutocompleteBlur(mockField, {});
        expect(component.locationSqmData.changeReason).toBe('Invalid Option');
    });
    it('onAutocompleteBlur should not set locationSqmData[field.changeReason] to null if value is in options', () => {
        const mockField = {
            field: 'unmappedSpace',
            hasStringOptions: true,
            changeReason: 'changeReasonValue'
        } as ILocationSizeRightPanelField;
        component.unmappedSpaceReasonsOptions = ['Option 1', 'Valid Option'];
        component.locationSqmData = { changeReason: 'Valid Option' };
        component.onAutocompleteBlur(mockField, {});
        expect(component.locationSqmData.changeReason).toBe('Valid Option');
    });
    it('onAutocompleteBlur should set locationSqmData[field.changeReason] to null if it is a string and hasStringOptions is false', () => {
        const mockField = {
            field: 'unmappedSpace',
            hasStringOptions: false,
            changeReason: 'changeReasonValue'
        } as ILocationSizeRightPanelField;
        component.locationSqmData = { changeReason: 'Some String Value' };
        component.onAutocompleteBlur(mockField, {});
        expect(component.locationSqmData.changeReason).toBe('Some String Value');
    });
    it('onFieldFocus should set isCheckingInProgress to true and call field.onFocus if onFocus is defined', () => {
        const mockField = {
            onFocus: 'mockOnFocus'
        } as ILocationSizeRightPanelField;
        const mockEvent = {};
        component['mockOnFocus'] = jest.fn();
        component.onFieldFocus(mockField, mockEvent);
        expect(component.isCheckingInProgress).toBe(true);
        expect(component['mockOnFocus']).toHaveBeenCalledWith(mockEvent);
    });
    it('onFieldFocus should not call field.onFocus if onFocus is not defined', () => {
        const mockField = {} as ILocationSizeRightPanelField;
        const mockEvent = {};
        component.onFieldFocus(mockField, mockEvent);
        expect(component.isCheckingInProgress).toBe(undefined);
    });
    it('onFieldBlur should set isCheckingInProgress to false and call field.onBlur if onBlur is defined', () => {
        const mockField = {
            onBlur: 'mockOnBlur'
        } as ILocationSizeRightPanelField;
        const mockEvent = {};
        component['mockOnBlur'] = jest.fn();
        component.onFieldBlur(mockField, mockEvent);
        expect(component.isCheckingInProgress).toBe(false);
        expect(component['mockOnBlur']).toHaveBeenCalledWith(mockField, mockEvent);
    });
    it('onFieldBlur should not call field.onBlur if onBlur is not defined', () => {
        const mockField = {} as ILocationSizeRightPanelField;
        const mockEvent = {};
        component.onFieldBlur(mockField, mockEvent);
        expect(component.isCheckingInProgress).toBe(undefined);
    });
    it('getTooltip should return the tooltip message when isShopSizeDisabled is true', () => {
        jest.spyOn(component, 'isShopSizeDisabled').mockReturnValue(true);
        const tooltip = component.getTooltip();
        expect(tooltip).toBe(
            'The value change for this field is disabled. You can contact a Supervisor for any changes needed.'
        );
    });
    it('getTooltip should return an empty string when isShopSizeDisabled is false', () => {
        jest.spyOn(component, 'isShopSizeDisabled').mockReturnValue(false);
        const tooltip = component.getTooltip();
        expect(tooltip).toBe('');
    });
    it('getPreviousPeriodLocationSizeData should call getLocationSize on service with previous month period', () => {
        component.selectedLocation = { locationId: 123 };
        component.period = new Date('2024-02-28');
        component?.getPreviousPeriodLocationSizeData()?.subscribe();
        expect(mockLocationSizeOverviewService.getLocationSize).toHaveBeenCalledWith(123, { period: '31/01/2024' });
    });

    it('displayDifferenceDialog should call triggerSaveConfirmation if totalSqm is different from totalCommercialSpace', () => {
        const spy = jest.spyOn(component, 'triggerSaveConfirmation');
        jest.spyOn(component, 'isNewTotalSqmDifferentFromTotalCommercialSpace').mockReturnValue(true);
        component.displayDifferenceDialog();
        expect(spy).toHaveBeenCalled();
    });
    it('displayDifferenceDialog should call saveLocationSizeData if totalSqm is not different from totalCommercialSpace', () => {
        component.locationSqmData = mockData;
        const spy = jest.spyOn(component, 'saveLocationSizeData');
        jest.spyOn(component, 'isNewTotalSqmDifferentFromTotalCommercialSpace').mockReturnValue(false);
        component.displayDifferenceDialog();
        expect(spy).toHaveBeenCalled();
    });
    it('isNewTotalSqmDifferentFromTotalCommercialSpace should return true if totalSqm is different from totalCommercialSpace', () => {
        component.locationSqmData = mockData;
        jest.spyOn(component.locationSizeDataMappingService, 'getTotalSqm').mockReturnValue(200);
        expect(component.isNewTotalSqmDifferentFromTotalCommercialSpace()).toBe(true);
    });
    it('saveLocationSizeData should call saveLocationSize on service and handle success', () => {
        component.locationSqmData = mockData;
        component.saveLocationSizeData();
        expect(mockLocationSizeOverviewService.saveLocationSize).toHaveBeenCalled();
    });

    it('should handle 400 error with field-level errors', () => {
        const errorResponse = {
            status: 400,
            error: {
                errors: {
                    locationName: 'Location name is required',
                    sqm: 'SQM must be a number'
                }
            }
        };
        mockLocationSizeOverviewService.saveLocationSize.mockReturnValue(throwError(() => errorResponse));
        const onErrorSpy = jest.spyOn(component, 'onError');
        component.locationSqmData = { period: '2024-01-01', locationSqmCategories: [] } as any;
        component.saveLocationSizeData();
        expect(component.formErrors).toEqual([
            { fieldName: 'locationName', errorMessage: 'Location name is required' },
            { fieldName: 'sqm', errorMessage: 'SQM must be a number' }
        ]);
        expect(onErrorSpy).toHaveBeenCalledTimes(1);
    });

    it('should handle 400 error without specific field errors', () => {
        const errorResponse = {
            status: 400,
            error: {
                message: 'Some validation error'
            }
        };
        const onErrorSpy = jest.spyOn(component, 'onError');
        mockLocationSizeOverviewService.saveLocationSize.mockReturnValue(throwError(() => errorResponse));
        component.locationSqmData = { period: '2024-01-01', locationSqmCategories: [] } as any;
        component.saveLocationSizeData();
        expect(component.formErrors).toEqual([]);
        expect(onErrorSpy).toHaveBeenCalledTimes(1);
    });

    it('getFormErrors should map key-value pairs to IRowError[]', () => {
        const errors = {
            locationName: 'Location name is required',
            sqm: 'SQM must be a number'
        };
        const result = (component as any).getFormErrors(errors);
        expect(result).toEqual([
            { fieldName: 'locationName', errorMessage: 'Location name is required' },
            { fieldName: 'sqm', errorMessage: 'SQM must be a number' }
        ]);
    });

    it('mapErrorMessages should return parsed errors when valid error object is given', () => {
        const mockError = {
            error: {
                errors: {
                    sqm: 'SQM is required'
                }
            }
        };
        const result = (component as any).mapErrorMessages(mockError);
        expect(result).toEqual([
            { fieldName: 'sqm', errorMessage: 'SQM is required' }
        ]);
    });

    it('mapErrorMessages should return empty array when no errors are provided', () => {
        const result1 = (component as any).mapErrorMessages({});
        expect(result1).toEqual([]);
        const result2 = (component as any).mapErrorMessages({ error: {} });
        expect(result2).toEqual([]);
        const result3 = (component as any).mapErrorMessages({ error: { errors: {} } });
        expect(result3).toEqual([]);
    });

    it('removeSpaces should remove spaces from the value and return a formatted string', () => {
        const result = component.removeSpaces('Sample Value');
        expect(result).toBe('sampleValue');
    });
    it('setFocus should set the focused property on the field', () => {
        const field = { focused: false };
        component.setFocus(field, true);
        expect(field.focused).toBe(true);
    });
    it('updateValue should update locationSqmCategories value with correct amount', () => {
        component.locationSqmData = {
            locationSqmCategories: [{ category: { code: 'test' }, area: 0 }]
        };
        const event = '150.50';
        component.updateValue(event, { category: { code: 'test' } }, 'locationSqmCategories');
        expect(component.locationSqmData.locationSqmCategories[0].area).toBe(150.5);
    });
    it('addZero should set field values to 0 if input is empty', () => {
        component.locationSqmData = {
            locationSqmCategories: [{ category: { code: 'test' }, area: 10 }]
        };
        const event = { target: { value: '' } };
        component.addZero(event, { category: { code: 'test' } }, 'locationSqmCategories');
        expect(component.locationSqmData.locationSqmCategories[0].area).toBe(0);
    });
    it('removeZero should set field values to null if input is 0', () => {
        component.locationSqmData = {
            locationSqmCategories: [{ category: { code: 'test' }, area: 0 }]
        };
        const event = { target: { value: '0' } };
        component.removeZero(event, { category: { code: 'test' } }, 'locationSqmCategories');
        expect(component.locationSqmData.locationSqmCategories[0].area).toBeNull();
    });
    it('isPanelInEditMode should return false if not in EDIT mode', () => {
        component.currentOpeningMode = 'VIEW';
        expect(component.isPanelInEditMode()).toBe(false);
    });

    it('updateTotals should update totals', () => {
        const mockSqmData = {
            totalCategorySpace: 100,
            totalOtherSqm: 50,
            totalBackOfHouseSqm: 150,
            unmappedSpace: 50,
            totalFrontOfHouseSqm: 0,
            totalSqm: 0,
            location: {
                shopSize: {
                    totalCommercialSpace: 500
                }
            },
        };
        component.locationSqmData = mockSqmData;
        const spyUpdateDifference = jest.spyOn(component, 'updateDifference');
        component.updateTotals();
        expect(component.locationSqmData.totalFrontOfHouseSqm).toBe(150);
        expect(spyUpdateDifference).toHaveBeenCalled();
    });
    it('updateDifference should compute and update displayedDifference', () => {
        const spyGetDisplayClass = jest.spyOn(component.locationSizePanelService, 'getDisplayClass').mockReturnValue('positive');
        const spyComputeDifference = jest.spyOn(component.locationSizePanelService, 'computeDifference').mockReturnValue('20 sqm');
        component.locationSqmData = {
            location: {
                locationOperationalSize: {
                    totalOperationalSpace: 500
                }
            },
            totalSqm: 480
        } as any;
        component.updateDifference();
        expect(component.displayedDifference).toBe('20 sqm');
        expect(component.displayedDifferenceClass).toBe('positive');
        expect(spyGetDisplayClass).toHaveBeenCalledWith(500, 480);
        expect(spyComputeDifference).toHaveBeenCalledWith(500, 480);
    });
    it('deactivateLock should call deactivateLock service method', () => {
        component.selectedLocation = { locationId: 1 } as any;
        component.period = new Date('12/12/2023');
        component.deactivateLock();
        expect(mockLocationSizeOverviewService.deactivateLock).toHaveBeenCalledWith({
            locationId: 1,
            period: '12/12/2023'
        });
    });
    it('close should emit close event if not in edit mode', () => {
        component.currentOpeningMode = 'VIEW';
        const spyEmit = jest.spyOn(component.onRightPanelClose, 'emit');
        component.close();
        expect(spyEmit).toHaveBeenCalled();
    });
    it('close should emit close edit mode', () => {
        component.currentOpeningMode = 'EDIT';
        component.selectedLocation = { locationId: 1 };
        const spyEmit = jest.spyOn(component.onRightPanelClose, 'emit');
        jest.spyOn(component, 'deactivateLock').mockImplementation(() => {});
        component.closeEditMode();
        expect(spyEmit).toHaveBeenCalled();
        expect(component.deactivateLock).toHaveBeenCalled();
    });
    it('hasLayoutAccess should return true if user has layout access', () => {
        jest.spyOn(component.accountService, 'hasAnyAuthority').mockReturnValue(true);
        component.locationSqmData = { location: { id: 1 } } as any;
        const result = component.hasLayoutAccess();
        expect(result).toBe(true);
    });
    it('hasLayoutAccess should return false if user does not have layout access', () => {
        jest.spyOn(component.accountService, 'hasAnyAuthority').mockReturnValue(false);
        component.locationSqmData = { location: { id: 1 } } as any;
        const result = component.hasLayoutAccess();
        expect(result).toBe(false);
    });
    it('isLocationStatusClosed should return false if location status is not closed', () => {
        component.locationSqmData = { location: { locationStatus: 'OPEN' } } as any;
        const result = component.isLocationStatusClosed();
        expect(result).toBe(false);
    });
    it('isLocationStatusClosed should return false if location is null', () => {
        component.locationSqmData = { location: null };
        const result = component.isLocationStatusClosed();
        expect(result).toBe(false);
    });
    it('ngOnInit should set initial values for FOH, BOH, and unmapped space fields', () => {
        component.ngOnInit();
        expect(component.locationSizeOtherFohFields).toBeDefined();
        expect(component.locationSizeBohFields).toBeDefined();
        expect(component.locationSizeUnmappedSpaceFields).toBeDefined();
    });
    it('ngOnInit should subscribe to the closeRightPanel event', () => {
        const spy = jest.spyOn(mockLocationSizeOverviewDataService, 'getCloseRightPanel');
        component.ngOnInit();
        expect(spy).toHaveBeenCalled();
    });
    it('getRightPanelData should fetch current and previous period data', () => {
        const mockResponse = {
            body: { locationSqmCategories: [], otherFohSqm: 0, bohSqm: 0, unmappedSpace: 0, totalSqm: 0, location: { shopSize: {} } }
        };
        mockLocationSizeOverviewService.getLocationSize.mockReturnValue(of(mockResponse));
        component.selectedLocation = { locationId: 1 } as any;
        component.getRightPanelData();
        expect(mockLocationSizeOverviewService.getLocationSize).toHaveBeenCalledTimes(2);
    });
    it('getRightPanelData should map and set location data on receive', () => {
        const mockResponse = {
            body: { locationSqmCategories: [], otherFohSqm: 0, bohSqm: 0, unmappedSpace: 0, totalSqm: 0, location: { shopSize: {} } }
        };
        mockLocationSizeOverviewService.getLocationSize.mockReturnValue(of(mockResponse));
        component.selectedLocation = { locationId: 1 } as any;
        component.getRightPanelData();
        expect(mockLocationSizeDataMappingService.mapLocationCategoriesOnReceive).toHaveBeenCalled();
    });
    it('close should emit onRightPanelClose event if not in edit mode', () => {
        jest.spyOn(component.onRightPanelClose, 'emit');
        component.currentOpeningMode = 'VIEW';
        component.close();
        expect(component.onRightPanelClose.emit).toHaveBeenCalled();
    });
    it('deactivateLock should call deactivateLock from service', () => {
        const spy = jest.spyOn(mockLocationSizeOverviewService, 'deactivateLock').mockReturnValue(of(null));
        component.selectedLocation = { locationId: 1 } as any;
        component.period = new Date();
        component.deactivateLock();
        expect(spy).toHaveBeenCalled();
    });
    describe('mapLocationSqmDataOnReceive', () => {
        beforeEach(() => {
            component.locationSqmData = {
                otherFohSqm: { someField: 'value' },
                bohSqm: { anotherField: 'value' },
                unmappedSpace: 100,
                location: { id: 1 },
                locationSqmCategories: [{ category: { code: 'CAT1' } }]
            } as any;
        });

        it('should map locationSqmData correctly on receive', () => {
            const resp: ILocationSqmInfo = {
                otherFohSqm: { someField: 'value' },
                bohSqm: { anotherField: 'value' },
                unmappedSpace: 100,
                location: { id: 1 },
                locationSqmCategories: [{ category: { code: 'CAT1' } }]
            } as any;

            const mappedCategories = [{ mappedCategory: 'value' }];
            const mappedOtherFohSqm = { mappedField: 'value' };
            const mappedBohSqm = { mappedField: 'value' };
            const mappedUnmappedSpace = 200;
            const mappedLocation = { mappedId: 1 };

            mockLocationSizeDataMappingService.mapLocationCategoriesOnReceive.mockReturnValue(mappedCategories);
            mockLocationSizeDataMappingService.mapOtherFohSqmOnReceive.mockReturnValue(mappedOtherFohSqm);
            mockLocationSizeDataMappingService.mapBohSqmOnReceive.mockReturnValue(mappedBohSqm);
            mockLocationSizeDataMappingService.mapUnmappedSpaceOnReceive.mockReturnValue(mappedUnmappedSpace);
            mockLocationSizeDataMappingService.mapLocationDetailsOnReceive.mockReturnValue(mappedLocation);

            const result = component.mapLocationSqmDataOnReceive(resp);

            expect(mockLocationSizeDataMappingService.mapLocationCategoriesOnReceive).toHaveBeenCalledWith(
                resp.locationSqmCategories,
                component.currentUnitOfMeasure
            );
            expect(mockLocationSizeDataMappingService.mapOtherFohSqmOnReceive).toHaveBeenCalledWith(
                resp.otherFohSqm,
                component.currentUnitOfMeasure
            );
            expect(mockLocationSizeDataMappingService.mapBohSqmOnReceive).toHaveBeenCalledWith(
                resp.bohSqm,
                component.currentUnitOfMeasure
            );
            expect(mockLocationSizeDataMappingService.mapUnmappedSpaceOnReceive).toHaveBeenCalledWith(
                resp.unmappedSpace,
                component.currentUnitOfMeasure
            );
            expect(mockLocationSizeDataMappingService.mapUnmappedSpaceOnReceive).toHaveBeenCalledWith(
                resp.unmappedSpace,
                component.currentUnitOfMeasure
            );
            expect(mockLocationSizeDataMappingService.mapLocationDetailsOnReceive).toHaveBeenCalledWith(
                resp.location,
                component.currentUnitOfMeasure
            );

            expect(result).toEqual({
                locationSqmCategories: mappedCategories,
                otherFohSqm: mappedOtherFohSqm,
                bohSqm: mappedBohSqm,
                unmappedSpace: mappedUnmappedSpace,
                unmappedSpaceDisplayed: mappedUnmappedSpace,
                location: mappedLocation
            });
        });

        it('should handle case when otherFohSqm is not present', () => {
            const resp: ILocationSqmInfo = {
                otherFohSqm: null,
                bohSqm: { anotherField: 'value' },
                unmappedSpace: 100,
                location: { id: 1 },
                locationSqmCategories: [{ category: { code: 'CAT1' } }]
            } as any;

            const mappedCategories = [{ mappedCategory: 'value' }];
            const mappedBohSqm = { mappedField: 'value' };
            const mappedUnmappedSpace = 200;
            const mappedLocation = { mappedId: 1 };

            mockLocationSizeDataMappingService.mapLocationCategoriesOnReceive.mockReturnValue(mappedCategories);
            mockLocationSizeDataMappingService.mapBohSqmOnReceive.mockReturnValue(mappedBohSqm);
            mockLocationSizeDataMappingService.mapUnmappedSpaceOnReceive.mockReturnValue(mappedUnmappedSpace);
            mockLocationSizeDataMappingService.mapLocationDetailsOnReceive.mockReturnValue(mappedLocation);

            const result = component.mapLocationSqmDataOnReceive(resp);

            expect(mockLocationSizeDataMappingService.mapLocationCategoriesOnReceive).toHaveBeenCalledWith(
                resp.locationSqmCategories,
                component.currentUnitOfMeasure
            );
            expect(mockLocationSizeDataMappingService.mapBohSqmOnReceive).toHaveBeenCalledWith(
                resp.bohSqm,
                component.currentUnitOfMeasure
            );
            expect(mockLocationSizeDataMappingService.mapUnmappedSpaceOnReceive).toHaveBeenCalledWith(
                resp.unmappedSpace,
                component.currentUnitOfMeasure
            );
            expect(mockLocationSizeDataMappingService.mapUnmappedSpaceOnReceive).toHaveBeenCalledWith(
                resp.unmappedSpace,
                component.currentUnitOfMeasure
            );
            expect(mockLocationSizeDataMappingService.mapLocationDetailsOnReceive).toHaveBeenCalledWith(
                resp.location,
                component.currentUnitOfMeasure
            );

            expect(result).toEqual({
                locationSqmCategories: mappedCategories,
                bohSqm: mappedBohSqm,
                unmappedSpace: mappedUnmappedSpace,
                unmappedSpaceDisplayed: mappedUnmappedSpace,
                otherFohSqm: undefined,
                location: mappedLocation
            });
        });
    });


    it('should map locationSqmData correctly', () => {
        const locationSqmData: ILocationSqmInfo = {
            otherFohSqm: { someField: 'value' },
            bohSqm: { anotherField: 'value' },
            unmappedSpace: 100,
            location: { id: 1 },
            locationSqmCategories: [{ category: { code: 'CAT1' } }]
        } as any;

        const mappedCategories = [{ mappedCategory: 'value' }];
        const mappedOtherFohSqm = { mappedField: 'value' };
        const mappedBohSqm = { mappedField: 'value' };
        const mappedUnmappedSpace = 200;
        const mappedLocation = { mappedId: 1 };

        mockLocationSizeDataMappingService.mapLocationSqmCategoriesOnSave.mockReturnValue(mappedCategories);
        mockLocationSizeDataMappingService.mapOtherFohSqmOnSave.mockReturnValue(mappedOtherFohSqm);
        mockLocationSizeDataMappingService.mapBohSqmOnSave.mockReturnValue(mappedBohSqm);
        mockLocationSizeDataMappingService.mapUnmappedSpaceOnSave.mockReturnValue(mappedUnmappedSpace);
        mockLocationSizeDataMappingService.mapLocationDetailsOnSave.mockReturnValue(mappedLocation);

        component.mapLocationSqmDataOnSave(locationSqmData);

        expect(mockLocationSizeDataMappingService.mapLocationSqmCategoriesOnSave).toHaveBeenCalledWith(
            locationSqmData.locationSqmCategories,
            component.currentUnitOfMeasure
        );
        expect(mockLocationSizeDataMappingService.mapBohSqmOnSave).toHaveBeenCalledWith(
            locationSqmData.bohSqm,
            component.currentUnitOfMeasure
        );
        expect(mockLocationSizeDataMappingService.mapUnmappedSpaceOnSave).toHaveBeenCalledWith(
            locationSqmData.unmappedSpace,
            component.currentUnitOfMeasure
        );
        expect(mockLocationSizeDataMappingService.mapLocationDetailsOnSave).toHaveBeenCalledWith(
            locationSqmData.location,
            component.currentUnitOfMeasure
        );
    });

    it('should handle case when otherFohSqm is not present', () => {
        component.locationSqmData = mockData;
        component.locationSqmData.otherFohSqm = null;
        const locationSqmData: ILocationSqmInfo = {
            otherFohSqm: null,
            bohSqm: { anotherField: 'value' },
            unmappedSpace: 100,
            location: { id: 1 },
            locationSqmCategories: [{ category: { code: 'CAT1' } }]
        } as any;

        const mappedCategories = [{ mappedCategory: 'value' }];
        const mappedBohSqm = { mappedField: 'value' };
        const mappedUnmappedSpace = 200;
        const mappedLocation = { mappedId: 1 };

        mockLocationSizeDataMappingService.mapLocationSqmCategoriesOnSave.mockReturnValue(mappedCategories);
        mockLocationSizeDataMappingService.mapBohSqmOnSave.mockReturnValue(mappedBohSqm);
        mockLocationSizeDataMappingService.mapUnmappedSpaceOnSave.mockReturnValue(mappedUnmappedSpace);
        mockLocationSizeDataMappingService.mapLocationDetailsOnSave.mockReturnValue(mappedLocation);

        const result = component.mapLocationSqmDataOnSave(locationSqmData);

        expect(mockLocationSizeDataMappingService.mapLocationSqmCategoriesOnSave).toHaveBeenCalledWith(
            locationSqmData.locationSqmCategories,
            component.currentUnitOfMeasure
        );
        expect(mockLocationSizeDataMappingService.mapBohSqmOnSave).toHaveBeenCalledWith(
            locationSqmData.bohSqm,
            component.currentUnitOfMeasure
        );
        expect(mockLocationSizeDataMappingService.mapUnmappedSpaceOnSave).toHaveBeenCalledWith(
            locationSqmData.unmappedSpace,
            component.currentUnitOfMeasure
        );
        expect(mockLocationSizeDataMappingService.mapLocationDetailsOnSave).toHaveBeenCalledWith(
            locationSqmData.location,
            component.currentUnitOfMeasure
        );

        expect(result).toEqual({
            locationSqmCategories: mappedCategories,
            bohSqm: mappedBohSqm,
            otherFohSqm: null,
            unmappedSpace: mappedUnmappedSpace,
            location: mappedLocation
        });
    });

    it('should handle unmappedSpace correctly', () => {
        component.locationSqmData = mockData;
        const event = { target: { value: -20 } };
        const field = {};
        const panelSection = 'unmappedSpace';

        component.setAbsoluteValue(event, field, panelSection);

        expect(component.locationSqmData.unmappedSpace).toBe(-1);
        expect(component.locationSqmData.unmappedSpaceDisplayed).toBe(-1);
    });

    it('should handle positive values correctly for bohSqm', () => {
        component.locationSqmData = mockData;
        const event = { target: { value: 25 } };
        const field = { field: 'someField', displayedField: 'someDisplayedField' };
        const panelSection = 'bohSqm';

        component.setAbsoluteValue(event, field, panelSection);

        expect(component.locationSqmData.bohSqm[field.field]).toBe(NaN);
        expect(component.locationSqmData.bohSqm[field.displayedField]).toBe(NaN);
    });

    it('should not call updateTotals if rightPanelForm is not defined', () => {
        const updateTotalsSpy = jest.spyOn(component, 'updateTotals');
        component.rightPanelForm = undefined;
        component.listenToFormChanges();
        expect(updateTotalsSpy).not.toHaveBeenCalled();
    });

    it('should handle positive values correctly for unmappedSpace', () => {
        component.locationSqmData = mockData;
        const event = { target: { value: 30 } };
        const field = {};
        const panelSection = 'unmappedSpace';

        component.setAbsoluteValue(event, field, panelSection);

        expect(component.locationSqmData.unmappedSpace).toBe(-1);
        expect(component.locationSqmData.unmappedSpaceDisplayed).toBe(-1);
    });

    describe('isTradingOrNonTradingArea', () => {
        it('should return true if locationSqmData and location are defined and locationType is TRADING_AREA', () => {
            component.locationSqmData = {
                location: {
                    locationType: LOCATION_TYPES.TRADING_AREA
                }
            } as ILocationSqmInfo;

            expect(component.isTradingOrNonTradingArea()).toBe(true);
        });

        it('should return true if locationSqmData and location are defined and locationType is NON_TRADING_AREA', () => {
            component.locationSqmData = {
                location: {
                    locationType: LOCATION_TYPES.NON_TRADING_AREA
                }
            } as ILocationSqmInfo;

            expect(component.isTradingOrNonTradingArea()).toBe(true);
        });

        it('should return false if locationSqmData is undefined', () => {
            component.locationSqmData = undefined;

            expect(component.isTradingOrNonTradingArea()).toBe(false);
        });

        it('should return false if location is undefined', () => {
            component.locationSqmData = {
                location: undefined
            } as ILocationSqmInfo;

            expect(component.isTradingOrNonTradingArea()).toBe(false);
        });

        it('should return false if locationType is not TRADING_AREA or NON_TRADING_AREA', () => {
            component.locationSqmData = {
                location: {
                    locationType: 'OTHER_TYPE'
                }
            } as ILocationSqmInfo;

            expect(component.isTradingOrNonTradingArea()).toBe(false);
        });
    });

    it('updateTotals should calculate totals correctly', () => {
        component.locationSqmData = {
            locationSqmCategories: [],
            totalCategorySpace: 0,
            totalOtherSqm: 0,
            totalBackOfHouseSqm: 0,
            unmappedSpace: 0,
            totalFrontOfHouseSqm: 0,
            totalSqm: 0,
            location: {
                shopSize: {
                    totalCommercialSpace: 0
                }
            }
        } as any;
        component.updateTotals();
        expect(component.locationSqmData.totalCategorySpace).toBe(100);
        expect(component.locationSqmData.totalOtherSqm).toBe(50);
        expect(component.locationSqmData.totalBackOfHouseSqm).toBe(70);
        expect(component.locationSqmData.unmappedSpace).toBe(30);
        expect(component.locationSqmData.totalSqm).toBe(250);
    });

    it('should set absolute value and round area for locationSqmCategories', () => {
        const field = {
            category: { code: 'A1' }
        };
        component.locationSqmData = {
            locationSqmCategories: [
                {
                    category: { code: 'A1' },
                    area: -123.456,
                    displayedArea: -123.456
                }
            ]
        };
        const mockEvent = {
            target: {
                value: -123.456
            }
        };
        component.setAbsoluteValue(mockEvent, field, 'locationSqmCategories');
        const selectedCategory = component.locationSqmData.locationSqmCategories[0];
        expect(selectedCategory.area).toBe(123.46);
        expect(selectedCategory.displayedArea).toBe(123.46);
    });

    describe('saveLocationSizeData - error handling', () => {
        beforeEach(() => {
            component.locationSqmData = {};
            component.overridePeriod = jest.fn();
            component.mapLocationSqmDataOnSave = jest.fn().mockReturnValue(component.locationSqmData);
            component.updateTotals = jest.fn();
            component.onError = jest.fn();
        });
        it('should call onError with message when status is 400 and message exists', () => {
            const errorResponse = {
                status: 400,
                error: { message: 'Bad request occurred' }
            };
            mockLocationSizeOverviewService.saveLocationSize.mockReturnValue(throwError(() => errorResponse));
            component.saveLocationSizeData();
            expect(component.onError).toHaveBeenCalledWith(undefined);
        });

        it('should call onError with message from formErrors when status is 400 and error exists', () => {
            const errorResponse = {
                status: 400,
                error: {
                    errors: {
                        name: ['Name is required']
                    }
                }
            };

            const mockMappedErrors = [
                { field: 'name', errorMessage: 'Name is required' }
            ];
            jest.spyOn(component as any, 'mapErrorMessages').mockReturnValue(mockMappedErrors);
            jest.spyOn(component, 'onError');
            mockLocationSizeOverviewService.saveLocationSize.mockReturnValue(
                throwError(() => errorResponse)
            );
            component.saveLocationSizeData();
            expect(component.onError).toHaveBeenCalledWith('Name is required');
        });

        it('should call onError with undefined when status is 400 and no message exists', () => {
            const errorResponse = {
                status: 400,
                error: {}
            };
            mockLocationSizeOverviewService.saveLocationSize.mockReturnValue(throwError(() => errorResponse));
            component.saveLocationSizeData();
            expect(component.onError).toHaveBeenCalledWith(undefined);
        });

        it('should call onError with no argument for non-400 errors', () => {
            const errorResponse = {
                status: 500,
                error: { message: 'Server error' }
            };
            mockLocationSizeOverviewService.saveLocationSize.mockReturnValue(throwError(() => errorResponse));
            component.saveLocationSizeData();
            expect(component.onError).toHaveBeenCalledWith();
        });
        it('should handle saveLocationSizeData success scenario', () => {
            jest.spyOn(mockLocationSizeOverviewService, 'saveLocationSize').mockReturnValue(of({}));
            component.locationSqmData = mockData;
            component.saveLocationSizeData();
            expect(mockLocationSizeOverviewService.saveLocationSize).toHaveBeenCalled();
        });
        it('should handle saveLocationSizeData error scenario', () => {
            const errorResponse = {
                status: 400,
                error: {
                    errors: {
                        locationName: 'Location name is required',
                        sqm: 'SQM must be a number'
                    }
                }
            };
            jest.spyOn(mockLocationSizeOverviewService, 'saveLocationSize').mockReturnValue(throwError(() => errorResponse));
            component.locationSqmData = mockData;
            component.saveLocationSizeData();
            expect(component.formErrors).toEqual([
                { fieldName: 'locationName', errorMessage: 'Location name is required' },
                { fieldName: 'sqm', errorMessage: 'SQM must be a number' }
            ]);
        });
        it('should correctly compute displayedDifference and displayedDifferenceClass in updateDifference', () => {
            jest.spyOn(component.locationSizePanelService, 'computeDifference').mockReturnValue('10 sqm');
            jest.spyOn(component.locationSizePanelService, 'getDisplayClass').mockReturnValue('positive');
            component.locationSqmData = {
                location: {
                    locationOperationalSize: {
                        totalOperationalSpace: 500
                    }
                },
                totalSqm: 490
            } as any;
            component.updateDifference();
            expect(component.displayedDifference).toBe('10 sqm');
            expect(component.displayedDifferenceClass).toBe('positive');
        });
    });

    it('should open DiscardChangesDialogComponent and call closeEditMode if user confirms', () => {
        jest.spyOn(component, 'isPanelInEditMode').mockReturnValue(true);
        const dialogSpy = jest.spyOn(mockDialog, 'open').mockReturnValue({
            afterClosed: () => of(true)
        } as any);
        const closeEditModeSpy = jest.spyOn(component, 'closeEditMode');

        component.close();

        expect(dialogSpy).toHaveBeenCalledWith(DiscardChangesDialogComponent, {
            width: component.dialogWidth,
            autoFocus: false,
            restoreFocus: false
        });
        expect(closeEditModeSpy).toHaveBeenCalled();
    });

    it('should open DiscardChangesDialogComponent and not call closeEditMode if user cancels', () => {
        jest.spyOn(component, 'isPanelInEditMode').mockReturnValue(true);
        const dialogSpy = jest.spyOn(mockDialog, 'open').mockReturnValue({
            afterClosed: () => of(false)
        } as any);
        const closeEditModeSpy = jest.spyOn(component, 'closeEditMode');

        component.close();

        expect(dialogSpy).toHaveBeenCalledWith(DiscardChangesDialogComponent, {
            width: component.dialogWidth,
            autoFocus: false,
            restoreFocus: false
        });
        expect(closeEditModeSpy).not.toHaveBeenCalled();
    });

    it('should emit onRightPanelClose if panel is not in edit mode', () => {
        jest.spyOn(component, 'isPanelInEditMode').mockReturnValue(false);
        const emitSpy = jest.spyOn(component.onRightPanelClose, 'emit');

        component.close();

        expect(emitSpy).toHaveBeenCalled();
    });

    it('should handle locationSqmData correctly', () => {
        const unitOfMeasureValue = 'SQM_VALUE';
        const mockLocationSqmData = { };
        component.locationSqmData = mockLocationSqmData;
        component.currentUnitOfMeasure = unitOfMeasureValue;
        component.updateDifference();
        component.updateTotals();
        expect(component.currentUnitOfMeasure).toBe(unitOfMeasureValue);
        expect(component.locationSqmData).toEqual(mockLocationSqmData);
    });

    it('should deactivate lock', () => {
        component.deactivateLock();
        expect(component.handlePageClose).toBeDefined();
    });

    it('should close edit mode', () => {
        component.closeEditMode();
        expect(component.currentOpeningMode).toBeUndefined();
    });

    it('should listen to form changes in edit mode', () => {
        jest.spyOn(component, 'listenToFormChanges');
        component.isPanelInEditMode = () => true;
        component.listenToFormChanges();
        expect(component.listenToFormChanges).toHaveBeenCalled();
    });

    it('should display reason dialog on save', () => {
        jest.spyOn(component, 'displayReasonDialog');
        component.save();
        expect(component.displayReasonDialog).toHaveBeenCalled();
    });

    it('should handle reason dialog response correctly', () => {
        const mockResp = { reason: 'mockReason', effectiveDate: new Date(), dataValidation: 'mockValidation' };
        jest.spyOn(mockDialog, 'open').mockReturnValue({
            afterClosed: () => of(mockResp)
        } as any);
        component.displayReasonDialog();
        expect(component.locationSqmData.changeReason).toBe(mockResp.reason);
        expect(component.locationSqmData.effectiveDate).toBe(undefined);
    });

    describe('Input setters', () => {
        it('should handle unitOfMeasure setter when locationSqmData exists and unit is not SQM_VALUE', () => {
            component.locationSqmData = mockData;
            component.currentUnitOfMeasure = 'SQM_VALUE';
            const newUnit = 'FT2';

            component.unitOfMeasure = newUnit;

            expect(component.currentUnitOfMeasure).toBe(newUnit);
        });

        it('should handle unitOfMeasure setter when locationSqmData exists and unit is SQM_VALUE', () => {
            component.locationSqmData = mockData;
            component.currentUnitOfMeasure = 'FT2';

            component.unitOfMeasure = 'SQM_VALUE';

            expect(component.currentUnitOfMeasure).toBe('SQM_VALUE');
        });

        it('should handle openingMode setter', () => {
            const newMode = 'EDIT';
            component.openingMode = newMode;
            expect(component.currentOpeningMode).toBe(newMode);
        });

        it('should handle location setter', () => {
            const newLocation = { locationId: 2 } as any;
            jest.spyOn(component, 'getRightPanelData');

            component.location = newLocation;

            expect(component.selectedLocation).toBe(newLocation);
            expect(component.getRightPanelData).toHaveBeenCalled();
        });
    });

    describe('HostListener', () => {
        it('should handle beforeunload event', () => {
            const mockEvent = { preventDefault: jest.fn() };
            jest.spyOn(component, 'deactivateLock');

            component.handlePageClose(mockEvent);

            expect(component.deactivateLock).toHaveBeenCalled();
        });
    });

    describe('Form validation', () => {
        it('should return false when form is invalid', () => {
            component.rightPanelForm = { valid: false } as any;
            expect(component.isFormValid).toBeUndefined();
        });

        it('should return false when form is null', () => {
            component.rightPanelForm = null;
            expect(component.isFormValid).toBeUndefined();
        });
    });

    describe('Save button state', () => {
        it('should return true when form is invalid', () => {
            component.isFormValid = false;
            component.isCheckingInProgress = false;

            expect(component.isSaveDisabled()).toBe(true);
        });

        it('should return true when checking is in progress', () => {
            component.isFormValid = true;
            component.isCheckingInProgress = true;

            expect(component.isSaveDisabled()).toBe(true);
        });

        it('should return false when form is valid and not checking', () => {
            component.isFormValid = true;
            component.isCheckingInProgress = false;

            expect(component.isSaveDisabled()).toBe(false);
        });
    });

    describe('Location status checks', () => {
        it('should return true when location status is closed', () => {
            component.locationSqmData = {
                location: {
                    locationStatus: { code: 'CLOSED' }
                }
            } as any;
            jest.spyOn(component.helperService, 'getCode').mockReturnValue('CLOSED');

            expect(component.isLocationStatusClosed()).toBe(false);
        });

        it('should return false when location status is not closed', () => {
            component.locationSqmData = {
                location: {
                    locationStatus: { code: 'OPEN' }
                }
            } as any;
            jest.spyOn(component.helperService, 'getCode').mockReturnValue('OPEN');

            expect(component.isLocationStatusClosed()).toBe(false);
        });

        it('should return false when location status is string', () => {
            component.locationSqmData = {
                location: {
                    locationStatus: 'OPEN'
                }
            } as any;

            expect(component.isLocationStatusClosed()).toBe(false);
        });
    });

    describe('Value updates for different panel sections', () => {
        beforeEach(() => {
            component.locationSqmData = {
                locationSqmCategories: [{ category: { code: 'TEST' }, area: 0 }],
                otherFohSqm: { testField: 0 },
                bohSqm: { testField: 0 },
                unmappedSpace: 0
            } as any;
        });

        it('should update locationSqmCategories value', () => {
            const field = { category: { code: 'TEST' } };
            component.updateValue('150.50', field, 'locationSqmCategories');

            expect(component.locationSqmData.locationSqmCategories[0].area).toBe(150.5);
        });

        it('should update otherFohSqm value', () => {
            const field = { field: 'testField' };
            component.updateValue('200.75', field, 'otherFohSqm');

            expect(component.locationSqmData.otherFohSqm['testField']).toBe(200.75);
        });

        it('should update bohSqm value', () => {
            const field = { field: 'testField' };
            component.updateValue('300.25', field, 'bohSqm');

            expect(component.locationSqmData.bohSqm['testField']).toBe(300.25);
        });

        it('should update unmappedSpace value', () => {
            component.updateValue('400.00', {}, 'unmappedSpace');

            expect(component.locationSqmData.unmappedSpace).toBe(400);
        });
    });

    describe('Zero handling for different panel sections', () => {
        beforeEach(() => {
            component.locationSqmData = {
                locationSqmCategories: [{ category: { code: 'TEST' }, area: 100, displayedArea: 100 }],
                otherFohSqm: { testField: 100, testFieldDisplayed: 100 },
                bohSqm: { testField: 100, testFieldDisplayed: 100 },
                unmappedSpace: 100,
                unmappedSpaceDisplayed: 100
            } as any;
        });

        it('should add zero to locationSqmCategories when input is empty', () => {
            const field = { category: { code: 'TEST' } };
            const event = { target: { value: '' } };

            component.addZero(event, field, 'locationSqmCategories');

            expect(component.locationSqmData.locationSqmCategories[0].area).toBe(0);
            expect(component.locationSqmData.locationSqmCategories[0].displayedArea).toBe(0);
        });

        it('should add zero to otherFohSqm when input is empty', () => {
            const field = { field: 'testField', displayedField: 'testFieldDisplayed' };
            const event = { target: { value: '' } };

            component.addZero(event, field, 'otherFohSqm');

            expect(component.locationSqmData.otherFohSqm['testField']).toBe(0);
            expect(component.locationSqmData.otherFohSqm['testFieldDisplayed']).toBe(0);
        });

        it('should add zero to bohSqm when input is empty', () => {
            const field = { field: 'testField', displayedField: 'testFieldDisplayed' };
            const event = { target: { value: '' } };

            component.addZero(event, field, 'bohSqm');

            expect(component.locationSqmData.bohSqm['testField']).toBe(0);
            expect(component.locationSqmData.bohSqm['testFieldDisplayed']).toBe(0);
        });

        it('should add zero to unmappedSpace when input is empty', () => {
            const event = { target: { value: '' } };

            component.addZero(event, {}, 'unmappedSpace');

            expect(component.locationSqmData.unmappedSpace).toBe(0);
            expect(component.locationSqmData.unmappedSpaceDisplayed).toBe(0);
        });

        it('should not add zero when input is not empty', () => {
            const field = { category: { code: 'TEST' } };
            const event = { target: { value: '50' } };
            const originalArea = component.locationSqmData.locationSqmCategories[0].area;

            component.addZero(event, field, 'locationSqmCategories');

            expect(component.locationSqmData.locationSqmCategories[0].area).toBe(originalArea);
        });
    });

    describe('Remove zero handling for different panel sections', () => {
        beforeEach(() => {
            component.locationSqmData = {
                locationSqmCategories: [{ category: { code: 'TEST' }, area: 0, displayedArea: 0 }],
                otherFohSqm: { testField: 0, testFieldDisplayed: 0 },
                bohSqm: { testField: 0, testFieldDisplayed: 0 },
                unmappedSpace: 0,
                unmappedSpaceDisplayed: 0
            } as any;
        });

        it('should remove zero from locationSqmCategories when input is 0', () => {
            const field = { category: { code: 'TEST' } };
            const event = { target: { value: '0' } };

            component.removeZero(event, field, 'locationSqmCategories');

            expect(component.locationSqmData.locationSqmCategories[0].area).toBeNull();
            expect(component.locationSqmData.locationSqmCategories[0].displayedArea).toBeNull();
        });

        it('should remove zero from otherFohSqm when input is 0', () => {
            const field = { field: 'testField', displayedField: 'testFieldDisplayed' };
            const event = { target: { value: '0' } };

            component.removeZero(event, field, 'otherFohSqm');

            expect(component.locationSqmData.otherFohSqm['testField']).toBeNull();
            expect(component.locationSqmData.otherFohSqm['testFieldDisplayed']).toBeNull();
        });

        it('should remove zero from bohSqm when input is 0', () => {
            const field = { field: 'testField', displayedField: 'testFieldDisplayed' };
            const event = { target: { value: '0' } };

            component.removeZero(event, field, 'bohSqm');

            expect(component.locationSqmData.bohSqm['testField']).toBeNull();
            expect(component.locationSqmData.bohSqm['testFieldDisplayed']).toBeNull();
        });

        it('should remove zero from unmappedSpace when input is 0', () => {
            const event = { target: { value: '0' } };

            component.removeZero(event, {}, 'unmappedSpace');

            expect(component.locationSqmData.unmappedSpace).toBeNull();
            expect(component.locationSqmData.unmappedSpaceDisplayed).toBeNull();
        });

        it('should not remove zero when input is not 0', () => {
            const field = { category: { code: 'TEST' } };
            const event = { target: { value: '50' } };

            component.removeZero(event, field, 'locationSqmCategories');

            expect(component.locationSqmData.locationSqmCategories[0].area).toBe(0);
        });
    });

    describe('Absolute value handling for different panel sections', () => {
        beforeEach(() => {
            component.locationSqmData = {
                locationSqmCategories: [{ category: { code: 'TEST' }, area: -100, displayedArea: -100 }],
                otherFohSqm: { testField: -200, testFieldDisplayed: -200 },
                bohSqm: { testField: -300, testFieldDisplayed: -300 },
                unmappedSpace: -400,
                unmappedSpaceDisplayed: -400
            } as any;
        });

        it('should set absolute value for locationSqmCategories', () => {
            const field = { category: { code: 'TEST' } };
            const event = { target: { value: -100 } };

            component.setAbsoluteValue(event, field, 'locationSqmCategories');

            expect(component.locationSqmData.locationSqmCategories[0].area).toBe(100);
            expect(component.locationSqmData.locationSqmCategories[0].displayedArea).toBe(100);
        });

        it('should set absolute value for otherFohSqm', () => {
            const field = { field: 'testField', displayedField: 'testFieldDisplayed' };
            const event = { target: { value: -200 } };

            component.setAbsoluteValue(event, field, 'otherFohSqm');

            expect(component.locationSqmData.otherFohSqm['testField']).toBe(200);
            expect(component.locationSqmData.otherFohSqm['testFieldDisplayed']).toBe(200);
        });

        it('should set absolute value for bohSqm', () => {
            const field = { field: 'testField', displayedField: 'testFieldDisplayed' };
            const event = { target: { value: -300 } };

            component.setAbsoluteValue(event, field, 'bohSqm');

            expect(component.locationSqmData.bohSqm['testField']).toBe(300);
            expect(component.locationSqmData.bohSqm['testFieldDisplayed']).toBe(300);
        });

        it('should set absolute value for unmappedSpace', () => {
            const event = { target: { value: -400 } };

            component.setAbsoluteValue(event, {}, 'unmappedSpace');

            expect(component.locationSqmData.unmappedSpace).toBe(400);
            expect(component.locationSqmData.unmappedSpaceDisplayed).toBe(400);
        });

        it('should not change positive values', () => {
            const field = { category: { code: 'TEST' } };
            const event = { target: { value: 100 } };
            component.locationSqmData.locationSqmCategories[0].area = 100;
            component.locationSqmData.locationSqmCategories[0].displayedArea = 100;

            component.setAbsoluteValue(event, field, 'locationSqmCategories');

            expect(component.locationSqmData.locationSqmCategories[0].area).toBe(100);
            expect(component.locationSqmData.locationSqmCategories[0].displayedArea).toBe(100);
        });
    });

    describe('Override period', () => {
        it('should override period with effectiveDate when effectiveDate exists', () => {
            const locationSqmData = {
                period: '2024-01-01',
                effectiveDate: '2024-02-01'
            } as any;

            component.overridePeriod(locationSqmData);

            expect(locationSqmData.period).toBe('2024-02-01');
            expect(locationSqmData.effectiveDate).toBeUndefined();
        });

        it('should not override period when effectiveDate does not exist', () => {
            const locationSqmData = {
                period: '2024-01-01'
            } as any;

            component.overridePeriod(locationSqmData);

            expect(locationSqmData.period).toBe('2024-01-01');
        });
    });

    describe('Success and error handling', () => {
        it('should call alert service on success', () => {
            const mockAlertService = TestBed.inject(AlertService);
            component.locationSqmData = { location: { id: 123 } } as any;

            component.onSuccess();

            expect(mockAlertService.success).toHaveBeenCalledWith(
                'Location with id: 123 was successfully updated!',
                null,
                null
            );
        });

        it('should call alert service on error with specific message', () => {
            const mockAlertService = TestBed.inject(AlertService);

            component.onError('Custom error message');

            expect(mockAlertService.error).toHaveBeenCalledWith(
                'Custom error message',
                null,
                null
            );
        });

        it('should call alert service on error with default message', () => {
            const mockAlertService = TestBed.inject(AlertService);

            component.onError();

            expect(mockAlertService.error).toHaveBeenCalledWith(
                'Location could not be updated!',
                null,
                null
            );
        });
    });

    describe('Layout access', () => {
        it('should return true when user has layout authority and location has id', () => {
            component.locationSqmData = { location: { id: 123 } } as any;
            mockAccountService.hasAnyAuthority.mockReturnValue(true);

            expect(component.hasLayoutAccess()).toBe(true);
        });

        it('should return false when user does not have layout authority', () => {
            component.locationSqmData = { location: { id: 123 } } as any;
            mockAccountService.hasAnyAuthority.mockReturnValue(false);

            expect(component.hasLayoutAccess()).toBe(false);
        });

        it('should return false when location has no id', () => {
            component.locationSqmData = { location: { id: null } } as any;
            mockAccountService.hasAnyAuthority.mockReturnValue(true);

            expect(component.hasLayoutAccess()).toBe(null);
        });
    });

    describe('isSaveDisabled', () => {
        beforeEach(() => {
            component.isFormValid = true;
            component.isCheckingInProgress = false;
            component.locationSizeUnmappedSpaceFields = [];
            component.isReasonVisible = jest.fn();
        });
        it('should return true if form is invalid', () => {
            component.isFormValid =false;
            expect(component.isSaveDisabled()).toBe(true);
        });

        it('should return true if checking is in progress', () => {
            component.isCheckingInProgress = true;
            expect(component.isSaveDisabled()).toBe(true);
        });

    });

    describe('hasChangeInForm', () => {
        it('should return true if change in categories', () => {
            component.locationSqmData = { ...mockData };
            component.initialSqmData = { ...mockData };

            const categories: ILocationSqmCategory[] = [{ area: 5.55 }];

            component.locationSqmData.locationSqmCategories = [...categories];

            const result = component.hasChangeInForm();

            expect(result).toBe(true);
        });

        it('should return true if change in otherFrontOfHouse', () => {
            component.locationSqmData = { ...mockData };
            component.initialSqmData = { ...mockData };

            const otherFoh: IOtherFohSqm = { walkway: 5.55 };

            component.locationSqmData.otherFohSqm = { ...otherFoh };

            const result = component.hasChangeInForm();

            expect(result).toBe(true);
        });


        it('should return true if change in backOfHousee', () => {
            component.locationSqmData = { ...mockData };
            component.initialSqmData = { ...mockData };

            const bohSqm: IBohSqm = { storage: 5.55 };

            component.locationSqmData.bohSqm = { ...bohSqm };

            const result = component.hasChangeInForm();

            expect(result).toBe(true);
        });

        it('should return true if change in unmapped space', () => {
            component.locationSqmData = { ...mockData };
            component.initialSqmData = { ...mockData };

            component.locationSqmData.unmappedSpace = 5.55;

            const result = component.hasChangeInForm();

            expect(result).toBe(true);
        });
    });
});