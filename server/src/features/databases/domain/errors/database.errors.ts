export class DatabaseNotFoundError extends Error {
  constructor(id: string) {
    super(`Database not found: ${id}`);
    this.name = 'DatabaseNotFoundError';
  }
}

export class DatabasePropertyNotFoundError extends Error {
  constructor(id: string) {
    super(`DatabaseProperty not found: ${id}`);
    this.name = 'DatabasePropertyNotFoundError';
  }
}

export class DatabaseRowNotFoundError extends Error {
  constructor(id: string) {
    super(`DatabaseRow not found: ${id}`);
    this.name = 'DatabaseRowNotFoundError';
  }
}

export class DatabaseViewNotFoundError extends Error {
  constructor(id: string) {
    super(`DatabaseView not found: ${id}`);
    this.name = 'DatabaseViewNotFoundError';
  }
}

export class CannotDeleteTitlePropertyError extends Error {
  constructor() {
    super('Cannot delete the TITLE property — it is required');
    this.name = 'CannotDeleteTitlePropertyError';
  }
}
