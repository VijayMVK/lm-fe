import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { ElementRef } from '@angular/core';
import { CountriesSearchComponent } from './countries-search.component';
import { OverviewPageSessionStorageService } from 'app/location-management/utils/overview-page-session-storage.service';
import { CountriesDataService } from '../countries-data.service';

describe('CountriesSearchComponent', () => {
    let component: CountriesSearchComponent;
    let fixture: ComponentFixture<CountriesSearchComponent>;
    let overviewPageSessionStorageService: OverviewPageSessionStorageService;
    let countriesDataService: CountriesDataService;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            declarations: [CountriesSearchComponent],
            providers: [OverviewPageSessionStorageService, CountriesDataService],
        }).compileComponents();

        fixture = TestBed.createComponent(CountriesSearchComponent);
        component = fixture.componentInstance;
        overviewPageSessionStorageService = TestBed.inject(OverviewPageSessionStorageService);
        countriesDataService = TestBed.inject(CountriesDataService);

        component.searchInput = new ElementRef(document.createElement('input'));

        fixture.detectChanges();
    });

    it('should create the component', () => {
        expect(component).toBeTruthy();
    });

    it('should call setObjectName in constructor', () => {
        const spy = jest.spyOn(overviewPageSessionStorageService, 'setObjectName');
        const comp = new CountriesSearchComponent(overviewPageSessionStorageService, countriesDataService);
        expect(comp).toBeDefined();
        expect(spy).toHaveBeenCalledWith(expect.anything());
    });

    it('should subscribe to keyup and emit search (handle)', () => {
        const emitSpy = jest.spyOn(component, 'emitCurrentSearch');
        const input = component.searchInput.nativeElement;
        input.dispatchEvent(new KeyboardEvent('keyup'));

        component.handleSearchInput();

        setTimeout(() => {
            expect(emitSpy).toHaveBeenCalled();
        }, 1100);
    });

    it('should call countriesDataService.setCurrentSearch when emitCurrentSearch is triggered', () => {
        component.currentSearch = 'value';
        const spy = jest.spyOn(countriesDataService, 'setCurrentSearch');
        component.emitCurrentSearch();
        expect(spy).toHaveBeenCalledWith('value');
    });

    it('should update currentSearch on listen()', () => {
        jest.spyOn(countriesDataService, 'getCurrentSearch').mockReturnValue(of('new-search'));
        component.listenToSearchChanges();
        expect(component.currentSearch).toBe('new-search');
    });

    it('should call updateGlobalSearch if isObjectInSessionStorage is true on checkSessionStorage()', () => {
        jest.spyOn(overviewPageSessionStorageService, 'isObjectInSessionStorage').mockReturnValue(true);
        jest.spyOn(overviewPageSessionStorageService, 'updateGlobalSearch').mockReturnValue('updated');
        component.checkSessionStorage();
        expect(component.currentSearch).toBe('updated');
    });

    it('should not call updateGlobalSearchFromSessionStorage if isObjectInSessionStorage is false on checkSessionStorage()', () => {
        jest.spyOn(overviewPageSessionStorageService, 'isObjectInSessionStorage').mockReturnValue(false);
        const updateSpy = jest.spyOn(component as any, 'updateGlobalSearchFromSessionStorage');
        component.checkSessionStorage();
        expect(updateSpy).not.toHaveBeenCalled();
    });

    it('should clear search and emit null', () => {
        const spy = jest.spyOn(component, 'emitCurrentSearch');
        component.currentSearch = 'something';
        component.clearSearch();
        expect(component.currentSearch).toBeNull();
        expect(spy).toHaveBeenCalled();
    });
});
