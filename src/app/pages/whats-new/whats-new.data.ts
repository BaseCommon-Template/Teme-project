export interface WhatsNewItem {
  id: string;
  title: string;
  date: string;
  dateIso: string;
  year: string;
  category: string;
  url: string;
  isNew?: boolean;
}

export const WHATS_NEW_CATEGORIES: string[] = [];

export const WHATS_NEW_DATA: WhatsNewItem[] = [];
