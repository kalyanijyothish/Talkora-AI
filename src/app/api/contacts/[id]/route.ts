import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { validateContact } from "@/lib/validation";

interface RouteParams {
  params: { id: string };
}

// GET /api/contacts/:id
export async function GET(_request: NextRequest, { params }: RouteParams) {
  try {
    const contact = await prisma.contact.findUnique({ where: { id: params.id } });
    if (!contact) {
      return NextResponse.json({ error: "Contact not found." }, { status: 404 });
    }
    return NextResponse.json({ contact });
  } catch (error) {
    console.error(`GET /api/contacts/${params.id} failed:`, error);
    return NextResponse.json(
      { error: "Could not load contact. Please try again." },
      { status: 500 }
    );
  }
}

// PATCH /api/contacts/:id
export async function PATCH(request: NextRequest, { params }: RouteParams) {
  try {
    const body = await request.json();
    const result = validateContact(body);

    if (!result.valid) {
      return NextResponse.json({ errors: result.errors }, { status: 400 });
    }

    const existing = await prisma.contact.findUnique({ where: { id: params.id } });
    if (!existing) {
      return NextResponse.json({ error: "Contact not found." }, { status: 404 });
    }

    const contact = await prisma.contact.update({
      where: { id: params.id },
      data: {
        name: body.name.trim(),
        phoneNumber: result.normalizedPhone!,
        email: body.email?.trim() || null,
        notes: body.notes?.trim() || null,
      },
    });

    return NextResponse.json({ contact });
  } catch (error) {
    console.error(`PATCH /api/contacts/${params.id} failed:`, error);
    return NextResponse.json(
      { error: "Could not update contact. Please try again." },
      { status: 500 }
    );
  }
}

// DELETE /api/contacts/:id
export async function DELETE(_request: NextRequest, { params }: RouteParams) {
  try {
    const existing = await prisma.contact.findUnique({ where: { id: params.id } });
    if (!existing) {
      return NextResponse.json({ error: "Contact not found." }, { status: 404 });
    }

    await prisma.contact.delete({ where: { id: params.id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error(`DELETE /api/contacts/${params.id} failed:`, error);
    return NextResponse.json(
      { error: "Could not delete contact. Please try again." },
      { status: 500 }
    );
  }
}
