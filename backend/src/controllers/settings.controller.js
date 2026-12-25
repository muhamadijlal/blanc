import * as settingsService from "../services/settings.service.js";
import { ok } from "../utils/response.js";

export async function get(_req, res) {
  ok(res, await settingsService.getAll());
}

export async function update(req, res) {
  ok(res, await settingsService.update(req.valid.body));
}
