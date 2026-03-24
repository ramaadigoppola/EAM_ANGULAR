import { Component, EventEmitter, HostListener, Input, OnInit, Output } from '@angular/core';
import * as JsZip from 'jszip';
import { SweetAlertService } from '../../services/sweet-alert.service';
import { ACTIONS } from '../../enums/common.enums';
import { CommonUtilitiesService } from '../../services/common-utilities.service';

@Component({
  selector: 'app-upload-attachment',
  templateUrl: './upload-attachment.component.html',
  styleUrl: './upload-attachment.component.scss'
})
export class UploadAttachmentComponent implements OnInit {

  @Input() files: any[] = [];
  @Input() allowableFileSize: number = 20; //20 MB Default

  @Output() uploadFiles = new EventEmitter();
  @Output() deleteFiles = new EventEmitter();

  selectedFile: File = {} as File;
  validationMessage!: string;
  allowableFileTypes = ['.jpeg', '.jpg', '.png'];

  constructor(private sweetAlertService: SweetAlertService,
    private commonUtilitiesService: CommonUtilitiesService) { }

  ngOnInit(): void {

  }

  prepareFilesList(event: any) {
    const files = event.files;
    const filesize = this.allowableFileSize;
    for (let i = 0; i < files.length; i++) {
      const item = files.item(i);
      // const sizeInMB = (item.size / (1048576)).toFixed(2);
      // if (parseFloat(sizeInMB) > filesize) {
      //   this.validationMessage = `File size exceeds ${filesize}MB`;
      //   return;
      // }
      const filetype = '.' + item.name.split('.').pop();
      let isallowedfiletype = false;
      for (const type of this.allowableFileTypes) {
        if (type.toLowerCase() === filetype.toLowerCase()) {
          isallowedfiletype = true;
        }
      }
      if (!isallowedfiletype) {
        this.validationMessage = `${filetype.slice(1)} is not supported.`;
        return;
      }
      this.files.push(item);
    }
    this.validationMessage = '';
    this.onUploadFiles();
  }

  onUploadFiles(): void {
    //Sort files to find duplicates
    this.files.sort(function (a, b) {
      return a.name.localeCompare(b.name);
    });
    //Find duplicate-filenames
    let duplicatesFound = false;
    const filesToDeleteIfOverwrite: any = [];
    const filesToDeleteIfCancel: any = [];

    for (let i = 0; i < this.files.length - 1; i++) {
      if (this.files[i + 1]?.name.toLowerCase() === this.files[i]?.name.toLowerCase()) {
        duplicatesFound = true;
        filesToDeleteIfCancel.push({
          rowno: i + 1
        });
        filesToDeleteIfOverwrite.push({
          rowno: i
        });
      }
    }
    if (duplicatesFound) {
      const dialog = this.sweetAlertService.openConfirmationDialog('Confirmation', 'File(s) name already exists. Do you want to replace the existing file(s)?')
      dialog.subscribe(result => {
        let deleteCount = 0;
        if (result === ACTIONS.OK) {
          filesToDeleteIfOverwrite?.map((rec: any) => {
            this.files?.splice(rec?.rowno - deleteCount, 1);
            deleteCount++;
          });
        } else {
          filesToDeleteIfCancel?.map((rec: any) => {
            this.files?.splice(rec?.rowno - deleteCount, 1);
            deleteCount++;
          });
        }
      })
    } else {
      this.uploadFiles.emit();
    }
    this.commonUtilitiesService.filesSubject.next(this.files);
  }

  deleteFile(index: number) {
    this.files.splice(index, 1);
    this.deleteFiles.emit(this.files);
  }

  @HostListener('dragover', ['$event']) onDragOver(event: any) {
    event.preventDefault();
  }
  @HostListener('dragenter', ['$event']) onDragEnter(event: any) {
    event.preventDefault();
  }
  @HostListener('dragend', ['$event']) onDragEnd(event: any) {
    event.preventDefault();
  }
  @HostListener('dragleave', ['$event']) onDragLeave(event: any) {
    event.preventDefault();
  }

  @HostListener('drop', ['$event']) onDrop(event: any) {
    event.preventDefault();
    event.stopPropagation();
    if (event.dataTransfer?.files?.length) {
      this.prepareFilesList(event.dataTransfer);
    }
  }

}
