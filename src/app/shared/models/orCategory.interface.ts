import { MetaData } from "./types";

export interface TORCategorySet {
    results?: ORcategorySet[] | null;
  }
  export interface ORcategorySet {
    __metadata: MetaData;
    Code: string;
    Codegruppe: string;
    Inaktiv: string;
    Katalogart: string;
    Kurztext: string;
    Sprache: string;
    Status: string;
  }