import { ComponentFixture, TestBed } from "@angular/core/testing";
import { HttpClientTestingModule } from "@angular/common/http/testing";
import { MatMenuModule } from "@angular/material/menu";
import { of } from "rxjs";
import { HttpHeaders, HttpResponse } from "@angular/common/http";
import { BranchDataService } from "../branch-data.service";
import { BranchActionsComponent } from "./branch-actions.component";
import { BranchService } from "../branch.service";

describe('Branch Actions', () => {
    let component: BranchActionsComponent;
    let fixture: ComponentFixture<BranchActionsComponent>;
    let branchDataService: BranchDataService;
    let branchService: BranchService;

    beforeEach(() => {
        TestBed.configureTestingModule({
            declarations: [BranchActionsComponent],
            imports: [HttpClientTestingModule, MatMenuModule]
        }).compileComponents();

        fixture = TestBed.createComponent(BranchActionsComponent);
        component = fixture.componentInstance;

        branchDataService = TestBed.inject(BranchDataService);
        branchService = TestBed.inject(BranchService);

        fixture.detectChanges();
    });

    it('should instantiate the component', () => {
        expect(component).toBeTruthy();
    });

    it('should listen to export params change on init', () => {
        const getTableDataSpy: jest.SpyInstance = jest.spyOn(branchDataService, 'getTableData');

        component.ngOnInit();

        expect(getTableDataSpy).toHaveBeenCalled();
    });

    it('should update export params on receiving table data', () => {
        jest.spyOn(branchDataService, 'getTableData').mockReturnValue(of({
            exportParams: {size: 20},
            gridHasRows: true
        }));

        component.ngOnInit();

        expect(component.exportParams).toEqual({size: 20});
        expect(component.gridHasRows).toBe(true);
    });

    it('exportExcelOperations should close the dialog',() => {
        const openDownloadDialog: jest.SpyInstance = jest.spyOn(window, 'open');
        global.URL.createObjectURL = jest.fn();
        const resp = of(new HttpResponse({
            headers: new HttpHeaders({fileName: 'fileName'}),
            body: new Blob()})
        );
        jest.spyOn(branchService, 'exportExcel').mockReturnValue(resp);
        component.exportParams = {};

        component.exportExcel();

        expect(openDownloadDialog).toHaveBeenCalled();
    });
});