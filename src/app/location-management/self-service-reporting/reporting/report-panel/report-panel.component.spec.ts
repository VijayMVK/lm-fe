import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReportPanelComponent } from './report-panel.component';
import { ReportingService } from '../reporting.service';
import { SelfServiceReportingModule } from '../../self-service-reporting.module';
import { of, throwError } from 'rxjs';
import { IReportingRow } from 'src/app/location-management/models/reporting-table-row.model';
import { IReportConfiguration } from 'src/app/location-management/utils/report-configuration.model';
import { AlertService } from 'app/location-management/utils/services/alert.service';

describe('ReportPanelComponent', () => {
    let component: ReportPanelComponent;
    let fixture: ComponentFixture<ReportPanelComponent>;
    let mockReportingService: any;
    let mockAlertService: any;

    const panelData: IReportingRow = {
        reportType: 'test-type'
    } as IReportingRow;

    beforeEach(async () => {
        mockReportingService = {
            reportingConfiguration: jest.fn()
        };

        mockAlertService = {
            success: jest.fn(),
            error: jest.fn()
        };

        await TestBed.configureTestingModule({
            imports: [SelfServiceReportingModule],
            providers: [
                { provide: ReportingService, useValue: mockReportingService },
                { provide: AlertService, useValue: mockAlertService }
            ]
        }).compileComponents();
    });

    beforeEach(() => {
        fixture = TestBed.createComponent(ReportPanelComponent);
        component = fixture.componentInstance;
        component.panelData = panelData;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should update configuration with event data', () => {
        const mockConfig: IReportConfiguration = { reportName: 'example' } as unknown as IReportConfiguration;
        component.updateConfiguration({ configuration: mockConfig, isValid: true });

        expect(component.reportConfiguration).toEqual(mockConfig);
        expect(component.isFormValid).toBe(true);
    });

    it('should update configuration with null event', () => {
        component.updateConfiguration(null);

        expect(component.reportConfiguration).toBeNull();
        expect(component.isFormValid).toBe(false);
    });

    it('should show success alert on successful download (status 200)', () => {
        const mockConfig = { some: 'config' } as unknown as IReportConfiguration;
        component.reportConfiguration = mockConfig;
        mockReportingService.reportingConfiguration.mockReturnValue(of({ status: 200 }));

        component.download();

        expect(mockAlertService.success).toHaveBeenCalled();
    });

    it('should call onError on failed download (non-200 status)', () => {
        mockReportingService.reportingConfiguration.mockReturnValue(of({ status: 500 }));

        const errorSpy = jest.spyOn(component as any, 'onError');
        component.download();

        expect(errorSpy).toHaveBeenCalledWith('Oops! We encountered an issue. Please try again later.');
    });

    it('should call onError on request error', () => {
        const errorMessage = 'Server failure';
        mockReportingService.reportingConfiguration.mockReturnValue(throwError(() => ({ message: errorMessage })));

        const errorSpy = jest.spyOn(component as any, 'onError');
        component.download();

        expect(errorSpy).toHaveBeenCalledWith(errorMessage);
    });

    it('should emit onClose when close is called', () => {
        const spy = jest.spyOn(component.onClose, 'emit');
        component.close();
        expect(spy).toHaveBeenCalledWith(true);
    });

    it('should call alertService.error in onError()', () => {
        component['onError']('test-error');
        expect(mockAlertService.error).toHaveBeenCalled();
    });
});
