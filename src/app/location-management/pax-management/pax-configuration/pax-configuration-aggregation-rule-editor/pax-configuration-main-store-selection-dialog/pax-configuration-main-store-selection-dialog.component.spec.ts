import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PaxConfigurationMainStoreSelectionDialogComponent } from './pax-configuration-main-store-selection-dialog.component';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { HelperService } from 'app/location-management/utils/services/helper.service';
import { PaxConfigurationService } from '../../pax-configuration.service';
import { of } from 'rxjs';
import { LazyLoadEvent } from 'primeng/api';
import { ElementRef, NO_ERRORS_SCHEMA } from '@angular/core';
import { PaxScrollbarPipe } from 'app/location-management/utils/pax-scrollbar.pipe';
import { TableModule } from 'primeng/table';
import { MatRadioModule } from '@angular/material/radio';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatButtonModule } from '@angular/material/button';

describe('PaxConfigurationMainStoreSelectionDialogComponent', () => {
    let component: PaxConfigurationMainStoreSelectionDialogComponent;
    let fixture: ComponentFixture<PaxConfigurationMainStoreSelectionDialogComponent>;
    let mockDialogRef: any;
    let mockHelperService: any;
    let mockPaxConfigService: any;

    const mockData = {
        rule: { operation: { id: 1 }, terminal: { id: 2 }, terminalPassengerType: 'type' },
        configuration: { company: { id: 3 }, subregion: { id: 4 } },
        mainStore: { id: 5, name: 'Main Store' }
    };

    beforeEach(async () => {
        mockDialogRef = { close: jest.fn() };
        mockHelperService = { detectChanges: jest.fn(), sort: jest.fn().mockReturnValue('id,desc'), gridHasHorizontalScrollbar: jest.fn(), gridHasVerticalScrollbar: jest.fn() };
        mockPaxConfigService = { getStores: jest.fn().mockReturnValue(of({ body: { content: [], totalElements: 0 } })) };

        await TestBed.configureTestingModule({
            declarations: [PaxConfigurationMainStoreSelectionDialogComponent, PaxScrollbarPipe],
            schemas: [NO_ERRORS_SCHEMA],
            imports: [TableModule, MatDialogModule, MatRadioModule, MatTooltipModule, MatButtonModule],
            providers: [
                { provide: MAT_DIALOG_DATA, useValue: mockData },
                { provide: MatDialogRef, useValue: mockDialogRef },
                { provide: HelperService, useValue: mockHelperService },
                { provide: PaxConfigurationService, useValue: mockPaxConfigService }
            ]
        }).compileComponents();

        fixture = TestBed.createComponent(PaxConfigurationMainStoreSelectionDialogComponent);
        component = fixture.componentInstance;
        component.data = <any>{}; // Mocked @Input()
        component.lazyLoadEvent = {}; // Ensure inputs used in lifecycle hooks are set
        component.configuration = {};
        component.rule = {};
        component.mainStore = {};
        component.searchInput = {
            nativeElement: document.createElement('input'),
        } as ElementRef;
    });

    it('should initialize with injected data', () => {
        expect(component.rule).toEqual({});
        expect(component.configuration).toEqual({});
        expect(component.mainStore).toEqual({});
    });

    it('should clear search and emit search event', () => {
        jest.spyOn(component, 'emitCurrentSearch');
        component.clearSearch();

        expect(component.currentSearch).toBeNull();
        expect(component.emitCurrentSearch).toHaveBeenCalled();
    });

    it('should populate the main store table', () => {
        component.requestParams = {};
        component.populateMainStoreTable();

        expect(mockPaxConfigService.getStores).toHaveBeenCalledWith(component.requestParams);
        expect(component.tableRows).toEqual([]);
        expect(component.totalRecords).toBe(0);
    });

    it('should set request parameters and lazy load data', () => {
        const event: LazyLoadEvent = { first: 0, rows: 10, sortField: 'name', sortOrder: 1 };

        jest.spyOn(component, 'getRequestParams');
        jest.spyOn(component, 'populateMainStoreTable');

        component.lazyLoad(event);

        expect(component.lazyLoadEvent).toEqual(event);
        expect(component.getRequestParams).toHaveBeenCalledWith(event);
        expect(component.populateMainStoreTable).toHaveBeenCalled();
    });

    it('should identify if a store is the main store', () => {
        const otherStore = { id: 6, name: 'Other Store' };
        expect(component.isMainStore(otherStore)).toBe(false);
    });

    it('should set the main store and mark it as changed', () => {
        const store = { id: 6, name: 'New Main Store' };
        component.setMainStore(store);

        expect(component.mainStore).toEqual(store);
        expect(component.mainStoreChanged).toBe(true);
    });

    it('should close the dialog without a value', () => {
        component.close();
        expect(mockDialogRef.close).toHaveBeenCalledWith();
    });

    it('should close the dialog with the selected main store', () => {
        component.save();
        expect(mockDialogRef.close).toHaveBeenCalledWith(component.mainStore);
    });
});
