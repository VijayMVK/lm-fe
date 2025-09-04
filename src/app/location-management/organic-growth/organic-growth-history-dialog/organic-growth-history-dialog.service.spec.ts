import { TestBed } from '@angular/core/testing';
import { MatDialog } from '@angular/material/dialog';
import { OrganicGrowthHistoryDialogService } from './organic-growth-history-dialog.service';
import { OrganicGrowthHistoryDialogComponent } from './organic-growth-history-dialog.component';

describe('OrganicGrowthHistoryDialogService', () => {
    let service: OrganicGrowthHistoryDialogService;
    let dialogMock: jest.Mocked<MatDialog>;

    beforeEach(() => {
        dialogMock = {
            open: jest.fn()
        } as unknown as jest.Mocked<MatDialog>;

        TestBed.configureTestingModule({
            providers: [
                OrganicGrowthHistoryDialogService,
                { provide: MatDialog, useValue: dialogMock }
            ]
        });
        service = TestBed.inject(OrganicGrowthHistoryDialogService);
    });

    it('should open the history pop-up with correct configuration', () => {
        const selectedField = 'fieldName';
        const label = 'Label Text';
        const ogId = 123;
        const dialogWidth = '500px';

        service.openHistoryPopUp(selectedField, label, dialogMock, ogId, dialogWidth);

        expect(dialogMock.open).toHaveBeenCalledWith(OrganicGrowthHistoryDialogComponent, {
            data: { selectedField, label, ogId },
            width: dialogWidth
        });
        expect(dialogMock.open).toHaveBeenCalledTimes(1);
    });
});
