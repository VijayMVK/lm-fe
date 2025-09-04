import { ILocationGeneralInfo } from "./location-general-info.model";
import { ICompanyOverviewTableRow } from "./company-general-info.model";

export interface ICompanyManagementLocationsDialogData {
    company: ICompanyOverviewTableRow,
    locations: ILocationGeneralInfo[]
}
