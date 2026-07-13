import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

// GET /api/call-notes?search=term — every call remark across all contacts,
// newest first, with the owning contact's name/phone attached.
export async function GET(request: NextRequest) {
  try {
    const search = request.nextUrl.searchParams.get("search")?.trim();

    const notes = await prisma.callNote.findMany({
      where: search
        ? {
            OR: [
              { remark: { contains: search, mode: "insensitive" } },
              { contact: { name: { contains: search, mode: "insensitive" } } },
              { contact: { phoneNumber: { contains: search, mode: "insensitive" } } },
            ],
          }
        : undefined,
      orderBy: { createdAt: "desc" },
      include: {
        contact: {
          select: { id: true, name: true, phoneNumber: true },
        },
      },
    });

    return NextResponse.json({ notes });
  } catch (error) {
    console.error("GET /api/call-notes failed:", error);
    return NextResponse.json(
      { error: "Could not load call history. Please try again." },
      { status: 500 }
    );
  }
}
