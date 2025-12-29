const oauth2Client = require("../config/google");
const YouTubeAccount = require("../models/YouTubeAccount");
const {
  uploadVideoToYouTube,
  listVideos,
  deleteVideo,updateVideoDetails,getChannelDetails,getVideoAnalytics,listVideoComments,removeComment
} = require("../services/youtubeService");

/* ================= CONNECT YOUTUBE ================= */
exports.connectYouTube = (req, res) => {
  const scopes = [
    "https://www.googleapis.com/auth/youtube.upload",     // upload/update videos
    "https://www.googleapis.com/auth/youtube",            // manage your YouTube account
    "https://www.googleapis.com/auth/youtube.readonly",   // read-only access (videos, playlists)
    "https://www.googleapis.com/auth/youtube.force-ssl"   // read/write comments, analytics
  ];

  const url = oauth2Client.generateAuthUrl({
    access_type: "offline",
    prompt: "consent",
    scope: scopes
  });

  res.redirect(url);
};

/* ================= CALLBACK ================= */
exports.oauthCallback = async (req, res) => {
  try {
    const { code } = req.query;

    const { tokens } = await oauth2Client.getToken(code);
    oauth2Client.setCredentials(tokens);

    await YouTubeAccount.findOneAndUpdate(
      { userId: req.user._id },
      {
        accessToken: tokens.access_token,
        refreshToken: tokens.refresh_token,
        expiryDate: tokens.expiry_date
      },
      { upsert: true, new: true }
    );

    res.send("✅ YouTube account connected successfully");
  } catch (err) {
    console.error(err);
    res.status(500).send("OAuth failed");
  }
};

/* ================= UPLOAD VIDEO ================= */
exports.uploadVideo = async (req, res) => {
  try {
    const account = await YouTubeAccount.findOne({
      userId: req.user._id
    });

    if (!account) {
      return res.status(400).json({
        success: false,
        message: "YouTube account not connected"
      });
    }

    oauth2Client.setCredentials({
      access_token: account.accessToken,
      refresh_token: account.refreshToken
    });

    await uploadVideoToYouTube(
      oauth2Client,
      req.file.path,
      req.body.title,
      req.body.description
    );

    res.json({
      success: true,
      message: "🎉 Video uploaded to YouTube"
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false });
  }
};

/* ================= LIST VIDEOS ================= */
exports.getVideos = async (req, res) => {
  try {
    const account = await YouTubeAccount.findOne({
      userId: req.user._id
    });

    if (!account) {
      return res.status(400).json({
        success: false,
        message: "YouTube not connected"
      });
    }

    oauth2Client.setCredentials({
      access_token: account.accessToken,
      refresh_token: account.refreshToken
    });

    const videos = await listVideos(oauth2Client);

    res.json({
      success: true,
      videos
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false });
  }
};

/* ================= DELETE VIDEO ================= */
exports.removeVideo = async (req, res) => {
  try {
    const { videoId } = req.params;

    const account = await YouTubeAccount.findOne({
      userId: req.user._id
    });

    if (!account) {
      return res.status(400).json({
        success: false,
        message: "YouTube not connected"
      });
    }

    oauth2Client.setCredentials({
      access_token: account.accessToken,
      refresh_token: account.refreshToken
    });

    await deleteVideo(oauth2Client, videoId);

    res.json({
      success: true,
      message: "🗑️ Video deleted successfully"
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false });
  }
};


/* ================= UPDATE VIDEO ================= */
exports.updateVideo = async (req, res) => {
  try {
    const { id } = req.params;
const { title, description, privacyStatus, categoryId } = req.body;

    const account = await YouTubeAccount.findOne({ userId: req.user._id });
    if (!account) {
      return res.status(400).json({
        success: false,
        message: "YouTube not connected"
      });
    }

    oauth2Client.setCredentials({
      access_token: account.accessToken,
      refresh_token: account.refreshToken
    });

   await updateVideoDetails(oauth2Client, id, {
  title,
  description,
  privacyStatus,
  categoryId // optional, defaults to "22" if not provided
});

    res.json({
      success: true,
      message: "✅ Video updated successfully"
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false });
  }
};


/* ================= CHANNEL INFO ================= */
exports.getChannelInfo = async (req, res) => {
  try {
    const account = await YouTubeAccount.findOne({ userId: req.user._id });
    if (!account) {
      return res.status(400).json({
        success: false,
        message: "YouTube not connected"
      });
    }

    oauth2Client.setCredentials({
      access_token: account.accessToken,
      refresh_token: account.refreshToken
    });

    const channel = await getChannelDetails(oauth2Client);

    res.json({
      success: true,
      channel
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false });
  }
};


/* ================= VIDEO ANALYTICS ================= */
exports.getVideoAnalytics = async (req, res) => {
  try {
    const { id } = req.params;

    const account = await YouTubeAccount.findOne({ userId: req.user._id });
    if (!account) {
      return res.status(400).json({
        success: false,
        message: "YouTube not connected"
      });
    }

    oauth2Client.setCredentials({
      access_token: account.accessToken,
      refresh_token: account.refreshToken
    });

    const analytics = await getVideoAnalytics(oauth2Client, id);

    res.json({
      success: true,
      analytics
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false });
  }
};


/* ================= VIDEO COMMENTS ================= */
exports.getVideoComments = async (req, res) => {
  try {
    const { id } = req.params;

    const account = await YouTubeAccount.findOne({ userId: req.user._id });
    if (!account) {
      return res.status(400).json({
        success: false,
        message: "YouTube not connected"
      });
    }

    oauth2Client.setCredentials({
      access_token: account.accessToken,
      refresh_token: account.refreshToken
    });

    const comments = await listVideoComments(oauth2Client, id);

    res.json({
      success: true,
      comments
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false });
  }
};


/* ================= DELETE COMMENT ================= */
exports.deleteComment = async (req, res) => {
  try {
    const { commentId } = req.params;

    const account = await YouTubeAccount.findOne({ userId: req.user._id });
    if (!account) {
      return res.status(400).json({
        success: false,
        message: "YouTube not connected"
      });
    }

    oauth2Client.setCredentials({
      access_token: account.accessToken,
      refresh_token: account.refreshToken
    });

    await removeComment(oauth2Client, commentId);

    res.json({
      success: true,
      message: "🗑 Comment deleted successfully"
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false });
  }
};
