export interface ICompanyKPI {
    totalCompanies?: number;
    activeRequests?: number;
    submittedRequests?: number;
    draftRequests?: number;
    expiredRequests?: number;
}

export class CompanyKPI implements ICompanyKPI {
    constructor(
        public totalCompanies?: number,
        public activeRequests?: number,
        public submittedRequests?: number,
        public draftRequests?: number,
        public expiredRequests?: number
    ) {
        this.totalCompanies = totalCompanies || 0;
        this.activeRequests = activeRequests || 0;
        this.submittedRequests = submittedRequests || 0;
        this.draftRequests = draftRequests || 0;
        this.expiredRequests = expiredRequests || 0;
    }
}
