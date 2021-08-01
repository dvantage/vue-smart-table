export default class Sort {
  // eslint-disable-next-line camelcase
  sort_by: string;

  // eslint-disable-next-line camelcase
  sort_dir: 'ASC' | 'DESC';

  // eslint-disable-next-line camelcase
  constructor({ sort_by, sort_dir }: Sort) {
    // eslint-disable-next-line camelcase
    this.sort_by = sort_by;
    // eslint-disable-next-line camelcase
    this.sort_dir = sort_dir;
  }

  static checkValidDir(value: unknown): value is Sort['sort_dir'] {
    return value === 'ASC' || value === 'DESC';
  }
}
