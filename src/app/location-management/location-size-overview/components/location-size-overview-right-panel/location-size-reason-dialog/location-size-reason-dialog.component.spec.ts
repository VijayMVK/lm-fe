import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { LocationSizeReasonDialogComponent } from './location-size-reason-dialog.component';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { FaIconLibrary, FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { faBan, faSave, faWarning } from '@fortawesome/free-solid-svg-icons';
import { MatIconModule } from '@angular/material/icon';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { ILocationSizeReasonData } from 'app/location-management/utils/location-sqm-info.model';
import { LocationSizeOverviewService } from 'app/location-management/location-size-overview/location-size-overview.service';
import { of } from 'rxjs';
import { MinEffectiveDateCalendarPipe } from 'app/location-management/utils/location-size-pipes/min-effective-date-calendar.pipe';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { HttpResponse } from '@angular/common/http';

describe('LocationSizeReasonDialogComponent', () => {
    let component: LocationSizeReasonDialogComponent;
    let fixture: ComponentFixture<LocationSizeReasonDialogComponent>;
    let mockDialogRef: jest.Mocked<MatDialogRef<LocationSizeReasonDialogComponent>>;
    let locationSizeOverviewService: jest.Mocked<LocationSizeOverviewService>;
    let mockData: any;

    beforeEach(async () => {
        locationSizeOverviewService = {
            getDataAccuracyStatus: jest.fn().mockReturnValue(of({
                dataAccuracyStatus: 'VERIFIED'
            })),
            getChangeReasons: jest.fn()
        } as unknown as jest.Mocked<LocationSizeOverviewService>;

        mockDialogRef = {
            close: jest.fn(),
        } as unknown as jest.Mocked<MatDialogRef<LocationSizeReasonDialogComponent>>;

        mockData = { message: 'Test message' };

        await TestBed.configureTestingModule({
            imports: [
                BrowserModule,
                MatDialogModule,
                MatFormFieldModule,
                MatInputModule,
                MatIconModule,
                MatAutocompleteModule,
                MatSelectModule,
                MatButtonModule,
                NoopAnimationsModule,
                FontAwesomeModule,
                ReactiveFormsModule
            ],
            schemas: [NO_ERRORS_SCHEMA],
            declarations: [LocationSizeReasonDialogComponent, MinEffectiveDateCalendarPipe],
            providers: [
                { provide: MatDialogRef, useValue: mockDialogRef },
                { provide: LocationSizeOverviewService, useValue: locationSizeOverviewService },
                { provide: MAT_DIALOG_DATA, useValue: mockData }
            ]
        }).compileComponents();
        const library = TestBed.inject(FaIconLibrary);
        library.addIcons(faBan, faSave, faWarning);
    });

    beforeEach(() => {
        fixture = TestBed.createComponent(LocationSizeReasonDialogComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create the component', () => {
        expect(component).toBeTruthy();
    });

    it('createForm should initialize form with validations', () => {
        component.data = {
            location: {
                locationOperationalSize: {
                    effectiveDate: '2020-02-02'
                }
            }
        };
        component.createForm();
        expect(component?.reasonForm?.controls?.reason?.validator?.length).toEqual(1);
        expect(component?.reasonForm?.controls?.effectiveDate?.validator?.length).toEqual(1);
        expect(component?.reasonForm?.controls?.locationSizeConfirmed?.validator?.length).toEqual(1);
        component.data = null;
        component.createForm();
        expect(component?.reasonForm?.controls?.reason?.validator?.length).toEqual(1);
        expect(component?.reasonForm?.controls?.effectiveDate?.validator?.length).toEqual(undefined);
        expect(component?.reasonForm?.controls?.locationSizeConfirmed?.validator?.length).toEqual(undefined);
    });

    it('should close the dialog with the provided reason', () => {
        const reason: ILocationSizeReasonData = <ILocationSizeReasonData>{};
        component.close(reason);
        expect(mockDialogRef.close).toHaveBeenCalledWith(reason);
    });

    it('should close the dialog without a reason when close is called with no argument', () => {
        component.close();
        expect(mockDialogRef.close).toHaveBeenCalledWith(undefined);
    });

    describe('getChangeReasons', () => {
        it('should call getChangeReasons with the correct parameters', () => {
            const event = { target: { value: 'Some reason' } } as unknown as KeyboardEvent;
            locationSizeOverviewService.getChangeReasons.mockReturnValue(of(new HttpResponse({ body: ['Reason 1', 'Reason 2'] })));
            component.getChangeReasons(event);
            expect(locationSizeOverviewService.getChangeReasons).toHaveBeenCalledWith({ query: 'Some reason' });
            expect(component.reasonsOptions).toEqual(['Reason 1', 'Reason 2']);
        });

        it('should handle empty input gracefully', () => {
            const event = { target: { value: '' } } as unknown as KeyboardEvent;
            locationSizeOverviewService.getChangeReasons.mockReturnValue(of(new HttpResponse({ body: [] })));
            component.getChangeReasons(event);
            expect(locationSizeOverviewService.getChangeReasons).toHaveBeenCalledWith({ query: '' });
            expect(component.reasonsOptions).toEqual([]);
        });
    });
    
    it('should close the dialog with the provided reason', () => {
        component.reasonForm.get('reason')?.setValue('Some reason');
        const reason = component.reasonForm.getRawValue();
        component.close(reason);
        expect(mockDialogRef.close).toHaveBeenCalledWith(reason);
    });

    it('should close the dialog without a reason when close is called with no argument', () => {
        component.close();
        expect(mockDialogRef.close).toHaveBeenCalledWith(undefined);
    });

    it('should disable the proceed button if the form is invalid', () => {
        component.reasonForm.get('reason')?.setValue(null);
        fixture.detectChanges();
        const proceedButton = fixture.nativeElement.querySelector('button.proceed-btn');
        expect(proceedButton.disabled).toBe(true);
    });

    it('should reset the form when the clear button is clicked', () => {
        component.reasonForm.get('reason')?.setValue('Some reason');
        component.clear('reason', new Event('click'));
        expect(component.reasonForm.get('reason')?.value).toBeNull();
    });

    it('should assign the recommended effictive date when the use recommended date button is clicked', () => {
        component.reasonForm.get('effectiveDate')?.setValue(null);
        component.data = {
            location: {
                locationOperationalSize: {
                    effectiveDate: '2020-02-02'
                }
            }
        };
        component.useRecommendedDate();
        expect(component.reasonForm.get('effectiveDate')?.value).toEqual(new Date('2020-02-02'));
    });

    it('should call locationSizeOverviewService.getDataAccuracyStatus with correct parameters', () => {
        const mockResponse = { dataAccuracyStatus: 'VERIFIED' };
        locationSizeOverviewService.getDataAccuracyStatus.mockReturnValue(of(mockResponse));
        component.data = {
            totalSqm: 1000,
            location: {
                locationOperationalSize: { totalOperationalSpace: 900 }
            },
            unmappedSpace: 20,
            unmappedSpaceReason: 'TOS_System_update',
        };
        component.getDataAccuracyStatus();
        expect(locationSizeOverviewService.getDataAccuracyStatus).toHaveBeenCalledWith({
            totalLocationSize: 1000,
            totalOperationalSpace: 900,
            unmappedSpace: 20,
            unmappedSpaceReason: 'TOS_System_update'
        });
        expect(component.dataAccuracyStatus).toBe('VERIFIED');
    });

    it('should handle empty response gracefully', () => {
        const mockResponse = { dataAccuracyStatus: undefined };
        locationSizeOverviewService.getDataAccuracyStatus.mockReturnValue(of(mockResponse));
        component.getDataAccuracyStatus();
        expect(component.dataAccuracyStatus).toBeUndefined();
    });
});
