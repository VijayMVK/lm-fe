import { ComponentFixture, TestBed } from "@angular/core/testing";
import { HttpClientTestingModule } from "@angular/common/http/testing";
import { MatMenuModule } from "@angular/material/menu";
import { of } from "rxjs";
import { HttpHeaders, HttpResponse } from "@angular/common/http";
import { OperationsActionsComponent } from "./operations-actions.component";
import { OperationsDataService } from "../operations-data.service";
import { OperationsService } from "../operations.service";

describe('Operations Actions', () => {
    let component: OperationsActionsComponent;
    let fixture: ComponentFixture<OperationsActionsComponent>;
    let operationsDataService: OperationsDataService;
    let operationsService: OperationsService;

    beforeEach(() => {
        TestBed.configureTestingModule({
            declarations: [OperationsActionsComponent],
            imports: [HttpClientTestingModule, MatMenuModule]
        }).compileComponents();

        fixture = TestBed.createComponent(OperationsActionsComponent);
        component = fixture.componentInstance;

        operationsDataService = TestBed.inject(OperationsDataService);
        operationsService = TestBed.inject(OperationsService);

        fixture.detectChanges();
    });

    it('should instantiate the component', () => {
        expect(component).toBeTruthy();
    });

    it('should listen to export params change on init', () => {
        const getTableDataSpy: jest.SpyInstance = jest.spyOn(operationsDataService, 'getTableData');

        component.ngOnInit();

        expect(getTableDataSpy).toHaveBeenCalled();
    });

    it('should update export params on receiving table data', () => {
        jest.spyOn(operationsDataService, 'getTableData').mockReturnValue(of({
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
        jest.spyOn(operationsService, 'exportExcelOperations').mockReturnValue(resp);

        component.exportExcelOperations();

        expect(openDownloadDialog).toHaveBeenCalled();
    });

    it('exportExcelOperationsTransitLocations should close the dialog',() => {
        const openDownloadDialog: jest.SpyInstance = jest.spyOn(window, 'open');
        global.URL.createObjectURL = jest.fn();
        const resp = of(new HttpResponse({
            headers: new HttpHeaders({fileName: 'fileName'}),
            body: new Blob()})
        );
        jest.spyOn(operationsService, 'exportExcelOperationsTransitLocations').mockReturnValue(resp);

        component.exportExcelOperationsTransitLocations();

        expect(openDownloadDialog).toHaveBeenCalled();
    });
});