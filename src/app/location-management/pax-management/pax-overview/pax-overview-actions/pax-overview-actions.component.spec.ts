import { TestBed } from '@angular/core/testing';
import { MatDialog } from '@angular/material/dialog';
import { of, throwError } from 'rxjs';
import { DatePipe } from '@angular/common';
import { PaxPermissionsService } from 'app/location-management/utils/pax-permissions.service';
import { PaxOverviewParamsService } from '../pax-overview-params.service';
import { PaxOverviewService } from '../pax-overview.service';
import { ParsingInProgressService } from 'app/location-management/parsing-in-progress-dialog/parsing-in-progress.service';
import { PaxOverviewActionsComponent } from './pax-overview-actions.component';
import { USER_ROLE_TYPES } from '../../../utils/constants/user-types.constants';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import * as fileSaver from 'file-saver';

jest.mock('file-saver', () => ({
    saveAs: jest.fn(),
}));

describe('PaxOverviewActionsComponent', () => {
    let component: PaxOverviewActionsComponent;

    const mockDialog = {
        open: jest.fn().mockReturnValue({
            afterClosed: jest.fn().mockReturnValue(of(true)),
        }),
    };

    const mockPaxPermissionsService = {
        getMostPermissiveRoleAvailable: jest.fn(),
    };

    const mockPaxOverviewParamsService = {
        getIsPaxByTerminalParam: jest.fn(),
        getPeriodParam: jest.fn(),
        getIsMonthlyParam: jest.fn(),
    };

    const mockPaxOverviewService = {
        exportExcel: jest.fn(),
    };

    const mockParsingInProgressService = {
        openParsingInProgressDialog: jest.fn(),
    };

    beforeAll(() => {
        window.open = jest.fn();
    });

    afterAll(() => {
        jest.restoreAllMocks();
    });

    beforeEach(() => {
        TestBed.configureTestingModule({
            declarations: [PaxOverviewActionsComponent],
            schemas: [NO_ERRORS_SCHEMA],
            providers: [
                { provide: MatDialog, useValue: mockDialog },
                { provide: DatePipe, useValue: {} },
                { provide: PaxPermissionsService, useValue: mockPaxPermissionsService },
                { provide: PaxOverviewParamsService, useValue: mockPaxOverviewParamsService },
                { provide: PaxOverviewService, useValue: mockPaxOverviewService },
                { provide: ParsingInProgressService, useValue: mockParsingInProgressService },
            ],
        });

        const fixture = TestBed.createComponent(PaxOverviewActionsComponent);
        component = fixture.componentInstance;

        component.configuration = {
            subregions: [{ id: 1 }],
            countries: [{ id: 2 }],
            companies: [{ id: 3 }],
        } as any;

        component.paxDataType = 'mock-pax-data-type';
        component.period = {} as any;
        component.granularity = 'mock-granularity';
    });

    it('should initialize correctly', () => {
        mockPaxPermissionsService.getMostPermissiveRoleAvailable.mockReturnValue({
            value: USER_ROLE_TYPES.PAX_CONTRIBUTOR,
        });

        mockPaxOverviewParamsService.getIsPaxByTerminalParam.mockReturnValue(true);

        component.ngOnInit();

        expect(component.isPaxByTerminal).toBe(true);
        expect(component.hasUploadAccess).toBe(true);
        expect(mockPaxOverviewParamsService.getIsPaxByTerminalParam).toHaveBeenCalledWith('mock-pax-data-type');
        expect(mockPaxPermissionsService.getMostPermissiveRoleAvailable).toHaveBeenCalled();
    });

    it('should determine if upload is displayed for valid roles', () => {
        mockPaxPermissionsService.getMostPermissiveRoleAvailable.mockReturnValue({
            value: USER_ROLE_TYPES.PAX_SUPERVISOR,
        });

        const result = component.isUploadDisplayed();

        expect(result).toBe(true);
        expect(mockPaxPermissionsService.getMostPermissiveRoleAvailable).toHaveBeenCalled();
    });

    it('should return false for invalid upload role', () => {
        mockPaxPermissionsService.getMostPermissiveRoleAvailable.mockReturnValue({
            value: 'INVALID_ROLE',
        });

        const result = component.isUploadDisplayed();

        expect(result).toBe(false);
        expect(mockPaxPermissionsService.getMostPermissiveRoleAvailable).toHaveBeenCalled();
    });

    it('should open upload dialog and emit grid refresh', () => {
        const emitSpy = jest.spyOn(component.onGridRefresh, 'emit');

        component.openUploadDialog();

        expect(mockDialog.open).toHaveBeenCalled();
        expect(emitSpy).toHaveBeenCalledWith();
    });

    it('should handle upload dialog close without emitting', () => {
        mockDialog.open.mockReturnValueOnce({
            afterClosed: jest.fn().mockReturnValue(of(false)),
        });

        const emitSpy = jest.spyOn(component.onGridRefresh, 'emit');

        component.openUploadDialog();

        expect(mockDialog.open).toHaveBeenCalled();
        expect(emitSpy).not.toHaveBeenCalled();
    });

    it('should export Excel and save the file', () => {
        const saveAs = fileSaver.saveAs;
        mockParsingInProgressService.openParsingInProgressDialog.mockReturnValue({
            close: jest.fn(),
        });

        mockPaxOverviewService.exportExcel.mockReturnValue(
            of({
                body: new Blob(),
                headers: { get: jest.fn().mockReturnValue('mock-file.xlsx') },
            })
        );

        component.exportExcel(true);

        expect(mockParsingInProgressService.openParsingInProgressDialog).toHaveBeenCalled();
        expect(mockPaxOverviewService.exportExcel).toHaveBeenCalledWith({
            isMainShop: true,
            subregionIds: [1],
            countryIds: [2],
            companyIds: [3],
            period: undefined,
            isTerminalShop: true,
            isMonthly: undefined,
        });
        expect(saveAs).toHaveBeenCalledWith(expect.any(Blob), 'mock-file.xlsx');
    });

    it('should handle error during export Excel gracefully', () => {
        const parsingDialogCloseSpy = jest.spyOn(mockParsingInProgressService.openParsingInProgressDialog(), 'close');
        mockPaxOverviewService.exportExcel.mockReturnValue(throwError(() => new Error('Export failed')));

        expect(() => component.exportExcel(true)).not.toThrow();
        expect(mockPaxOverviewService.exportExcel).toHaveBeenCalled();
        expect(parsingDialogCloseSpy).toHaveBeenCalled();
    });

    it('should display parsing in progress dialog', () => {
        component.displayParsingInProgressDialog();

        expect(mockParsingInProgressService.openParsingInProgressDialog).toHaveBeenCalled();
    });
});
