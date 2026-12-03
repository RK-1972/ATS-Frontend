import axios from "axios";
import { API_BASE_URL } from "../config";

const publicApi = axios.create({
  baseURL: API_BASE_URL
});

export async function previewInterviewInvitation(token) {
  const response = await publicApi.get("/api/public/interview-invitations/preview", {
    params: { token }
  });
  return response.data;
}

export async function confirmInterviewInvitation(token) {
  const response = await publicApi.post("/api/public/interview-invitations/confirm", {
    token,
    confirm: true
  });
  return response.data;
}

export default {
  previewInterviewInvitation,
  confirmInterviewInvitation
};