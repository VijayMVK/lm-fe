import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReopenConfirmationDialogComponent } from './reopen-confirmation-dialog.component';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';

describe('ReopenConfirmationDialogComponent', () => {
    let component: ReopenConfirmationDialogComponent;
    let fixture: ComponentFixture<ReopenConfirmationDialogComponent>;
    let dialogRefMock: jest.Mocked<MatDialogRef<ReopenConfirmationDialogComponent>>;

    beforeEach(async () => {
        dialogRefMock = {
            close: jest.fn()
        } as unknown as jest.Mocked<MatDialogRef<ReopenConfirmationDialogComponent>>;

        await TestBed.configureTestingModule({
            declarations: [ReopenConfirmationDialogComponent],
            providers: [
                { provide: MatDialogRef, useValue: dialogRefMock },
                { provide: MAT_DIALOG_DATA, useValue: { sampleKey: 'sampleValue' } }
            ]
        }).compileComponents();

        fixture = TestBed.createComponent(ReopenConfirmationDialogComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create the component', () => {
        expect(component).toBeTruthy();
    });

    it('should have injected data available', () => {
        expect(component.data).toEqual({ sampleKey: 'sampleValue' });
    });

    it('should call dialogRef.close with confirmBackNavigation', () => {
        const confirmValue = true;
        component.closeDialog(confirmValue);
        expect(dialogRefMock.close).toHaveBeenCalledWith(confirmValue);
    });
});
