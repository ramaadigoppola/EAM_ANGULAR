import { Component, OnInit } from '@angular/core';
import { CommonUtilitiesService } from './shared/services/common-utilities.service';
import { NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss'
})
export class AppComponent implements OnInit {
  spinnerMessage: string = '';
  showNavbar: boolean = false;

  constructor(private commonUtilitiesService: CommonUtilitiesService,
    private router: Router){
    
  }

  ngOnInit(): void {
    // Subscribe to router events and check the current route
    this.router.events
    .pipe(filter(event => event instanceof NavigationEnd))
    .subscribe((event: any) => {
      // If the route is the home page, hide the navbar
      if (event.url === '/' || event.url === '/home') {
        this.showNavbar = false;
      } else {
        this.showNavbar = true;
      }
    });
  }


  //  If the route is the home page, hide the navbar, applying respective class
  get drawerContentClass() {
    return this.showNavbar ? 'mat-drawer-content-width' : 'mat-drawer-content-width-zero';
  }


}
