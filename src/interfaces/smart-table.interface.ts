export interface SmartTableHeader {
  label: string;
  key: string;
  width?: 'fit-content' | string;
  preventDefault?: boolean;
}
