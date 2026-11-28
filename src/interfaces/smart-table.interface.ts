export interface SmartTableHeader {
  label: string;
  key: string;
  width?: 'fit-content' | string;
  preventDefault?: boolean;
  sort?: boolean | string;
  classes?: string;
  hidden?: boolean;
}

export interface SmartTableCellParams<Item = unknown> {
  item: Item;
  header: SmartTableHeader;
  index: number;
}

export interface SmartTableSlotProps<Item = unknown> {
  item: Item;
  index: number;
  scroller: HTMLElement | null;
}

export interface SmartTableCell {
  header: SmartTableHeader;
  colspan: number;
}

export interface SmartTableScrollParams {
  scrollTop: number;
  scrollHeight: number;
  clientHeight: number;
}
