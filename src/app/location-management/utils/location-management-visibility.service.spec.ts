import { TestBed } from '@angular/core/testing';
import { LocationManagementVisibilityService } from './location-management-visibility.service';
import { LocationAddEditFormField } from 'app/location-management/utils/models/form-field.model';
import { ILocationDetails } from '../models/location-details.model';
import { GENERAL_CHANNELS, GENERAL_SHOP_TYPES, LOCATION_STATUS, LOCATION_BRANDS, LOCATION_TYPES } from './location-management-form.constants';
import { HelperService } from 'app/location-management/utils/services/helper.service';
import { ILookup } from './models/lookup.model';

describe('LocationManagementVisibilityService', () => {
    let service: LocationManagementVisibilityService;
    const helperServiceMock = {
        getCode: jest.fn().mockImplementation((value) => { return value })
    };
    beforeEach(() => {
        TestBed.configureTestingModule({
            providers: [{ provide: HelperService, useValue: helperServiceMock }]
        });
        service = TestBed.inject(LocationManagementVisibilityService);
    });

    it('should be created', () => {
        expect(service).toBeTruthy();
    });

    describe('when expecting true', () => {
        it('should return fieldIsVisible true on permanently visible field', () => {
            const field: LocationAddEditFormField = { field: 'field' };
            const result: boolean = service.isFieldVisible(field, {}, false);
            expect(result).toBe(true);
        });

        it('should return isWarehouseForDamagedGoodsVisible true on channel warehouse', () => {
            const field: LocationAddEditFormField = { visibleIf: 'isWarehouseForDamagedGoodsVisible' };
            const reqData: ILocationDetails = { channel: <ILookup> GENERAL_CHANNELS.WAREHOUSE };
            const result: boolean = service.isFieldVisible(field, reqData, false);
            expect(result).toBe(true);
        });

        it('should return isWalkthroughVisible true on shop type core main', () => {
            const field: LocationAddEditFormField = { visibleIf: 'isWalkthroughVisible' };
            const reqData: ILocationDetails = { shopType: GENERAL_SHOP_TYPES.CORE_MAIN };
            const result: boolean = service.isFieldVisible(field, reqData, false);
            expect(result).toBe(true);
        });

        it('should return isHudsonConceptVisible true on shop type hudson', () => {
            const field: LocationAddEditFormField = { visibleIf: 'isHudsonConceptVisible' };
            const reqData: ILocationDetails = { shopType: GENERAL_SHOP_TYPES.HUDSON };
            const result: boolean = service.isFieldVisible(field, reqData, false);
            expect(result).toBe(true);
        });


        it('should return isAvoltaBrandVisible true on location brand avolta brand', () => {
            const field: LocationAddEditFormField = { visibleIf: 'isAvoltaBrandVisible' };
            const reqData: ILocationDetails = { locationBrand: LOCATION_BRANDS.AVOLTA_BRAND };
            const result: boolean = service.isFieldVisible(field, reqData, false);
            expect(result).toBe(true);
        });

        it('should return isRetailMonoBrandVisible true on location brand external retailMonoBrand', () => {
            const field: LocationAddEditFormField = { visibleIf: 'isRetailMonoBrandVisible' };
            const reqData: ILocationDetails = { locationBrand: LOCATION_BRANDS.EXTERNAL_RETAIL_MONOBRAND };
            const result: boolean = service.isFieldVisible(field, reqData, false);
            expect(result).toBe(true);
        });

        it('should return isMultibrandVisible true on location brand external retail multibrand', () => {
            const field: LocationAddEditFormField = { visibleIf: 'isMultibrandVisible' };
            const reqData: ILocationDetails = { locationBrand: LOCATION_BRANDS.EXTERNAL_RETAIL_MULTIBRAND };
            const result: boolean = service.isFieldVisible(field, reqData, false);
            expect(result).toBe(true);
        });

        it('should return isTemporaryClosingDateVisible true on location status temporary closed', () => {
            const field: LocationAddEditFormField = { visibleIf: 'isTemporaryClosingDateVisible' };
            const reqData: ILocationDetails = { locationStatus: LOCATION_STATUS.TEMPORARY_CLOSED };
            const result: boolean = service.isFieldVisible(field, reqData, false);
            expect(result).toBe(true);
        });

        it('should return isReopeningDateVisible true on currentLocationStatus open and lastLocationStatus temporary closed', () => {
            const field: LocationAddEditFormField = { visibleIf: 'isReopeningDateVisible' };
            const reqData: ILocationDetails = { locationStatus: LOCATION_STATUS.OPEN, lastLocationStatus: LOCATION_STATUS.TEMPORARY_CLOSED };
            const result: boolean = service.isFieldVisible(field, reqData, false);
            expect(result).toBe(true);
        });

        it('should return isStatusChangeReasonVisible true on available transition', () => {
            const field: LocationAddEditFormField = { visibleIf: 'isStatusChangeReasonVisible' };
            const reqData: ILocationDetails = { locationStatus: LOCATION_STATUS.TEMPORARY_CLOSED, lastLocationStatus: LOCATION_STATUS.SEASONAL };
            const result: boolean = service.isFieldVisible(field, reqData, true);
            expect(result).toBe(true);
        });
    });


    describe('when expecting false', () => {

        it('should return isWarehouseForDamagedGoodsVisible false on channel dummy', () => {
            const AIRPORT: ILookup = {code: 'Airport', description: 'Airport', id: 1};
            const field: LocationAddEditFormField = { visibleIf: 'isWarehouseForDamagedGoodsVisible' };
            const reqData: ILocationDetails = { channel: AIRPORT };
            const result: boolean = service.isFieldVisible(field, reqData, false);
            expect(result).toBe(false);
        });

        it('should return isWalkthroughVisible false on shop type dummy', () => {
            const field: LocationAddEditFormField = { visibleIf: 'isWalkthroughVisible' };
            const reqData: ILocationDetails = { shopType: 'dummy' };
            const result: boolean = service.isFieldVisible(field, reqData, false);
            expect(result).toBe(false);
        });

        it('should return isHudsonConceptVisible false on shop type dummy', () => {
            const field: LocationAddEditFormField = { visibleIf: 'isHudsonConceptVisible' };
            const reqData: ILocationDetails = { shopType: 'dummy' };
            const result: boolean = service.isFieldVisible(field, reqData, false);
            expect(result).toBe(false);
        });

        it('should return isAvoltaBrandVisible false on location brand dummy', () => {
            const field: LocationAddEditFormField = { visibleIf: 'isAvoltaBrandVisible' };
            const reqData: ILocationDetails = { locationBrand: 'dummy' };
            const result: boolean = service.isFieldVisible(field, reqData, false);
            expect(result).toBe(false);
        });



        it('should return isRetailMonoBrandVisible false on location brand dummy', () => {
            const field: LocationAddEditFormField = { visibleIf: 'isRetailMonoBrandVisible' };
            const reqData: ILocationDetails = { locationBrand: 'dummy' };
            const result: boolean = service.isFieldVisible(field, reqData, false);
            expect(result).toBe(false);
        });

        it('should return isMultibrandVisible false on location brand dummy', () => {
            const field: LocationAddEditFormField = { visibleIf: 'isMultibrandVisible' };
            const reqData: ILocationDetails = { locationBrand: 'dummy' };
            const result: boolean = service.isFieldVisible(field, reqData, false);
            expect(result).toBe(false);
        });

        it('should return isTemporaryClosingDateVisible false on location status dummy', () => {
            const field: LocationAddEditFormField = { visibleIf: 'isTemporaryClosingDateVisible' };
            const reqData: ILocationDetails = { locationStatus: 'dummy' };
            const result: boolean = service.isFieldVisible(field, reqData, false);
            expect(result).toBe(false);
        });

        it('should return isReopeningDateVisible false on currentLocationStatus dummy and lastLocationStatus dummy', () => {
            const field: LocationAddEditFormField = { visibleIf: 'isReopeningDateVisible' };
            const reqData: ILocationDetails = { locationStatus: 'dummy', lastLocationStatus: 'dummy' };
            const result: boolean = service.isFieldVisible(field, reqData, false);
            expect(result).toBe(false);
        });

        it('should return isStatusChangeReasonVisible false on unavailable transition', () => {
            const field: LocationAddEditFormField = { visibleIf: 'isStatusChangeReasonVisible' };
            const reqData: ILocationDetails = { locationStatus: 'dummy', lastLocationStatus: 'dummy' };
            const result: boolean = service.isFieldVisible(field, reqData, true);
            expect(result).toBe(false);
        });
    });

    it('should return true when locationType is WAREHOUSE', () => {
        const mockReqData: ILocationDetails = {
            locationType: LOCATION_TYPES.WAREHOUSE
        };
        const result = service.isWarehouseTypeVisible(mockReqData);
        expect(result).toBe(true);
    });

    it('should return false when locationType is otherthan WAREHOUSE', () => {
        const mockReqData: ILocationDetails = {
            locationType: LOCATION_TYPES.ADMIN_NO_CONCEPT
        };
        const result = service.isWarehouseTypeVisible(mockReqData);
        expect(result).toBe(false);
    });
});