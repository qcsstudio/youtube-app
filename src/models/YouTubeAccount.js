const mongoose = require("mongoose");

const YouTubeAccountSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true
    },
    accessToken: String,
    refreshToken: String,
    expiryDate: Number
  },
  { timestamps: true }
);

module.exports = mongoose.model("YouTubeAccount", YouTubeAccountSchema);
