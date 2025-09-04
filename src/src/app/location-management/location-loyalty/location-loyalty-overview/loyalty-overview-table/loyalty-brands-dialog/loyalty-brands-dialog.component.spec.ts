import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { LoyaltyBrandsDialogComponent } from './loyalty-brands-dialog.component';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { HelperService } from 'app/location-management/utils/services/helper.service';
import { LoyaltyOverviewService } from '../../loyalty-overview.service';
import { LocationManagementTrackByService } from 'app/location-management/utils/location-management-track-by.service';
import { of } from 'rxjs';
import { ITEMS_PER_PAGE } from '../../../../utils/constants/pagination.constants';
import { BRANDS_TABLE_COLUMNS } from './loyalty-brands-table-columns.constants';
import { IBrands } from '../../../../models/loyalty-grid-response.model';

describe('LoyaltyBrandsDialogComponent', () => {
    let component: LoyaltyBrandsDialogComponent;
    let fixture: ComponentFixture<LoyaltyBrandsDialogComponent>;
    let mockLoyaltyOverviewService: jest.Mocked<LoyaltyOverviewService>;
    let mockHelperService: jest.Mocked<HelperService>;
    let mockDialogRef: jest.Mocked<MatDialogRef<LoyaltyBrandsDialogComponent>>;
    let mockTrackByService: jest.Mocked<LocationManagementTrackByService>;

    beforeEach(async () => {
        mockLoyaltyOverviewService = {
            getBrands: jest.fn().mockReturnValue(of([])),
        } as unknown as jest.Mocked<LoyaltyOverviewService>;

        mockHelperService = {
            addLabelAndSortByCode: jest.fn((data) => data),
        } as unknown as jest.Mocked<HelperService>;

        mockDialogRef = {
            close: jest.fn(),
        } as unknown as jest.Mocked<MatDialogRef<LoyaltyBrandsDialogComponent>>;

        mockTrackByService = {} as unknown as jest.Mocked<LocationManagementTrackByService>;

        await TestBed.configureTestingModule({
            imports: [BrowserAnimationsModule, MatDialogModule],
            declarations: [LoyaltyBrandsDialogComponent],
            providers: [
                { provide: LoyaltyOverviewService, useValue: mockLoyaltyOverviewService },
                { provide: HelperService, useValue: mockHelperService },
                { provide: MatDialogRef, useValue: mockDialogRef },
                { provide: MAT_DIALOG_DATA, useValue: { locationId: 123 } },
                { provide: LocationManagementTrackByService, useValue: mockTrackByService },
            ]
        }).compileComponents();
    });

    beforeEach(() => {
        fixture = TestBed.createComponent(LoyaltyBrandsDialogComponent);
        component = fixture.componentInstance;
    });

    it('should create the component', () => {
        expect(component).toBeTruthy();
    });

    it('should initialize loyaltyData correctly', () => {
        expect(component.loyaltyData).toEqual({ locationId: 123 });
    });

    it('should call getBrands on ngOnInit', () => {
        jest.spyOn(component, 'getBrands');
        component.ngOnInit();
        expect(component.getBrands).toHaveBeenCalled();
    });

    it('should call loyaltyOverviewService.getBrands with id and update tableRows', () => {
        const mockResponse: IBrands[] = [
            { code: 'A1', name: 'Brand A', id: 123 }
        ];
        mockLoyaltyOverviewService.getBrands.mockReturnValue(of(mockResponse));
        component.getBrands();
        expect(mockLoyaltyOverviewService.getBrands).toHaveBeenCalledWith(123);
        expect(mockHelperService.addLabelAndSortByCode).toHaveBeenCalledWith(mockResponse, ['code', 'name']);
        expect(component.tableRows).toEqual(mockResponse);
        expect(component.totalRecords).toBe(1);
    });

    it('should track rows by id', () => {
        const row = { id: 5 };
        expect(component.rowTrackById(0, row)).toBe(5);
    });

    it('should close the dialog when close() is called', () => {
        component.close();
        expect(mockDialogRef.close).toHaveBeenCalled();
    });

    it('should initialize properties with default values', () => {
        expect(component.brandsTableColumns).toEqual(BRANDS_TABLE_COLUMNS);
        expect(component.rowsPerPage).toBe(ITEMS_PER_PAGE);
    });
});
