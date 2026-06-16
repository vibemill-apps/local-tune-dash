export interface SongResult {
  title: string;
  artist: string;
  album: string;
  spotifyId: string;
  fingerprint: string; // placeholder hash
}

// Default seed songs — representative of what the model might identify.
// These are fabricated examples for demo purposes, drawing from common
// catalog patterns. No real samples are stored on-device; fingerprints
// are matched against a pre-loaded index.
export const popularSongs: SongResult[] = [
  {
    title: "Blinding Lights",
    artist: "The Weeknd",
    album: "After Hours",
    spotifyId: "0VjIjW4GlUZAMYd2vXMi3b",
    fingerprint: "fp_0a1b2c3d4e",
  },
  {
    title: "Bohemian Rhapsody",
    artist: "Queen",
    album: "A Night at the Opera",
    spotifyId: "3z8h0TU7ReD1Ibhn2hT7bG",
    fingerprint: "fp_1b2c3d4e5f",
  },
  {
    title: "Shape of You",
    artist: "Ed Sheeran",
    album: "÷ (Divide)",
    spotifyId: "7qiZfU4dY1lWllzX7mPBI3",
    fingerprint: "fp_2c3d4e5f6a",
  },
  {
    title: "Smells Like Teen Spirit",
    artist: "Nirvana",
    album: "Nevermind",
    spotifyId: "5ghIJDpPoe3CfHMGu71E6T",
    fingerprint: "fp_3d4e5f6a7b",
  },
  {
    title: "Watermelon Sugar",
    artist: "Harry Styles",
    album: "Fine Line",
    spotifyId: "6UelLqGlWxVgHZoG7P4KcS",
    fingerprint: "fp_4e5f6a7b8c",
  },
  {
    title: "Levitating",
    artist: "Dua Lipa",
    album: "Future Nostalgia",
    spotifyId: "39LLxExYz6ewLA8Ik5zEf8",
    fingerprint: "fp_5f6a7b8c9d",
  },
  {
    title: "Stairway to Heaven",
    artist: "Led Zeppelin",
    album: "Led Zeppelin IV",
    spotifyId: "5CQ30WqJwcep0pYcV4AMNc",
    fingerprint: "fp_6a7b8c9d0e",
  },
  {
    title: "Bad Guy",
    artist: "Billie Eilish",
    album: "When We All Fall Asleep, Where Do We Go?",
    spotifyId: "2Fxmhks0bxGSBdJ92vM42m",
    fingerprint: "fp_7b8c9d0e1f",
  },
  {
    title: "Hotel California",
    artist: "Eagles",
    album: "Hotel California",
    spotifyId: "40riOy7x9W7GXjyGp4pjAv",
    fingerprint: "fp_8c9d0e1f2a",
  },
  {
    title: "Rolling in the Deep",
    artist: "Adele",
    album: "21",
    spotifyId: "1c8gk2PeTE04A1JID9N7cJ",
    fingerprint: "fp_9d0e1f2a3b",
  },
];
// nudge
// idk
