import { TestBed, ComponentFixture } from '@angular/core/testing';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { SaveConfirmationDialogComponent } from './save-confirmation-dialog.component';
import { UnitConversionPipe } from 'app/location-management/utils/unit-conversion.pipe';
import { HelperService } from 'app/location-management/utils/services/helper.service';
import { ILocationSqmCategory } from 'app/location-management/utils/location-sqm-category.model';
import { LocationSizeDataMappingService } from '../location-size-data-mapping.service';
import { FaIconLibrary, FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { MatButtonModule } from '@angular/material/button';
import { faBan, faCheck } from '@fortawesome/free-solid-svg-icons';
import { NO_ERRORS_SCHEMA } from '@angular/core';

describe('SaveConfirmationDialogComponent', () => {
    let component: SaveConfirmationDialogComponent;
    let fixture: ComponentFixture<SaveConfirmationDialogComponent>;
    let dialogRef: MatDialogRef<SaveConfirmationDialogComponent>;

    beforeEach(async () => {
        const mockDialogRef = {
            close: jest.fn()
        };

        await TestBed.configureTestingModule({
            imports: [FontAwesomeModule, MatDialogModule, MatButtonModule],
            declarations: [SaveConfirmationDialogComponent],
            schemas: [NO_ERRORS_SCHEMA],
            providers: [
                { provide: MatDialogRef, useValue: mockDialogRef },
                { provide: MAT_DIALOG_DATA, useValue: { message: 'Are you sure?' } }
            ]
        }).compileComponents();
        const library = TestBed.inject(FaIconLibrary);
        library.addIcons(faBan, faCheck);
        fixture = TestBed.createComponent(SaveConfirmationDialogComponent);
        component = fixture.componentInstance;
        dialogRef = TestBed.inject(MatDialogRef);
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should initialize with injected data', () => {
        expect(component.data.message).toBe('Are you sure?');
    });

    it('should close dialog with true when closeDialog is called with true', () => {
        component.closeDialog(true);
        expect(dialogRef.close).toHaveBeenCalledWith(true);
    });

    it('should close dialog with false when closeDialog is called with false', () => {
        component.closeDialog(false);
        expect(dialogRef.close).toHaveBeenCalledWith(false);
    });
});

describe('LocationSizeDataMappingService', () => {
    let service: LocationSizeDataMappingService;
    let unitConversionPipe: UnitConversionPipe;
    let helperService: HelperService;

    beforeEach(() => {
        TestBed.configureTestingModule({
            providers: [
                LocationSizeDataMappingService,
                {
                    provide: UnitConversionPipe,
                    useValue: { transform: jest.fn().mockImplementation((value, fromUnit, toUnit) => value) }
                },
                { provide: HelperService, useValue: { setLabelOnEntity: jest.fn() } }
            ]
        });
        service = TestBed.inject(LocationSizeDataMappingService);
        unitConversionPipe = TestBed.inject(UnitConversionPipe);
    });

    it('should map location categories on receive', () => {
        const categories: ILocationSqmCategory[] = [
            { area: 100, category: { code: '01', description: 'Category 1' } },
            { area: 200, category: { code: '02', description: 'Category 2' } }
        ];

        const unitOfMeasure = 'sqm';
        const result = service.mapLocationCategoriesOnReceive(categories, unitOfMeasure);

        expect(result.length).toBe(2);
        expect(unitConversionPipe.transform).toHaveBeenCalledTimes(4); // 2 categories, 2 conversions each
    });

    it('should return total categories sum', () => {
        const locationSqmData = {
            locationSqmCategories: [
                { area: 100 },
                { area: 200 }
            ]
        } as any;

        const result = service.getTotalCategories(locationSqmData);
        expect(result).toBe(300);
    });
});
