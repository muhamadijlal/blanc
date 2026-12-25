import * as statsService from "../services/stats.service.js";
import { ok } from "../utils/response.js";

export async function viewsPerDay(req, res) {
  ok(res, await statsService.viewsPerDay(req.valid.query));
}
