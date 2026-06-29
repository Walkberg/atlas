export interface Page {
  id: string;
  userId: string;
  parentId: string | null;
  title: string;
  icon: string | null;
  cover: string | null;
  isArchived: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreatePageDto {
  title: string;
  parentId?: string;
}

export interface UpdatePageTitleDto {
  title: string;
}

export interface UpdatePageIconDto {
  icon: string | null;
}
