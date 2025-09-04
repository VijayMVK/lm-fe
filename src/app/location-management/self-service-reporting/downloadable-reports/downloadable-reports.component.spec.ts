import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DownloadableReportsComponent } from './downloadable-reports.component';
import { SelfServiceReportingModule } from '../self-service-reporting.module';

describe('DownloadableReportsComponent', () => {
    let component: DownloadableReportsComponent;
    let fixture: ComponentFixture<DownloadableReportsComponent>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [SelfServiceReportingModule]
        }).compileComponents();
    });

    beforeEach(() => {
        fixture = TestBed.createComponent(DownloadableReportsComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create the component', () => {
        expect(component).toBeTruthy();
    });
});
