export interface ContactPageContent {
  hero: {
    eyebrow?: string;
    eyebrowEn?: string;
    title: string;
    titleEn?: string;
    subtitle: string;
    subtitleEn?: string;
    heroImage?: string;
  };
  directInfo: {
    badge?: string;
    badgeEn?: string;
    title: string;
    titleEn?: string;
    description: string;
    descriptionEn?: string;
    email?: string;
    responseTime?: string;
    responseTimeEn?: string;
    location?: string;
    locationEn?: string;
  };
  socials: {
    showSocials?: boolean;
    title?: string;
    titleEn?: string;
    subtitle?: string;
    subtitleEn?: string;
  };
  seo?: {
    metaTitle?: string;
    metaTitleEn?: string;
    metaDescription?: string;
    metaDescriptionEn?: string;
  };
}
