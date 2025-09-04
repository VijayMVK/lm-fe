import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DiscardChangesDialogComponent } from './discard-changes-dialog.component';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { NO_ERRORS_SCHEMA } from '@angular/core';

describe('DiscardChangesDialogComponent (Jest)', () => {
    let component: DiscardChangesDialogComponent;
    let fixture: ComponentFixture<DiscardChangesDialogComponent>;
    let mockDialogRef: { close: jest.Mock };

    beforeEach(async () => {
        mockDialogRef = { close: jest.fn() };

        await TestBed.configureTestingModule({
            declarations: [DiscardChangesDialogComponent],
            providers: [
                { provide: MatDialogRef, useValue: mockDialogRef },
                { provide: MAT_DIALOG_DATA, useValue: {} }
            ],
            schemas: [NO_ERRORS_SCHEMA]
        }).compileComponents();
    });

    beforeEach(() => {
        fixture = TestBed.createComponent(DiscardChangesDialogComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create the component', () => {
        expect(component).toBeTruthy();
    });

    it('should close the dialog with true', () => {
        component.closeDialog(true);
        expect(mockDialogRef.close).toHaveBeenCalledWith(true);
    });

    it('should close the dialog with false', () => {
        component.closeDialog(false);
        expect(mockDialogRef.close).toHaveBeenCalledWith(false);
    });
});
