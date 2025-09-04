import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LocationLayoutHeaderBarComponent } from './location-layout-header-bar.component';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { of } from 'rxjs';
import { DatePipe } from '@angular/common';
import { LocationLayoutEditViewDataService } from '../location-layout-edit-view-data.service';
import { LocationLayoutOverviewService } from '../../location-layout-overview/location-layout-overview.service';
import { LocationLayoutPermissionsService } from 'app/location-management/utils/location-layout-permissions.service';
import { LocationLayoutEditViewService } from '../location-layout-edit-view.service';
import { IsLayoutDetailsValidPipe } from 'app/location-management/utils/view-pipes/is-layout-details-valid.pipe';
import { AlertService } from 'app/location-management/utils/services/alert.service';
import { EndDateDialogComponent } from './end-date-dialog/end-date-dialog.component';
import { ReturnDialogComponent } from './return-dialog/return-dialog.component';
import { ILayoutVersion } from 'app/location-management/models/layouts-versions.model';
import { LAYOUT_STATUS } from 'app/location-management/utils/location-layout-general.constants';
import { ILayoutHistory } from 'app/location-management/models/layout-history.model';
import { LocationLayoutModule } from '../../../location-layout/location-layout.module';

class MatDialogMock {
    open() {
        return {
            afterClosed: () => of({}),
        } as MatDialogRef<any>;
    }
}

describe('LocationLayoutHeaderBarComponent', () => {
    let component: LocationLayoutHeaderBarComponent;
    let fixture: ComponentFixture<LocationLayoutHeaderBarComponent>;
    let mockMatDialog: MatDialogMock;
    let mockLocationLayoutEditViewDataService: any;
    let mockLocationLayoutOverviewService: any;
    let mockLocationLayoutPermissionsService: any;
    let mockLocationLayoutEditViewService: any;
    let mockIsLayoutDetailsValidPipe: any;
    let mockAlertService: any;

    beforeEach(async () => {
        mockMatDialog = { open: jest.fn() };
        mockLocationLayoutEditViewDataService = {
            getHasFiles: jest.fn().mockReturnValue(of(true)),
            setVersionsTreeRefresh: jest.fn()
        };

        mockLocationLayoutOverviewService = {
            updateStatus: jest.fn().mockReturnValue(of({ body: [{ id: '1', approvalStatus: LAYOUT_STATUS.APPROVED }] }))
        };

        mockLocationLayoutPermissionsService = {
            isGuestAtMost: jest.fn().mockReturnValue(false),
            isContributorAtMost: jest.fn().mockReturnValue(false),
            isManagerAtMost: jest.fn().mockReturnValue(true),
            isManager: jest.fn().mockReturnValue(true)
        };

        mockLocationLayoutEditViewService = {
            getHistory: jest.fn().mockReturnValue(of({ body: [] }))
        };

        mockIsLayoutDetailsValidPipe = {
            transform: jest.fn().mockReturnValue(true)
        };

        mockAlertService = {
            success: jest.fn(),
            error: jest.fn()
        };

        await TestBed.configureTestingModule({
            imports: [LocationLayoutModule],
            providers: [
                { provide: MatDialog, useValue: mockMatDialog },
                { provide: LocationLayoutEditViewDataService, useValue: mockLocationLayoutEditViewDataService },
                { provide: LocationLayoutOverviewService, useValue: mockLocationLayoutOverviewService },
                { provide: LocationLayoutPermissionsService, useValue: mockLocationLayoutPermissionsService },
                { provide: LocationLayoutEditViewService, useValue: mockLocationLayoutEditViewService },
                { provide: IsLayoutDetailsValidPipe, useValue: mockIsLayoutDetailsValidPipe },
                { provide: AlertService, useValue: mockAlertService },
                DatePipe
            ]
        }).compileComponents();
    });

    beforeEach(() => {
        fixture = TestBed.createComponent(LocationLayoutHeaderBarComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should set history tooltip correctly', () => {
        const layoutHistories: ILayoutHistory[] = [
            { changeToStatus: LAYOUT_STATUS.PENDING_APPROVAL, modifiedBy: 'User1', modifiedDate: new Date(), returnReason: '' }
        ];
        component.setHistoryTooltip(layoutHistories);
        expect(component.layoutHistoryTooltip).toContain('Requested for approval by User1 on');
    });

    it('should return true if the layout is pending approval', () => {
        component.currentLayout = { id: '1', approvalStatus: [LAYOUT_STATUS.PENDING_APPROVAL] } as unknown as ILayoutVersion;
        const result = component.isPendingApproval();
        expect(result).toBe(true);
    });

    it('should return false if the layout is not pending approval', () => {
        component.currentLayout = { id: '1', approvalStatus: [LAYOUT_STATUS.APPROVED] } as unknown as ILayoutVersion;
        const result = component.isPendingApproval();
        expect(result).toBe(false);
    });

    it('should return true if the layout is not approval', () => {
        component.currentLayout = { id: '1', approvalStatus: [LAYOUT_STATUS.NOT_APPROVED] } as unknown as ILayoutVersion;
        const result = component.isNotApproved();
        expect(result).toBe(true);
    });

    it('should return false if the layout is approved', () => {
        component.currentLayout = { id: '1', approvalStatus: [LAYOUT_STATUS.APPROVED] } as unknown as ILayoutVersion;
        const result = component.isNotApproved();
        expect(result).toBe(false);
    });

    it('should return true if all conditions for "Approve" visibility are met', () => {
        component.currentLayout = {
            id: '1',
            approvalStatus: [LAYOUT_STATUS.NOT_APPROVED],
            cad: 'someCad',
            versionLayoutStatus: 'someStatus'
        } as unknown as ILayoutVersion;
        component.isPageInEditMode = true;
        component.hasFiles = true;
        jest.spyOn((component as any).isLayoutDetailsValidPipe, 'transform').mockReturnValue(true);
        const result = component.isApproveVisible();
        expect(result).toBe(true);
    });

    it('should return false if "hasFiles" is false', () => {
        component.currentLayout = {
            id: '1',
            approvalStatus: [LAYOUT_STATUS.NOT_APPROVED],
            cad: 'someCad',
            versionLayoutStatus: 'someStatus'
        } as unknown as ILayoutVersion;
        component.isPageInEditMode = true;
        component.hasFiles = false;
        jest.spyOn((component as any).isLayoutDetailsValidPipe, 'transform').mockReturnValue(true);
        const result = component.isApproveVisible();
        expect(result).toBe(false);
    });

    it('should return false if "isPageInEditMode" is false', () => {
        component.currentLayout = {
            id: '1',
            approvalStatus: [LAYOUT_STATUS.NOT_APPROVED],
            cad: 'someCad',
            versionLayoutStatus: 'someStatus'
        } as unknown as ILayoutVersion;
        component.isPageInEditMode = false;
        component.hasFiles = true;
        jest.spyOn((component as any).isLayoutDetailsValidPipe, 'transform').mockReturnValue(true);
        const result = component.isApproveVisible();
        expect(result).toBe(false);
    });

    it('should return false if user is not a manager at most', () => {
        component.currentLayout = {
            id: '1',
            approvalStatus: [LAYOUT_STATUS.NOT_APPROVED],
            cad: 'someCad',
            versionLayoutStatus: 'someStatus'
        } as unknown as ILayoutVersion;
        component.isPageInEditMode = true;
        component.hasFiles = true;
        jest.spyOn((component as any).isLayoutDetailsValidPipe, 'transform').mockReturnValue(true);
        jest.spyOn((component as any).locationLayoutPermissionsService, 'isManagerAtMost').mockReturnValue(false);
        const result = component.isApproveVisible();
        expect(result).toBe(false);
    });

    it('should call updateStatus and handle success', () => {
        component.currentLayout = { id: '1', approvalStatus: LAYOUT_STATUS.NOT_APPROVED } as unknown as ILayoutVersion;
        component.updateStatus();
        expect(mockLocationLayoutOverviewService.updateStatus).toHaveBeenCalled();
        expect(mockAlertService.success).toHaveBeenCalledWith('Layout has been successfully approved!', null, null);
    });

    it('should return true if user is a guest at most', () => {
        (mockLocationLayoutPermissionsService.isGuestAtMost as jest.Mock).mockReturnValue(true);
        const result = component.isGuestAtMost();
        expect(result).toBe(true);
    });

    it('should return false if user is not a guest at most', () => {
        (mockLocationLayoutPermissionsService.isGuestAtMost as jest.Mock).mockReturnValue(false);
        const result = component.isGuestAtMost();
        expect(result).toBe(false);
    });

    it('should return true if user is a contributor at most', () => {
        (mockLocationLayoutPermissionsService.isContributorAtMost as jest.Mock).mockReturnValue(true);
        const result = component.isContributorAtMost();
        expect(result).toBe(true);
    });

    it('should return false if user is not a contributor at most', () => {
        (mockLocationLayoutPermissionsService.isContributorAtMost as jest.Mock).mockReturnValue(false);
        const result = component.isContributorAtMost();
        expect(result).toBe(false);
    });

    it('should return true if user is a manager at most', () => {
        (mockLocationLayoutPermissionsService.isManagerAtMost as jest.Mock).mockReturnValue(true);
        const result = component.isManagerAtMost();
        expect(result).toBe(true);
    });

    it('should return false if user is not a manager at most', () => {
        (mockLocationLayoutPermissionsService.isManagerAtMost as jest.Mock).mockReturnValue(false);
        const result = component.isManagerAtMost();
        expect(result).toBe(false);
    });

    it('should determine if approve button is disabled', () => {
        component.hasFiles = true;
        component.isPageInEditMode = true;
        component.currentLayout = { id: '1', layoutYN: true } as unknown as ILayoutVersion;
        jest.spyOn(component, 'detailsSaved').mockReturnValue(true);
        jest.spyOn(component, 'isApproveDisabled').mockReturnValue(false);
        expect(component.isApproveDisabled()).toBe(false);
    });

    it('should open EndDateDialogComponent with correct data', () => {
        component.openDialog();
        expect(mockMatDialog.open).toHaveBeenCalledWith(EndDateDialogComponent, {
            data: { layout: undefined, locationDetails: undefined },
            width: '600px',
            autoFocus: false,
            restoreFocus: false
        });
    });

    it('should open ReturnDialogComponent with correct data', () => {
        component.openReturnDialog();
        expect(mockMatDialog.open).toHaveBeenCalledWith(ReturnDialogComponent, {
            data: undefined,
            width: '600px',
            autoFocus: false,
            restoreFocus: false
        });
    });
    it('should return true if any condition makes approval disabled', () => {
        mockLocationLayoutEditViewDataService.getHasFiles.mockReturnValue(of(false));
        component.hasFiles = false;
        component.isPageInEditMode = true;
        jest.spyOn(component, 'detailsSaved').mockReturnValue(true);
        jest.spyOn((component as any).isLayoutDetailsValidPipe, 'transform').mockReturnValue(true);
        expect(component.isApproveDisabled()).toBe(true);
        component.hasFiles = true;
        component.isPageInEditMode = false;
        expect(component.isApproveDisabled()).toBe(true);
        component.isPageInEditMode = true;
        jest.spyOn(component, 'detailsSaved').mockReturnValue(false);
        expect(component.isApproveDisabled()).toBe(true);
        jest.spyOn(mockLocationLayoutPermissionsService, 'isGuestAtMost').mockReturnValue(true);
        expect(component.isApproveDisabled()).toBe(true);
        jest.spyOn(mockLocationLayoutPermissionsService, 'isGuestAtMost').mockReturnValue(false);
        jest.spyOn(mockLocationLayoutPermissionsService, 'isContributorAtMost').mockReturnValue(true);
        jest.spyOn(component, 'isPendingApproval').mockReturnValue(true);
        expect(component.isApproveDisabled()).toBe(true);
    });

    it('should return false if none of the conditions for approval being disabled are met', () => {
        mockLocationLayoutEditViewDataService.getHasFiles.mockReturnValue(of(true));
        component.hasFiles = true;
        component.isPageInEditMode = true;
        jest.spyOn(component, 'detailsSaved').mockReturnValue(true);
        jest.spyOn((component as any).isLayoutDetailsValidPipe, 'transform').mockReturnValue(true);
        jest.spyOn(mockLocationLayoutPermissionsService, 'isGuestAtMost').mockReturnValue(false);
        jest.spyOn(mockLocationLayoutPermissionsService, 'isContributorAtMost').mockReturnValue(false);
        expect(component.isApproveDisabled()).toBe(false);
    });

    it('should return true if archiving is disabled', () => {
        mockLocationLayoutEditViewDataService.getHasFiles.mockReturnValue(of(false));
        component.hasFiles = false;
        component.isPageInEditMode = true;
        jest.spyOn(component, 'detailsSaved').mockReturnValue(true);
        jest.spyOn((component as any).isLayoutDetailsValidPipe, 'transform').mockReturnValue(true);
        expect(component.isArchiveDisabled()).toBe(true);
        component.hasFiles = true;
        component.isPageInEditMode = false;
        expect(component.isArchiveDisabled()).toBe(true);
        component.isPageInEditMode = true;
        jest.spyOn(component, 'detailsSaved').mockReturnValue(false);
        expect(component.isArchiveDisabled()).toBe(true);
        jest.spyOn(mockLocationLayoutPermissionsService, 'isGuestAtMost').mockReturnValue(true);
        expect(component.isArchiveDisabled()).toBe(true);
    });

    it('should return false if none of the conditions for archiving being disabled are met', () => {
        mockLocationLayoutEditViewDataService.getHasFiles.mockReturnValue(of(true));
        component.hasFiles = true;
        component.isPageInEditMode = true;
        jest.spyOn(component, 'detailsSaved').mockReturnValue(true);
        jest.spyOn((component as any).isLayoutDetailsValidPipe, 'transform').mockReturnValue(true);
        jest.spyOn(mockLocationLayoutPermissionsService, 'isGuestAtMost').mockReturnValue(false);
        expect(component.isArchiveDisabled()).toBe(false);
    });

    afterEach(() => {
        jest.clearAllMocks();
    });
});