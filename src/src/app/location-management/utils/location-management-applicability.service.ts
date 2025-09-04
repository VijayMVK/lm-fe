import { Injectable } from '@angular/core';
import { USER_ROLE_TYPES } from '../utils/constants/user-types.constants';
import { LocationAddEditFormField } from 'app/location-management/utils/models/form-field.model';
import { ICountry } from 'app/location-management/utils/models/country.model';
import { HelperService } from 'app/location-management/utils/services/helper.service';
import { ILocationDetails } from '../models/location-details.model';
import {
    LOCATION_STATUSES_WITH_TEMPORARY_CLOSING_DATE,
    LOCATION_TYPES_WITH_DISTRIBUTION_CENTER,
    LOCATION_TYPES_WITH_LOCATION_BRAND,
    ERP_TYPES_WITH_SAP_SITE_GROUPING_REQUIRED
} from './location-management-applicability.constants';
import { BUSINESS_TYPE, LOCATION_STATUS } from './location-management-form.constants';
import { LocationManagementOptionsEditabilityService } from './location-management-options-editability.service';
import { LOCATION_BRANDS_WITH_AVOLTA_BRAND_VISIBLE, LOCATION_BRANDS_WITH_AVOLTA_FB_BRAND_VISIBLE, LOCATION_BRANDS_WITH_AVOLTA_HYBRID_BRAND_VISIBLE, LOCATION_BRANDS_WITH_EXTERNAL_FB_MONOBRAND_VISIBLE, LOCATION_BRANDS_WITH_EXTERNAL_FB_MULTIBRAND_VISIBLE, LOCATION_BRANDS_WITH_EXTERNAL_RETAIL_MONOBRAND_VISIBLE, LOCATION_BRANDS_WITH_EXTERNAL_RETAIL_MULTIBRAND_VISIBLE, SHOP_TYPES_WITH_HUDSON_CONCEPT_VISIBLE, SHOP_TYPES_WITH_KITCHEN_CONCEPT_VISIBLE, SHOP_TYPES_WITH_SERVICE_FORMAT_VISIBLE } from './location-management-visibility.constants';
import { LocationManagementPermissionsService } from './location-management-permissions.service';
import { DUFRY_GROUP, REQUEST_STATUS } from './location-management-general.constants';
import { FormControl, UntypedFormGroup } from '@angular/forms';
import { IBranch } from '../models/branch.model';
import { LocationManagementVisibilityService } from './location-management-visibility.service';

@Injectable({
    providedIn: 'root'
})
export class LocationManagementApplicabilityService {
    constructor(
        private readonly locationManagementOptionsEditabilityService: LocationManagementOptionsEditabilityService,
        private readonly locationManagementPermissionsService: LocationManagementPermissionsService,
        private readonly locationManagementVisibilityService: LocationManagementVisibilityService,
        private readonly helperService: HelperService
    ) {}

    isFieldApplicable(field: LocationAddEditFormField, requestData: ILocationDetails, isLocationExistent?: boolean, addEditForm?: UntypedFormGroup): boolean {
        switch (field.field) {
            case 'branch':
                return this.isBranchApplicable(requestData, addEditForm);
            case 'backOffice':
                return this.isBranchApplicable(requestData, addEditForm);
            case 'isDistributionCenter':
                return this.isDistributionCenterApplicable(requestData);
            case 'hudsonConcept':
                return this.isHudsonConceptApplicable(requestData);
            case 'terminal':
                return this.isTerminalApplicable(requestData);
            case 'locationStatus':
                return this.isLocationStatusApplicable(requestData);
            case 'openingDate':
                return this.isOpeningDateApplicable(requestData);
            case 'closingDate':
                return this.isClosingDateApplicable(requestData);
            case 'temporaryClosingDate':
                return this.isTemporaryClosingDateApplicable(requestData);
            case 'businessType':
                return this.isBusinessTypeApplicable(requestData, isLocationExistent);
            case 'securityZone':
                return this.isSecurityZoneApplicable(requestData, addEditForm);
            case 'serviceFormat':
                return this.isServiceFormatApplicable(requestData);
            case 'kitchenConcept':
                return this.isKitchenConceptApplicable(requestData);
            case 'locationBrand':
                return this.isLocationBrandApplicable(requestData);
            case 'avoltaBrand':
                return this.isAvoltaBrandApplicable(requestData);
            case 'avoltaFbBrand':
                return this.isAvoltaFbBrandApplicable(requestData);
            case 'avoltaHybridBrand':
                return this.isAvoltaHybridBrandApplicable(requestData);
            case 'retailMonoBrand':
                return this.isRetailMonoBrandApplicable(requestData);
            case 'fbMonoBrand':
                return this.isFbMonoBrandApplicable(requestData);
            case 'multiBrand':
                return this.isMultiBrandApplicable(requestData);
            case 'fbMultiBrand':
                return this.isFbMultiBrandApplicable(requestData);
            case 'contractEndDate':
                return this.isContractEndDateApplicable(requestData);
            case 'isFranchise':
                return this.isFranchiseApplicable(requestData);
            case 'localStoreCodeFB':
                return this.isLocalStoreCodeFBApplicable(requestData);
            case 'sapSiteGroupingRequired':
                return this.isSapSiteGroupingRequiredApplicable(requestData);
            case 'taxationType':
                return this.isTaxationTypeApplicable(requestData);
            case 'wsrl1':
                return this.isWsrl1Applicable(requestData);
            case 'wsrl2':
                return this.isWsrl2Applicable(requestData);
        }
        return true;
    }

    isBranchApplicable(requestData: ILocationDetails, addEditForm: UntypedFormGroup): boolean {
        const group: string = addEditForm?.get('group')?.value ?? requestData.groupName;
        const country: ICountry = addEditForm?.get('country')?.value ?? requestData.country;
        const requestStatus: string = requestData.requestStatus;
        return !!country && !!group && (
            (group !== DUFRY_GROUP) || ( group === DUFRY_GROUP && [undefined, REQUEST_STATUS.NEW, REQUEST_STATUS.NEW_PENDING_APPROVAL].includes(requestStatus))
        );
    }

    isBusinessTypeLevel2Applicable(requestData: ILocationDetails): boolean {
        if (requestData.requestStatus === REQUEST_STATUS.SUBMITTED) {
            return this.locationManagementPermissionsService.mostPermissiveRoleIs(USER_ROLE_TYPES.LOCATION_SUPERVISOR);
        }
        return true;
    }

    isBackOfficeApplicable(requestData: ILocationDetails, addEditForm: UntypedFormGroup): boolean {
        const group: string = addEditForm?.get('group')?.value ?? requestData.groupName;
        const branch: IBranch = addEditForm?.get('branch')?.value ?? requestData.branch;
        const requestStatus: string = requestData.requestStatus;
        return !!branch && !!group && (
            (group !== DUFRY_GROUP) || ( group === DUFRY_GROUP && [undefined, REQUEST_STATUS.NEW, REQUEST_STATUS.NEW_PENDING_APPROVAL].includes(requestStatus))
        );
    }

    isHybridFlagApplicable(requestData: ILocationDetails): boolean {
        if (requestData.requestStatus === REQUEST_STATUS.SUBMITTED) {
            return this.locationManagementPermissionsService.mostPermissiveRoleIs(USER_ROLE_TYPES.LOCATION_SUPERVISOR);
        }
        return true;
    }

    isHybridTypeApplicable(requestData: ILocationDetails, addEditForm: UntypedFormGroup): boolean {
        const hybridFlag: string = addEditForm?.get('hybridFlag')?.value;
        return typeof hybridFlag === 'boolean' && this.isHybridFlagApplicable(requestData);
    }

    isDistributionCenterApplicable(requestData: ILocationDetails): boolean {
        const locationTypeValue = requestData.locationType;
        return LOCATION_TYPES_WITH_DISTRIBUTION_CENTER.includes(locationTypeValue);
    }

    isHudsonConceptApplicable(requestData: ILocationDetails): boolean {
        const shopTypeValue = this.helperService.getCode(requestData.shopType);
        return shopTypeValue && SHOP_TYPES_WITH_HUDSON_CONCEPT_VISIBLE.includes(shopTypeValue);
    }

    isTerminalApplicable(requestData: ILocationDetails): boolean {
        return !!requestData?.airport;
    }

    isLocationStatusApplicable(requestData: ILocationDetails): boolean {
        const options = Object.keys(LOCATION_STATUS);
        if (this.locationManagementPermissionsService.mostPermissiveRoleIs(USER_ROLE_TYPES.LOCATION_SUPERVISOR)) {
            return true;
        }
        return options.some((option: string) => {
            const optionObject = LOCATION_STATUS[option];
            return !this.locationManagementOptionsEditabilityService.isLocationStatusOptionDisabled(requestData, optionObject);
        });
    }

    isOpeningDateApplicable(requestData: ILocationDetails): boolean {
        const locationStatus = this.helperService.getCode(requestData.locationStatus);

        if (!locationStatus) {
            return true;
        }
        switch (locationStatus) {
            case LOCATION_STATUS.CLOSED:
                return false;
            case LOCATION_STATUS.TEMPORARY_CLOSED:
                return false;
            case LOCATION_STATUS.NOT_APPLICABLE_DROPDOWN_OPTION:
                return false;
            case LOCATION_STATUS.PLANNED:
                return false;
            default:
                return true;
        }
    }

    isClosingDateApplicable(requestData: ILocationDetails): boolean {
        const locationStatus = this.helperService.getCode(requestData.locationStatus);

        if (!locationStatus) {
            return true;
        }

        switch (locationStatus) {
            case LOCATION_STATUS.PLANNED:
                return this.isOpeningDateSet(requestData);
            case LOCATION_STATUS.TEMPORARY_CLOSED:
                return false;
            case LOCATION_STATUS.EVENT_SHOP:
                return this.isOpeningDateSet(requestData);
            case LOCATION_STATUS.NOT_APPLICABLE_DROPDOWN_OPTION:
                return false;
            default:
                return true;
        }
    }

    isTemporaryClosingDateApplicable(requestData: ILocationDetails): boolean {
        const locationStatus = this.helperService.getCode(requestData.locationStatus);
        return locationStatus && LOCATION_STATUSES_WITH_TEMPORARY_CLOSING_DATE.includes(locationStatus);
    }

    private isOpeningDateSet(requestData: ILocationDetails): boolean {
        return !!requestData.openingDate;
    }

    isBusinessTypeApplicable(requestData: ILocationDetails, isLocationExistent: boolean): boolean {
        const isSupervisor = this.locationManagementPermissionsService.mostPermissiveRoleIs(USER_ROLE_TYPES.LOCATION_SUPERVISOR);
        return ((!isLocationExistent || (!isSupervisor && !requestData.alreadyInSubmitStatus)) || isSupervisor);
    }

    isServiceFormatApplicable(reqData: ILocationDetails): boolean {
        const shopType = this.helperService.getCode(reqData.shopType);
        return !!shopType && SHOP_TYPES_WITH_SERVICE_FORMAT_VISIBLE.includes(shopType);
    }

    isKitchenConceptApplicable(reqData: ILocationDetails): boolean {
        const shopType = this.helperService.getCode(reqData.shopType);
        return !!shopType && SHOP_TYPES_WITH_KITCHEN_CONCEPT_VISIBLE.includes(shopType);
    }

    isLocationBrandApplicable(reqData: ILocationDetails): boolean {
        const locationType = reqData.locationType;
        const businessType = reqData.businessType;
        return !!locationType && LOCATION_TYPES_WITH_LOCATION_BRAND.includes(locationType) && !!businessType;
    }

    isAvoltaBrandApplicable(reqData: ILocationDetails): boolean {
        const locationBrand = reqData.locationBrand;
        return !!locationBrand && LOCATION_BRANDS_WITH_AVOLTA_BRAND_VISIBLE.includes(locationBrand);
    }

    isAvoltaFbBrandApplicable(reqData: ILocationDetails): boolean {
        const locationBrand = reqData.locationBrand;
        return !!locationBrand && LOCATION_BRANDS_WITH_AVOLTA_FB_BRAND_VISIBLE.includes(locationBrand);
    }

    isAvoltaHybridBrandApplicable(reqData: ILocationDetails): boolean {
        const locationBrand = reqData.locationBrand;
        return !!locationBrand && LOCATION_BRANDS_WITH_AVOLTA_HYBRID_BRAND_VISIBLE.includes(locationBrand);
    }

    isRetailMonoBrandApplicable(reqData: ILocationDetails): boolean {
        const locationBrand = reqData.locationBrand;
        return !!locationBrand && LOCATION_BRANDS_WITH_EXTERNAL_RETAIL_MONOBRAND_VISIBLE.includes(locationBrand);
    }

    isFbMonoBrandApplicable(reqData: ILocationDetails): boolean {
        const locationBrand = reqData.locationBrand;
        return !!locationBrand && LOCATION_BRANDS_WITH_EXTERNAL_FB_MONOBRAND_VISIBLE.includes(locationBrand);
    }

    isMultiBrandApplicable(requestData: ILocationDetails): boolean {
        const locationBrandValue = requestData.locationBrand;
        return LOCATION_BRANDS_WITH_EXTERNAL_RETAIL_MULTIBRAND_VISIBLE.includes(locationBrandValue);
    }

    isFbMultiBrandApplicable(requestData: ILocationDetails): boolean {
        const locationBrandValue = requestData.locationBrand;
        return LOCATION_BRANDS_WITH_EXTERNAL_FB_MULTIBRAND_VISIBLE.includes(locationBrandValue);
    }

    isSapSiteGroupingRequiredApplicable(req: ILocationDetails): boolean {
        const erpType: string = req.erpType;
        return !!erpType && ERP_TYPES_WITH_SAP_SITE_GROUPING_REQUIRED.includes(erpType);
    }

    isContractEndDateApplicable(reqData: ILocationDetails) {
        return this.locationManagementPermissionsService.mostPermissiveRoleIs(USER_ROLE_TYPES.LOCATION_SUPERVISOR);
    }

    isFranchiseApplicable(reqData: ILocationDetails): boolean {
        const businessType = reqData.businessType;
        return !!businessType && businessType !== BUSINESS_TYPE.RETAIL;
    }

    isLocalStoreCodeFBApplicable(reqData: ILocationDetails): boolean {
        const businessType = reqData.businessType;
        return !!businessType && businessType === BUSINESS_TYPE.FB;
    }

    isTaxationTypeApplicable(reqData: ILocationDetails): boolean {
        const salesType = reqData.salesType;
        const businessType = reqData.businessType;
        return !!salesType && !!businessType;
    }

    isWsrl1Applicable(requestData: ILocationDetails): boolean {
        return this.isSupervisor();
    }

    isWsrl2Applicable(requestData: ILocationDetails): boolean {
        return this.isSupervisor();
    }

    isSupervisor(): boolean {
        return this.locationManagementPermissionsService.mostPermissiveRoleIs(USER_ROLE_TYPES.LOCATION_SUPERVISOR);
    }

    isSecurityZoneEditable(requestData: ILocationDetails): boolean {
        return this.isSupervisor() || !requestData.alreadyInSubmitStatus;
    }

    isSecurityZoneApplicable(requestData: ILocationDetails, addEditForm: UntypedFormGroup): boolean {
        const terminalPassengerTypeCtrl: FormControl = addEditForm?.get('terminalPassengerType') as FormControl;
        return (!!terminalPassengerTypeCtrl?.value || !!requestData.terminalPassengerType) && this.locationManagementVisibilityService.isSecurityZoneVisible(requestData) && this.isSecurityZoneEditable(requestData);
    }
}
