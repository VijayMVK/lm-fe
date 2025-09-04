export interface IReportConfiguration {
    allLocationsSelected?: boolean;
    allPeriodsSelected?: boolean;
    subRegions?: number[];
    countries?: number[];
    companies?: number[];
    fromDate: string;
    toDate: string;
}

export interface ICountryParameter {
    subregions: number[];
    countries: number[];
}
