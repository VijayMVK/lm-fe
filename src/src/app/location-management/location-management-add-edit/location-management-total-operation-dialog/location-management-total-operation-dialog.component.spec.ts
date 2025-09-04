import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { LocationManagementTotalOperationDialogComponent } from './location-management-total-operation-dialog.component';
import { LocationFormService } from 'app/location-management/utils/location-form.service';
import { HelperService } from 'app/location-management/utils/services/helper.service';
import { ElementRef } from '@angular/core';
import { UnitSymbolPipe } from 'app/location-management/utils/unit-symbol.pipe';
import { PlaceholderPipe } from 'app/location-management/utils/location-management-pipes/placeholder.pipe';
import { LocationManagementMandatoryService } from 'app/location-management/utils/location-management-mandatory.service';
import { LOCATION_CHARACTERISTICS_SECTION } from 'app/location-management/utils/location-management-form-sections/location-characteristics-section';
import { HttpClientTestingModule } from '@angular/common/http/testing';

describe('LocationManagementTotalOperationDialogComponent', () => {
    let component: LocationManagementTotalOperationDialogComponent;
    let fixture: ComponentFixture<LocationManagementTotalOperationDialogComponent>;
    let mockDialogRef: jest.Mocked<MatDialogRef<LocationManagementTotalOperationDialogComponent>>;
    let mockLocationManagementMandatoryService: jest.Mocked<LocationManagementMandatoryService>;

    beforeEach(async () => {
        mockDialogRef = {
            close: jest.fn(),
        } as any;

        mockLocationManagementMandatoryService = {
            isFieldMandatory: jest.fn().mockReturnValue(null),
        } as any;

        const matDialogDataValue = {
            field: LOCATION_CHARACTERISTICS_SECTION.fields.find(f => f.field === 'shopSize').subFields.find(s => s.field === 'totalCommercialSpace'),
            requestData: {
                locationOperationalSize: { totalOperationalSpace: 100, effectiveDate: '2024-01-01' },
            },
            addEditForm: new FormGroup({
                shopSize: new FormGroup({
                    totalCommercialSpace: new FormControl(100)
                })
            }),
            formErrors: {},
            isLocationExistent: false,
        };
        await TestBed.configureTestingModule({
            declarations: [LocationManagementTotalOperationDialogComponent, UnitSymbolPipe, PlaceholderPipe],
            imports: [ReactiveFormsModule, HttpClientTestingModule],
            providers: [
                { provide: MatDialogRef, useValue: mockDialogRef },
                LocationFormService,
                { provide: LocationManagementMandatoryService, useValue: mockLocationManagementMandatoryService },
                HelperService,
                {
                    provide: MAT_DIALOG_DATA,
                    useValue: matDialogDataValue,
                },
            ],
        }).compileComponents();
    });

    beforeEach(() => {
        fixture = TestBed.createComponent(LocationManagementTotalOperationDialogComponent);
        component = fixture.componentInstance;

        component.totalCommercialSpaceInput = {
            nativeElement: { value: '' }
        } as ElementRef<HTMLInputElement>;

        fixture.detectChanges();
    });

    it('should create the component', () => {
        expect(component).toBeTruthy();
    });

    it('should initialize effectiveDate correctly', () => {
        expect(component.effectiveDate.value).toBe('2024-01-01');
    });

    it('should call formatValue in ngAfterViewInit', () => {
        const formatValueSpy = jest.spyOn(component, 'formatValue');
        component.ngAfterViewInit();
        expect(formatValueSpy).toHaveBeenCalledWith(100);
    });

    it('should return true for isSaveDisabled if effectiveDate is empty', () => {
        component.effectiveDate.setValue(null);
        expect(component.isSaveDisabled).toBe(true);
    });

    it('should return true for isSaveDisabled if form has errors', () => {
        component.data.formErrors = [{fieldName: 'totalCommercialSpace', errorMessage: 'DummyError'}];
        expect(component.isSaveDisabled).toBe(true);
    });

    it('should default to zero if no value is provided', () => {
        component.formatValue(undefined as any);
        expect(component.totalCommercialSpaceInput?.nativeElement?.value).toBe("0.00");
    });

    it('should not modify value when removeZero is called with non-zero value', () => {
        const event = { target: { value: 5 } };
        const parentControl = component.data.addEditForm.controls['shopSize'] as FormGroup;
        parentControl.get('totalCommercialSpace').setValue(100);

        component.removeZero(event);
        expect(parentControl.get('totalCommercialSpace').value).toBe(100);
    });

    it('should remove zero value when removeZero is called with zero', () => {
        const event = { target: { value: 0 } };
        const parentControl = component.data.addEditForm.controls['shopSize'] as FormGroup;
        parentControl.get('totalCommercialSpace').setValue(0);

        component.removeZero(event);
        expect(parentControl.get('totalCommercialSpace').value).toBeNull();
    });

    it('should update requestData and close dialog on save', () => {
        const parentControl = component.data.addEditForm.controls['shopSize'] as FormGroup;
        parentControl.get('totalCommercialSpace').setValue(200);
        component.effectiveDate = <any>{ getRawValue: jest.fn().mockReturnValue({ format: jest.fn().mockReturnValue('2025-02-10') }) };
        component.save();
        expect(component.data.requestData.locationOperationalSize.totalOperationalSpace).toBe("200.00");
        expect(component.data.requestData.locationOperationalSize.effectiveDate).toBe('2025-02-10');
        expect(mockDialogRef.close).toHaveBeenCalledWith(component.data.requestData);
    });

    it('should close the dialog on close()', () => {
        component.close();
        expect(mockDialogRef.close).toHaveBeenCalled();
    });

    it('should return correct value for isSaveDisabled when valid', () => {
        component.effectiveDate.setValue('2024-01-02');
        expect(component.isSaveDisabled).toBe(false);
    });

    it('should return true if field is mandatory', () => {
        mockLocationManagementMandatoryService.isFieldMandatory.mockReturnValue(true);
        expect(component.isMandatoryStarDisplayed).toBe(true);
    });

    it('should return false if field is not mandatory', () => {
        mockLocationManagementMandatoryService.isFieldMandatory.mockReturnValue(false);
        expect(component.isMandatoryStarDisplayed).toBe(false);
    });

    it('should append a red asterisk to the label', () => {
        component.field = { label: 'Field Name' };
        expect(component.getFieldLabelWithMandatoryStar).toBe('Field Name<span class="red">*</span>');
    });
});
