import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { LocationSizeIncludePaxDialogComponent } from './location-size-include-pax-dialog.component';
import { MatButtonModule } from '@angular/material/button';
import { FaIconLibrary, FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { faBan, faCheck } from '@fortawesome/free-solid-svg-icons';
import { NO_ERRORS_SCHEMA } from '@angular/core';

describe('LocationSizeIncludePaxDialogComponent', () => {
    let component: LocationSizeIncludePaxDialogComponent;
    let fixture: ComponentFixture<LocationSizeIncludePaxDialogComponent>;
    let dialogRef: MatDialogRef<LocationSizeIncludePaxDialogComponent>;

    beforeEach(() => {
        dialogRef = {
            close: jest.fn()
        } as unknown as MatDialogRef<LocationSizeIncludePaxDialogComponent>;

        TestBed.configureTestingModule({
            imports: [MatButtonModule, MatDialogModule, FontAwesomeModule],
            declarations: [LocationSizeIncludePaxDialogComponent],
            schemas: [NO_ERRORS_SCHEMA],
            providers: [
                { provide: MatDialogRef, useValue: dialogRef }
            ]
        }).compileComponents();
        const library = TestBed.inject(FaIconLibrary);
        library.addIcons(faBan, faCheck);

        fixture = TestBed.createComponent(LocationSizeIncludePaxDialogComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should call close method with no parameters', () => {
        component.close();
        expect(dialogRef.close).toHaveBeenCalledWith(undefined);
    });

    it('should call close method with includePax parameter', () => {
        const includePax = true;
        component.close(includePax);
        expect(dialogRef.close).toHaveBeenCalledWith(includePax);
    });
});
