export interface ShowImageData {
    DocKey: string;
    FileName: string;
  }

  export interface RemoveImageData {
    body: ShowImageData;
    headers: UploadImageDataHeaderData;
  }

  export interface UploadImageDataHeaderData {
    csrfToken: string;
  }