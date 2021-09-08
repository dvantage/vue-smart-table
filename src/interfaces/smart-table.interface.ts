export interface SmartTableHeader {
  label: string;
  key: string;
  width?: 'fit-content' | string;
  preventDefault?: boolean;
  sort?: boolean | string;
  classes?: string;
  hidden?: boolean;
}
