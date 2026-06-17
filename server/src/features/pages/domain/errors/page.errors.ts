export class PageNotFoundError extends Error {
  constructor(id: string) {
    super(`Page not found: ${id}`);
    this.name = 'PageNotFoundError';
  }
}

export class NotPageOwnerError extends Error {
  constructor() {
    super('User is not the owner of this page');
    this.name = 'NotPageOwnerError';
  }
}
