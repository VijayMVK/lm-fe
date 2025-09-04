import { ComponentFixture, TestBed } from '@angular/core/testing';
import { UserFiltersComponent } from './user-filters.component';
import { MatCheckboxChange, MatCheckboxModule } from '@angular/material/checkbox';
import { IUserFilters } from 'app/location-management/models/user-filters.model';
import { By } from '@angular/platform-browser';
import { LOCATION_SIZE_ALL_COLS } from '../location-size-overview-table.constants';
import { MatButtonModule } from '@angular/material/button';
import { MatDividerModule } from '@angular/material/divider';
import { FaIconLibrary, FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { faSave } from '@fortawesome/free-solid-svg-icons';
import {IGridColumn} from 'app/location-management/utils/models/grid-column.model';
import { LOCATION_LAYOUT_ALL_COLUMNS } from 'app/location-management/location-layout-management/location-layout-overview/location-layout-overview-table/location-layout-overview-table.constants';
import { NO_ERRORS_SCHEMA } from '@angular/core';

describe('UserFiltersComponent', () => {
    let component: UserFiltersComponent;
    let fixture: ComponentFixture<UserFiltersComponent>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            schemas: [NO_ERRORS_SCHEMA],
            declarations: [UserFiltersComponent],
            imports: [MatCheckboxModule, MatButtonModule, MatDividerModule, FontAwesomeModule]
        }).compileComponents();
        const library = TestBed.inject(FaIconLibrary);
        library.addIcons(faSave);
    });

    beforeEach(() => {
        fixture = TestBed.createComponent(UserFiltersComponent);
        component = fixture.componentInstance;
    });

    it('should initialize columns based on screenName', () => {
        const userFilters: IUserFilters = {
            screenName: 'Location Size',
            filters: ''
        };

        component.userFilters = userFilters;
        expect(component.columns).toEqual(LOCATION_SIZE_ALL_COLS);
    });

    it('should select and deselect all filters when checkbox is toggled', () => {
        const userFilters: IUserFilters = {
            screenName: 'Location Size',
            filters: "{\"localShopCode\": true,\"hfmShopCode\": true }"
        };

        component.userFilters = userFilters;
        fixture.detectChanges();

        const checkbox = fixture.debugElement.query(By.css('mat-checkbox'));
        checkbox.triggerEventHandler('change', { checked: true } as MatCheckboxChange);

        component.filters.forEach(filter => {
            expect(filter.isVisible).toBe(true);
        });

        checkbox.triggerEventHandler('change', { checked: false } as MatCheckboxChange);
        component.filters.forEach(filter => {
            expect(filter.isVisible).toBe(false);
        });
    });

    it('should sort filters based on column order', () => {
        component.columns = [
            { field: 'name', header: 'Name' },
            { field: 'age', header: 'Age' },
            { field: 'location', header: 'Location' }
        ] as any[];

        component.filters = [
            { header: 'Location', field: 'location', isVisible: true },
            { header: 'Name', field: 'name', isVisible: true },
            { header: 'Age', field: 'age', isVisible: true }
        ];

        component.sortFiltersByColumns();

        expect(component.filters[0].field).toBe('name');
        expect(component.filters[1].field).toBe('age');
        expect(component.filters[2].field).toBe('location');
    });

    it('should emit filters when save() is called', () => {
        jest.spyOn(component.onUserFiltersSave, 'next');
        component.filters = [
            { header: 'Name', field: 'name', isVisible: true },
            { header: 'Age', field: 'age', isVisible: false }
        ];
        component.save();
        expect(component.onUserFiltersSave.next).toHaveBeenCalledWith(component.filters);
    });

    it('should instantiate columns based on screenName', () => {
        const userFilters: IUserFilters = {
            screenName: 'Location Layout Overview',
            filters: ''
        };
        component.userFilters = userFilters;
        expect(component.columns).toEqual(LOCATION_LAYOUT_ALL_COLUMNS);
    });

    it('should not instantiate columns if userFilters is null', () => {
        component.columns = [{ header: 'Test', field: 'test', type: 'string', columnSize: 100 }];
        component.userFilters = null;
        expect(component.columns).toEqual([{ header: 'Test', field: 'test', type: 'string', columnSize: 100 }]);
    });

    it('should instantiate filters based on userFilters.filters', () => {
        component.columns = [
            { header: 'Name', field: 'name', type: 'string', columnSize: 100 } as IGridColumn,
            { header: 'Age', field: 'age', type: 'number', columnSize: 100 } as IGridColumn,
        ];
        const userFilters: IUserFilters = {
            screenName: 'Location Management',
            filters: "{\"localShopCode\": true,\"hfmShopCode\": true }"
        };
        component.userFilters = userFilters;
        expect(component.filters).toEqual([]);
    });

    it('should not instantiate filters if userFilters is null', () => {
        component.filters = [{ header: 'Test', field: 'test', isVisible: true }];
        component.userFilters = null;
        expect(component.filters).toEqual([{ header: 'Test', field: 'test', isVisible: true }]);
    });

});
