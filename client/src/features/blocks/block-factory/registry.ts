import type { FC } from "react";
import type { Block } from "../types";
import { BlockType } from "../types";
import { TextBlock } from "../renderers/TextBlock";
import { H1Block } from "../renderers/H1Block";
import { H2Block } from "../renderers/H2Block";
import { H3Block } from "../renderers/H3Block";
import { BulletListBlock } from "../renderers/BulletListBlock";
import { NumberListBlock } from "../renderers/NumberListBlock";
import { QuoteBlock } from "../renderers/QuoteBlock";
import { PageBlock } from "../renderers/PageBlock";
import { DatabaseBlock } from "@/features/databases/components/DatabaseBlock";

export interface BlockRendererProps {
  block: Block;
  onEnter?: () => void;
  onBackspaceEmpty?: () => void;
  onSlashCommand?: (type: BlockType) => void;
}

type BlockRenderer = FC<BlockRendererProps>;

export const blockRegistry: Partial<Record<BlockType, BlockRenderer>> = {
  [BlockType.TEXT]: TextBlock,
  [BlockType.H1]: H1Block,
  [BlockType.H2]: H2Block,
  [BlockType.H3]: H3Block,
  [BlockType.BULLET_LIST]: BulletListBlock,
  [BlockType.NUMBER_LIST]: NumberListBlock,
  [BlockType.QUOTE]: QuoteBlock,
  [BlockType.PAGE]: PageBlock,
  [BlockType.DATABASE]: DatabaseBlock,
};
