import { ComponentFixture, TestBed } from "@angular/core/testing";
import { TransitLocationsConfigurationComponent } from "./transit-locations-configuration.component";

describe('Transit Locations Configuration', () => {
    let component: TransitLocationsConfigurationComponent;
    let fixture: ComponentFixture<TransitLocationsConfigurationComponent>;

    beforeEach(() => {
        TestBed.configureTestingModule({}).compileComponents();
        fixture = TestBed.createComponent(TransitLocationsConfigurationComponent);
        component = fixture.componentInstance;
    });

    it('should create the component', () => {
        expect(component).toBeTruthy();
    });
});