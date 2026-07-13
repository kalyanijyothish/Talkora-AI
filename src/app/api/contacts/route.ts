import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { validateContact } from "@/lib/validation";

// GET /api/contacts?search=term
export async function GET(request: NextRequest) {
  try {
    const search = request.nextUrl.searchParams.get("search")?.trim();

    const contacts = await prisma.contact.findMany({
      where: search
        ? {
            OR: [
              { name: { contains: search, mode: "insensitive" } },
              { phoneNumber: { contains: search, mode: "insensitive" } },
              { email: { contains: search, mode: "insensitive" } },
              { notes: { contains: search, mode: "insensitive" } },
            ],
          }
        : undefined,
      orderBy: { name: "asc" },
      include: {
        callNotes: {
          orderBy: { createdAt: "desc" },
          take: 1,
        },
      },
    });

    return NextResponse.json({ contacts });
  } catch (error) {
    console.error("GET /api/contacts failed:", error);
    return NextResponse.json(
      { error: "Could not load contacts. Please try again." },
      { status: 500 }
    );
  }
}

// POST /api/contacts
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const result = validateContact(body);

    if (!result.valid) {
      return NextResponse.json({ errors: result.errors }, { status: 400 });
    }

    const contact = await prisma.contact.create({
      data: {
        name: body.name.trim(),
        phoneNumber: result.normalizedPhone!,
        email: body.email?.trim() || null,
        notes: body.notes?.trim() || null,
      },
    });

    return NextResponse.json({ contact }, { status: 201 });
  } catch (error) {
    console.error("POST /api/contacts failed:", error);
    return NextResponse.json(
      { error: "Could not save contact. Please try again." },
      { status: 500 }
    );
  }
}
