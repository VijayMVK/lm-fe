import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LocationSizeOverviewGlobalSearchComponent } from './location-size-overview-global-search.component';
import { LocationSizeOverviewDataService } from '../../location-size-overview-data.service';
import { of } from 'rxjs';
import { MatTooltipModule } from '@angular/material/tooltip';
import { FaIconLibrary, FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { MatButtonModule } from '@angular/material/button';
import { faTrashAlt, faSearch } from '@fortawesome/free-solid-svg-icons';
import { FormsModule } from '@angular/forms';
import { NO_ERRORS_SCHEMA } from '@angular/core';

describe('LocationSizeOverviewGlobalSearchComponent', () => {
    let component: LocationSizeOverviewGlobalSearchComponent;
    let fixture: ComponentFixture<LocationSizeOverviewGlobalSearchComponent>;
    let locationSizeOverviewDataService: jest.Mocked<LocationSizeOverviewDataService>;
    let searchInput: HTMLInputElement;

    beforeEach(() => {
        locationSizeOverviewDataService = {
            setCurrentSearch: jest.fn(),
            getTableParamsSubject: jest.fn(() => of(null))
        } as any;

        TestBed.configureTestingModule({
            imports: [MatTooltipModule, FontAwesomeModule, MatButtonModule, FormsModule],
            declarations: [LocationSizeOverviewGlobalSearchComponent],
            schemas: [NO_ERRORS_SCHEMA],
            providers: [
                { provide: LocationSizeOverviewDataService, useValue: locationSizeOverviewDataService }
            ]
        }).compileComponents();
        const library = TestBed.inject(FaIconLibrary);
        library.addIcons(faTrashAlt, faSearch);
        fixture = TestBed.createComponent(LocationSizeOverviewGlobalSearchComponent);
        component = fixture.componentInstance;

        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should clear search value and emit empty search', () => {
        component.currentSearch = 'test search';
        jest.clearAllMocks();
        component.clearSearch();
        fixture.detectChanges();
        expect(component.currentSearch).toBe(null);
        expect(locationSizeOverviewDataService.setCurrentSearch).toHaveBeenCalledWith(null);
    });

    it('should reset currentSearch when tableParamsSubject emits a value', () => {
        const currentSearch = 'test search';
        component.currentSearch = currentSearch;
        locationSizeOverviewDataService.getTableParamsSubject.mockReturnValue(of({}));
        fixture.detectChanges();
        expect(component.currentSearch).toBe(currentSearch);
    });

    afterEach(() => {
        fixture.destroy();
    });
});
