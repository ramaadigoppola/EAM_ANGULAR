
import { MetaData } from "./types";

export class Equipment {
    // tslint:disable-next-line:variable-name
    __metadata!: MetaData;
    DESC!: string;
    EQKTX!: string;
    EQUNR!: string;
    SWERK!: string;
    TPLNR!: string;
    selected: boolean = false;
  }