import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { RightPanelLockDialogComponent } from './right-panel-lock-dialog.component';
import { MatButtonModule } from '@angular/material/button';
import { FaIconLibrary, FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { faCheck } from '@fortawesome/free-solid-svg-icons';
import { NO_ERRORS_SCHEMA } from '@angular/core';

describe('RightPanelLockDialogComponent', () => {
    let component: RightPanelLockDialogComponent;
    let fixture: ComponentFixture<RightPanelLockDialogComponent>;
    let mockDialogRef: jest.Mocked<MatDialogRef<RightPanelLockDialogComponent>>;
    let mockData: any;

    beforeEach(async () => {
        mockDialogRef = {
            close: jest.fn(),
        } as unknown as jest.Mocked<MatDialogRef<RightPanelLockDialogComponent>>;

        mockData = { message: 'Test message' };

        await TestBed.configureTestingModule({
            imports: [MatDialogModule, MatButtonModule, FontAwesomeModule],
            declarations: [RightPanelLockDialogComponent],
            schemas: [NO_ERRORS_SCHEMA],
            providers: [
                { provide: MatDialogRef, useValue: mockDialogRef },
                { provide: MAT_DIALOG_DATA, useValue: mockData }
            ]
        }).compileComponents();
        const library = TestBed.inject(FaIconLibrary);
        library.addIcons(faCheck);
    });

    beforeEach(() => {
        fixture = TestBed.createComponent(RightPanelLockDialogComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create the component', () => {
        expect(component).toBeTruthy();
    });

    it('should initialize message from data', () => {
        expect(component.message).toBe('Test message');
    });

    it('should close the dialog when close method is called', () => {
        component.close();
        expect(mockDialogRef.close).toHaveBeenCalled();
    });
});
