import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LocationLayoutDetailsComponent } from './location-layout-details.component';
import { FormsModule } from '@angular/forms';
import { AlertService } from 'app/location-management/utils/services/alert.service';
import { LocationLayoutEditViewService } from '../location-layout-edit-view.service';
import { LocationLayoutPermissionsService } from 'app/location-management/utils/location-layout-permissions.service';
import { LocationLayoutEditViewDataService } from '../location-layout-edit-view-data.service';
import { IsArchiveVersionsNodeSelectedPipe } from 'app/location-management/utils/view-pipes/is-archive-versions-node-selected.pipe';
import { of, throwError } from 'rxjs';
import { LocationLayoutModule } from '../../../location-layout/location-layout.module';

describe('LocationLayoutDetailsComponent', () => {
    let component: LocationLayoutDetailsComponent;
    let fixture: ComponentFixture<LocationLayoutDetailsComponent>;
    let alertService: jest.Mocked<AlertService>;
    let locationLayoutEditViewService: jest.Mocked<LocationLayoutEditViewService>;
    let locationLayoutPermissionsService: jest.Mocked<LocationLayoutPermissionsService>;
    let locationLayoutEditViewDataService: jest.Mocked<LocationLayoutEditViewDataService>;
    let isArchiveVersionsNodeSelectedPipe: jest.Mocked<IsArchiveVersionsNodeSelectedPipe>;

    beforeEach(async () => {
        const alertServiceMock = {
            success: jest.fn(),
            error: jest.fn()
        };

        const locationLayoutEditViewServiceMock = {
            updateLocationLayout: jest.fn()
        };

        const locationLayoutPermissionsServiceMock = {
            isGuestAtMost: jest.fn()
        };

        const locationLayoutEditViewDataServiceMock = {
            setVersionsTreeRefresh: jest.fn()
        };

        const isArchiveVersionsNodeSelectedPipeMock = {
            transform: jest.fn()
        };

        await TestBed.configureTestingModule({
            imports: [LocationLayoutModule, FormsModule],
            providers: [
                { provide: AlertService, useValue: alertServiceMock },
                { provide: LocationLayoutEditViewService, useValue: locationLayoutEditViewServiceMock },
                { provide: LocationLayoutPermissionsService, useValue: locationLayoutPermissionsServiceMock },
                { provide: LocationLayoutEditViewDataService, useValue: locationLayoutEditViewDataServiceMock },
                { provide: IsArchiveVersionsNodeSelectedPipe, useValue: isArchiveVersionsNodeSelectedPipeMock }
            ]
        }).compileComponents();

        fixture = TestBed.createComponent(LocationLayoutDetailsComponent);
        component = fixture.componentInstance;
        alertService = TestBed.inject(AlertService) as jest.Mocked<AlertService>;
        locationLayoutEditViewService = TestBed.inject(LocationLayoutEditViewService) as jest.Mocked<LocationLayoutEditViewService>;
        locationLayoutPermissionsService = TestBed.inject(LocationLayoutPermissionsService) as jest.Mocked<LocationLayoutPermissionsService>;
        locationLayoutEditViewDataService = TestBed.inject(LocationLayoutEditViewDataService) as jest.Mocked<LocationLayoutEditViewDataService>;
        isArchiveVersionsNodeSelectedPipe = TestBed.inject(IsArchiveVersionsNodeSelectedPipe) as jest.Mocked<IsArchiveVersionsNodeSelectedPipe>;
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should update layout successfully', () => {
        const mockLayoutDetails = { id: 1, name: 'Layout 1' } as any;
        component.layoutDetails = mockLayoutDetails;
        locationLayoutEditViewService.updateLocationLayout.mockReturnValue(of({ body: mockLayoutDetails } as any));

        component.updateLocationLayout();

        expect(locationLayoutEditViewService.updateLocationLayout).toHaveBeenCalledWith(mockLayoutDetails);
        expect(alertService.success).toHaveBeenCalledWith('The layout has been successfully updated!', null, null);
    });

    it('should handle error when updating layout', () => {
        const mockLayoutDetails = { id: 1, name: 'Layout 1' } as any;
        const mockError = { error: { message: 'Error updating layout' } };
        component.layoutDetails = mockLayoutDetails;
        locationLayoutEditViewService.updateLocationLayout.mockReturnValue(throwError(() => mockError));

        component.updateLocationLayout();

        expect(alertService.error).toHaveBeenCalledWith('Error updating layout', null, null);
    });

    it('should determine if save button is visible', () => {
        component.layoutDetails = { id: 1, name: 'Layout 1' } as any;
        component.isPageInEditMode = true;
        isArchiveVersionsNodeSelectedPipe.transform.mockReturnValue(false);
        jest.spyOn(component, 'isLayoutArchived').mockReturnValue(false);
        locationLayoutPermissionsService.isGuestAtMost.mockReturnValue(false);

        expect(component.isSaveVisible()).toBe(true);
    });

    it('should close layout details', () => {
        jest.spyOn(component.onLayoutDetailsClose, 'next');
        component.closeLayoutDetails();
        expect(component.onLayoutDetailsClose.next).toHaveBeenCalled();
    });

    it('should determine if layout is unarchived', () => {
        component.layoutDetails = { id: 1, name: 'Layout 1' } as any;
        expect(component.isLayoutArchived()).toBe(false);
    });

    it('should call onSuccess when layout is updated successfully', () => {
        const mockLayoutDetails = { id: 1, name: 'Layout 1' } as any;
        component.layoutDetails = mockLayoutDetails;
        locationLayoutEditViewService.updateLocationLayout.mockReturnValue(of({ body: mockLayoutDetails } as any));

        component.updateLocationLayout();
        expect(alertService.success).toHaveBeenCalledWith('The layout has been successfully updated!', null, null);
    });

    it('should call onError when layout update fails', () => {
        const mockLayoutDetails = { id: 1, name: 'Layout 1' } as any;
        const mockError = { error: { message: 'Error updating layout' } };
        component.layoutDetails = mockLayoutDetails;
        locationLayoutEditViewService.updateLocationLayout.mockReturnValue(throwError(() => mockError));

        component.updateLocationLayout();
        expect(alertService.error).toHaveBeenCalledWith('Error updating layout', null, null);
    });

    it('should check if user is at most a guest', () => {
        locationLayoutPermissionsService.isGuestAtMost.mockReturnValue(true);
        expect(component.isGuestAtMost()).toBe(true);

        locationLayoutPermissionsService.isGuestAtMost.mockReturnValue(false);
        expect(component.isGuestAtMost()).toBe(false);
    });

    it('should call setVersionsTreeRefresh on successful layout update', () => {
        const mockLayoutDetails = { id: 1, name: 'Layout 1' } as any;
        component.layoutDetails = mockLayoutDetails;
        locationLayoutEditViewService.updateLocationLayout.mockReturnValue(of({ body: mockLayoutDetails } as any));

        component.updateLocationLayout();
        expect(locationLayoutEditViewDataService.setVersionsTreeRefresh).toHaveBeenCalled();
    });
});