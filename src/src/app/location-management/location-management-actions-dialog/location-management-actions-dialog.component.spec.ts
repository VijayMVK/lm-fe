import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LocationManagementActionsDialogComponent } from './location-management-actions-dialog.component';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { LOCATION_ACTIONS } from '../utils/location-management-general.constants';
import { FormsModule } from '@angular/forms';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { MatInputModule } from '@angular/material/input';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';

describe('LocationManagementActionsDialogComponent', () => {
    let component: LocationManagementActionsDialogComponent;
    let fixture: ComponentFixture<LocationManagementActionsDialogComponent>;
    let mockDialogRef: any;

    beforeEach(async () => {
        mockDialogRef = {
            close: jest.fn()
        };

        await TestBed.configureTestingModule({
            imports: [FormsModule, MatDialogModule, MatInputModule, NoopAnimationsModule],
            declarations: [LocationManagementActionsDialogComponent],
            providers: [
                { provide: MatDialogRef, useValue: mockDialogRef },
                { provide: MAT_DIALOG_DATA, useValue: { actionType: LOCATION_ACTIONS.RETURN } }
            ],
            schemas: [NO_ERRORS_SCHEMA]
        }).compileComponents();

        fixture = TestBed.createComponent(LocationManagementActionsDialogComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should initialize with provided actionType', () => {
        expect(component.actionType).toBe(LOCATION_ACTIONS.RETURN);
    });

    it('getActionName should return correct action names', () => {
        expect(component.getActionName(LOCATION_ACTIONS.RETURN)).toBe('return');
        expect(component.getActionName(LOCATION_ACTIONS.REJECT)).toBe('rejection');
        expect(component.getActionName('UNKNOWN')).toBeUndefined();
    });

    it('confirm should close dialog with reason', () => {
        component.reason = 'Test reason';
        component.confirm();
        expect(mockDialogRef.close).toHaveBeenCalledWith('Test reason');
    });

    it('clear should close dialog without any value', () => {
        component.clear();
        expect(mockDialogRef.close).toHaveBeenCalledWith();
    });

    it('isSubmitDisabled should return true if reason is empty', () => {
        component.reason = '';
        expect(component.isSubmitDisabled()).toBe(true);
        component.reason = '   ';
        expect(component.isSubmitDisabled()).toBe(true);
    });

    it('isSubmitDisabled should return false if reason is valid', () => {
        component.reason = 'Valid reason';
        expect(component.isSubmitDisabled()).toBe(false);
    });
});
