import type { z } from 'zod';

import type { masterOptionSchema } from './constants';

export type MasterOption = AdminWeb.Database.MasterOption;
export type MasterOptionCategory = AdminWeb.Database.Master_Option_Category;
export type FormValues = z.infer<typeof masterOptionSchema>;

export interface Properties {
   options: MasterOption[];
}

export interface State {
   selectedCategory: MasterOptionCategory;
   editingOption: MasterOption | null;
   deletingOption: MasterOption | null;
}
