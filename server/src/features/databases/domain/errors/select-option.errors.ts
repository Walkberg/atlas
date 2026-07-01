export class SelectOptionNotFoundError extends Error {
  constructor(id: string) {
    super(`SelectOption not found: ${id}`);
    this.name = 'SelectOptionNotFoundError';
  }
}
