import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { HttpErrorResponse } from '@angular/common/http';
import { of, throwError } from 'rxjs';
import { EndDateDialogComponent } from './end-date-dialog.component';
import { LocationLayoutEditViewService } from '../../location-layout-edit-view.service';
import { LocationLayoutEditViewDataService } from '../../location-layout-edit-view-data.service';
import { AlertService } from 'app/location-management/utils/services/alert.service';
import { ILayoutVersion } from 'app/location-management/models/layouts-versions.model';
import { ILocationDetails } from 'app/location-management/models/location-details.model';

describe('EndDateDialogComponent', () => {
    let component: EndDateDialogComponent;
    let fixture: ComponentFixture<EndDateDialogComponent>;

    const mockLocationLayoutEditViewService = {
        saveLocationLayout: jest.fn()
    };

    const mockLocationLayoutEditViewDataService = {
        setVersionsTreeRefresh: jest.fn()
    };

    const mockAlertService = {
        success: jest.fn(),
        error: jest.fn()
    };

    const dialogRefMock = {
        close: jest.fn()
    };

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            declarations: [EndDateDialogComponent],
            providers: [
                { provide: MatDialogRef, useValue: dialogRefMock },
                { provide: MAT_DIALOG_DATA, useValue: { layout: { versionName: 'Test Layout', startDate: '2023-01-01' } as unknown as ILayoutVersion, locationDetails: { id: 1 } as ILocationDetails } },
                { provide: LocationLayoutEditViewService, useValue: mockLocationLayoutEditViewService },
                { provide: LocationLayoutEditViewDataService, useValue: mockLocationLayoutEditViewDataService },
                { provide: AlertService, useValue: mockAlertService }
            ]
        }).compileComponents();

        fixture = TestBed.createComponent(EndDateDialogComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should initialize minDate correctly', () => {
        expect(component.minDate).toBeInstanceOf(Date);
    });

    it('should save layout and call success method on success', () => {
        mockLocationLayoutEditViewService.saveLocationLayout.mockReturnValue(of({}));
        component.endDate = new Date();
        component.save();
        expect(mockLocationLayoutEditViewService.saveLocationLayout).toHaveBeenCalledWith(
            { versionName: 'Test Layout', startDate: '2023-01-01', endDate: component.endDate } as unknown as ILayoutVersion,
            { locationId: 1 }
        );
        expect(mockLocationLayoutEditViewDataService.setVersionsTreeRefresh).toHaveBeenCalled();
        expect(mockAlertService.success).toHaveBeenCalledWith('Layout Test Layout end date was successfully updated!', null, null);
        expect(dialogRefMock.close).toHaveBeenCalled();
    });

    it('should handle error correctly', () => {
        const errorResponse = new HttpErrorResponse({ error: { message: 'Error occurred' } });
        mockLocationLayoutEditViewService.saveLocationLayout.mockReturnValue(throwError(() => errorResponse));
        component.endDate = new Date();
        component.save();
        expect(mockAlertService.error).toHaveBeenCalledWith('Error occurred', null, null);
    });

    it('should call alertService.success with the correct message in onSuccess', () => {
        component.onSuccess();
        expect(mockAlertService.success).toHaveBeenCalledWith('Layout Test Layout end date was successfully updated!', null, null);
    });

    it('should call alertService.error with the correct message in onError when message is provided', () => {
        const errorMessage = 'Custom error message';
        component.onError(errorMessage);
        expect(mockAlertService.error).toHaveBeenCalledWith(errorMessage, null, null);
    });

    it('should call alertService.error with a default message in onError when message is not provided', () => {
        component.onError();
        expect(mockAlertService.error).toHaveBeenCalledWith('Layout Test Layout end date was not successfully updated!', null, null);
    });

    it('should call close on dialogRef close', () => {
        component.close();
        expect(dialogRefMock.close).toHaveBeenCalled();
    });
});