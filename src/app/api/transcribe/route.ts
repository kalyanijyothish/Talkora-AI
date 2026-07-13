import { NextRequest, NextResponse } from "next/server";

// POST /api/transcribe
// Accepts multipart/form-data with an "audio" file field, forwards it to
// Groq's Whisper translation endpoint, and returns the transcript text.
// The translation endpoint transcribes speech in ANY supported language
// (Hindi, Telugu, Tamil, etc.) and outputs English text directly, so the
// remark ends up in English no matter what language was spoken.
export async function POST(request: NextRequest) {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      {
        error:
          "Voice transcription isn't configured yet. Add GROQ_API_KEY to your .env file.",
      },
      { status: 500 }
    );
  }

  try {
    const incomingForm = await request.formData();
    const audio = incomingForm.get("audio");

    if (!audio || !(audio instanceof Blob)) {
      return NextResponse.json({ error: "No audio was received." }, { status: 400 });
    }
    if (audio.size === 0) {
      return NextResponse.json({ error: "The recording was empty." }, { status: 400 });
    }
    // Guard against oversized uploads (Groq's limit is 25MB for this endpoint)
    if (audio.size > 24 * 1024 * 1024) {
      return NextResponse.json(
        { error: "Recording is too long to transcribe. Keep it under a few minutes." },
        { status: 400 }
      );
    }

    const groqForm = new FormData();
    groqForm.append("file", audio, "remark.webm");
    // Note: the /translations endpoint only supports whisper-large-v3
    // (the turbo variant is transcription-only).
    groqForm.append("model", "whisper-large-v3");
    groqForm.append("response_format", "json");

    const groqRes = await fetch(
      "https://api.groq.com/openai/v1/audio/translations",
      {
        method: "POST",
        headers: { Authorization: `Bearer ${apiKey}` },
        body: groqForm,
      }
    );

    if (!groqRes.ok) {
      const detail = await groqRes.text().catch(() => "");
      console.error("Groq translation failed:", groqRes.status, detail);
      return NextResponse.json(
        { error: "Transcription failed. You can type the remark instead." },
        { status: 502 }
      );
    }

    const data = await groqRes.json();
    const text: string = (data.text ?? "").trim();

    if (!text) {
      return NextResponse.json(
        { error: "Couldn't make out any speech in that recording." },
        { status: 422 }
      );
    }

    return NextResponse.json({ text });
  } catch (error) {
    console.error("POST /api/transcribe failed:", error);
    return NextResponse.json(
      { error: "Something went wrong transcribing that. Please try again." },
      { status: 500 }
    );
  }
}
