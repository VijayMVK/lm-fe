import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DownloadableReportsComponent } from './downloadable-reports.component';

describe('DownloadableReportsComponent', () => {
    let component: DownloadableReportsComponent;
    let fixture: ComponentFixture<DownloadableReportsComponent>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            declarations: [DownloadableReportsComponent]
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
