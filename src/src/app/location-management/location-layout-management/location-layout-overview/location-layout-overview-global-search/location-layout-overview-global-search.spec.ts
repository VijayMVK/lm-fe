import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ElementRef } from '@angular/core';
import { of, Subject } from 'rxjs';
import { LocationLayoutOverviewGlobalSearchComponent } from './location-layout-overview-global-search.component';
import { LocationLayoutOverviewDataService } from '../location-layout-overview-data.service';
import { OverviewPageSessionStorageService } from 'app/location-management/utils/overview-page-session-storage.service';

describe('LocationLayoutOverviewGlobalSearchComponent', () => {
  let component: LocationLayoutOverviewGlobalSearchComponent;
  let fixture: ComponentFixture<LocationLayoutOverviewGlobalSearchComponent>;
  let mockDataService: any;
  let mockStorageService: any;

  const mockSearchInputElement = {
    nativeElement: document.createElement('input')
  };

  beforeEach(async () => {
    mockDataService = {
      setCurrentSearch: jest.fn(),
      getCurrentSearch: jest.fn().mockReturnValue(of('')),
      getTableParamsSubject: jest.fn().mockReturnValue(of(null))
    };

    mockStorageService = {
      setObjectName: jest.fn(),
      isObjectInSessionStorage: jest.fn().mockReturnValue(false),
      updateGlobalSearch: jest.fn().mockReturnValue('storedSearch')
    };

    await TestBed.configureTestingModule({
      declarations: [LocationLayoutOverviewGlobalSearchComponent],
      providers: [
        { provide: LocationLayoutOverviewDataService, useValue: mockDataService },
        { provide: OverviewPageSessionStorageService, useValue: mockStorageService }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(LocationLayoutOverviewGlobalSearchComponent);
    component = fixture.componentInstance;
    component.searchInput = mockSearchInputElement as ElementRef;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should emit current search', () => {
    component.currentSearch = 'test';
    component.emitCurrentSearch();
    expect(mockDataService.setCurrentSearch).toHaveBeenCalledWith('test');
  });

  it('should clear search and emit null', () => {
    component.currentSearch = 'something';
    component.clearSearch();
    expect(component.currentSearch).toBeNull();
    expect(mockDataService.setCurrentSearch).toHaveBeenCalledWith(null);
  });

  it('should update currentSearch from getCurrentSearch', () => {
    const subject = new Subject<string>();
    mockDataService.getCurrentSearch.mockReturnValue(subject.asObservable());

    component.listenToSearchChanges();
    subject.next('updatedSearch');
    expect(component.currentSearch).toBe('updatedSearch');
  });

  it('should call updateGlobalSearchFromSessionStorage if session storage has object', () => {
    mockStorageService.isObjectInSessionStorage.mockReturnValue(true);
    mockStorageService.updateGlobalSearch.mockReturnValue('sessionSearch');

    component.checkSessionStorage();

    expect(component.currentSearch).toBe('sessionSearch');
    expect(mockStorageService.updateGlobalSearch).toHaveBeenCalled();
  });
});