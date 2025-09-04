import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PaxOverviewGlobalSearchComponent } from './pax-overview-global-search.component';
import { PaxOverviewDataService } from '../pax-overview-data.service';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatButtonModule } from '@angular/material/button';
import { FaIconLibrary, FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { faSearch, faTrashAlt } from '@fortawesome/free-solid-svg-icons';

describe('PaxOverviewGlobalSearchComponent', () => {
    let component: PaxOverviewGlobalSearchComponent;
    let fixture: ComponentFixture<PaxOverviewGlobalSearchComponent>;
    let mockPaxOverviewDataService: { setCurrentSearch: jest.Mock };
    let nativeElementMock: any;

    beforeEach(() => {
        mockPaxOverviewDataService = {
            setCurrentSearch: jest.fn(),
        };

        TestBed.configureTestingModule({
            declarations: [PaxOverviewGlobalSearchComponent],
            imports: [MatTooltipModule, MatButtonModule, FontAwesomeModule],
            schemas: [NO_ERRORS_SCHEMA],
            providers: [
                { provide: PaxOverviewDataService, useValue: mockPaxOverviewDataService },
            ],
        }).compileComponents();
        const library = TestBed.inject(FaIconLibrary);
        library.addIcons(faSearch, faTrashAlt);
        nativeElementMock = {
            nativeElement: document.createElement('input')
        };
        fixture = TestBed.createComponent(PaxOverviewGlobalSearchComponent);
        component = fixture.componentInstance;
    });

    afterEach(() => {
        jest.clearAllMocks();
        jest.useRealTimers();
    });

    it('should call emitCurrentSearch after debounce time on keyup', (done) => {
        jest.useFakeTimers();
        const spyEmitCurrentSearch = jest.spyOn(component, 'emitCurrentSearch');
        component.searchInput = nativeElementMock;
        component.handleSearchInput();
        nativeElementMock.nativeElement.dispatchEvent(new Event('keyup'));
        jest.advanceTimersByTime(1000);
        expect(spyEmitCurrentSearch).toHaveBeenCalled();
        done();
    });

    it('should clear the currentSearch and emit null when clearSearch is called', () => {
        component.currentSearch = 'Some Search';
        component.clearSearch();
        expect(component.currentSearch).toBeNull();
        expect(mockPaxOverviewDataService.setCurrentSearch).toHaveBeenCalledWith(null);
    });

    it('should set currentSearch to null when clearSearch is called', () => {
        component.currentSearch = 'Search Term';
        component.clearSearch();
        expect(component.currentSearch).toBeNull();
        expect(mockPaxOverviewDataService.setCurrentSearch).toHaveBeenCalledWith(null);
    });
});
