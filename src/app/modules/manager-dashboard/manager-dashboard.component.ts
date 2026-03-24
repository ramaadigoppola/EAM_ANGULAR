import { Component, OnDestroy, OnInit } from '@angular/core';
import { MatTabChangeEvent } from '@angular/material/tabs';
import { NavigationEnd, Router } from '@angular/router';
import { Subject } from 'rxjs';
import { filter, takeUntil } from 'rxjs/operators';

@Component({
  selector: 'app-manager-dashboard',
  templateUrl: './manager-dashboard.component.html',
  styleUrls: ['./manager-dashboard.component.scss']
})
export class ManagerDashboardComponent implements OnInit, OnDestroy {
  selectedTabIndex = 0;
  hideTabs = false;
  private readonly routes = ['terminal-dashboard', 'downtime-report', 'pmtracker', 'reports'];
  private destroy$ = new Subject<void>();

  constructor(private router: Router) {}

  ngOnInit(): void {
    this.initializeRouterListener();
  }

  private initializeRouterListener(): void {
    this.router.events.pipe(
      filter((event): event is NavigationEnd => event instanceof NavigationEnd),
      takeUntil(this.destroy$)
    ).subscribe(event => {
      this.updateTabIndexFromUrl(event.url);
    });
  }

  private updateTabIndexFromUrl(url: string): void {
    if (url.includes('measurements') || url.includes('equipmentstatusReport')) {
      this.hideTabs = true;
    } else {
      this.hideTabs = false;
      const index = this.routes.findIndex(route => url.includes(route));
      if (index !== -1) {
        this.selectedTabIndex = index;
      }
    }
  }

  onTabChange(event: MatTabChangeEvent): void {
    if (event.index >= 0 && event.index < this.routes.length) {
      this.router.navigate([`/managerdashboard/${this.routes[event.index]}`]);
    }
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}