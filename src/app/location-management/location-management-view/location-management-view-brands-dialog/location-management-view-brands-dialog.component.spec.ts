import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LocationManagementViewBrandsDialogComponent } from './location-management-view-brands-dialog.component';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { IViewBrandsDialogData, viewBrandsField } from '../../models/view-brands-dialog-data.model';
import { LOCATION_OPERATIONAL_DETAILS_SECTION } from '../../utils/location-management-form-sections/location-operational-details-section';
import { FB_MULTI_BRAND_TABLE_COLUMNS, MULTI_BRAND_TABLE_COLUMNS } from './location-management-view-brands-table-columns.constants';
import { LocationManagementAddEditService } from '../../location-management-add-edit/location-management-add-edit.service';
import { of } from 'rxjs';
import { HttpResponse } from '@angular/common/http';
import { IExternalBrandsByIdsResponseType, IFbBrandByIdsResponseType } from '../../models/location-management-response-models';
import { LocationManagementFieldsOptionsService } from '../../location-management-add-edit/location-management-fields-options.service';
import { IBrand } from 'app/location-management/utils/models/brand.model';

describe('LocationManagementViewBrandsDialogComponent', () => {
    let component: LocationManagementViewBrandsDialogComponent;
    let fixture: ComponentFixture<LocationManagementViewBrandsDialogComponent>;
    let locationManagementAddEditService: LocationManagementAddEditService;
    let locationManagementFieldsOptionsService: LocationManagementFieldsOptionsService;

    const BRANDS: IBrand[] = [
        { id: 1, code: 'b1', description: 'brand1' },
        { id: 2, code: 'b2', description: 'brand2' }
    ];

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            declarations: [ LocationManagementViewBrandsDialogComponent ],
            providers: [{provide: MatDialogRef, useValue: { close: jest.fn()}}, {provide: MAT_DIALOG_DATA, useValue: {}}],
            imports: [HttpClientTestingModule]
        })
        .compileComponents();
    });

    describe('External Retail Multibrand Field', () => {
        const EXTERNAL_RETAIL_MULTIBRAND_DIALOG_DATA: IViewBrandsDialogData = {
            brandIds: [1,2],
            field: LOCATION_OPERATIONAL_DETAILS_SECTION.fields?.find(f => f.field === viewBrandsField.multiBrand)
        };

        beforeEach(() => {
            TestBed.overrideProvider(MAT_DIALOG_DATA, {useValue: EXTERNAL_RETAIL_MULTIBRAND_DIALOG_DATA});
            fixture = TestBed.createComponent(LocationManagementViewBrandsDialogComponent);
            component = fixture.componentInstance;
            locationManagementAddEditService = TestBed.inject(LocationManagementAddEditService);
            component.ngOnInit();
        });

        it('Should create', () => {
            expect(component).toBeTruthy();
        });

        it('Should set columns accordingly onInit', () => {
            expect(component.brandsTableColumns).toBe(MULTI_BRAND_TABLE_COLUMNS);
        });

        it('Should get data according to fieldName', () => {
            const externalBrandsResponse: IExternalBrandsByIdsResponseType = {brands: BRANDS, totalNumberOfBrands: 100};
            const httpResponse :HttpResponse<IExternalBrandsByIdsResponseType> = new HttpResponse({body: externalBrandsResponse});
            const getBrandsByIdsSpy: jest.SpyInstance = jest.spyOn(locationManagementAddEditService, 'getBrandsByIds').mockReturnValue(of(httpResponse));

            component.ngOnInit();

            expect(getBrandsByIdsSpy).toHaveBeenCalled();
            expect(component.tableRows.length).toEqual(externalBrandsResponse.brands.length);
            expect(component.totalRecords).toEqual(externalBrandsResponse.brands.length);
        });
    });


    describe('External F&B Multibrand Field', () => {
        const EXTERNAL_FB_MULTIBRAND_DIALOG_DATA: IViewBrandsDialogData = {
            brandIds: [1,2],
            field: LOCATION_OPERATIONAL_DETAILS_SECTION.fields?.find(f => f.field === viewBrandsField.fbMultiBrand)
        };

        beforeEach(() => {
            TestBed.overrideProvider(MAT_DIALOG_DATA, {useValue: EXTERNAL_FB_MULTIBRAND_DIALOG_DATA});
            fixture = TestBed.createComponent(LocationManagementViewBrandsDialogComponent);
            component = fixture.componentInstance;
            locationManagementFieldsOptionsService = TestBed.inject(LocationManagementFieldsOptionsService);
            component.ngOnInit();
        });

        it('Should create', () => {
            expect(component).toBeTruthy();
        });

        it('Should set columns accordingly onInit', () => {
            expect(component.brandsTableColumns).toBe(FB_MULTI_BRAND_TABLE_COLUMNS);
        });

        it('Should get data according to fieldName', () => {
            const fbBrandsResponseType: IFbBrandByIdsResponseType = {externalFbMultiBrands: BRANDS, totalNumberOfBrands: 100};
            const httpResponse :HttpResponse<IFbBrandByIdsResponseType> = new HttpResponse({body: fbBrandsResponseType});
            const getFbMultiBrandsByIdsSpy: jest.SpyInstance = jest.spyOn(locationManagementFieldsOptionsService, 'getFbBrandsByIds').mockReturnValue(of(httpResponse));

            component.ngOnInit();

            expect(getFbMultiBrandsByIdsSpy).toHaveBeenCalled();
            expect(component.tableRows.length).toEqual(fbBrandsResponseType.externalFbMultiBrands.length);
            expect(component.totalRecords).toEqual(fbBrandsResponseType.externalFbMultiBrands.length);
        });

    });


    describe('Dummy Field & Independent Methods', () => {
        const DUMMY_DIALOG_DATA: IViewBrandsDialogData = {
            brandIds: [],
            field: {label: 'Dummy', field: 'dummy'}
        };

        beforeEach(() => {
            TestBed.overrideProvider(MAT_DIALOG_DATA, {useValue: DUMMY_DIALOG_DATA});
            fixture = TestBed.createComponent(LocationManagementViewBrandsDialogComponent);
            component = fixture.componentInstance;
            component.ngOnInit();
        });

        it('Should create', () => {
            expect(component).toBeTruthy();
        });

        it('Should close dialog when method is called', () => {
            const dialogRefSpy: jest.SpyInstance = jest.spyOn(component.dialogRef, 'close');

            component.close();

            expect(dialogRefSpy).toHaveBeenCalled();
        });

    });

});