const ANILIST_URL = "https://graphql.anilist.co";

const fetchAniList = async (query: string, variables: any = {}) => {
  const response = await fetch(ANILIST_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify({
      query,
      variables,
    }),
  });

  const json = await response.json();
  if (json.errors) {
    throw new Error(json.errors[0].message);
  }
  return json.data;
};

export const getTrendingAnime = async (page = 1, perPage = 20) => {
  const query = `
    query ($page: Int, $perPage: Int) {
      Page(page: $page, perPage: $perPage) {
        media(type: ANIME, sort: TRENDING_DESC) {
          id
          title {
            romaji
            english
            native
          }
          coverImage {
            large
            extraLarge
          }
          bannerImage
          averageScore
          genres
          episodes
          description
        }
      }
    }
  `;
  return fetchAniList(query, { page, perPage });
};

export const searchAnime = async (search: string, page = 1, perPage = 20) => {
  const query = `
    query ($page: Int, $perPage: Int, $search: String) {
      Page(page: $page, perPage: $perPage) {
        media(type: ANIME, search: $search) {
          id
          title {
            romaji
            english
            native
          }
          coverImage {
            large
          }
          averageScore
          episodes
        }
      }
    }
  `;
  return fetchAniList(query, { page, perPage, search });
};

export const getAnimeDetails = async (id: number) => {
  const query = `
    query ($id: Int) {
      Media(id: $id, type: ANIME) {
        id
        title {
          romaji
          english
          native
        }
        coverImage {
          extraLarge
        }
        bannerImage
        description
        genres
        averageScore
        episodes
        status
        season
        seasonYear
        characters(sort: ROLE, perPage: 10) {
          nodes {
            id
            name {
              full
            }
            image {
              large
            }
          }
        }
      }
    }
  `;
  return fetchAniList(query, { id });
};
