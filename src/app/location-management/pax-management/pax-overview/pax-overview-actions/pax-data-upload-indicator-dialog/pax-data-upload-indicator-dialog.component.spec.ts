import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PaxDataUploadIndicatorDialogComponent } from './pax-data-upload-indicator-dialog.component';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { of } from 'rxjs';
import { AlertService } from 'app/location-management/utils/services/alert.service';
import { PaxOverviewService } from '../../pax-overview.service';
import { PaxOverviewParamsService } from '../../pax-overview-params.service';
import { PaxPermissionsService } from 'app/location-management/utils/pax-permissions.service';
import { MatButtonModule } from '@angular/material/button';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatStepperModule } from '@angular/material/stepper';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { IPaxQuarterIndicator } from 'app/location-management/utils/pax-configuration-selection.model';

describe('PaxDataUploadIndicatorDialogComponent', () => {
    let component: PaxDataUploadIndicatorDialogComponent;
    let fixture: ComponentFixture<PaxDataUploadIndicatorDialogComponent>;
    let mockDialogRef = {
        close: jest.fn()
    };
    let mockPaxOverviewService = {
        savePaxUploadIndicators: jest.fn().mockReturnValue(of({}))
    };
    let mockPaxOverviewParamsService = {
        getIsMonthlyParam: jest.fn().mockReturnValue(true)
    };
    let mockPaxPermissionsService = {
        isPaxSupervisor: jest.fn().mockReturnValue(true)
    };
    let mockAlertService = {
        success: jest.fn(),
        error: jest.fn()
    };

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [NoopAnimationsModule, ReactiveFormsModule, MatDialogModule, MatButtonModule, MatTooltipModule, MatStepperModule],
            declarations: [PaxDataUploadIndicatorDialogComponent],
            schemas: [NO_ERRORS_SCHEMA],
            providers: [
                FormBuilder,
                { provide: MatDialogRef, useValue: mockDialogRef },
                { provide: MAT_DIALOG_DATA, useValue: { configuration: {}, paxDataType: {}, dataGranularity: {} } },
                { provide: PaxOverviewService, useValue: mockPaxOverviewService },
                { provide: PaxOverviewParamsService, useValue: mockPaxOverviewParamsService },
                { provide: PaxPermissionsService, useValue: mockPaxPermissionsService },
                { provide: AlertService, useValue: mockAlertService }
            ]
        }).compileComponents();
    });

    beforeEach(() => {
        fixture = TestBed.createComponent(PaxDataUploadIndicatorDialogComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    afterEach(() => {
        jest.clearAllMocks();
    });

    it('should create the component', () => {
        expect(component).toBeTruthy();
    });

    it('should initialize form controls and upload indicators on ngOnInit', () => {
        component.ngOnInit();
        expect(component.formGroup).toBeDefined();
        expect(component.uploadIndicators.length).toBeGreaterThan(0);
        expect(component.selectedIndicator).toBe(component.uploadIndicators[0]);
    });

    it('should set form validators based on selected step in onSelectionChange', () => {
        const event = {
            selectedStep: { label: 'Quarter Validation' },
            previouslySelectedIndex: 0
        } as any;
        mockPaxPermissionsService.isPaxSupervisor.mockReturnValue(false);
        component.onSelectionChange(event);
        expect(component.uploadIndicators[0].isCompleted).toBe(true);
    });

    it('should deep clone the updatedIndicators using JSON methods', () => {
        const originalIndicators: IPaxQuarterIndicator[] = [
            { company: 'company1', year: 2022, month: 11, indicator: true, indicatorType: '' } as IPaxQuarterIndicator,
            { company: 'company2', year: 2022, month: 11, indicator: true, indicatorType: '' } as IPaxQuarterIndicator,
        ];
        component.updateIndicator(originalIndicators);
        expect(component.updatedIndicators).toEqual(originalIndicators);
        originalIndicators[0].year = 2024;
        expect(component.updatedIndicators[0].year).toBe(2022); // original field value should be unchanged
    });


    it('should update form visibility based on data granularity', () => {
        const mockFormGroup = component.formGroup;
        mockFormGroup.controls['granularity'].setValue('monthly');
        component.updateFormData(mockFormGroup);
        const quarterValidation = component.uploadIndicators.find(
            (indicator) => indicator.value === component.QUARTER_VALIDATION.value
        );
        expect(quarterValidation?.isVisible).toBe(true);
        expect(mockPaxOverviewParamsService.getIsMonthlyParam).toHaveBeenCalled();
    });

    it('should save indicators and move to next step on successful save', () => {
        component.updatedIndicators = [{ some: 'indicator' } as any];
        component.save();
        expect(mockPaxOverviewService.savePaxUploadIndicators).toHaveBeenCalledWith([{ some: 'indicator' }]);
        expect(mockAlertService.success).toHaveBeenCalledWith(expect.any(String), null, null);
    });

    it('should close the dialog on close', () => {
        component.close();
        expect(mockDialogRef.close).toHaveBeenCalledWith(component.atLeastOneSuccessfulFile);
    });
});
