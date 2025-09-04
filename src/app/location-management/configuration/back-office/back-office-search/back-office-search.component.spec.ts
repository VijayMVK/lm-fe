import { ComponentFixture, TestBed } from "@angular/core/testing";
import { BackOfficeSearchComponent } from "./back-office-search.component";
import { BackOfficeDataService } from "../back-office-data.service";

describe('BackOffice Search Component', () => {
    let fixture: ComponentFixture<BackOfficeSearchComponent>;
    let component: BackOfficeSearchComponent;
    let backOfficeDataService: BackOfficeDataService;

    beforeEach(() => {
        TestBed.configureTestingModule({
            declarations: [BackOfficeSearchComponent],
        }).compileComponents();

        fixture = TestBed.createComponent(BackOfficeSearchComponent);
        component = fixture.componentInstance;
        backOfficeDataService = TestBed.inject(BackOfficeDataService);

        fixture.detectChanges();
    });

    it('should instantiate the component', () => {
        expect(component).toBeTruthy();
    });

    it('should listen to search changes on init', () => {
        const handleSearchInput: jest.SpyInstance = jest.spyOn(component, 'handleSearchInput');

        component.ngOnInit();

        expect(handleSearchInput).toHaveBeenCalled();
    });

    it('emitCurrentSearch should update the search', () => {
        const setCurrentSearchSpy: jest.SpyInstance = jest.spyOn(backOfficeDataService, 'setCurrentSearch');
        component.currentSearch = 'currentSearch';

        component.emitCurrentSearch();

        expect(setCurrentSearchSpy).toHaveBeenCalledWith('currentSearch');
    });

    it('clear search should leave the search empty', () => {
        component.currentSearch = 'currentSearch';

        component.clearSearch();

        expect(component.currentSearch).toBeNull();
    });
});