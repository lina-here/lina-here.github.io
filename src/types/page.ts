export interface BasePageConfig {
    type: 'about' | 'publication' | 'card' | 'text';
    title: string;
    description?: string;
}

export interface PublicationPageConfig extends BasePageConfig {
    type: 'publication';
    source: string;
}

export interface TextPageConfig extends BasePageConfig {
    type: 'text';
    source: string;
    download_url?: string;
    download_label?: string;
    credentials?: Array<{
        title: string;
        issuer: string;
        date: string;
        image: string;
        document_url?: string;
    }>;
}

export interface CardItem {
    title: string;
    subtitle?: string;
    date?: string;
    content?: string;
    tags?: string[];
    link?: string;
    image?: string;
    images?: string[];
    photoCredit?: string;
    /** gallery map (art/make_world_map.py): place name, real location and photo position, in % of the map */
    place?: string;
    pin?: [number, number];
    spot?: [number, number];
    /** published pieces in a series (PCT Stories): title, when, where, link */
    stories?: { title: string; date?: string; source?: string; summary?: string; image?: string; imageFit?: 'cover'; credit?: string; link: string }[];
    embed?: {
        src: string;
        title: string;
        height?: number;
        cropTop?: number;
        cropHeight?: number;
    };
}

export interface CardPageConfig extends BasePageConfig {
    type: 'card';
    layout?: 'list' | 'grid' | 'gallery';
    items: CardItem[];
}
