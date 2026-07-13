import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

interface RouteParams {
  params: { id: string };
}

// GET /api/contacts/:id/notes — full call history for a contact
export async function GET(_request: NextRequest, { params }: RouteParams) {
  try {
    const notes = await prisma.callNote.findMany({
      where: { contactId: params.id },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json({ notes });
  } catch (error) {
    console.error(`GET /api/contacts/${params.id}/notes failed:`, error);
    return NextResponse.json(
      { error: "Could not load call notes. Please try again." },
      { status: 500 }
    );
  }
}

// POST /api/contacts/:id/notes — save a remark after a call
export async function POST(request: NextRequest, { params }: RouteParams) {
  try {
    const body = await request.json();
    const status: "follow_up" | "no_response" | "active" =
      body.status === "no_response"
        ? "no_response"
        : body.status === "active"
        ? "active"
        : "follow_up";
    const remark = typeof body.remark === "string" ? body.remark.trim() : "";
    const source = body.source === "voice" ? "voice" : "typed";

    if (status === "follow_up" && !remark) {
      return NextResponse.json(
        { error: "Add a remark for a follow-up, or choose a different outcome." },
        { status: 400 }
      );
    }
    if (remark.length > 2000) {
      return NextResponse.json(
        { error: "Remark must be under 2000 characters." },
        { status: 400 }
      );
    }

    const contact = await prisma.contact.findUnique({ where: { id: params.id } });
    if (!contact) {
      return NextResponse.json({ error: "Contact not found." }, { status: 404 });
    }

    const note = await prisma.callNote.create({
      data: {
        contactId: params.id,
        status,
        remark: status === "follow_up" ? remark : remark || null,
        source,
      },
    });

    return NextResponse.json({ note }, { status: 201 });
  } catch (error) {
    console.error(`POST /api/contacts/${params.id}/notes failed:`, error);
    return NextResponse.json(
      { error: "Could not save the remark. Please try again." },
      { status: 500 }
    );
  }
}
