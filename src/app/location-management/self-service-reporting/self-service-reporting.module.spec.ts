import { TestBed } from '@angular/core/testing';
import { SelfServiceReportingModule } from './self-service-reporting.module';
import { RouterTestingModule } from '@angular/router/testing';

describe('SelfServiceReportingModule', () => {
    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [
                SelfServiceReportingModule,
                RouterTestingModule
            ]
        }).compileComponents();
    });

    it('should create the module', () => {
        expect(SelfServiceReportingModule).toBeDefined();
    });
});

