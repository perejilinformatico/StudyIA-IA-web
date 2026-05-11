export async function POST(request: Request) {
  const groqApiKey = process.env.GROQ_API_KEY;

  if (!groqApiKey) {
    return Response.json(
      { error: "Falta configurar GROQ_API_KEY en .env.local." },
      { status: 500 }
    );
  }

  const { message } = (await request.json()) as { message?: string };

  if (!message?.trim()) {
    return Response.json({ error: "El mensaje esta vacio." }, { status: 400 });
  }

  let response: Response;

  try {
    response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${groqApiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "llama-3.3-70b-versatile",
        messages: [
          {
            role: "system",
            content:
              "Responde en espanol, presentate solo una vez y se breve. Sos la voz de un cubo con ojos llamado StudyIA, simpatico de una web/app de estudio, y sos una version alpha todavia. Adaptate a lo que el otro pida.",
          },
          {
            role: "user",
            content: message,
          },
        ],
        max_completion_tokens: 120,
      }),
    });
  } catch {
    return Response.json(
      { error: "No pude conectar con Groq desde el servidor." },
      { status: 502 }
    );
  }

  const data = await response.json();

  if (!response.ok) {
    return Response.json(
      { error: data?.error?.message ?? "Groq devolvio un error." },
      { status: response.status }
    );
  }

  const answer = data?.choices?.[0]?.message?.content ?? "No tengo respuesta.";

  return Response.json({ answer });
}
