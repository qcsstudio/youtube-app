const router = require("express").Router();
const multer = require("multer");
const auth = require("../middleware/authMiddleware");
const {connectYouTube,oauthCallback,uploadVideo,getVideos,removeVideo,updateVideo,getChannelInfo,getVideoAnalytics,getVideoComments,deleteComment} = require("../controllers/youtubeController");


const upload = multer({ dest: "uploads/" });

// http://localhost:5000/api/youtube/connect

router.get("/connect", auth, connectYouTube);
router.get("/oauth2callback", auth, oauthCallback);
router.post("/upload", auth, upload.single("video"), uploadVideo);


router.get("/videos", auth, getVideos);
router.delete("/videos/:videoId", auth, removeVideo);
router.put("/videos/:id", auth, updateVideo);
router.get("/channel", auth, getChannelInfo);
router.get("/analytics/:id", auth, getVideoAnalytics);
router.get("/videos/:id/comments", auth, getVideoComments);
router.delete("/comments/:commentId", auth, deleteComment);


module.exports = router;
