import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

interface RouteParams {
  params: { id: string; noteId: string };
}

// DELETE /api/contacts/:id/notes/:noteId
export async function DELETE(_request: NextRequest, { params }: RouteParams) {
  try {
    const note = await prisma.callNote.findUnique({ where: { id: params.noteId } });
    if (!note || note.contactId !== params.id) {
      return NextResponse.json({ error: "Call note not found." }, { status: 404 });
    }

    await prisma.callNote.delete({ where: { id: params.noteId } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error(`DELETE /api/contacts/${params.id}/notes/${params.noteId} failed:`, error);
    return NextResponse.json(
      { error: "Could not delete that remark. Please try again." },
      { status: 500 }
    );
  }
}
