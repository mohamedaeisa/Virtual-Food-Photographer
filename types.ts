
export enum ImageStyle {
  RUSTIC = 'Rustic/Dark',
  MODERN = 'Bright/Modern',
  SOCIAL = 'Social Media',
}

export interface Dish {
  name: string;
  description?: string;
  imageUrl?: string;
  originalImageUrl?: string;
  isGenerating?: boolean;
  isEditing?: boolean;
  error?: string;
}
