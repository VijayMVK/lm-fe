import { ComponentFixture, TestBed } from "@angular/core/testing";
import { OperationsViewComponent } from "./operations-view.component";
import { ActivatedRoute, Router, RouterModule } from "@angular/router";
import { HttpClientTestingModule } from "@angular/common/http/testing";
import { of } from "rxjs";
import { OperationsService } from "../operations.service";
import { IManagementOperation } from "app/location-management/models/operation-management.model";

describe('Transit Location View Component', () => {
    let fixture: ComponentFixture<OperationsViewComponent>;
    let component: OperationsViewComponent;
    let operationsService: OperationsService;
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
        fixture = TestBed.createComponent(OperationsViewComponent);
        component = fixture.componentInstance;

        operationsService = TestBed.inject(OperationsService);
        router = TestBed.inject(Router);

        fixture.detectChanges();
    });

    it('should create component', () => {
        expect(component).toBeTruthy();
    });

    it('should clone the fields onInit', () => {
        component.ngOnInit();

        expect(component.fields).toBeDefined();
        expect(component.fields.length).toEqual(4);
    });

    it('should setRequestData on Init', () => {
        const operation: IManagementOperation = {
            id: 1,
            name: 'name',
            country: {code: 'code', name: 'desc'},
            transitLocations: []
        };
        jest.spyOn(operationsService, 'getOperationDetails').mockReturnValue(of(operation));

        component.ngOnInit();

        expect(component.operationDescription).toEqual(`View Operation: ${operation.name}`);
    });


    it('should navigate back', () => {
        const navigateSpy: jest.SpyInstance = jest.spyOn(router, 'navigate');

        component.navigateBack();

        expect(navigateSpy).toHaveBeenCalledWith(['/configuration/operations']);
    });
});