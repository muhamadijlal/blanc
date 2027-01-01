import * as uploadService from "../services/upload.service.js";
import { created } from "../utils/response.js";

export async function upload(req, res) {
  const url = await uploadService.saveImage(req.body, req.get("content-type")?.split(";")[0], { isCover: req.query.for === "cover" });
  created(res, { url });
}
