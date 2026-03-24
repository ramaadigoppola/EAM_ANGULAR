///Crated By: KTN8W (Bandaru)
///Story: EFEINT2-1393 - Dashboard Implementation (02/09/2024)
//Implementation of Footer Layout Design 

import { Component, OnInit } from '@angular/core';
@Component({
  selector: 'app-footer',
  templateUrl: './footer.component.html',
  styleUrl: './footer.component.scss'
})
export class FooterComponent implements OnInit {

  currentYear!: any;
  version!:any;

  constructor(){
    this.version = "1.1.0"
  }

  ngOnInit(){
    this.currentYear = new Date().getFullYear();
  }

}
