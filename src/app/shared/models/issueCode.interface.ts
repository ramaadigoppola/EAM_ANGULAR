import { MetaData } from "./types";
export interface TIssueCodeSet {
    results?: IssueCodeSet[] | null;
  }
  
  export interface IssueCodeSet {
    __metadata: MetaData;
    Katalogart: string;
    Codegruppe: string;
    Code: string;
    Sprache: string;
    Kurztext: string;
    Inaktiv: string;
    Status: string;
    selected: boolean;
  }