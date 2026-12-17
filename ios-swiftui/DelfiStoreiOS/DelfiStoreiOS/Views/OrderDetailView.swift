import SwiftUI

struct OrderDetailView: View {
    @Environment(AppStore.self) private var store
    @Environment(\.openURL) private var openURL

    let orderId: String
    @State private var order: OrderDTO? = nil
    @State private var stripeEnabled = false
    @State private var errorMsg: String? = nil
    @State private var infoMsg: String? = nil
    @State private var isBusy = false

    // Simulador de pagos
    @State private var showSimulator = false
    @State private var simTab = 0 // 0 Tarjeta, 1 SPEI
    @State private var holderName = "José Luis Casarez"
    @State private var cardNumber = ""
    @State private var expiry = "12/28"
    @State private var cvv = "424"
    @State private var show3dsSheet = false
    @State private var otpCode = ""

    var body: some View {
        ScrollView {
            if let order {
                let badge = DelfiFormat.statusBadge(order.status, isPaid: order.isPaid)

                VStack(alignment: .leading, spacing: 16) {
                    statusHeader(order, badge: badge)

                    if let infoMsg {
                        Text(infoMsg)
                            .font(.subheadline.weight(.semibold))
                            .foregroundStyle(.green)
                            .padding(12)
                            .frame(maxWidth: .infinity, alignment: .leading)
                            .background(Color.green.opacity(0.12), in: RoundedRectangle(cornerRadius: 14))
                    }

                    if let errorMsg {
                        Text(errorMsg)
                            .font(.subheadline.weight(.semibold))
                            .foregroundStyle(.red)
                            .padding(12)
                            .frame(maxWidth: .infinity, alignment: .leading)
                            .background(Color.red.opacity(0.12), in: RoundedRectangle(cornerRadius: 14))
                    }

                    if order.paymentMethod == "ONLINE" && !order.isPaid && order.status == "PENDING_PAYMENT" {
                        paymentPortalSection(order)
                    }

                    if order.isPaid {
                        receiptCard(order)
                    }

                    itemsCard(order)

                    if let addr = order.OrderAddress {
                        addressCard(addr)
                    }

                    if order.status == "PENDING_PAYMENT" && !order.isPaid {
                        Button(role: .destructive) {
                            Task { await cancelThisOrder() }
                        } label: {
                            Label("Cancelar pedido y liberar existencias", systemImage: "xmark.circle")
                                .font(.subheadline.bold())
                                .frame(maxWidth: .infinity, minHeight: 36)
                        }
                        .buttonStyle(.glass)
                        .tint(.red)
                        .disabled(isBusy)
                    }
                }
                .padding(16)
                .padding(.bottom, 32)
            } else if let errorMsg {
                ContentUnavailableView("No se pudo cargar la orden", systemImage: "exclamationmark.triangle", description: Text(errorMsg))
            } else {
                ProgressView("Cargando detalle del pedido...")
                    .frame(maxWidth: .infinity, minHeight: 280)
            }
        }
        .background(Color(uiColor: .systemGroupedBackground))
        .navigationTitle("Orden #\(order?.shortFolio ?? "")")
        .navigationBarTitleDisplayMode(.inline)
        .sheet(isPresented: $show3dsSheet) {
            otpChallengeSheet
                .presentationDetents([.height(280)])
                .presentationBackground(.ultraThinMaterial)
        }
        .task(id: orderId) {
            await loadAndPoll()
        }
    }

    private func statusHeader(_ order: OrderDTO, badge: (label: String, tint: Color, icon: String)) -> some View {
        VStack(alignment: .leading, spacing: 10) {
            HStack {
                Label(badge.label, systemImage: badge.icon)
                    .font(.subheadline.bold())
                    .foregroundStyle(badge.tint)
                Spacer()
                Text("Sync en vivo")
                    .font(.caption2.bold())
                    .padding(.horizontal, 8)
                    .padding(.vertical, 4)
                    .background(Color.green.opacity(0.14), in: Capsule())
                    .foregroundStyle(.green)
            }

            // Timeline visual de 4 pasos
            let stepIndex: Int = {
                switch order.status {
                case "PENDING_PAYMENT": return 0
                case "PREPARING": return 1
                case "SHIPPED": return 2
                case "DELIVERED", "PAID": return 3
                default: return -1
                }
            }()

            if stepIndex >= 0 {
                HStack(spacing: 6) {
                    ForEach(Array(["Recibido", "Preparando", "En camino", "Entregado"].enumerated()), id: \.offset) { idx, title in
                        VStack(spacing: 4) {
                            Capsule()
                                .fill(idx <= stepIndex ? badge.tint : Color.secondary.opacity(0.25))
                                .frame(height: 5)
                            Text(title)
                                .font(.system(size: 10, weight: idx == stepIndex ? .bold : .regular))
                                .foregroundStyle(idx <= stepIndex ? .primary : .secondary)
                        }
                    }
                }
            }

            if let pin = order.deliveryPin {
                HStack {
                    Image(systemName: "lock.shield.fill")
                    Text("PIN personal de entrega: \(pin)")
                        .font(.subheadline.bold().monospacedDigit())
                }
                .foregroundStyle(.indigo)
                .padding(.top, 2)
            }

            if let tracking = order.trackingNumber, !tracking.isEmpty {
                Text("Guía: \(order.carrierName ?? "Reparto Tlapa") · \(tracking)")
                    .font(.caption.monospaced())
                    .foregroundStyle(.secondary)
            }
        }
        .padding(16)
        .background(Color(uiColor: .systemBackground), in: RoundedRectangle(cornerRadius: 20, style: .continuous))
    }

    private func paymentPortalSection(_ order: OrderDTO) -> some View {
        VStack(alignment: .leading, spacing: 12) {
            Label("Pago electrónico · \(DelfiFormat.currency(order.total))", systemImage: "lock.fill")
                .font(.headline)

            if let failure = order.paymentFailureReason, !failure.isEmpty {
                Text("Último intento: \(failure)")
                    .font(.caption.weight(.semibold))
                    .foregroundStyle(.red)
                    .padding(10)
                    .frame(maxWidth: .infinity, alignment: .leading)
                    .background(Color.red.opacity(0.1), in: RoundedRectangle(cornerRadius: 12))
            }

            if stripeEnabled {
                Button {
                    Task { await payWithStripe(order.id) }
                } label: {
                    Label("Pagar con Stripe (Modo Prueba TDC / Débito)", systemImage: "creditcard.fill")
                        .font(.subheadline.bold())
                        .frame(maxWidth: .infinity, minHeight: 38)
                }
                .buttonStyle(.glassProminent)
                .tint(.black)
                .disabled(isBusy)
            }

            DisclosureGroup("Simulador de tarjeta / 3D Secure / SPEI", isExpanded: $showSimulator) {
                VStack(alignment: .leading, spacing: 12) {
                    Picker("Canal", selection: $simTab) {
                        Text("Tarjeta").tag(0)
                        Text("SPEI simulado").tag(1)
                    }
                    .pickerStyle(.segmented)

                    if simTab == 0 {
                        Text("Chips de prueba rápida:")
                            .font(.caption.bold())
                            .foregroundStyle(.secondary)

                        GlassEffectContainer(spacing: 6) {
                            ScrollView(.horizontal, showsIndicators: false) {
                                HStack(spacing: 8) {
                                    Button("✅ Visa 4242") {
                                        cardNumber = "4242 4242 4242 4242"
                                        expiry = "12/28"
                                        cvv = "424"
                                    }
                                    .buttonStyle(.glass)

                                    Button("❌ Rechazada 0002") {
                                        cardNumber = "4000 0000 0000 0002"
                                        expiry = "12/28"
                                        cvv = "123"
                                    }
                                    .buttonStyle(.glass)

                                    Button("🔐 3DS 4444") {
                                        cardNumber = "5555 5555 5555 4444"
                                        expiry = "12/28"
                                        cvv = "888"
                                    }
                                    .buttonStyle(.glass)
                                }
                            }
                        }

                        TextField("Titular", text: $holderName)
                            .padding(10)
                            .background(Color(uiColor: .secondarySystemGroupedBackground), in: RoundedRectangle(cornerRadius: 10))

                        TextField("Número de tarjeta (solo en dispositivo)", text: $cardNumber)
                            .keyboardType(.numberPad)
                            .padding(10)
                            .background(Color(uiColor: .secondarySystemGroupedBackground), in: RoundedRectangle(cornerRadius: 10))

                        HStack {
                            TextField("MM/AA", text: $expiry)
                                .padding(10)
                                .background(Color(uiColor: .secondarySystemGroupedBackground), in: RoundedRectangle(cornerRadius: 10))
                            TextField("CVV", text: $cvv)
                                .keyboardType(.numberPad)
                                .padding(10)
                                .background(Color(uiColor: .secondarySystemGroupedBackground), in: RoundedRectangle(cornerRadius: 10))
                        }

                        Button {
                            Task { await submitSimulatorCard(order.id) }
                        } label: {
                            Text("Confirmar pago simulado \(DelfiFormat.currency(order.total))")
                                .font(.subheadline.bold())
                                .frame(maxWidth: .infinity, minHeight: 34)
                        }
                        .buttonStyle(.glassProminent)
                        .tint(.blue)
                        .disabled(isBusy)
                    } else {
                        Text("Referencia SPEI simulada: 646180110400000123 · Folio #\(order.shortFolio)")
                            .font(.caption.monospaced())
                            .padding(10)
                            .frame(maxWidth: .infinity, alignment: .leading)
                            .background(Color(uiColor: .secondarySystemGroupedBackground), in: RoundedRectangle(cornerRadius: 10))

                        Button {
                            Task { await confirmSpeiSim(order.id) }
                        } label: {
                            Text("Simular transferencia SPEI acreditada")
                                .font(.subheadline.bold())
                                .frame(maxWidth: .infinity, minHeight: 34)
                        }
                        .buttonStyle(.glassProminent)
                        .tint(.indigo)
                        .disabled(isBusy)
                    }
                }
                .padding(.top, 10)
            }
            .onAppear {
                if !stripeEnabled { showSimulator = true }
            }
        }
        .padding(16)
        .background(Color(uiColor: .systemBackground), in: RoundedRectangle(cornerRadius: 20, style: .continuous))
    }

    private func receiptCard(_ order: OrderDTO) -> some View {
        let folio = order.receiptNumber ?? "DS-\(order.shortFolio)"
        let summaryText = """
        COMPROBANTE DELFI STORE (TIENDA ORTIZ)
        Folio: \(folio)
        Orden: #\(order.shortFolio)
        Método: \(DelfiFormat.brandTitle(order.cardBrand)) \(order.cardLast4.map { "•••• \($0)" } ?? "")
        Total pagado: \(DelfiFormat.currency(order.total))
        Fecha: \(DelfiFormat.formattedDate(order.paidAt ?? order.createdAt))
        """

        return VStack(alignment: .leading, spacing: 10) {
            HStack {
                Label("Comprobante de compra", systemImage: "checkmark.seal.fill")
                    .font(.headline)
                    .foregroundStyle(.green)
                Spacer()
                Text(folio)
                    .font(.caption.bold().monospaced())
            }

            Text("\(DelfiFormat.brandTitle(order.cardBrand)) \(order.cardLast4.map { "•••• \($0)" } ?? "") · Transacción \(order.transactionId ?? folio)")
                .font(.caption)
                .foregroundStyle(.secondary)

            HStack(spacing: 10) {
                ShareLink(item: summaryText) {
                    Label("Compartir recibo", systemImage: "square.and.arrow.up")
                        .font(.caption.bold())
                }
                .buttonStyle(.glass)

                Button {
                    if let url = URL(string: "https://delfi-store-nine.vercel.app/facturar?folio=\(order.shortFolio)") {
                        openURL(url)
                    }
                } label: {
                    Label("Facturar CFDI 4.0", systemImage: "doc.text")
                        .font(.caption.bold())
                }
                .buttonStyle(.glass)
            }
        }
        .padding(16)
        .background(Color(uiColor: .systemBackground), in: RoundedRectangle(cornerRadius: 20, style: .continuous))
    }

    private func itemsCard(_ order: OrderDTO) -> some View {
        VStack(alignment: .leading, spacing: 10) {
            Text("Artículos (\(order.itemsInOrder))")
                .font(.headline)

            ForEach(order.OrderItem) { item in
                HStack(spacing: 10) {
                    AsyncProductImage(urlString: item.image, aspectRatio: 1, cornerRadius: 10)
                        .frame(width: 56, height: 56)
                    VStack(alignment: .leading, spacing: 2) {
                        Text(item.title)
                            .font(.subheadline.weight(.semibold))
                            .lineLimit(2)
                        Text("\(item.quantity) × \(DelfiFormat.currency(item.price)) · \(DelfiFormat.sizeLabel(item.size))")
                            .font(.caption)
                            .foregroundStyle(.secondary)
                    }
                    Spacer()
                    Text(DelfiFormat.currency(item.price * Double(item.quantity)))
                        .font(.subheadline.bold())
                }
            }

            Divider()
            HStack {
                Text("Subtotal")
                Spacer()
                Text(DelfiFormat.currency(order.subTotal))
            }.font(.caption)
            if order.discountAmount > 0 {
                HStack {
                    Text("Descuento (\(order.couponCode ?? ""))")
                    Spacer()
                    Text("-\(DelfiFormat.currency(order.discountAmount))")
                }.font(.caption.bold()).foregroundStyle(.green)
            }
            HStack {
                Text("IVA (16%)")
                Spacer()
                Text(DelfiFormat.currency(order.tax))
            }.font(.caption)
            HStack {
                Text("Envío")
                Spacer()
                Text(order.deliveryFee == 0 ? "Gratis" : DelfiFormat.currency(order.deliveryFee))
            }.font(.caption)
            HStack {
                Text("Total").font(.headline)
                Spacer()
                Text(DelfiFormat.currency(order.total)).font(.headline.bold())
            }
        }
        .padding(16)
        .background(Color(uiColor: .systemBackground), in: RoundedRectangle(cornerRadius: 20, style: .continuous))
    }

    private func addressCard(_ addr: UserAddress) -> some View {
        VStack(alignment: .leading, spacing: 6) {
            Label("Entrega en Tlapa de Comonfort", systemImage: "mappin.circle.fill")
                .font(.subheadline.bold())
            Text("\(addr.firstName) \(addr.lastName) · \(addr.phone)")
                .font(.subheadline)
            Text("\(addr.address)\(addr.deliveryZone.map { " · \($0.name)" } ?? "")")
                .font(.caption)
                .foregroundStyle(.secondary)
            if let ref = addr.address2, !ref.isEmpty {
                Text("Referencias: \(ref)")
                    .font(.caption)
                    .foregroundStyle(.secondary)
            }
            if let lat = addr.latitude, let lng = addr.longitude {
                Button {
                    if let url = URL(string: "https://maps.apple.com/?ll=\(lat),\(lng)") {
                        openURL(url)
                    }
                } label: {
                    Label("Abrir ubicación en Mapas", systemImage: "map")
                        .font(.caption.bold())
                }
                .buttonStyle(.glass)
                .padding(.top, 4)
            }
        }
        .frame(maxWidth: .infinity, alignment: .leading)
        .padding(16)
        .background(Color(uiColor: .systemBackground), in: RoundedRectangle(cornerRadius: 20, style: .continuous))
    }

    private var otpChallengeSheet: some View {
        VStack(spacing: 14) {
            Label("Verificación 3D Secure Simulada", systemImage: "shield.checkered")
                .font(.headline)
            Text("Ingresa el código bancario OTP de prueba: 123456")
                .font(.caption)
                .foregroundStyle(.secondary)
            TextField("Código OTP (123456)", text: $otpCode)
                .keyboardType(.numberPad)
                .multilineTextAlignment(.center)
                .font(.title3.bold().monospaced())
                .padding(12)
                .background(Color(uiColor: .secondarySystemGroupedBackground), in: RoundedRectangle(cornerRadius: 12))

            Button("Validar y aprobar pago") {
                if otpCode.trimmingCharacters(in: .whitespaces) == "123456" {
                    show3dsSheet = false
                    Task { await executeCardSim(orderId: orderId, used3ds: true) }
                } else {
                    errorMsg = "Código OTP incorrecto. Usa 123456."
                }
            }
            .buttonStyle(.glassProminent)
            .tint(.black)
        }
        .padding(20)
    }

    private func loadAndPoll() async {
        while !Task.isCancelled {
            do {
                let res = try await store.fetchOrder(id: orderId)
                order = res.order
                stripeEnabled = res.stripeEnabled
                if res.order.status == "DELIVERED" || res.order.status == "CANCELLED" {
                    break
                }
            } catch {
                if order == nil {
                    errorMsg = error.localizedDescription
                    break
                }
            }
            try? await Task.sleep(for: .seconds(3))
        }
    }

    private func payWithStripe(_ id: String) async {
        isBusy = true
        errorMsg = nil
        infoMsg = nil
        defer { isBusy = false }
        do {
            _ = try await store.startStripeCheckout(orderId: id)
            let updated = try await store.fetchOrder(id: id)
            order = updated.order
            if updated.order.isPaid {
                infoMsg = "Pago verificado con Stripe Test Mode."
            }
        } catch {
            errorMsg = error.localizedDescription
        }
    }

    private func submitSimulatorCard(_ id: String) async {
        errorMsg = nil
        let digits = DelfiFormat.onlyDigits(cardNumber)
        if digits.hasSuffix("4444") {
            otpCode = ""
            show3dsSheet = true
            return
        }
        let declined = digits.hasSuffix("0002")
        if !declined && !DelfiFormat.isValidLuhn(digits) {
            errorMsg = "Número de tarjeta inválido. Toca un chip de prueba."
            return
        }
        await executeCardSim(orderId: id, used3ds: false)
    }

    private func executeCardSim(orderId: String, used3ds: Bool) async {
        isBusy = true
        errorMsg = nil
        infoMsg = nil
        defer { isBusy = false }
        let digits = DelfiFormat.onlyDigits(cardNumber)
        let brand = DelfiFormat.detectCardBrand(digits)
        let last4 = String(digits.suffix(4))
        let isDeclined = digits.hasSuffix("0002")
        do {
            let res = try await store.payWithSimulator(
                orderId: orderId,
                channel: "CARD",
                outcome: isDeclined ? "DECLINED" : "APPROVED",
                cardBrand: brand,
                cardLast4: last4.count == 4 ? last4 : "4242",
                used3ds: used3ds
            )
            infoMsg = res.message
            let refreshed = try await store.fetchOrder(id: orderId)
            order = refreshed.order
        } catch {
            errorMsg = error.localizedDescription
            if let refreshed = try? await store.fetchOrder(id: orderId) {
                order = refreshed.order
            }
        }
    }

    private func confirmSpeiSim(_ id: String) async {
        isBusy = true
        errorMsg = nil
        infoMsg = nil
        defer { isBusy = false }
        do {
            let res = try await store.payWithSimulator(
                orderId: id,
                channel: "SPEI",
                outcome: "APPROVED",
                cardBrand: "spei",
                cardLast4: "SPEI"
            )
            infoMsg = res.message
            let refreshed = try await store.fetchOrder(id: id)
            order = refreshed.order
        } catch {
            errorMsg = error.localizedDescription
        }
    }

    private func cancelThisOrder() async {
        isBusy = true
        errorMsg = nil
        defer { isBusy = false }
        do {
            infoMsg = try await store.cancelOrder(id: orderId)
            let refreshed = try await store.fetchOrder(id: orderId)
            order = refreshed.order
        } catch {
            errorMsg = error.localizedDescription
        }
    }
}
