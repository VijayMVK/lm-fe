import { ComponentFixture, TestBed, fakeAsync, tick, waitForAsync } from '@angular/core/testing';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { ChangeDetectorRef } from '@angular/core';
import { of } from 'rxjs';
import { TreeTableModule } from 'primeng/treetable';
import { OrganicGrowthOverviewService } from '../organic-growth-overview.service';
import { ScopePipe } from 'app/location-management/utils/organic-growth-scope.pipe';
import { HelperService } from 'app/location-management/utils/services/helper.service';
import { OrganicGrowthHistoryDialogComponent } from './organic-growth-history-dialog.component';
import { HISTORY_STANDARD_COLUMNS } from './organic-growth-history-dialog.constants';
import { IOrganicGrowthHistory, IOrganicGrowthHistoryData } from '../../models/organic-growth.model';
import { MatButtonModule } from '@angular/material/button';
import { MatTooltipModule } from '@angular/material/tooltip';
import { FaIconLibrary, FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { faCheck } from '@fortawesome/free-solid-svg-icons';

describe('OrganicGrowthHistoryDialogComponent', () => {
    let component: OrganicGrowthHistoryDialogComponent;
    let fixture: ComponentFixture<OrganicGrowthHistoryDialogComponent>;
    let mockDialogRef;
    let mockOverviewService;
    let mockHelperService;

    const mockData: IOrganicGrowthHistoryData = {
        ogId: 1,
        label: 'OG',
        selectedField: 'fieldA'
    };

    beforeEach(waitForAsync(() => {
        mockDialogRef = {
            close: jest.fn()
        };

        mockOverviewService = {
            getHistory: jest.fn().mockReturnValue(of([{
                historyField: {
                    history: 'Sample History'
                }
            } as IOrganicGrowthHistory]))
        };

        mockHelperService = {
            treeTableHasVerticalScrollbar: jest.fn().mockReturnValue('some-class'),
            detectChanges: jest.fn()
        };

        TestBed.configureTestingModule({
            declarations: [OrganicGrowthHistoryDialogComponent, ScopePipe],
            imports: [TreeTableModule, MatDialogModule, MatTooltipModule, MatButtonModule, FontAwesomeModule],
            providers: [
                { provide: MatDialogRef, useValue: mockDialogRef },
                { provide: MAT_DIALOG_DATA, useValue: mockData },
                { provide: OrganicGrowthOverviewService, useValue: mockOverviewService },
                { provide: HelperService, useValue: mockHelperService },
                ChangeDetectorRef
            ]
        }).compileComponents();
        const library = TestBed.inject(FaIconLibrary);
        library.addIcons(faCheck);
    }));

    beforeEach(() => {
        fixture = TestBed.createComponent(OrganicGrowthHistoryDialogComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should initialize with standard columns and load history data', () => {
        component.ngOnInit();
        expect(component.tableColumns).toEqual(HISTORY_STANDARD_COLUMNS);
        expect(component.rows.length).toBeGreaterThan(0);
        expect(mockOverviewService.getHistory).toHaveBeenCalledWith({
            fieldName: 'fieldA',
            ogId: 1
        });
    });

    it('should map history data to tree nodes correctly', () => {
        const historyMock: IOrganicGrowthHistory[] = [{ id: 1, lastUpdatedBy: 'User 1', historyField: { history: 'Change 1', type: 'text' }, lastUpdatedDate: '2024-12-01' }];
        const treeNodes = component.mapDataToRegularField(historyMock);
        expect(treeNodes[0].data.history).toBe('Change 1');
    });

    it('should close the dialog', () => {
        component.close();
        expect(mockDialogRef.close).toHaveBeenCalled();
    });

    it('should handle empty history data gracefully', () => {
        mockOverviewService.getHistory.mockReturnValue(of([]));
        component.ngOnInit();
        expect(component.rows.length).toBe(0);
    });

    it('should set HISTORY_STANDARD_COLUMNS on ngOnInit', () => {
        component.ngOnInit();
        expect(component.tableColumns).toEqual(HISTORY_STANDARD_COLUMNS);
    });

    it('should call close method of dialogRef when close is triggered', () => {
        component.close();
        expect(mockDialogRef.close).toHaveBeenCalled();
    });

    it('should initialize with default columns and fetch history data', () => {
        const mockHistory = [
            {
                id: 1,
                lastUpdatedBy: 'User A',
                lastUpdatedDate: '2024-12-01',
                historyField: { type: 'text', history: 'Updated Field A' }
            }
        ];

        mockOverviewService.getHistory.mockReturnValue(of(mockHistory));
        component.getHistoryData();
        expect(mockOverviewService.getHistory).toHaveBeenCalledWith({
            fieldName: 'fieldA',
            ogId: 1
        });

        expect(component.rows).toEqual([
            {
                data: {
                    id: 1,
                    lastUpdatedBy: 'User A',
                    lastUpdatedDate: '2024-12-01',
                    historyField: { type: 'text', history: 'Updated Field A' },
                    history: 'Updated Field A'
                }
            }
        ]);
    });

    it('should handle empty history data gracefully', fakeAsync(() => {
        mockOverviewService.getHistory.mockReturnValue(of([]));
        component.getHistoryData();
        tick();
        fixture.detectChanges();
        expect(component.rows).toEqual([]);
    }));

    it('should close the dialog when close is called', () => {
        component.close();
        expect(mockDialogRef.close).toHaveBeenCalled();
    });

    it('should dynamically apply scrollbar class based on helper service result', fakeAsync(() => {
        mockHelperService.treeTableHasVerticalScrollbar.mockReturnValue('has-scrollbar');
        component.fixTableAlignment();
        tick();
        fixture.detectChanges();
        expect(mockHelperService.treeTableHasVerticalScrollbar).toHaveBeenCalledWith(component.historyTreeTable);
        expect(component.treeTableVerticalScrollbarClass).toBe('has-scrollbar');
        expect(mockHelperService.detectChanges).toHaveBeenCalled();
    }));

    it('should map history data to TreeNode structure correctly', () => {
        const historyData = [
            {
                id: 1,
                lastUpdatedBy: 'User A',
                lastUpdatedDate: '2024-12-01',
                historyField: { type: 'text', history: 'Updated Field A' }
            }
        ];

        const treeNodes = component.mapDataToRegularField(historyData);
        expect(treeNodes).toEqual([
            {
                data: {
                    id: 1,
                    lastUpdatedBy: 'User A',
                    lastUpdatedDate: '2024-12-01',
                    historyField: { type: 'text', history: 'Updated Field A' },
                    history: 'Updated Field A'
                }
            }
        ]);
    });
});