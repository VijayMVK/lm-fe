import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReportingComponent } from './reporting.component';
import { ReportingDataService } from './reporting-data.service';
import { SelfServiceReportingModule } from '../self-service-reporting.module';
import { of } from 'rxjs';
import { IReportingRow } from 'app/location-management/models/reporting-table-row.model';

describe('ReportingComponent', () => {
    let component: ReportingComponent;
    let fixture: ComponentFixture<ReportingComponent>;
    let mockReportingDataService: any;
    const mockRowData: IReportingRow = { name: 'Test Report' } as unknown as IReportingRow;

    beforeEach(async () => {
        mockReportingDataService = {
            getDownloadData: jest.fn()
        };

        await TestBed.configureTestingModule({
            imports: [SelfServiceReportingModule],
            providers: [{ provide: ReportingDataService, useValue: mockReportingDataService }]
        }).compileComponents();
    });

    beforeEach(() => {
        fixture = TestBed.createComponent(ReportingComponent);
        component = fixture.componentInstance;
    });

    afterEach(() => {
        jest.clearAllMocks();
    });

    it('should create the component', () => {
        expect(component).toBeTruthy();
    });

    it('should call listenToDownloadChanges on ngOnInit', () => {
        const listenSpy = jest.spyOn(component, 'listenToDownloadChanges');
        mockReportingDataService.getDownloadData.mockReturnValue(of(mockRowData));

        component.ngOnInit();

        expect(listenSpy).toHaveBeenCalled();
    });

    it('should set panelData and showPanel when data received', () => {
        mockReportingDataService.getDownloadData.mockReturnValue(of(mockRowData));

        component.ngOnInit();

        expect(component.panelData).toEqual(mockRowData);
        expect(component.showPanel).toBe(true);
    });

    it('should openPanel and set showPanel to true', () => {
        component.openPanel();
        expect(component.showPanel).toBe(true);
    });

    it('should closePanel and set showPanel to false', () => {
        component.closePanel();
        expect(component.showPanel).toBe(false);
    });
});
