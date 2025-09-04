import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ChangeDetectorRef } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { LocationManagementTrackByService } from 'app/location-management/utils/location-management-track-by.service';
import { HelperService } from 'app/location-management/utils/services/helper.service';
import { TableModule } from 'primeng/table';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { BranchTableComponent } from './branch-table.component';
import { BranchDataService } from '../branch-data.service';
import { BranchService } from '../branch.service';
import { of } from 'rxjs';
import { HttpResponse } from '@angular/common/http';

describe('BranchTableComponent', () => {
    let component: BranchTableComponent;
    let fixture: ComponentFixture<BranchTableComponent>;
    let branchDataService: BranchDataService;
    let branchService: BranchService;

    beforeEach(() => {
        TestBed.configureTestingModule({
            declarations: [ BranchTableComponent ],
            providers: [
                LocationManagementTrackByService,
                { provide: MatDialog, useValue: {} },
                ChangeDetectorRef,
                HelperService
            ],
            imports: [TableModule, HttpClientTestingModule]
        }).compileComponents();

        fixture = TestBed.createComponent(BranchTableComponent);
        component = fixture.componentInstance;
        branchDataService = TestBed.inject(BranchDataService);
        branchService = TestBed.inject(BranchService);
    });

    it('should create component', () => {
        expect(component).toBeTruthy();
    });

    it('should listen to search changes on init', () => {
        const getCurrentSearchSpy = jest.spyOn(branchDataService, 'getCurrentSearch');

        component.ngOnInit();

        expect(getCurrentSearchSpy).toHaveBeenCalledTimes(1);
    });

    it('should clear filters when listening to search', () => {
        const clearFiltersSpy = jest.spyOn(component, 'clearFilters');

        component.ngOnInit();
        component.lazyLoadEvent = {rows: 20};
        branchDataService.setCurrentSearch('abc');

        expect(clearFiltersSpy).toHaveBeenCalled();
    });

    it('should populate transit location table when lazy loading', () => {
        const populateSpy = jest.spyOn(branchService, 'getBranch');

        component.ngOnInit();
        component.lazyLoad({});

        expect(populateSpy).toHaveBeenCalled();
    });

    it('should set records when populating', () => {
        const body = {content: [], totalElements: 0};
        jest.spyOn(branchService, 'getBranch').mockReturnValue(of(new HttpResponse({body})));
        const emitTableDataSpy = jest.spyOn(component, 'emitTableData');

        component.ngOnInit();
        component.lazyLoad({});

        expect(emitTableDataSpy).toHaveBeenCalled();
    });
});