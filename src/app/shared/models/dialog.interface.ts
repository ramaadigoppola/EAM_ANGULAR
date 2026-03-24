export interface DialogConfig {
    title: string;
    content: string;
    closeButtonText?: string | boolean;
    okButtonText?: string | boolean;
    showTextarea?: boolean;
    textareaPlaceholder?: string;
    width?: string;
    showDialogActionsBorder?: boolean;
    icon?:string;
  }