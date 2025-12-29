const { google } = require("googleapis");
const fs = require("fs");

/* ================= UPLOAD VIDEO ================= */
exports.uploadVideoToYouTube = async (
  oauth2Client,
  videoPath,
  title,
  description
) => {
  const youtube = google.youtube({
    version: "v3",
    auth: oauth2Client
  });

  await youtube.videos.insert({
    part: "snippet,status",
    requestBody: {
      snippet: {
        title: title,
        description: description
      },
      status: {
        privacyStatus: "private" // or "public"
      }
    },
    media: {
      body: fs.createReadStream(videoPath)
    }
  });

  // Optional: delete file after upload
  fs.unlinkSync(videoPath);
};

/* ================= LIST VIDEOS ================= */
exports.listVideos = async (oauth2Client) => {
  const youtube = google.youtube({
    version: "v3",
    auth: oauth2Client
  });

  const channelRes = await youtube.channels.list({
    part: "contentDetails",
    mine: true
  });

  const uploadsPlaylistId =
    channelRes.data.items[0].contentDetails.relatedPlaylists.uploads;

  const videosRes = await youtube.playlistItems.list({
    part: "snippet,contentDetails",
    playlistId: uploadsPlaylistId,
    maxResults: 20
  });

  return videosRes.data.items.map(item => ({
    videoId: item.contentDetails.videoId,
    title: item.snippet.title,
    thumbnail: item.snippet.thumbnails.medium.url
  }));
};

/* ================= DELETE VIDEO ================= */
exports.deleteVideo = async (oauth2Client, videoId) => {
  const youtube = google.youtube({
    version: "v3",
    auth: oauth2Client
  });

  await youtube.videos.delete({
    id: videoId
  });
};


exports.updateVideoDetails = async (auth, videoId, data) => {
  const youtube = google.youtube({ version: "v3", auth });

  await youtube.videos.update({
    part: ["snippet", "status"],
    requestBody: {
      id: videoId,
      snippet: {
        title: data.title,
        description: data.description,
        categoryId: data.categoryId || "22" // ✅ add this
      },
      status: {
        privacyStatus: data.privacyStatus || "public"
      }
    }
  });
};


exports.getChannelDetails = async (auth) => {
  const youtube = google.youtube({ version: "v3", auth });

  const res = await youtube.channels.list({
    part: ["snippet", "statistics"],
    mine: true
  });

  const channel = res.data.items[0];

  return {
    id: channel.id,
    title: channel.snippet.title,
    subscribers: channel.statistics.subscriberCount,
    views: channel.statistics.viewCount,
    videos: channel.statistics.videoCount,
    thumbnail: channel.snippet.thumbnails.default.url
  };
};

exports.getVideoAnalytics = async (auth, videoId) => {
  const youtubeAnalytics = google.youtubeAnalytics({
    version: "v2",
    auth
  });

  const res = await youtubeAnalytics.reports.query({
    ids: "channel==MINE",
    startDate: "2023-01-01",
    endDate: "2025-12-31",
    metrics: "views,estimatedMinutesWatched,averageViewDuration",
    dimensions: "video",
    filters: `video==${videoId}`
  });

  const row = res.data.rows?.[0] || [];

  return {
    views: row[1] || 0,
    watchTimeMinutes: row[2] || 0,
    avgViewDuration: row[3] || 0
  };
};

exports.listVideoComments = async (auth, videoId) => {
  const youtube = google.youtube({ version: "v3", auth });

  const res = await youtube.commentThreads.list({
    part: ["snippet"],
    videoId,
    maxResults: 20
  });

  return res.data.items.map(item => ({
    commentId: item.id,
    text: item.snippet.topLevelComment.snippet.textDisplay,
    author: item.snippet.topLevelComment.snippet.authorDisplayName,
    likeCount: item.snippet.topLevelComment.snippet.likeCount
  }));
};


exports.removeComment = async (auth, commentId) => {
  const youtube = google.youtube({ version: "v3", auth });

  await youtube.comments.delete({
    id: commentId
  });
};
