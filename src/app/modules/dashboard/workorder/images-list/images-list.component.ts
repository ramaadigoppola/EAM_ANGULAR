import { Component, Inject, Input } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { ManagerService } from '../../../../services/manager.service';
interface Image {
  DocKey: string;
  FileName: string;
  UserName: string;
}
@Component({
  selector: 'app-images-list',
  templateUrl: './images-list.component.html',
  styleUrl: './images-list.component.scss'
})
export class ImagesListComponent {
  @Input() content ='';
  @Input() title = '';

  constructor(public dialog: MatDialogRef<ImagesListComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any,
  ) { }
  
  ngOnInit(): void {
    setTimeout(() => {
      this.dialog.close();
    }, 8000);
  }

  createImageUrl(docKey: string, fileName:string ){
    return `/sap/opu/odata/sap/ZMPM_EFE_WORKORDER_SRV/FileMobSet(DocKey='${docKey}',FileName='${fileName}')/$value`;
  }

  createFileName(oName: string) {
    let fileName = oName;
    if (!!fileName) {
      if (oName.substr(0, 2) === "I_" || oName.substr(0, 2) === "M_") {
        fileName = oName.slice(2);
      }
      let oSplit = fileName.split(".");
      if (oSplit[oSplit.length - 2].slice(-14).match(/^[0-9]+$/)) {
        oSplit[oSplit.length - 2] = oSplit[oSplit.length - 2].slice(0, -14);
      }
      fileName = oSplit.join(".");
      return fileName;
    } else {
      return "";
    }
  }
}

