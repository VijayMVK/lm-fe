import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PaxConfigurationSaveRuleDialogComponent } from './pax-configuration-save-rule-dialog.component';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { PaxPermissionsService } from 'app/location-management/utils/pax-permissions.service';
import { PaxConfigurationService } from '../../pax-configuration.service';
import { HelperService } from 'app/location-management/utils/services/helper.service';
import { ChangeDetectorRef, NO_ERRORS_SCHEMA } from '@angular/core';
import { DatePipe } from '@angular/common';
import { USER_ROLE_TYPES } from '../../../../utils/constants/user-types.constants';
import { of } from 'rxjs';
import { PaxLowerYearPipe } from 'app/location-management/utils/pax-lower-year.pipe';
import { CalendarModule } from 'primeng/calendar';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatButtonModule } from '@angular/material/button';
import { IVersion } from 'app/location-management/utils/version.model';
import { IPaxConfigurationSelection } from 'app/location-management/utils/pax-configuration-selection.model';

describe('PaxConfigurationSaveRuleDialogComponent', () => {
    let component: PaxConfigurationSaveRuleDialogComponent;
    let fixture: ComponentFixture<PaxConfigurationSaveRuleDialogComponent>;
    let dialogRefMock: MatDialogRef<PaxConfigurationSaveRuleDialogComponent>;
    let paxPermissionServiceMock: any;
    let paxConfigServiceMock: any;
    let helperServiceMock: any;
    let changeDetectorRefMock: ChangeDetectorRef;

    beforeEach(async () => {
        dialogRefMock = { close: jest.fn() } as any;
        paxPermissionServiceMock = { getMostPermissiveRoleAvailable: jest.fn() };
        helperServiceMock = { detectChanges: jest.fn(), sort: jest.fn().mockReturnValue('id,desc'), gridHasHorizontalScrollbar: jest.fn(), gridHasVerticalScrollbar: jest.fn() };
        paxConfigServiceMock = { saveVersion: jest.fn() };
        changeDetectorRefMock = {} as any;

        await TestBed.configureTestingModule({
            declarations: [PaxConfigurationSaveRuleDialogComponent, PaxLowerYearPipe],
            imports: [CalendarModule, MatDialogModule, MatCheckboxModule, MatTooltipModule, MatButtonModule],
            schemas: [NO_ERRORS_SCHEMA],
            providers: [
                DatePipe,
                { provide: MAT_DIALOG_DATA, useValue: {} },
                { provide: MatDialogRef, useValue: dialogRefMock },
                { provide: PaxPermissionsService, useValue: paxPermissionServiceMock },
                { provide: PaxConfigurationService, useValue: paxConfigServiceMock },
                { provide: HelperService, useValue: helperServiceMock },
                { provide: ChangeDetectorRef, useValue: changeDetectorRefMock },
            ]
        }).compileComponents();
    });

    beforeEach(() => {
        fixture = TestBed.createComponent(PaxConfigurationSaveRuleDialogComponent);
        component = fixture.componentInstance;
    });

    it('should create the component', () => {
        expect(component).toBeTruthy();
    });

    it('should compute version number correctly', () => {
        component.isNewRule = false;
        component.version = { name: '1_v1' } as IVersion;
        component.computeVersionNumber();
        expect(component.currentVersionNumber).toBe(1);
        expect(component.incrementedVersionNumber).toBe(2);
    });

    it('should create new rule name when creating a new rule', () => {
        component.incrementedVersionNumber = 1;
        component.isNewRule = true;
        component.configuration = { operation: { name: 'TestOperation' } } as IPaxConfigurationSelection;
        const newName = component.createNewRuleName();
        expect(newName).toBe('TestOperation_v1');
    });

    it('should update the model correctly', () => {
        const mockDate = new Date();
        const mockDatepicker = { close: jest.fn() } as any;
        component.updateModel(mockDate, mockDatepicker);
        expect(component.startDate).toBe(mockDate);
        expect(mockDatepicker.close).toHaveBeenCalled();
    });

    it('should close dialog', () => {
        component.close(true);
        expect(dialogRefMock.close).toHaveBeenCalledWith(true);
    });

    it('should save rule', () => {
        component.isNewRule = false;
        component.currentVersionNumber = 1;
        component.incrementedVersionNumber = 1;
        component.version = { id: 1, name: 'v1_0', startDate: '2024-01-01' } as any;
        component.startDate = new Date();
        component.granularity = 'MONTHLY';
        component.aggregation = 'STORE';
        component.changedAggregations = [];
        component.configuration = { subregion: { id: 1 }, country: { id: 1 } } as any;

        paxConfigServiceMock.saveVersion.mockReturnValue(of({}));

        component.save();

        expect(paxConfigServiceMock.saveVersion).toHaveBeenCalled();
        expect(dialogRefMock.close).toHaveBeenCalledWith(true);
    });

    it('should return the correct min date for new rule', () => {
        component.isNewRule = true;
        const minDate = component.getMinDate();
        expect(minDate).toBeUndefined();
    });

    it('should return the correct min date for existing rule with supervisor role', () => {
        component.isNewRule = false;
        paxPermissionServiceMock.getMostPermissiveRoleAvailable.mockReturnValue({ value: USER_ROLE_TYPES.PAX_SUPERVISOR });
        component.previousVersion = { startDate: '2024-01-01' } as any;
        const minDate = component.getMinDate();
        expect(minDate).toBeInstanceOf(Date);
    });

    it('should handle selection change correctly', () => {
        const mockDate = new Date();
        component.startDate = mockDate;
        component.version = { startDate: '2024-01-01' } as any;
        paxPermissionServiceMock.getMostPermissiveRoleAvailable.mockReturnValue({ value: USER_ROLE_TYPES.PAX_SUPERVISOR });

        component.onSelectionChange();

        expect(component.historicalAggregation).toBe(false);
        expect(component.displayedVersionNumber).toBe(component.incrementedVersionNumber);
    });

    it('should check if the current year is the lowest year', () => {
        component.version = { startDate: new Date() };
        const calendarMock = { currentYear: 2025 } as any;
        component.minDate = new Date('2025-05-01');
        const isLowestYear = component.isLowestYear(calendarMock);
        expect(isLowestYear).toBe(true);
    });

    it('should return undefined minDate for new rule', () => {
        component.isNewRule = true;
        expect(component.getMinDate()).toBeUndefined();
    });

    it('should return minDate for supervisor role', () => {
        component.isNewRule = false;
        component.previousVersion = { startDate: '2024-01-01' } as any;
        paxPermissionServiceMock.getMostPermissiveRoleAvailable.mockReturnValue({ value: USER_ROLE_TYPES.PAX_SUPERVISOR });

        const minDate = component.getMinDate();
        expect(minDate).toBeInstanceOf(Date);
    });

    it('should handle onSelectionChange() where selected startDate is before version startDate', () => {
        const mockDate = new Date('2023-01-01');
        component.startDate = mockDate;
        component.version = { startDate: '2024-01-01' } as any;
        component.currentVersionNumber = 1;
        component.incrementedVersionNumber = 2;

        component.onSelectionChange();

        expect(component.historicalAggregation).toBe(true);
        expect(component.displayedVersionNumber).toBe(1);
        expect(helperServiceMock.detectChanges).toHaveBeenCalled();
    });

    it('should handle onSelectionChange() for supervisor role', () => {
        const mockDate = new Date('2025-01-01');
        component.startDate = mockDate;
        component.version = { startDate: '2024-01-01' } as any;
        component.currentVersionNumber = 1;
        component.incrementedVersionNumber = 2;
        paxPermissionServiceMock.getMostPermissiveRoleAvailable.mockReturnValue({ value: USER_ROLE_TYPES.PAX_SUPERVISOR });

        component.onSelectionChange();

        expect(component.historicalAggregation).toBe(false);
        expect(component.displayedVersionNumber).toBe(2);
        expect(helperServiceMock.detectChanges).toHaveBeenCalled();
    });

    it('should handle onSelectionChange() for non-supervisor role', () => {
        const mockDate = new Date('2025-01-01');
        component.startDate = mockDate;
        component.version = { startDate: '2024-01-01' } as any;
        component.currentVersionNumber = 1;
        component.incrementedVersionNumber = 2;
        paxPermissionServiceMock.getMostPermissiveRoleAvailable.mockReturnValue({ value: 'PAX_VIEWER' });

        component.onSelectionChange();

        expect(component.displayedVersionNumber).toBe(2);
        expect(helperServiceMock.detectChanges).toHaveBeenCalled();
    });

    it('should return false in isLowestYear when minDate is undefined', () => {
        component.minDate = undefined;
        component.version = { startDate: new Date('2024-01-01') };
        const calendar = { currentYear: 2025 } as any;
        expect(component.isLowestYear(calendar)).toBe(false);
    });

    it('should return false in isLowestYear when getMinDate is undefined', () => {
        component.getMinDate = jest.fn().mockReturnValue(false);
        const calendar = { currentYear: 2025 } as any;
        expect(component.isLowestYear(calendar)).toBe(false);
    });

    it('should return minimum date by actual version', () => {
        const mockDate = new Date('2023-01-01');
        component['version'] = { startDate: mockDate } as any;
        const result = (component as any).getMinDateByActualVersion();
        expect(result).toEqual(mockDate);
    });

    it('should return the startDate from the actual version when user is PAX_SUPERVISOR and no previous version exists', () => {
        const mockStartDate = new Date('2024-01-01');
        component.isNewRule = false;
        component.version = { startDate: mockStartDate } as any;
        component.previousVersion = null;
        const mockRole = { value: 'ROLE_LM_PAX_SUPERVISOR' };
        paxPermissionServiceMock.getMostPermissiveRoleAvailable = jest.fn().mockReturnValue(mockRole);
        const result = component.getMinDate();
        expect(result.getTime()).toEqual(mockStartDate.getTime());
    });

    it('should return new rule name with country name and incremented version number', () => {
        component['configuration'] = { country: { name: 'Germany' } } as any;
        component['incrementedVersionNumber'] = 3;
        const result = component.createNewRuleName();
        expect(result).toBe('Germany_v3');
    });
});
