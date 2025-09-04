import {Injectable} from '@angular/core';
import {HttpClient, HttpResponse} from '@angular/common/http';
import {Observable, Subject} from 'rxjs';
import {environment} from 'src/environments/environment';
import { Account } from '../models/account.model';
import { ApplicationInsightsService } from '../../utils/services/application-insights.service';
import { IToken } from 'app/location-management/models/token-response.model';

@Injectable({ providedIn: 'root' })
export class AccountService {
    private token: string;
    private userIdentity: Account;
    private authenticated = false;
    private readonly authenticationState = new Subject<any>();

    constructor(
        private readonly http: HttpClient,
        private readonly applicationInsightsService: ApplicationInsightsService
    ) {}

    getToken(): string {
        return this.token;
    }

    setToken(token: string): void {
        this.token = token;
    }

    getUserToken(): Observable<IToken> {
        return this.http.get<IToken>(environment.MD_BE_URL + 'api/user-details-token', { withCredentials: true });
    }

    fetch(): Observable<HttpResponse<Account>> {
        return this.http.get<Account>(environment.serverApiUrl + 'api/sm/account', { observe: 'response' });
    }

    authenticate(identity: Account) {
        this.userIdentity = identity;
        this.authenticated = identity !== null;
        this.authenticationState.next(this.userIdentity);
    }

    hasAnyAuthority(authorities: string[]): boolean {
        if (!this.authenticated || !this.userIdentity || !this.userIdentity.authorities) {
            return false;
        }

        for (let i = 0; i < authorities.length; i++) {
            if (this.userIdentity.authorities.includes(authorities[i])) {
                return true;
            }
        }

        return false;
    }

    hasEveryAuthority(authorities: string[]): boolean {
        if (!this.authenticated || !this.userIdentity || !this.userIdentity.authorities) {
            return false;
        }

        for (let i = 0; i < authorities.length; i++) {
            if (!this.userIdentity.authorities.includes(authorities[i])) {
                return false;
            }
        }

        return true;
    }

    hasAuthority(authority: string): Promise<boolean> {
        if (!this.authenticated) {
            return Promise.resolve(false);
        }

        return this.identity().then(
            id => Promise.resolve(id.authorities && id.authorities.includes(authority)),
            () => Promise.resolve(false)
        );
    }

    identity(): Promise<any> {

        // check and see if we have retrieved the userIdentity data from the server.
        // if we have, reuse it by immediately resolving
        if (this.userIdentity) {
            return Promise.resolve(this.userIdentity);
        }

        // retrieve the userIdentity data from the server, update the identity object, and then resolve.
        return this.fetch()
            .toPromise()
            .then(response => {
                const account = response.body;
                if (account) {
                    this.userIdentity = account;
                    this.authenticated = true;
                    this.applicationInsightsService.setUserId(account.login);
                } else {
                    this.userIdentity = null;
                    this.authenticated = false;
                    this.applicationInsightsService.clearUserId();
                }
                this.authenticationState.next(this.userIdentity);
                return this.userIdentity;
            })
            .catch(err => {
                this.userIdentity = null;
                this.authenticated = false;
                this.applicationInsightsService.clearUserId();
                this.authenticationState.next(this.userIdentity);
                return null;
            });
    }

    isAuthenticated(): boolean {
        return this.authenticated;
    }

    getAuthenticationState(): Observable<any> {
        return this.authenticationState.asObservable();
    }
}
