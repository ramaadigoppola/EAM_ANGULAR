/** https://nscorp.atlassian.net/browse/EFEINT2-1419 -  logout Implementation*/
import { Component, OnInit } from '@angular/core';
import { CommonUtilitiesService } from '../../services/common-utilities.service';

@Component({
  selector: 'app-user',
  templateUrl: './user.component.html',
  styleUrl: './user.component.scss',
})
export class UserComponent implements OnInit {
  userFullName = '';
  userInfo: any = {};

  constructor(private utilities: CommonUtilitiesService) {}

  ngOnInit(): void {
    this.getUserInfo();
  }

  getUserInfo() {
    this.utilities.userInfoSubject$.subscribe((result) => {
      if(result){
        this.bindUerInfo(result);
      } else {
        const data = this.utilities.getUserInfo();
        this.bindUerInfo({ userInfo: data });
      }
    });
  }

  bindUerInfo(result: any) {
    this.userInfo = result?.userInfo;
    if (this.userInfo) {
      this.userFullName = `${this.userInfo.firstname} ${this.userInfo.lastname}`;
    }
  }

  /**
   * Method is called on logot from menu is triggered
   * MethodName: onLogoutClick
   * parameters:{},
   * return
   * EFEINT2-1419  ++
   */
  onLogoutClick() {
    window.location.replace('/logout');
  }
  
}
