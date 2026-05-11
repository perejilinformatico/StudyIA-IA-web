"use client";

import { useState } from "react";

export default function Home() {
  const [message, setMessage] = useState("");
  const [answer, setAnswer] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [error, setError] = useState("");

  const speak = (text: string) => {
    if (!("speechSynthesis" in window)) {
      setError("Tu navegador no soporta Web Speech API.");
      return;
    }

    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "es-AR";
    utterance.rate = 1;
    utterance.pitch = 1;

    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    window.speechSynthesis.speak(utterance);
  };

  const call = async () => {
    if (!message.trim() || isLoading) {
      return;
    }

    const groqApiKey = process.env.NEXT_PUBLIC_GROQ_API_KEY;

    if (!groqApiKey) {
      setError("Falta configurar NEXT_PUBLIC_GROQ_API_KEY.");
      return;
    }

    setIsLoading(true);
    setError("");
    setAnswer("");

    try {
      const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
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

      const data: {
        choices?: { message?: { content?: string } }[];
        error?: { message?: string };
      } = await response.json();

      if (!response.ok) {
        throw new Error(data.error?.message ?? "No pude hablar con Groq.");
      }

      const groqAnswer =
        data.choices?.[0]?.message?.content ?? "No tengo respuesta.";
      setAnswer(groqAnswer);
      speak(groqAnswer);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Paso algo inesperado.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center h-screen bg-amber-50">
      <div className="p-8">
        <div className="box-ia">
         <div className="flex items-center justify-around gap-7 p-2">
           <div className="eye">
            <div className="pupil"></div>
           </div>
           <div className="eye">
            <div className="pupil"></div>
           </div>
         </div>
         <div className={`mouth ${isSpeaking ? "mouth-speaking" : ""}`}></div>
        </div>
      </div>
      <div className="flex md:flex-row flex-col justify-center items-center gap-3 p-4">
        <input
          type="text"
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              call();
            }
          }}
          placeholder="Escribe tu mensaje... "
          className="border-2 p-2 rounded-2xl border-neutral-800"
          required
        />
        <button
          type="button"
          onClick={call}
          disabled={isLoading}
          className="border-2 p-3 rounded-2xl border-neutral-800 font-bold hover:bg-neutral-800 hover:text-white cursor-pointer active:bg-neutral-800 active:text-white disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isLoading ? "Enviando..." : "Enviar"}
        </button>
      </div>
      {answer ? (
        <p className="max-w-xl px-4 text-center text-neutral-800">{answer}</p>
      ) : null}
      {error ? (
        <p className="max-w-xl px-4 text-center font-semibold text-red-700">{error}</p>
      ) : null}
    </div>
  );
}
