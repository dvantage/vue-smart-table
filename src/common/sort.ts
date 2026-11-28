export default class Sort {
  sort_by: string;

  sort_dir: 'ASC' | 'DESC';

  constructor({ sort_by, sort_dir }: Sort) {
    this.sort_by = sort_by;
    this.sort_dir = sort_dir;
  }

  static checkValidDir(value: unknown): value is Sort['sort_dir'] {
    return value === 'ASC' || value === 'DESC';
  }
}
