export const SAT_REGIMENES: Record<string, string> = {
  "601": "General de Ley Personas Morales",
  "605": "Sueldos y Salarios e Ingresos Asimilados a Salarios",
  "606": "Arrendamiento",
  "612": "Personas Físicas con Actividades Empresariales y Profesionales",
  "616": "Sin obligaciones fiscales",
  "621": "Incorporación Fiscal",
  "626": "Régimen Simplificado de Confianza (RESICO)",
};

export const SAT_USOS_CFDI: Record<string, string> = {
  G01: "Adquisición de mercancías",
  G03: "Gastos en general",
  S01: "Sin efectos fiscales",
  CP01: "Pagos",
};

export function isValidRfc(rfc: string): boolean {
  const clean = (rfc || "").trim().toUpperCase();
  return /^[A-ZÑ&]{3,4}\d{6}[A-Z\d]{3}$/.test(clean);
}

export function escapeXml(value: string): string {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

interface CfdiItemInput {
  sku?: string | null;
  description: string;
  quantity: number;
  unitPrice: number;
}

interface BuildCfdiParams {
  folioFiscal: string;
  fechaIso: string;
  serie?: string;
  folio: string;
  receptorRfc: string;
  receptorNombre: string;
  receptorCp: string;
  receptorRegimen: string;
  usoCfdi: string;
  formaPagoClave?: string;
  subTotal: number;
  discountAmount?: number;
  iva: number;
  total: number;
  items: CfdiItemInput[];
}

export function buildCfdi40Xml(params: BuildCfdiParams): string {
  const serie = params.serie || "DS";
  const formaPago = params.formaPagoClave || "04"; // 04 Tarjeta de crédito / 01 Efectivo / 03 Transferencia
  const subTotal = Number(params.subTotal).toFixed(2);
  const descuento = Math.max(0, Number(params.discountAmount || 0)).toFixed(2);
  const iva = Number(params.iva).toFixed(2);
  const total = Number(params.total).toFixed(2);
  const baseImpuesto = Math.max(0, Number(params.subTotal) - Number(params.discountAmount || 0)).toFixed(2);

  const conceptosXml = params.items
    .map((item) => {
      const qty = Math.max(1, item.quantity);
      const unitVal = Number(item.unitPrice).toFixed(2);
      const importeNum = Number((item.unitPrice * qty).toFixed(2));
      const importe = importeNum.toFixed(2);
      const itemIva = (importeNum * 0.16).toFixed(2);
      const sku = escapeXml(item.sku || "GEN-DELFI");
      const desc = escapeXml(item.description);

      return `    <cfdi:Concepto ClaveProdServ="53103000" NoIdentificacion="${sku}" Cantidad="${qty}" ClaveUnidad="H87" Unidad="Pieza" Descripcion="${desc}" ValorUnitario="${unitVal}" Importe="${importe}" ObjetoImp="02">
      <cfdi:Impuestos>
        <cfdi:Traslados>
          <cfdi:Traslado Base="${importe}" Impuesto="002" TipoFactor="Tasa" TasaOCuota="0.160000" Importe="${itemIva}" />
        </cfdi:Traslados>
      </cfdi:Impuestos>
    </cfdi:Concepto>`;
    })
    .join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>
<!-- MODO SANDBOX ACADEMICO - SIN VALIDEZ FISCAL ANTE EL SAT -->
<cfdi:Comprobante xmlns:cfdi="http://www.sat.gob.mx/cfd/4" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" Version="4.0" Serie="${escapeXml(serie)}" Folio="${escapeXml(params.folio)}" Fecha="${escapeXml(params.fechaIso)}" Sello="SELLO_SANDBOX_ACADEMICO_DELFI_STORE" FormaPago="${escapeXml(formaPago)}" NoCertificado="30001000000500003416" Certificado="CERTIFICADO_SANDBOX_PRUEBA" SubTotal="${subTotal}" Descuento="${descuento}" Moneda="MXN" Total="${total}" TipoDeComprobante="I" Exportacion="01" MetodoPago="PUE" LugarExpedicion="41304">
  <cfdi:Emisor Rfc="TIOR000101AAA" Nombre="TIENDA ORTIZ DELFI STORE" RegimenFiscal="626" />
  <cfdi:Receptor Rfc="${escapeXml(params.receptorRfc.toUpperCase())}" Nombre="${escapeXml(params.receptorNombre.toUpperCase())}" DomicilioFiscalReceptor="${escapeXml(params.receptorCp)}" RegimenFiscalReceptor="${escapeXml(params.receptorRegimen)}" UsoCFDI="${escapeXml(params.usoCfdi)}" />
  <cfdi:Conceptos>
${conceptosXml}
  </cfdi:Conceptos>
  <cfdi:Impuestos TotalImpuestosTrasladados="${iva}">
    <cfdi:Traslados>
      <cfdi:Traslado Base="${baseImpuesto}" Impuesto="002" TipoFactor="Tasa" TasaOCuota="0.160000" Importe="${iva}" />
    </cfdi:Traslados>
  </cfdi:Impuestos>
  <cfdi:Complemento>
    <tfd:TimbreFiscalDigital xmlns:tfd="http://www.sat.gob.mx/TimbreFiscalDigital" Version="1.1" UUID="${escapeXml(params.folioFiscal)}" FechaTimbrado="${escapeXml(params.fechaIso)}" RfcProvCertif="SAT970701NN3" SelloCFD="SELLO_CFD_SANDBOX" NoCertificadoSAT="30001000000500003442" SelloSAT="SELLO_SAT_SANDBOX" />
  </cfdi:Complemento>
</cfdi:Comprobante>
`;
}
