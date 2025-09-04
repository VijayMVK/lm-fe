import { ComponentFixture, TestBed } from "@angular/core/testing";
import { TransitLocationsViewComponent } from "./transit-locations-view.component";
import { HttpClientTestingModule } from "@angular/common/http/testing";
import { ActivatedRoute, Router, RouterModule } from "@angular/router";
import { of } from "rxjs";
import { TransitLocationsService } from "../transit-locations.service";
import { ITransitLocation } from "app/location-management/models/transit-location.model";
import { TRANSIT_LOCATION_AIRPORT } from "app/location-management/models/transit-location-type-options.constants";

describe('Transit Location View Component', () => {
    let fixture: ComponentFixture<TransitLocationsViewComponent>;
    let component: TransitLocationsViewComponent;
    let transitLocationsService: TransitLocationsService;
    let router: Router;

    beforeEach(() => {
        TestBed.configureTestingModule({
            imports: [HttpClientTestingModule, RouterModule.forRoot([])],
            providers: [{
                provide: ActivatedRoute,
                useValue: {
                    params: of({id: 1})
                }
            }]
        }).compileComponents();
    });

    beforeEach(() => {
        fixture = TestBed.createComponent(TransitLocationsViewComponent);
        component = fixture.componentInstance;

        transitLocationsService = TestBed.inject(TransitLocationsService);
        router = TestBed.inject(Router);

        fixture.detectChanges();
    });

    it('should create component', () => {
        expect(component).toBeTruthy();
    });

    it('should clone the fields onInit', () => {
        component.ngOnInit();

        expect(component.fields).toBeDefined();
        expect(component.fields.length).toEqual(7);
    });

    it('should setRequestData on Init', () => {
        const transitLocation: ITransitLocation = {
            id: 1,
            name: 'name',
            description: 'desc',
            country: {code: 'code', name: 'desc'},
            cities: null,
            terminals: [],
            type: TRANSIT_LOCATION_AIRPORT
        };
        jest.spyOn(transitLocationsService, 'getTransitLocationDetails').mockReturnValue(of(transitLocation));

        component.ngOnInit();

        expect(component.transitLocationDescription).toEqual(`View Transit Location: ${transitLocation.name}`);
    });

    it('should navigate back', () => {
        const navigateSpy: jest.SpyInstance = jest.spyOn(router, 'navigate');

        component.navigateBack();

        expect(navigateSpy).toHaveBeenCalledWith(['/configuration/transit-locations']);
    });
});