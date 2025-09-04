import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CompanyManagementOverviewGeneralSearchComponent } from './company-management-overview-general-search.component';
import { CompanyManagementOverviewDataService } from '../company-management-overview-data.service';
import { OverviewPageSessionStorageService } from 'app/location-management/utils/overview-page-session-storage.service';
import { LOCATION_SESSION_STORAGE } from 'app/location-management/utils/location-management-session-storage.constants';
import { of, Subject } from 'rxjs';


describe('CompanyManagementOverviewGeneralSearchComponent', () => {
    let component: CompanyManagementOverviewGeneralSearchComponent;
    let fixture: ComponentFixture<CompanyManagementOverviewGeneralSearchComponent>;

    let mockDataService: any;
    let mockSessionService: any;
    let mockStorageService: any;

    beforeEach(() => {
        mockDataService = {
            getCurrentKpiStatusList: jest.fn().mockReturnValue(of({})),
            setCurrentSearch: jest.fn()
        };

        mockSessionService = {
            setObjectName: jest.fn(),
            isObjectInSessionStorage: jest.fn(),
            updateGlobalSearch: jest.fn()
        };

        mockStorageService = {
            setObjectName: jest.fn(),
            isObjectInSessionStorage: jest.fn(),
            updateGlobalSearch: jest.fn()
        };

        TestBed.configureTestingModule({
            declarations: [CompanyManagementOverviewGeneralSearchComponent],
            providers: [
                { provide: CompanyManagementOverviewDataService, useValue: mockDataService },
                { provide: OverviewPageSessionStorageService, useValue: mockSessionService }
            ]
        });

        fixture = TestBed.createComponent(CompanyManagementOverviewGeneralSearchComponent);
        component = fixture.componentInstance;
    });

    it('should create', () => {
        expect(component).toBeTruthy();
        expect(mockSessionService.setObjectName).toHaveBeenCalledWith(LOCATION_SESSION_STORAGE.COMPANY_TABLE_PARAMS);
    });

    it('should call handleSearchInput on init', () => {
        const handleSearchInputSpy = jest.spyOn(component, 'handleSearchInput');

        component.ngOnInit();

        expect(handleSearchInputSpy).toHaveBeenCalled();
    });

    it('should call data service with currentSearch in emitCurrentSearch()', () => {
        component.currentSearch = 'Test Search';
        component.emitCurrentSearch();
        expect(mockDataService.setCurrentSearch).toHaveBeenCalledWith('Test Search');
    });

    it('should not update search from session storage if object not found', () => {
        mockSessionService.isObjectInSessionStorage.mockReturnValue(false);
        const updateSpy = jest.spyOn(component as any, 'updateGlobalSearchFromSessionStorage');
        component.checkSessionStorage();
        expect(updateSpy).not.toHaveBeenCalled();
    });

    it('should update currentSearch from session storage if present', () => {
        mockSessionService.isObjectInSessionStorage.mockReturnValue(true);
        mockSessionService.updateGlobalSearch.mockReturnValue('Stored Search');
        component.checkSessionStorage();
        expect(component.currentSearch).toBe('Stored Search');
    });

    it('clearSearch should nullify search and emit', () => {
        const emitSpy = jest.spyOn(component, 'emitCurrentSearch');
        component.currentSearch = 'text';
        component.clearSearch();
        expect(component.currentSearch).toBeNull();
        expect(emitSpy).toHaveBeenCalled();
    });

    it('should clear currentSearch when KPI list emits', () => {
        const subj = new Subject<string[]>();
        mockDataService.getCurrentKpiStatusList.mockReturnValue(subj.asObservable());
        (component as any).listenToKpiSelection();
        component.currentSearch = 'abc';
        subj.next(['A']);
        expect(component.currentSearch).toBe('');
    });

    it('should do nothing if no stored object', () => {
        mockStorageService.isObjectInSessionStorage.mockReturnValue(false);
        (component as any).updateGlobalSearchFromSessionStorage = jest.fn();
        component.checkSessionStorage();
        expect((component as any).updateGlobalSearchFromSessionStorage).not.toHaveBeenCalled();
    });
});