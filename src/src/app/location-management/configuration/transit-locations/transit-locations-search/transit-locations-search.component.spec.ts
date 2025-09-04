import { ComponentFixture, TestBed } from "@angular/core/testing";
import { TransitLocationsSearchComponent } from "./transit-locations-search.component";
import { TransitLocationsDataService } from "../transit-locations-data.service";
import { OverviewPageSessionStorageService } from "app/location-management/utils/overview-page-session-storage.service";

describe('Transit Locations Search Component', () => {
    let fixture: ComponentFixture<TransitLocationsSearchComponent>;
    let component: TransitLocationsSearchComponent;
    let transitLocationsDataService: TransitLocationsDataService;
    let overviewPageSessionStorageService: OverviewPageSessionStorageService;

    beforeEach(() => {
        TestBed.configureTestingModule({
            declarations: [TransitLocationsSearchComponent],
        }).compileComponents();

        fixture = TestBed.createComponent(TransitLocationsSearchComponent);
        component = fixture.componentInstance;
        transitLocationsDataService = TestBed.inject(TransitLocationsDataService);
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
        const setCurrentSearchSpy: jest.SpyInstance = jest.spyOn(transitLocationsDataService, 'setCurrentSearch');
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

        transitLocationsDataService.setCurrentSearch('currentSearch');

        expect(component.currentSearch).toEqual('currentSearch');
    });

    it('should update global search when checking session storage', () => {
        jest.spyOn(overviewPageSessionStorageService, 'isObjectInSessionStorage').mockReturnValue(true);
        jest.spyOn(overviewPageSessionStorageService, 'updateGlobalSearch').mockReturnValue('currentSearch');

        component.checkSessionStorage();

        expect(component.currentSearch).toEqual('currentSearch');
    });
});