// src/components/highlights/highlightsConfig.js

export const highlightsConfig = {
  // Instagram Creator Card (Left on Laptop, Compact Bottom Strip on Phone)
  instagram: {
    handle: "vidyutmultifest",
    displayName: "Vidyut '27 • National Multifest",
    bio: "Amrita Vishwa Vidyapeetham, Amritapuri Campus",
    followers: "8.2K",
    postsCount: "997",
    profileUrl: "https://www.instagram.com/vidyutmultifest/",
    // Optional: path to your logo/DP (e.g. "/images/vidyut-logo.png"). Leave "" for the built-in crest.
    avatarUrl: "",
    // Add your Reel/Post links & optional cover images (uses styled dark cards if image is "")
    posts: [
      {
        id: "ig-1",
        url: "https://www.instagram.com/vidyutmultifest/",
        label: "IT'S BACK",
        isReel: true,
        image: "",
      },
      {
        id: "ig-2",
        url: "https://www.instagram.com/vidyutmultifest/",
        label: "JAN 22 • 23 • 24",
        isReel: true,
        image: "",
      },
      {
        id: "ig-3",
        url: "https://www.instagram.com/vidyutmultifest/",
        label: "AFTERMOVIE",
        isReel: true,
        image: "",
      },
      {
        id: "ig-4",
        url: "https://www.instagram.com/vidyutmultifest/",
        label: "PRO-SHOWS",
        isReel: true,
        image: "",
      },
      {
        id: "ig-5",
        url: "https://www.instagram.com/vidyutmultifest/",
        label: "CULTURALS",
        isReel: false,
        image: "",
      },
      {
        id: "ig-6",
        url: "https://www.instagram.com/vidyutmultifest/",
        label: "TECH EXPO",
        isReel: false,
        image: "",
      },
    ],
  },

  // Variable-length YouTube Videos list (Autoplays muted while pinned, pauses on scroll away)
  youtube: [
    {
      id: "yt-1",
      url: "https://www.youtube.com/watch?v=DXsNq5-ws28&pp=ygUNdmlkeXV0IGFtcml0YQ%3D%3D",
    },
    {
      id: "yt-2",
      url: "https://youtu.be/jSCP3H_q2_s?si=mBriXOctCorHqxIX",
    },
    {
      id: "yt-3",
      url: "https://www.youtube.com/watch?v=1joKjzJABDk&pp=ygUNdmlkeXV0IGFtcml0YQ%3D%3D",
    },
  ],
};