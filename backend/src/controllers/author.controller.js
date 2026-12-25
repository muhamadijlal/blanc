import * as authorService from "../services/author.service.js";
import { ok } from "../utils/response.js";

export async function getAuthor(_req, res) {
  ok(res, await authorService.getAuthor());
}
