const express = require("express");
const router = express.Router();
const {
  getPosts,
  postThePost,
  UpdatePost,
  deletePost,
} = require("../controllers/PostController");
const upload = require("../utils/s3upload"); // Your S3 upload middleware
 
router.get("/", getPosts);
router.post("/posts",upload.single("image"), postThePost);
router.delete("/:id", deletePost);
router.put("/:id",upload.single("image"), UpdatePost);

module.exports = router;
