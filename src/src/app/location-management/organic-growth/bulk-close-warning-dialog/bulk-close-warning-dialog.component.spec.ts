import { TestBed } from '@angular/core/testing';
import { BulkCloseWarningDialogComponent } from './bulk-close-warning-dialog.component';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { FaIconLibrary, FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { faBan, faCheck } from '@fortawesome/free-solid-svg-icons';

describe('BulkCloseWarningDialogComponent', () => {
    let component: BulkCloseWarningDialogComponent;
    let dialogRef: jest.Mocked<MatDialogRef<BulkCloseWarningDialogComponent>>;

    beforeEach(() => {
        dialogRef = {
            close: jest.fn(),
        } as unknown as jest.Mocked<MatDialogRef<BulkCloseWarningDialogComponent>>;

        TestBed.configureTestingModule({
            schemas: [NO_ERRORS_SCHEMA],
            imports: [MatDialogModule, FontAwesomeModule],
            declarations: [BulkCloseWarningDialogComponent],
            providers: [{ provide: MatDialogRef, useValue: dialogRef }],
        });
        const library = TestBed.inject(FaIconLibrary);
        library.addIcons(faBan);
        library.addIcons(faCheck);
        component = TestBed.createComponent(BulkCloseWarningDialogComponent).componentInstance;
    });

    it('should create the component', () => {
        expect(component).toBeTruthy();
    });

    it('should call dialogRef.close with true when closeDialog is called with true', () => {
        component.closeDialog(true);
        expect(dialogRef.close).toHaveBeenCalledWith(true);
    });

    it('should call dialogRef.close with false when closeDialog is called with false', () => {
        component.closeDialog(false);
        expect(dialogRef.close).toHaveBeenCalledWith(false);
    });

    it('should call dialogRef.close with undefined when closeDialog is called without arguments', () => {
        component.closeDialog(undefined);
        expect(dialogRef.close).toHaveBeenCalledWith(undefined);
    });
});
