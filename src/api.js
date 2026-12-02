async function post(url, body) {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "Request failed.");
  return data;
}

export const startSession = (topic) => post("/api/sessions", { topic });
export const submitAnswer = (id, answer) => post(`/api/sessions/${id}/answer`, { answer });
export const submitVerification = (id, answer) => post(`/api/sessions/${id}/verify`, { answer });