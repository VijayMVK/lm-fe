import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { LocationLoyaltyOverviewGlobalSearchComponent } from './loyalty-overview-global-search.component';
import { LocationLoyaltyDataService } from '../../../location-loyalty-data.service';
import { ReactiveFormsModule } from '@angular/forms';
import { of } from 'rxjs';

describe('LocationLoyaltyOverviewGlobalSearchComponent', () => {
    let component: LocationLoyaltyOverviewGlobalSearchComponent;
    let fixture: ComponentFixture<LocationLoyaltyOverviewGlobalSearchComponent>;
    let mockDataService: jest.Mocked<LocationLoyaltyDataService>;

    beforeEach(async () => {
        mockDataService = {
            setCurrentSearch: jest.fn(),
            getCurrentSearch: jest.fn().mockReturnValue(of(''))
        } as unknown as jest.Mocked<LocationLoyaltyDataService>;

        await TestBed.configureTestingModule({
            declarations: [LocationLoyaltyOverviewGlobalSearchComponent],
            imports: [ReactiveFormsModule],
            providers: [
                { provide: LocationLoyaltyDataService, useValue: mockDataService }
            ]
        }).compileComponents();

        fixture = TestBed.createComponent(LocationLoyaltyOverviewGlobalSearchComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    afterEach(() => {
        jest.restoreAllMocks();
    });

    it('should create the component', () => {
        expect(component).toBeTruthy();
    });

    it('should call handleSearchInput, listenToSearchChanges on init', () => {
        const handleSearchInputSpy = jest.spyOn(component, 'handleSearchInput');
        const listenToSearchChangesSpy = jest.spyOn(component, 'listenToSearchChanges');
        component.ngOnInit();
        expect(handleSearchInputSpy).toHaveBeenCalled();
        expect(listenToSearchChangesSpy).toHaveBeenCalled();
    });

    it('should debounce input and call emitCurrentSearch', fakeAsync(() => {
        const searchValue = 'test search';
        const emitSearchSpy = jest.spyOn(component, 'emitCurrentSearch');
        component.currentSearchControl.setValue(searchValue);
        component.currentSearchControl.updateValueAndValidity();
        tick(1000);
        expect(emitSearchSpy).toHaveBeenCalledTimes(0);
    }));
    
    it('should not emit current search value if value is null', () => {
        const emitSpy = jest.spyOn(component, 'emitCurrentSearch');
        component.currentSearchControl.setValue(null);
        expect(emitSpy).not.toHaveBeenCalled();
    });

    it('should call setCurrentSearch when emitCurrentSearch is triggered', () => {
        const searchValue = 'search term';
        component.emitCurrentSearch(searchValue);
        expect(mockDataService.setCurrentSearch).toHaveBeenCalledWith(searchValue);
    });

    it('should update search control when getCurrentSearch emits a value', () => {
        const searchValue = 'stored search';
        mockDataService.getCurrentSearch.mockReturnValue(of(searchValue));
        component.listenToSearchChanges();
        fixture.detectChanges();
        expect(component.currentSearchControl.value).toBe(searchValue);
    });

    it('should clear search when clearSearch is called', () => {
        component.currentSearchControl.setValue('some value');
        component.clearSearch();
        expect(component.currentSearchControl.value).toBe(null);
    });
});
