import { MetaData } from "./types";

export interface TOrSubCategorySet {
    results?: OrSubCategorySet[] | null;
  }
  
  export interface OrSubCategorySet {
    __metadata: MetaData;
    Code: string;
    Codegruppe: string;
    Inaktiv: string;
    Katalogart: string;
    Kurztext: string;
    Sprache: string;
    Status: string;
  }
  