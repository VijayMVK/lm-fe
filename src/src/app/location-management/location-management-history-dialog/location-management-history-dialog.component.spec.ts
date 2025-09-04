import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { LocationManagementHistoryDialogComponent } from './location-management-history-dialog.component';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { UnitSymbolPipe } from '../utils/unit-symbol.pipe';
import { ILocationHistoryDialogData } from '../models/location-management-history-dialog-data.model';
import { SQM_VALUE } from '../units-of-measure/units-of-measure.constants';
import { LOCATION_OPERATIONAL_DETAILS_SECTION } from '../utils/location-management-form-sections/location-operational-details-section';
import { HISTORY_FB_MULTIBRAND_COLUMNS, HISTORY_STANDARD_COLUMNS } from './location-management-history-table.constants';
import { LocationManagementAddEditService } from '../location-management-add-edit/location-management-add-edit.service';
import { of } from 'rxjs';
import { TreeTableModule } from 'primeng/treetable';

describe('LocationManagementHistoryDialogComponent', () => {
    let component: LocationManagementHistoryDialogComponent;
    let fixture: ComponentFixture<LocationManagementHistoryDialogComponent>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            declarations: [LocationManagementHistoryDialogComponent, UnitSymbolPipe],
            providers: [{ provide: MatDialogRef, useValue: { close: jest.fn()}}, { provide: MAT_DIALOG_DATA, useValue: {} }],
            imports: [HttpClientTestingModule, TreeTableModule]
        }).compileComponents();
    });

    describe('Independent Methods', () => {
        const GENERAL_DIALOG_DATA: ILocationHistoryDialogData = {
            selectedField: {label: 'Dummy', field: 'dummy'},
            locationId: 1,
            unitOfMeasure: SQM_VALUE
        };

        beforeEach(() => {
            TestBed.overrideProvider(MAT_DIALOG_DATA, {useValue: GENERAL_DIALOG_DATA});
            fixture = TestBed.createComponent(LocationManagementHistoryDialogComponent);
            component = fixture.componentInstance;
            component.ngOnInit();
            fixture.detectChanges();

        });

        it('Should create', () => {
            expect(component).toBeTruthy();
        });

        it('Should set treeTableVerticalScrollbarClass when calling onViewInit', () => {
            jest.useFakeTimers();
            component.ngAfterViewInit();
            jest.runAllTimers();

            expect(component.treeTableVerticalScrollbarClass).toBeDefined();
            expect(component.treeTableVerticalScrollbarClass).toEqual('');
        });

        it('Should set treeTableVerticalScrollbarClass when calling onViewInit', () => {
            jest.useFakeTimers();
            component.ngAfterViewChecked();
            jest.runAllTimers();

            expect(component.treeTableVerticalScrollbarClass).toBeDefined();
            expect(component.treeTableVerticalScrollbarClass).toEqual('');
        });

        it('Should close dialog when method is called', () => {
            const dialogRefSpy: jest.SpyInstance = jest.spyOn(component.dialogRef, 'close');

            component.close();

            expect(dialogRefSpy).toHaveBeenCalled();
        });
    });

    describe('External FB Multibrand Methods', () => {
        let locationManagementAddEditService: LocationManagementAddEditService;
        let getHistorySpy: jest.SpyInstance;

        const GENERAL_DIALOG_DATA: ILocationHistoryDialogData = {
            selectedField: LOCATION_OPERATIONAL_DETAILS_SECTION.fields.find(f => f.field === 'fbMultiBrand'),
            locationId: 1,
            unitOfMeasure: SQM_VALUE
        };

        const LOCATION_HISTORY_RESPONSE: any[] =[
            {
                historyField: {
                    history: [{
                        code: "b1",
                        id: 4366
                    }]
                },
                id: 1,
                updatedBy: 'admin',
                updatedDate: new Date()
            }
        ];

        beforeEach(() => {
            TestBed.overrideProvider(MAT_DIALOG_DATA, {useValue: GENERAL_DIALOG_DATA});
            fixture = TestBed.createComponent(LocationManagementHistoryDialogComponent);
            component = fixture.componentInstance;

            locationManagementAddEditService = TestBed.inject(LocationManagementAddEditService);


            getHistorySpy = jest.spyOn(locationManagementAddEditService, 'getHistory').mockReturnValue(of(LOCATION_HISTORY_RESPONSE));
            component.ngOnInit();
            fixture.detectChanges();
        });

        it('Should properly set mapping method and table columns', () => {
            expect(component.mappingMethod).toEqual('mapDataToFbMultiBrand');
            expect(component.tableColumns).toEqual(HISTORY_STANDARD_COLUMNS.concat(HISTORY_FB_MULTIBRAND_COLUMNS));
        });

        it('Should properly map data on field FbMultiBrand',() => {
            expect(getHistorySpy).toHaveBeenCalledWith({fieldName: 'fbMultiBrand', locationId: 1});
            expect(component.rows).toBeDefined();
            expect(component.rows.length).toEqual(1);
        });
    });

    describe('mapTableColumnsByField', () => {
        it('should add TOTAL_OPERATIONAL_SPACE_COLUMNS if selectedField is "totalCommercialSpace"', () => {
            const mockSelectedField = { field: 'totalCommercialSpace' };
            component.selectedField = mockSelectedField;
            component.tableColumns = [];
            jest.spyOn(component, 'fieldIsExpandable').mockReturnValue(true);
            jest.spyOn(component, 'fieldIsDynamic').mockReturnValue(true);
            component.mapTableColumnsByField();
            expect(component.mappingMethod).toBe('mapDataTotoTalOperationalSpace');
        });

        it('should return early if fieldIsExpandable and fieldIsDynamic are false', () => {
            component.fieldIsExpandable = jest.fn(() => false);
            component.fieldIsDynamic = jest.fn(() => false);
            component.mapTableColumnsByField();
            expect(component.tableColumns).toEqual(JSON.parse(JSON.stringify(HISTORY_STANDARD_COLUMNS)));
            expect(component.mappingMethod).toBe('mapDataToRegularField');
        });
    });

    describe('mapDataTotoTalOperationalSpace', () => {
        it('should transform the history data correctly', () => {
            const mockHistory = [
                {
                    historyField: {
                        totalOperationalSpace: '1000',
                        effectiveDate: '2025-02-12'
                    }
                },
                {
                    historyField: {
                        totalOperationalSpace: '2000',
                        effectiveDate: '2025-02-13'
                    }
                }
            ];
            const result = component.mapDataTotoTalOperationalSpace(mockHistory);
            expect(result).toEqual([
                {
                    data: {
                        history: '1000',
                        effectiveDate: '2025-02-12',
                        historyField: {
                            effectiveDate: "2025-02-12",
                            totalOperationalSpace: "1000",
                        },
                    }
                },
                {
                    data: {
                        history: '2000',
                        effectiveDate: '2025-02-13',
                        historyField: {
                            effectiveDate: "2025-02-13",
                            totalOperationalSpace: "2000",
                        },
                    }
                }
            ]);
        });
    });
});