import { ComponentFixture, TestBed } from "@angular/core/testing";
import { OverviewPageSessionStorageService } from "app/location-management/utils/overview-page-session-storage.service";
import { OperationsSearchComponent } from "./operations-search.component";
import { OperationsDataService } from "../operations-data.service";

describe('Operations Search Component', () => {
    let fixture: ComponentFixture<OperationsSearchComponent>;
    let component: OperationsSearchComponent;
    let operationsDataService: OperationsDataService;
    let overviewPageSessionStorageService: OverviewPageSessionStorageService;

    beforeEach(() => {
        TestBed.configureTestingModule({
            declarations: [OperationsSearchComponent],
        }).compileComponents();

        fixture = TestBed.createComponent(OperationsSearchComponent);
        component = fixture.componentInstance;
        operationsDataService = TestBed.inject(OperationsDataService);
        overviewPageSessionStorageService = TestBed.inject(OverviewPageSessionStorageService);

        fixture.detectChanges();
    });

    it('should instantiate the component', () => {
        expect(component).toBeTruthy();
    });

    it('should listen to search changes on init', () => {
        const listenToSearchChanges: jest.SpyInstance = jest.spyOn(component, 'listenToSearchChanges');

        component.ngOnInit();

        expect(listenToSearchChanges).toHaveBeenCalled();
    });

    it('emitCurrentSearch should update the search', () => {
        const setCurrentSearchSpy: jest.SpyInstance = jest.spyOn(operationsDataService, 'setCurrentSearch');
        component.currentSearch = 'currentSearch';

        component.emitCurrentSearch();

        expect(setCurrentSearchSpy).toHaveBeenCalledWith('currentSearch');
    });

    it('clear search should leave the search empty', () => {
        component.currentSearch = 'currentSearch';

        component.clearSearch();

        expect(component.currentSearch).toBeNull();
    });

    it('should set current search when event emitted', () => {
        component.ngOnInit();

        operationsDataService.setCurrentSearch('currentSearch');

        expect(component.currentSearch).toEqual('currentSearch');
    });

    it('should update global search when checking session storage', () => {
        jest.spyOn(overviewPageSessionStorageService, 'isObjectInSessionStorage').mockReturnValue(true);
        jest.spyOn(overviewPageSessionStorageService, 'updateGlobalSearch').mockReturnValue('currentSearch');

        component.checkSessionStorage();

        expect(component.currentSearch).toEqual('currentSearch');
    });
});