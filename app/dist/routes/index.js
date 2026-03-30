"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.router = void 0;
const express_1 = __importDefault(require("express"));
const express_validator_1 = require("express-validator");
const post_validation_1 = require("../middlewares/post-validation");
const get_posts_1 = require("../controllers/get-posts");
const create_post_1 = require("../controllers/create-post");
const delete_post_1 = require("../controllers/delete-post");
const update_post_1 = require("../controllers/update-post");
const get_post_by_id_1 = require("../controllers/get-post-by-id");
exports.router = express_1.default.Router();
exports.router.post("/create-post", [
    (0, express_validator_1.check)("title", "Title is required, be fill the field").isLength({
        min: 3,
    }),
    (0, express_validator_1.check)("description", "Add description to post, please!").notEmpty(),
], post_validation_1.postValidation, create_post_1.createPost);
exports.router.get("/post", get_posts_1.getPosts);
exports.router.patch("/update-post/:id", [
    (0, express_validator_1.check)("title", "Title is required to update the record, please be fill the field").isLength({
        min: 3,
    }),
    (0, express_validator_1.check)("description", "Add and updated description to post").notEmpty(),
], post_validation_1.postValidation, update_post_1.updatePost);
exports.router.get("/post/:id", get_post_by_id_1.getPostByID);
exports.router.delete("/post/:id", delete_post_1.deletePost);
