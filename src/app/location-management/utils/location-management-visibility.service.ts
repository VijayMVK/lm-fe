import { Injectable } from '@angular/core';
import { LocationAddEditFormField } from 'app/location-management/utils/models/form-field.model';
import { HelperService } from 'app/location-management/utils/services/helper.service';
import { ILocationDetails } from '../models/location-details.model';
import {
    CHANNELS_WITH_WAREHOUSE_FOR_DAMAGED_GOODS_VISIBLE,
    CURRENT_LOCATION_STATUSES_WITH_REOPENING_DATE_VISIBLE,
    LOCATION_STATUSES_WITH_REOPENING_DATE_VISIBLE,
    LOCATION_STATUSES_WITH_TEMPORARY_CLOSING_DATE_VISIBLE,
    LOCATION_BRANDS_WITH_AVOLTA_BRAND_VISIBLE,
    LOCATION_BRANDS_WITH_EXTERNAL_RETAIL_MONOBRAND_VISIBLE,
    LOCATION_BRANDS_WITH_EXTERNAL_RETAIL_MULTIBRAND_VISIBLE,
    SHOP_TYPES_WITH_HUDSON_CONCEPT_VISIBLE,
    SHOP_TYPES_WITH_MAIN_SHOP_IS_WALKTHROUGH_VISIBLE,
    STATUS_REASON_VALID_TRANSITIONS,
    SHOP_TYPES_WITH_SERVICE_FORMAT_VISIBLE,
    SHOP_TYPES_WITH_KITCHEN_CONCEPT_VISIBLE,
    LOCATION_BRANDS_WITH_AVOLTA_FB_BRAND_VISIBLE,
    LOCATION_BRANDS_WITH_AVOLTA_HYBRID_BRAND_VISIBLE,
    LOCATION_BRANDS_WITH_EXTERNAL_FB_MONOBRAND_VISIBLE,
    LOCATION_BRANDS_WITH_EXTERNAL_FB_MULTIBRAND_VISIBLE,
    LOCATION_BRAND_VISIBLE
} from './location-management-visibility.constants';
import { IAirport } from './airport.model';
import { BUSINESS_TYPE, LOCATION_TYPES } from './location-management-form.constants';
import { FormControl, UntypedFormGroup } from '@angular/forms';

@Injectable({
    providedIn: 'root'
})
export class LocationManagementVisibilityService {
    wsrl3FieldsVisible: boolean;
    constructor(private readonly helperService: HelperService) { }

    isFieldVisible(field: LocationAddEditFormField, reqData: ILocationDetails, isFormInFinalStatus: boolean, formData?: UntypedFormGroup): boolean {
        if (!field.visibleIf && !field.alwaysHidden) {
            return true;
        }

        if (field.alwaysHidden) {
            return false;
        }

        return this[field.visibleIf](reqData, isFormInFinalStatus, formData);
    }

    isWarehouseForDamagedGoodsVisible(reqData: ILocationDetails): boolean {
        const channel = this.helperService.getCode(reqData.channel);
        return !!channel && CHANNELS_WITH_WAREHOUSE_FOR_DAMAGED_GOODS_VISIBLE.includes(channel);
    }

    isWalkthroughVisible(reqData: ILocationDetails): boolean {
        const shopType = this.helperService.getCode(reqData.shopType);
        return !!shopType && SHOP_TYPES_WITH_MAIN_SHOP_IS_WALKTHROUGH_VISIBLE.includes(shopType);
    }

    isHudsonConceptVisible(reqData: ILocationDetails): boolean {
        const shopType = this.helperService.getCode(reqData.shopType);
        return !!shopType && SHOP_TYPES_WITH_HUDSON_CONCEPT_VISIBLE.includes(shopType);
    }

    isAvoltaBrandVisible(reqData: ILocationDetails): boolean {
        const locationBrand = reqData.locationBrand;
        return !!locationBrand && LOCATION_BRANDS_WITH_AVOLTA_BRAND_VISIBLE.includes(locationBrand);
    }

    isAvoltaFbBrandVisible(reqData: ILocationDetails): boolean {
        const locationBrand = reqData.locationBrand;
        return !!locationBrand && LOCATION_BRANDS_WITH_AVOLTA_FB_BRAND_VISIBLE.includes(locationBrand);
    }

    isAvoltaHybridBrandApplicable(reqData: ILocationDetails): boolean {
        const locationBrand = reqData.locationBrand;
        return !!locationBrand && LOCATION_BRANDS_WITH_AVOLTA_HYBRID_BRAND_VISIBLE.includes(locationBrand);
    }

    isRetailMonoBrandVisible(reqData: ILocationDetails): boolean {
        const locationBrand = reqData.locationBrand;
        return !!locationBrand && LOCATION_BRANDS_WITH_EXTERNAL_RETAIL_MONOBRAND_VISIBLE.includes(locationBrand);
    }

    isFbMonoBrandApplicable(reqData: ILocationDetails): boolean {
        const locationBrand = reqData.locationBrand;
        return !!locationBrand && LOCATION_BRANDS_WITH_EXTERNAL_FB_MONOBRAND_VISIBLE.includes(locationBrand);
    }

    isMultibrandVisible(reqData: ILocationDetails): boolean {
        const locationBrandValue = reqData.locationBrand;
        return LOCATION_BRANDS_WITH_EXTERNAL_RETAIL_MULTIBRAND_VISIBLE.includes(locationBrandValue);
    }

    isFbMultiBrandVisible(reqData: ILocationDetails): boolean {
        const locationBrandValue = reqData.locationBrand;
        return LOCATION_BRANDS_WITH_EXTERNAL_FB_MULTIBRAND_VISIBLE.includes(locationBrandValue);
    }

    isTemporaryClosingDateVisible(reqData: ILocationDetails): boolean {
        const locationStatus = this.helperService.getCode(reqData.locationStatus);
        return !!locationStatus && LOCATION_STATUSES_WITH_TEMPORARY_CLOSING_DATE_VISIBLE.includes(locationStatus);
    }

    isReopeningDateVisible(reqData: ILocationDetails): boolean {
        const locationStatus = this.helperService.getCode(reqData.locationStatus);
        return !!locationStatus && this.isReopeningDateMandatory(locationStatus, reqData);
    }

    isReportingAttributeVisible(reqData: ILocationDetails): boolean {
        return false;
    }

    isStatusChangeReasonVisible(reqData: ILocationDetails, isFormInFinalStatus: boolean): boolean {
        let fromStatus;
        let toStatus;

        if (this.noTransitionPerformed(reqData)) {
            fromStatus = this.helperService.getCode(reqData.latestLocationStatusFromHistory);
            toStatus = this.helperService.getCode(reqData.lastLocationStatus);
        } else {
            fromStatus = this.helperService.getCode(reqData.lastLocationStatus);
            toStatus = this.helperService.getCode(reqData.locationStatus);
        }
        const availableTransitions = STATUS_REASON_VALID_TRANSITIONS.has(fromStatus) ? STATUS_REASON_VALID_TRANSITIONS.get(fromStatus) : [];

        return (availableTransitions.includes(toStatus)) && isFormInFinalStatus;
    }

    noTransitionPerformed(reqData: ILocationDetails) {
        const toStatus = this.helperService.getCode(reqData.locationStatus);
        const fromStatus = this.helperService.getCode(reqData.lastLocationStatus);
        return toStatus === fromStatus;
    }

    isGlobalShopCodeVisible(reqData: ILocationDetails): boolean {
        return false;
    }

    isReopeningDateMandatory(locationStatus: string, reqData: ILocationDetails): boolean {
        const lastLocationStatus: any = reqData.lastLocationStatus;
        return (
            CURRENT_LOCATION_STATUSES_WITH_REOPENING_DATE_VISIBLE.includes(locationStatus) &&
            (LOCATION_STATUSES_WITH_REOPENING_DATE_VISIBLE.includes(lastLocationStatus) || reqData.isreopeningDate)
        );
    }

    isSecurityZoneVisible(requestData: ILocationDetails): boolean {
        return this.isTransitLocationTypeAirport(requestData);
    }

    isConcourseVisible(requestData: ILocationDetails): boolean {
        return this.isTransitLocationTypeAirport(requestData);
    }

    isGateVisible(requestData: ILocationDetails): boolean {
        return this.isTransitLocationTypeAirport(requestData);
    }

    isSchengenVisible(requestData: ILocationDetails, isFormInFinalStatus?: boolean, formData?: UntypedFormGroup): boolean {
        return this.isTransitLocationTypeAirport(requestData) && this.isRE1Region(requestData, formData);
    }

    isServiceFormatVisible(reqData: ILocationDetails): boolean {
        const shopType = this.helperService.getCode(reqData.shopType);
        return !!shopType && SHOP_TYPES_WITH_SERVICE_FORMAT_VISIBLE.includes(shopType);
    }

    isKitchenConceptVisible(reqData: ILocationDetails): boolean {
        const shopType = this.helperService.getCode(reqData.shopType);
        return !!shopType && SHOP_TYPES_WITH_KITCHEN_CONCEPT_VISIBLE.includes(shopType);
    }

    isLocalStoreCodeFBVisible(reqData: ILocationDetails): boolean {
        const businessType = reqData.businessType;
        return !!businessType && businessType === BUSINESS_TYPE.FB;
    }

    isWarehouseTypeVisible(reqData: ILocationDetails): boolean {
        return [LOCATION_TYPES.WAREHOUSE].includes(reqData?.locationType);
    }

    private isTransitLocationTypeAirport(requestData: ILocationDetails): boolean {
        const transitLocation: IAirport = requestData?.airport;
        return transitLocation?.type?.name === 'Airport';
    }

    private isRE1Region(requestData: ILocationDetails, formData?: UntypedFormGroup): boolean {
        let region = requestData?.region?.code;
        if (formData) {
            const regionCtrl: FormControl = formData.get('region') as FormControl;
            region = regionCtrl?.value?.code ?? region;
        }
        return region === 'RE1';
    }

    isLocationBrandVisible(requestData: ILocationDetails): boolean {
        return !LOCATION_BRAND_VISIBLE.includes(requestData?.locationType)
    }
}
