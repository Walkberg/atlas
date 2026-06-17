export class BlockNotFoundError extends Error {
  constructor(id: string) {
    super(`Block not found: ${id}`);
    this.name = 'BlockNotFoundError';
  }
}
