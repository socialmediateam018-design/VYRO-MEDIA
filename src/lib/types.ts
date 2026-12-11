export type ContentMap = Record<string, string>;

export interface ContentRow {
  key: string;
  value: string;
  label: string;
  grp: string;
  multiline: boolean;
  sort_order: number;
}

export interface Service {
  id: string;
  title: string;
  icon: string;
  description: string;
  benefits: string[];
  is_active: boolean;
  sort_order: number;
}

export interface Package {
  id: string;
  kind: "package" | "consultation";
  name: string;
  price: number;
  price_prefix: string;
  period: string;
  tagline: string;
  description: string;
  features: string[];
  included: string[];
  is_featured: boolean;
  is_active: boolean;
  cta_label: string;
  sort_order: number;
}

export interface WhyPoint {
  id: string;
  title: string;
  description: string;
  sort_order: number;
}

export interface TeamMember {
  id: string;
  name: string;
  designation: string;
  expertise: string[];
  photo_url: string | null;
  photo_position: string;
  is_active: boolean;
  sort_order: number;
}

export interface GalleryItem {
  id: string;
  title: string;
  category: string;
  media_type: "image" | "video";
  url: string;
  thumbnail_url: string | null;
  is_active: boolean;
  sort_order: number;
}

export interface PortfolioItem {
  id: string;
  title: string;
  client: string;
  category: string;
  description: string;
  media_type: "image" | "video";
  media_url: string | null;
  link_url: string | null;
  is_active: boolean;
  sort_order: number;
}

export interface Enquiry {
  id: string;
  name: string;
  email: string;
  business_name: string;
  phone: string;
  service: string;
  message: string;
  status: "new" | "contacted" | "closed";
  notes: string;
  created_at: string;
}

export interface SiteData {
  content: ContentMap;
  services: Service[];
  packages: Package[];
  why: WhyPoint[];
  team: TeamMember[];
  gallery: GalleryItem[];
  portfolio: PortfolioItem[];
}
