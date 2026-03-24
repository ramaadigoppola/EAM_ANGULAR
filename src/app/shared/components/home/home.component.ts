import { Component, inject } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { PlantLocationsComponent } from '../../../shared/components/plant-locations/plant-locations.component';
import { CommonUtilitiesService } from '../../../shared/services/common-utilities.service';
import { Router  } from '@angular/router';

@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss',
})
export class HomeComponent {
  readonly dialog = inject(MatDialog);
  showHomePage: boolean = false;
  userInfo: any;

  constructor(private utilities: CommonUtilitiesService,
    private router: Router) {}

  ngOnInit(): void {
    this.getUserInfo();
  }

  getUserInfo() {
    this.userInfo = this.utilities.getUserInfo();
    if (this.userInfo?.scopes?.length > 0) {
      if (this.userInfo.scopes.some((item: any) => item.includes('Admin')) ||
        this.userInfo.scopes.some((item: any) => item.includes('Manager'))) {
        this.showHomePage = true;
      } else {
        this.openPlantLocations();
      }
    }
    else {
      //nav to not found page
    }
  }

  openPlantLocations() {
    this.showHomePage = false;
    const dialogRef = this.dialog.open(PlantLocationsComponent, {
      disableClose: true,
      maxHeight: '100vh',
      width: '330px',
    });
    dialogRef.afterClosed().subscribe((result) => {});
  }

  openAllPlantLocations() {
    this.showHomePage = false;
    const plantInfo = {
      Plant1: '*',
      Name1: 'ALL LOCATIONS'
    }
    this.utilities.plantSubject.next({plantInfo: plantInfo});
    this.router.navigate(['/managerdashboard']);
  }

}
