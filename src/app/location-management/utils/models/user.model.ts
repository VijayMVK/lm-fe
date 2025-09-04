import { ICategory } from "./category.model";


export interface IUser {
    id?: number;
    login?: string;
    firstName?: string;
    lastName?: string;
    email?: string;
    oid?: string;
    activated?: boolean;
    companies?: string[];
    langKey?: string;
    authorities?: string[];
    categories?: ICategory[];
    createdBy?: string;
    createdDate?: Date;
    lastModifiedBy?: string;
    lastModifiedDate?: Date;
    password?: string;
    regions?: string[];
}

export class User implements IUser {
    constructor(
        public id?: number,
        public login?: string,
        public firstName?: string,
        public lastName?: string,
        public email?: string,
        public oid?: string,
        public activated?: boolean,
        public companies?: string[],
        public langKey?: string,
        public authorities?: string[],
        public categories?: ICategory[],
        public createdBy?: string,
        public createdDate?: Date,
        public lastModifiedBy?: string,
        public lastModifiedDate?: Date,
        public password?: string,
        public regions?: string[]
    ) {
        this.id = id ? id : null;
        this.login = login ? login : null;
        this.firstName = firstName ? firstName : null;
        this.lastName = lastName ? lastName : null;
        this.email = email ? email : null;
        this.oid = oid ?? null;
        this.activated = activated ? activated : false;
        this.langKey = langKey ? langKey : null;
        this.authorities = authorities ? authorities : [];
        this.categories = categories ? categories : null;
        this.createdBy = createdBy ? createdBy : null;
        this.createdDate = createdDate ? createdDate : null;
        this.lastModifiedBy = lastModifiedBy ? lastModifiedBy : null;
        this.lastModifiedDate = lastModifiedDate ? lastModifiedDate : null;
        this.password = password ? password : null;
        this.companies = companies ? companies : null;
        this.regions = regions ? regions : [];
    }
}
