/**
 * Data attached to a block's sortable entity. Lets us read the block id back
 * from `operation.source` when resolving a drop.
 */
export interface BlockDragData {
  blockId: string;
}
