import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { ReactiveFormsModule, FormControl } from '@angular/forms';
import { OrganicGrowthOverviewSearchComponent } from './organic-growth-overview-search.component';
import { OrganicGrowthOverviewDataService } from '../organic-growth-overview-data.service';

describe('OrganicGrowthOverviewSearchComponent (Jest)', () => {
    let component: OrganicGrowthOverviewSearchComponent;
    let fixture: ComponentFixture<OrganicGrowthOverviewSearchComponent>;
    let mockDataService: jest.Mocked<OrganicGrowthOverviewDataService>;

    beforeEach(async () => {
        mockDataService = {
            setCurrentSearch: jest.fn()
        } as unknown as jest.Mocked<OrganicGrowthOverviewDataService>;

        await TestBed.configureTestingModule({
            declarations: [OrganicGrowthOverviewSearchComponent],
            imports: [ReactiveFormsModule],
            providers: [
                { provide: OrganicGrowthOverviewDataService, useValue: mockDataService }
            ]
        }).compileComponents();

        fixture = TestBed.createComponent(OrganicGrowthOverviewSearchComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create component', () => {
        expect(component).toBeTruthy();
    });

    it('should instantiate searchControl on init', () => {
        expect(component.searchControl).toBeDefined();
        expect(component.searchControl instanceof FormControl).toBe(true);
    });

    it('should subscribe to valueChanges and emit search term after debounce', fakeAsync(() => {
        const searchTerm = 'Angular';
        component.searchControl.setValue(searchTerm);
        tick(1000);
        expect(mockDataService.setCurrentSearch).toHaveBeenCalledWith(searchTerm);
    }));

    it('should emit empty string if input is cleared', fakeAsync(() => {
        component.searchControl.setValue('');
        tick(1000);
        expect(mockDataService.setCurrentSearch).toHaveBeenCalledWith('');
    }));

    it('should emit null if searchControl is set to null', fakeAsync(() => {
        component.searchControl.setValue(null);
        tick(1000);
        expect(mockDataService.setCurrentSearch).toHaveBeenCalledWith(null);
    }));

    it('emitCurrentSearch should call setCurrentSearch with current value', () => {
        component.searchControl.setValue('manual');
        component.emitCurrentSearch();
        expect(mockDataService.setCurrentSearch).toHaveBeenCalledWith('manual');
    });

    it('clearSearch should reset the searchControl', () => {
        component.searchControl.setValue('toClear');
        component.clearSearch();
        expect(component.searchControl.value).toBeNull();
    });

    it('clearSearch should still work if value is already null', () => {
        component.searchControl.setValue(null);
        component.clearSearch();
        expect(component.searchControl.value).toBeNull();
        expect(mockDataService.setCurrentSearch).not.toHaveBeenCalled();
    });
});
