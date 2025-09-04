import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ElementRef } from '@angular/core';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { CitiesDataService } from '../cities-data.service';
import { CitiesSearchComponent } from './cities-search.component';

describe('CitiesSearchComponent', () => {
    let component: CitiesSearchComponent;
    let fixture: ComponentFixture<CitiesSearchComponent>;
    let citiesDataService: CitiesDataService;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            declarations: [CitiesSearchComponent],
            imports: [FormsModule, HttpClientTestingModule],
            schemas: [NO_ERRORS_SCHEMA],
            providers: [CitiesDataService],
        }).compileComponents();

        fixture = TestBed.createComponent(CitiesSearchComponent);
        component = fixture.componentInstance;
        citiesDataService = TestBed.inject(CitiesDataService);

        const inputEl = document.createElement('input');
        component.searchInput = new ElementRef(inputEl);

        fixture.detectChanges();
    });

    it('should create the component', () => {
        expect(component).toBeTruthy();
    });

    it('should emit current search on keyup', done => {
        const spy = jest.spyOn(citiesDataService, 'setCurrentSearch');
        component.currentSearch = 'test search';
        component.handleSearchInput();

        const event = new KeyboardEvent('keyup');
        component.searchInput.nativeElement.dispatchEvent(event);

        setTimeout(() => {
            expect(spy).toHaveBeenCalledWith('test search');
            done();
        }, 1100);
    });

    it('should emit null when clearSearch() is called', () => {
        const spy = jest.spyOn(citiesDataService, 'setCurrentSearch');
        component.clearSearch();
        expect(component.currentSearch).toBeNull();
        expect(spy).toHaveBeenCalledWith(null);
    });
});
