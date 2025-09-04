import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, ActivatedRoute } from '@angular/router';
import { of } from 'rxjs';
import { SelfServiceReportingComponent } from './self-service-reporting.component';
import { SelfServiceReportingService } from './self-service-reporting.service';
import { SelfServiceReportingModule } from './self-service-reporting.module';

describe('SelfServiceReportingComponent', () => {
    let component: SelfServiceReportingComponent;
    let fixture: ComponentFixture<SelfServiceReportingComponent>;
    let mockRouter: any;
    let mockActivatedRoute: any;
    let mockSelfService: any;

    beforeEach(async () => {
        mockRouter = {
            url: '',
            navigate: jest.fn()
        };

        mockActivatedRoute = {
            snapshot: {},
            params: of({}),
            queryParams: of({})
        };

        mockSelfService = {
            isNotification: true
        };

        await TestBed.configureTestingModule({
            imports: [SelfServiceReportingModule],
            providers: [
                { provide: Router, useValue: mockRouter },
                { provide: ActivatedRoute, useValue: mockActivatedRoute },
                { provide: SelfServiceReportingService, useValue: mockSelfService }
            ]
        }).compileComponents();
    });

    beforeEach(() => {
        fixture = TestBed.createComponent(SelfServiceReportingComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    describe('ngOnInit', () => {
        it('should initialize without routing logic', () => {
            const routeToDefaultSpy = jest.spyOn(component, 'routeToDefault');
            
            component.ngOnInit();

            expect(routeToDefaultSpy).not.toHaveBeenCalled();
        });
    });

    describe('routing methods', () => {
        it('routeToDefault should navigate to defaultSsrPage', () => {
            component.routeToDefault();
            expect(mockRouter.navigate).toHaveBeenCalledWith(['reporting'], { relativeTo: mockActivatedRoute });
        });

        it('routeToReporting should navigate to reporting', () => {
            component.routeToReporting();
            expect(mockRouter.navigate).toHaveBeenCalledWith(['reporting'], { relativeTo: mockActivatedRoute });
        });

        it('routeToDownloadableReports should clear notification and navigate', () => {
            component.routeToDownloadableReports();
            expect(mockSelfService.isNotification).toBe(false);
            expect(mockRouter.navigate).toHaveBeenCalledWith(['downloadable-reports'], { relativeTo: mockActivatedRoute });
        });
    });

    it('clearNotification should set isNotification to false', () => {
        component.clearNotification();
        expect(mockSelfService.isNotification).toBe(false);
    });
});
