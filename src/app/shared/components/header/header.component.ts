import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { CommonUtilitiesService } from '../../services/common-utilities.service';

@Component({
  selector: 'app-header',
  templateUrl: './header.component.html',
  styleUrl: './header.component.scss'
})
export class HeaderComponent implements OnInit{

  sideNavigationMenu: any = [];

  constructor(private commonUtilitiesService: CommonUtilitiesService,
      private router: Router
  ){}

  ngOnInit(): void {
      this.sideNavigationMenu = [
        { name: 'EAM FIELD EQUIPMENT' }
      ]
  }

  navigateHomeScreen(){
    this.router.navigate(['/home']);
  }

}
