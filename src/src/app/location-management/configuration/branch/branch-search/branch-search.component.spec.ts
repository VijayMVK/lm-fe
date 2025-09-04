import { ComponentFixture, TestBed } from "@angular/core/testing";
import { BranchSearchComponent } from "./branch-search.component";
import { BranchDataService } from "../branch-data.service";

describe('Branch Search Component', () => {
    let fixture: ComponentFixture<BranchSearchComponent>;
    let component: BranchSearchComponent;
    let branchDataService: BranchDataService;

    beforeEach(() => {
        TestBed.configureTestingModule({
            declarations: [BranchSearchComponent],
        }).compileComponents();

        fixture = TestBed.createComponent(BranchSearchComponent);
        component = fixture.componentInstance;
        branchDataService = TestBed.inject(BranchDataService);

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
        const setCurrentSearchSpy: jest.SpyInstance = jest.spyOn(branchDataService, 'setCurrentSearch');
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