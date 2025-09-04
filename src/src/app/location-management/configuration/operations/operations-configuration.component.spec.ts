import { ComponentFixture, TestBed } from "@angular/core/testing";
import { OperationsConfigurationComponent } from "./operations-configuration.component";

describe('Operations Configuration', () => {

    let component: OperationsConfigurationComponent;
    let fixture: ComponentFixture<OperationsConfigurationComponent>;

    beforeEach(() => {
        TestBed.configureTestingModule({}).compileComponents();
        fixture = TestBed.createComponent(OperationsConfigurationComponent);
        component = fixture.componentInstance;
    });

    it('should create the component', () => {
        expect(component).toBeTruthy();
    });

});