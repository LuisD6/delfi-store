import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";

export const dynamic = "force-dynamic";

const NO_STORE = { "Cache-Control": "no-store, max-age=0" };

export async function GET(
  req: Request,
  context: { params: { folio: string } }
) {
  const cleanFolio = (context?.params?.folio || "").trim().toUpperCase();
  if (!cleanFolio) {
    return NextResponse.json({ error: "Folio inválido" }, { status: 400, headers: NO_STORE });
  }

  const invoice = await prisma.invoiceRequest.findUnique({
    where: { folioFiscal: cleanFolio },
    include: {
      order: { select: { userId: true } },
    },
  });

  if (!invoice) {
    return NextResponse.json({ error: "Factura no encontrada" }, { status: 404, headers: NO_STORE });
  }

  const session = await getServerSession(authOptions);
  const sessionUser = session?.user as { id?: string; role?: string } | undefined;
  const isAdmin = sessionUser?.role === "admin";
  const isOwner = Boolean(sessionUser?.id && invoice.order?.userId === sessionUser.id);
  const { searchParams } = new URL(req.url);
  const queryRfc = (searchParams.get("rfc") || "").trim().toUpperCase();
  const rfcMatches = Boolean(queryRfc && queryRfc === invoice.rfc.toUpperCase());

  if (!isAdmin && !isOwner && !rfcMatches) {
    return NextResponse.json({ error: "No autorizado para descargar este XML" }, { status: 403, headers: NO_STORE });
  }

  return new NextResponse(invoice.xmlContent, {
    status: 200,
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Content-Disposition": `attachment; filename="CFDI40-${invoice.folioFiscal}.xml"`,
      ...NO_STORE,
    },
  });
}
