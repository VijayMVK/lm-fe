import { Component } from '@angular/core';
import { slideInAnimation } from './router-transitions.constants';
import { ActivatedRoute, NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss',
  animations: [slideInAnimation]
})
export class AppComponent {
  hideHeaderAndMenu;

  constructor(
    private readonly router: Router,
    private readonly activatedRoute: ActivatedRoute
  ) {
    this.router.events
      .pipe(filter((event) => event instanceof NavigationEnd))
      .subscribe(() => {
        this.hideHeaderAndMenu =
         this.activatedRoute.snapshot.firstChild?.data?.hideHeaderAndMenu;
      });
  }
}
