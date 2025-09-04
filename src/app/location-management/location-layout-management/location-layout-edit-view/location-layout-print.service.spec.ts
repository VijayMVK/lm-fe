import { LocationLayoutPrintService } from './location-layout-print.service';
import { LocationLayoutEditViewService } from './location-layout-edit-view.service';
import { ParsingInProgressService } from 'app/location-management/parsing-in-progress-dialog/parsing-in-progress.service';
import { HelperService } from 'app/location-management/utils/services/helper.service';
import { of, throwError } from 'rxjs';
import { PDFDocument } from 'pdf-lib';

jest.mock('print-js', () => jest.fn());
jest.mock('pdf-lib', () => {
    const actual = jest.requireActual('pdf-lib');
    return {
        ...actual,
        PDFDocument: {
            create: jest.fn(),
            load: jest.fn(),
        }
    };
});

describe('LocationLayoutPrintService', () => {
    let service: LocationLayoutPrintService;
    let mockEditViewService: jest.Mocked<LocationLayoutEditViewService>;
    let mockParsingService: jest.Mocked<ParsingInProgressService>;
    let mockHelperService: jest.Mocked<HelperService>;

    const fakePdfDoc = {
        copyPages: jest.fn(),
        addPage: jest.fn(),
        save: jest.fn(),
        getPageIndices: () => [0]
    };

    beforeEach(() => {
        mockEditViewService = {
            downloadFile: jest.fn()
        } as any;

        mockParsingService = {
            openParsingInProgressDialog: jest.fn(),
            closeParsingInProgressDialog: jest.fn()
        } as any;

        mockHelperService = {
            triggerSnackBar: jest.fn()
        } as any;

        (PDFDocument.create as jest.Mock).mockResolvedValue(fakePdfDoc);
        (PDFDocument.load as jest.Mock).mockResolvedValue(fakePdfDoc);
        fakePdfDoc.copyPages.mockResolvedValue([{}]);

        service = new LocationLayoutPrintService(mockEditViewService, mockParsingService, mockHelperService);
    });

    afterEach(() => {
        jest.clearAllMocks();
    });


    it('should show snack bar if no successful responses', async () => {
        const fakeResponse = { status: 500 };
        mockEditViewService.downloadFile.mockReturnValue(of(fakeResponse));

        await service.printFiles([{ id: 1 } as any]);

        expect(mockHelperService.triggerSnackBar).toHaveBeenCalledWith(
            'Selection is invalid and cannot be processed.',
            5,
            'dismissable'
        );
        expect(mockParsingService.closeParsingInProgressDialog).toHaveBeenCalled();
    });


    it('should handle downloadFile throwing an error (catchError fallback)', async () => {
        const fileId = 1;
        const fakeFile = { id: fileId } as any;

        mockEditViewService.downloadFile.mockReturnValue(throwError(() => new Error('download error')));

        await service.printFiles([fakeFile]);

        expect(mockEditViewService.downloadFile).toHaveBeenCalledWith(fileId);
        expect(mockHelperService.triggerSnackBar).toHaveBeenCalled();
        expect(mockParsingService.closeParsingInProgressDialog).toHaveBeenCalled();
    });


    it('triggerInvalidSelectionSnackBar should call helperService', () => {
        service.triggerInvalidSelectionSnackBar();
        expect(mockHelperService.triggerSnackBar).toHaveBeenCalledWith(
            'Selection is invalid and cannot be processed.',
            5,
            'dismissable'
        );
    });
});