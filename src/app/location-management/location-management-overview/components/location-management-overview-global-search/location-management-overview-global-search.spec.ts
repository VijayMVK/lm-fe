import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LocationManagementOverviewGlobalSearchComponent } from './location-management-overview-global-search.component';
import { LocationManagementOverviewDataService } from '../../location-management-overview-data.service';
import { OverviewPageSessionStorageService } from 'app/location-management/utils/overview-page-session-storage.service';
import { ElementRef } from '@angular/core';
import { of } from 'rxjs';

describe('LocationManagementOverviewGlobalSearchComponent', () => {
    let component: LocationManagementOverviewGlobalSearchComponent;
    let fixture: ComponentFixture<LocationManagementOverviewGlobalSearchComponent>;

    const dataServiceMock = {
        setCurrentSearch: jest.fn(),
        getTableParamsSubject: jest.fn().mockReturnValue(of({})),
        getCurrentSearch: jest.fn().mockReturnValue(of('mockSearch'))
    };

    const storageServiceMock = {
        setObjectName: jest.fn(),
        isObjectInSessionStorage: jest.fn().mockReturnValue(true),
        updateGlobalSearch: jest.fn().mockReturnValue('storedSearch')
    };

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            declarations: [LocationManagementOverviewGlobalSearchComponent],
            providers: [
                { provide: LocationManagementOverviewDataService, useValue: dataServiceMock },
                { provide: OverviewPageSessionStorageService, useValue: storageServiceMock }
            ]
        }).compileComponents();

        fixture = TestBed.createComponent(LocationManagementOverviewGlobalSearchComponent);
        component = fixture.componentInstance;
        component.searchInput = new ElementRef(document.createElement('input'));
        fixture.detectChanges();
    });

    it('should create the component', () => {
        expect(component).toBeTruthy();
    });

    it('should emit current search', () => {
        component.currentSearch = 'test';
        component.emitCurrentSearch();
        expect(dataServiceMock.setCurrentSearch).toHaveBeenCalledWith('test');
    });

    it('should clear search', () => {
        component.clearSearch();
        expect(component.currentSearch).toBeNull();
        expect(dataServiceMock.setCurrentSearch).toHaveBeenCalledWith(null);
    });

    it('should update from session storage on init', () => {
        component.ngOnInit();
        expect(storageServiceMock.updateGlobalSearch).toHaveBeenCalled();
        expect(component.currentSearch).toBe('storedSearch');
    });
});