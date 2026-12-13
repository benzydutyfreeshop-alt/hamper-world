import workshopData from '@/data/workshop.json';

export interface WorkshopBox {
    id: string;
    name: string;
    material: 'Acrylic' | 'Wooden' | 'Metal' | string;
    subtitle: string;
    imageUrl: string;
    sizes: { label: string; price: number }[];
}

export interface WorkshopFiller {
    id: string;
    name: string;
    category: string;
    subtitle: string;
    price: number;
    imageUrl: string;
}

export const WORKSHOP_BOXES: WorkshopBox[] = workshopData.boxes as WorkshopBox[];
export const WORKSHOP_FILLERS: WorkshopFiller[] = workshopData.fillers as WorkshopFiller[];
