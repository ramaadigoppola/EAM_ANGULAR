import { ACTIONS } from "../../enums/common.enums";

export interface IButton {
  position: ButtonPosition,
  style: ButtonStyleEnum,
  visible: boolean,
  disabled?: boolean,
  useFormDirtyForDisabled?: boolean,
  onClick?: () => void,
  alternateLabel?: string;
  action: ACTIONS
}

export enum ButtonPosition {
  LEFT = 'LEFT',
  RIGHT = 'RIGHT'
}

export enum ButtonStyleEnum {
  PRIMARY = 'PRIMARY', //drak
  ACCENT = 'ACCENT', //gold
  WARN = 'WARN', //red

  GHOST_PRIMARY = 'GHOST_PRIMARY',
  GHOST_ACCENT = 'GHOST_ACCENT',
  GHOST_DESTRUCTIVE = 'GHOST_DESTRUCTIVE',
  GHOST_SUCCESS = 'GHOST_SUCCESS'
}
