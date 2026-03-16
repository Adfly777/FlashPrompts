export interface FileTab {
  path: string;
  name: string;
  content: string;
  isDirty: boolean;
  language: string;
}

export interface FileEntry {
  name: string;
  path: string;
  is_dir: boolean;
  children?: FileEntry[];
  isExpanded?: boolean;
}
