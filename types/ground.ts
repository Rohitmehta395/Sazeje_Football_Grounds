export interface GroundImageItem {
  url: string;
  caption?: string;
  captionEn?: string;
}

export interface Ground {
  id: string;
  name: string;
  club: string;
  clubLogo?: string;
  homeTeamLogo?: string;
  awayClub?: string;
  awayClubLogo?: string;
  awayTeamLogo?: string;
  country: string;
  countryFlag?: string;
  competition: string;
  competitionLogo?: string;
  lat: number;
  lng: number;
  description: string;
  descriptionEn?: string;
  story: string;
  storyEn?: string;
  matchInfo: string;
  matchInfoEn?: string;
  visitDate: string;
  spectators?: string;
  ticketPrice?: string;
  weather?: string;
  weatherEn?: string;
  weatherEnStatus?: "auto" | "edited";
  extra?: string;
  extraEn?: string;
  images: (string | GroundImageItem)[];
  gallery?: GroundImageItem[];
  photo: string;
  photoCaption?: string;
  photoCaptionEn?: string;
  dateAdded: string;
}
