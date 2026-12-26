import { Ground, GroundImageItem } from "@/types";
import { getPayload } from "payload";
import config from "@payload-config";

export function mapPayloadGround(doc: Record<string, unknown>): Ground {
  const photo = doc.photo as Record<string, unknown> | string | undefined;
  const photoUrl =
    typeof photo === "object" && photo && "url" in photo && typeof photo.url === "string"
      ? photo.url
      : typeof photo === "string"
      ? photo
      : "";

  const photoCaption =
    (typeof doc.photoCaption === "string" && doc.photoCaption) ||
    (typeof doc.photoCaption_nl === "string" && doc.photoCaption_nl) ||
    undefined;
  const photoCaptionEn =
    (typeof doc.photoCaptionEn === "string" && doc.photoCaptionEn) ||
    (typeof doc.photoCaption_en === "string" && doc.photoCaption_en) ||
    undefined;

  const rawImages = doc.images as Array<Record<string, unknown>> | undefined;
  const gallery: GroundImageItem[] = [];
  if (Array.isArray(rawImages)) {
    for (const item of rawImages) {
      const img = item?.image as Record<string, unknown> | string | undefined;
      const url =
        typeof img === "object" && img && "url" in img && typeof img.url === "string"
          ? img.url
          : typeof img === "string"
          ? img
          : undefined;
      if (url) {
        gallery.push({
          url,
          caption:
            (typeof item.caption === "string" && item.caption) ||
            (typeof item.caption_nl === "string" && item.caption_nl) ||
            undefined,
          captionEn:
            (typeof item.captionEn === "string" && item.captionEn) ||
            (typeof item.caption_en === "string" && item.caption_en) ||
            undefined,
        });
      }
    }
  }

  const images = gallery.length > 0 ? gallery.map((item) => item.url) : photoUrl ? [photoUrl] : [];

  let clubName = "";
  let clubLogoUrl: string | undefined = undefined;

  const club = doc.club as Record<string, unknown> | string | undefined;
  if (typeof club === "object" && club !== null) {
    clubName = typeof club.name === "string" ? club.name : "";
    const logo = club.logo as Record<string, unknown> | string | undefined;
    if (typeof logo === "object" && logo !== null && "url" in logo && typeof logo.url === "string") {
      clubLogoUrl = logo.url;
    } else if (typeof logo === "string") {
      clubLogoUrl = logo;
    }
  } else if (typeof club === "string") {
    clubName = club;
  }

  let awayClubName: string | undefined = undefined;
  let awayClubLogoUrl: string | undefined = undefined;

  const awayClub = doc.awayClub as Record<string, unknown> | string | undefined;
  if (typeof awayClub === "object" && awayClub !== null) {
    awayClubName = typeof awayClub.name === "string" ? awayClub.name : undefined;
    const logo = awayClub.logo as Record<string, unknown> | string | undefined;
    if (typeof logo === "object" && logo !== null && "url" in logo && typeof logo.url === "string") {
      awayClubLogoUrl = logo.url;
    } else if (typeof logo === "string") {
      awayClubLogoUrl = logo;
    }
  } else if (typeof awayClub === "string") {
    awayClubName = awayClub;
  }

  // Direct media upload overrides for fixture team logos
  const homeLogoMedia = doc.homeTeamLogo as Record<string, unknown> | string | undefined;
  const homeTeamLogoUrl =
    typeof homeLogoMedia === "object" && homeLogoMedia && "url" in homeLogoMedia && typeof homeLogoMedia.url === "string"
      ? homeLogoMedia.url
      : typeof homeLogoMedia === "string"
      ? homeLogoMedia
      : undefined;

  const awayLogoMedia = doc.awayTeamLogo as Record<string, unknown> | string | undefined;
  const awayTeamLogoUrl =
    typeof awayLogoMedia === "object" && awayLogoMedia && "url" in awayLogoMedia && typeof awayLogoMedia.url === "string"
      ? awayLogoMedia.url
      : typeof awayLogoMedia === "string"
      ? awayLogoMedia
      : undefined;

  const flag = doc.countryFlag as Record<string, unknown> | string | undefined;
  const countryFlagUrl =
    typeof flag === "object" && flag && "url" in flag && typeof flag.url === "string"
      ? flag.url
      : typeof flag === "string"
      ? flag
      : undefined;

  const compLogo = doc.competitionLogo as Record<string, unknown> | string | undefined;
  const competitionLogoUrl =
    typeof compLogo === "object" && compLogo && "url" in compLogo && typeof compLogo.url === "string"
      ? compLogo.url
      : typeof compLogo === "string"
      ? compLogo
      : undefined;

  return {
    id: String(doc.slug || doc.id),
    name: String(doc.name || ""),
    club: clubName,
    clubLogo: clubLogoUrl,
    homeTeamLogo: homeTeamLogoUrl,
    awayClub: awayClubName,
    awayClubLogo: awayClubLogoUrl,
    awayTeamLogo: awayTeamLogoUrl,
    country: String(doc.country || ""),
    countryFlag: countryFlagUrl,
    competition: String(doc.competition || ""),
    competitionLogo: competitionLogoUrl,
    lat: Number(doc.lat) || 0,
    lng: Number(doc.lng) || 0,
    description: String(doc.description || ""),
    descriptionEn: doc.descriptionEn ? String(doc.descriptionEn) : undefined,
    story: String(doc.story || ""),
    storyEn: doc.storyEn ? String(doc.storyEn) : undefined,
    matchInfo: String(doc.matchInfo || ""),
    matchInfoEn: doc.matchInfoEn ? String(doc.matchInfoEn) : undefined,
    visitDate: String(doc.visitDate || ""),
    spectators: doc.spectators ? String(doc.spectators) : undefined,
    ticketPrice: doc.ticketPrice ? String(doc.ticketPrice) : undefined,
    weather: doc.weather ? String(doc.weather) : undefined,
    weatherEn: doc.weatherEn ? String(doc.weatherEn) : undefined,
    extra: doc.extra ? String(doc.extra) : undefined,
    extraEn: doc.extraEn ? String(doc.extraEn) : undefined,
    photo: photoUrl,
    photoCaption,
    photoCaptionEn,
    gallery,
    images: images.length > 0 ? images : photoUrl ? [photoUrl] : [],
    dateAdded: String(doc.dateAdded || doc.createdAt || new Date().toISOString()),
  };
}

function applyCompetitionLogoFallbacks(grounds: Ground[]): Ground[] {
  const logoByCompetition = new Map<string, string>();
  for (const g of grounds) {
    const key = g.competition?.trim().toLowerCase();
    if (key && g.competitionLogo && !logoByCompetition.has(key)) {
      logoByCompetition.set(key, g.competitionLogo);
    }
  }
  if (logoByCompetition.size === 0) return grounds;

  return grounds.map((g) => {
    if (g.competitionLogo) return g;
    const key = g.competition?.trim().toLowerCase();
    const fallbackLogo = key ? logoByCompetition.get(key) : undefined;
    return fallbackLogo ? { ...g, competitionLogo: fallbackLogo } : g;
  });
}

export async function getGrounds(): Promise<Ground[]> {
  try {
    const payload = await getPayload({ config });
    const { docs } = await payload.find({
      collection: "grounds",
      where: {
        published: {
          equals: true,
        },
      },
      depth: 2,
      limit: 1000,
      sort: "-dateAdded",
    });
    return applyCompetitionLogoFallbacks(docs.map(mapPayloadGround));
  } catch (error) {
    console.error("Error fetching grounds from Payload:", error);
    return [];
  }
}

export async function getGroundById(idOrSlug: string): Promise<Ground | undefined> {
  try {
    const payload = await getPayload({ config });
    const isNum = !isNaN(Number(idOrSlug)) && Number.isInteger(Number(idOrSlug));
    const { docs } = await payload.find({
      collection: "grounds",
      where: {
        and: [
          {
            published: {
              equals: true,
            },
          },
          {
            or: [
              {
                slug: {
                  equals: idOrSlug,
                },
              },
              ...(isNum
                ? [
                    {
                      id: {
                        equals: Number(idOrSlug),
                      },
                    },
                  ]
                : []),
            ],
          },
        ],
      },
      depth: 2,
      limit: 1,
    });
    if (!docs[0]) return undefined;

    const mapped = mapPayloadGround(docs[0]);

    // Fallback: If competition logo is not set on this ground, reuse a logo uploaded on another ground with the same competition name
    if (!mapped.competitionLogo && mapped.competition?.trim()) {
      try {
        const compKey = mapped.competition.trim().toLowerCase();
        const compLookup = await payload.find({
          collection: "grounds",
          where: {
            and: [
              {
                competition: {
                  like: mapped.competition.trim(),
                },
              },
              {
                competitionLogo: {
                  exists: true,
                },
              },
            ],
          },
          depth: 1,
          limit: 5,
        });

        for (const matchDoc of compLookup.docs) {
          const docComp = String(matchDoc.competition || "").trim().toLowerCase();
          if (docComp !== compKey) continue;
          const logo = matchDoc.competitionLogo as Record<string, unknown> | string | undefined;
          if (typeof logo === "object" && logo && "url" in logo && typeof logo.url === "string") {
            mapped.competitionLogo = logo.url;
            break;
          } else if (typeof logo === "string") {
            mapped.competitionLogo = logo;
            break;
          }
        }
      } catch {
        // Graceful fallback if competition logo lookup fails
      }
    }

    // Fallback: If away team logo is not set, attempt to find a matching Club in the CMS by away team name
    if (!mapped.awayTeamLogo && !mapped.awayClubLogo) {
      const awayCandidate =
        mapped.awayClub ||
        (mapped.matchInfo ? mapped.matchInfo.split(",")[0]?.split(/[—–-]/)[1]?.trim() : undefined);

      if (awayCandidate) {
        try {
          const clubLookup = await payload.find({
            collection: "clubs",
            where: {
              name: {
                equals: awayCandidate,
              },
            },
            depth: 1,
            limit: 1,
          });

          if (clubLookup.docs[0]?.logo) {
            const logo = clubLookup.docs[0].logo as Record<string, unknown> | string;
            if (typeof logo === "object" && logo && "url" in logo && typeof logo.url === "string") {
              mapped.awayClubLogo = logo.url;
            } else if (typeof logo === "string") {
              mapped.awayClubLogo = logo;
            }
          }
        } catch {
          // Graceful fallback if clubs query fails
        }
      }
    }

    return mapped;
  } catch (error) {
    console.error(`Error fetching ground ${idOrSlug} from Payload:`, error);
    return undefined;
  }
}

export async function getLatestGrounds(limit = 10): Promise<Ground[]> {
  try {
    const payload = await getPayload({ config });
    const { docs } = await payload.find({
      collection: "grounds",
      where: {
        published: {
          equals: true,
        },
      },
      depth: 2,
      limit,
      sort: "-dateAdded",
    });
    return applyCompetitionLogoFallbacks(docs.map(mapPayloadGround));
  } catch (error) {
    console.error("Error fetching latest grounds from Payload:", error);
    return [];
  }
}

export async function getRelatedGrounds(currentGround: Ground, limit = 3): Promise<Ground[]> {
  try {
    const allGrounds = await getGrounds();
    return allGrounds
      .filter((g) => g.id !== currentGround.id)
      .sort((a, b) => {
        // Priority 1: Same country
        const aCountry = a.country === currentGround.country ? 2 : 0;
        const bCountry = b.country === currentGround.country ? 2 : 0;
        // Priority 2: Same competition
        const aComp = a.competition === currentGround.competition ? 1 : 0;
        const bComp = b.competition === currentGround.competition ? 1 : 0;
        return bCountry + bComp - (aCountry + aComp);
      })
      .slice(0, limit);
  } catch (error) {
    console.error("Error fetching related grounds:", error);
    return [];
  }
}

