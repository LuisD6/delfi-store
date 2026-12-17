import MapKit
import SwiftUI

struct CheckoutFlowView: View {
    @Environment(AppStore.self) private var store

    @State private var locationManager = LocationManager()
    @State private var firstName = ""
    @State private var lastName = ""
    @State private var phone = ""
    @State private var zoneId = ""
    @State private var street = ""
    @State private var noStreetName = false
    @State private var references = ""
    @State private var postalCode = ""
    @State private var pinCoord = CLLocationCoordinate2D(latitude: 17.5461, longitude: -98.5764)
    @State private var hasCustomPin = false
    @State private var cameraPosition: MapCameraPosition = .region(
        MKCoordinateRegion(
            center: CLLocationCoordinate2D(latitude: 17.5461, longitude: -98.5764),
            span: MKCoordinateSpan(latitudeDelta: 0.025, longitudeDelta: 0.025)
        )
    )

    @State private var couponCode = ""
    @State private var appliedCoupon: AppliedCoupon? = nil
    @State private var couponFeedback: String? = nil
    @State private var paymentMethod = "ONLINE"
    @State private var idempotencyKey = UUID().uuidString

    @State private var isSubmitting = false
    @State private var errorMessage: String? = nil
    @State private var createdOrderId: String? = nil

    private var selectedZone: DeliveryZone? {
        store.deliveryZones.first(where: { $0.id == zoneId }) ?? store.deliveryZones.first
    }

    private var isPickup: Bool {
        selectedZone?.name.lowercased().contains("retiro") ?? false
    }

    private var pricing: (subTotal: Double, discount: Double, tax: Double, delivery: Double, total: Double) {
        let subCents = Int((store.cartSubTotal * 100).rounded())
        var discCents = 0
        var freeByCoupon = false
        if let c = appliedCoupon, Double(subCents) >= (c.minOrderAmount * 100).rounded() {
            if c.type == "PERCENTAGE" {
                discCents = min(subCents, Int((Double(subCents) * (min(100, max(0, c.value)) / 100.0)).rounded()))
            } else if c.type == "FIXED" {
                discCents = min(subCents, max(0, Int((c.value * 100).rounded())))
            } else if c.type == "FREE_SHIPPING" {
                freeByCoupon = true
            }
        }
        let taxableCents = max(0, subCents - discCents)
        let taxCents = Int((Double(taxableCents) * 0.16).rounded())
        let freeShipping = isPickup || Double(subCents) >= (store.freeShippingThreshold * 100) || freeByCoupon
        let delivCents = freeShipping ? 0 : Int(((selectedZone?.deliveryFee ?? 0) * 100).rounded())
        let totalCents = taxableCents + taxCents + delivCents
        return (
            Double(subCents) / 100.0,
            Double(discCents) / 100.0,
            Double(taxCents) / 100.0,
            Double(delivCents) / 100.0,
            Double(totalCents) / 100.0
        )
    }

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 18) {
                addressSection
                mapSection
                couponSection
                paymentSection
                summarySection
            }
            .padding(16)
            .padding(.bottom, 32)
        }
        .background(Color(uiColor: .systemGroupedBackground))
        .navigationTitle("Confirmar Compra")
        .navigationBarTitleDisplayMode(.inline)
        .onAppear {
            prefillAddress()
        }
        .onChange(of: locationManager.lastCoordinate?.latitude) { _, _ in
            if let coord = locationManager.lastCoordinate {
                pinCoord = coord
                hasCustomPin = true
                cameraPosition = .region(
                    MKCoordinateRegion(
                        center: coord,
                        span: MKCoordinateSpan(latitudeDelta: 0.012, longitudeDelta: 0.012)
                    )
                )
            }
        }
        .navigationDestination(item: $createdOrderId) { orderId in
            OrderDetailView(orderId: orderId)
        }
    }

    private var addressSection: some View {
        VStack(alignment: .leading, spacing: 10) {
            Label("Dirección en Tlapa de Comonfort", systemImage: "mappin.and.ellipse")
                .font(.headline)

            HStack(spacing: 10) {
                TextField("Nombre(s) *", text: $firstName)
                    .textContentType(.givenName)
                    .padding(12)
                    .background(Color(uiColor: .secondarySystemGroupedBackground), in: RoundedRectangle(cornerRadius: 12))

                TextField("Apellidos *", text: $lastName)
                    .textContentType(.familyName)
                    .padding(12)
                    .background(Color(uiColor: .secondarySystemGroupedBackground), in: RoundedRectangle(cornerRadius: 12))
            }

            TextField("Teléfono WhatsApp (10 dígitos) *", text: $phone)
                .keyboardType(.phonePad)
                .textContentType(.telephoneNumber)
                .padding(12)
                .background(Color(uiColor: .secondarySystemGroupedBackground), in: RoundedRectangle(cornerRadius: 12))

            VStack(alignment: .leading, spacing: 4) {
                Text("Colonia / Localidad / Retiro")
                    .font(.caption.bold())
                    .foregroundStyle(.secondary)
                Picker("Zona de entrega", selection: $zoneId) {
                    ForEach(store.deliveryZones) { zone in
                        Text("\(zone.name) · \(zone.deliveryFee == 0 ? "Sin costo" : DelfiFormat.currency(zone.deliveryFee))")
                            .tag(zone.id)
                    }
                }
                .pickerStyle(.menu)
                .frame(maxWidth: .infinity, alignment: .leading)
                .padding(8)
                .background(Color(uiColor: .secondarySystemGroupedBackground), in: RoundedRectangle(cornerRadius: 12))
            }

            Toggle("Mi calle no tiene nombre oficial", isOn: $noStreetName)
                .font(.subheadline.weight(.medium))

            if !noStreetName {
                TextField("Calle y número *", text: $street)
                    .textContentType(.streetAddressLine1)
                    .padding(12)
                    .background(Color(uiColor: .secondarySystemGroupedBackground), in: RoundedRectangle(cornerRadius: 12))
            }

            TextField(
                noStreetName ? "Referencias obligatorias (fachada, entre qué calles) *" : "Referencias (opcional)",
                text: $references,
                axis: .vertical
            )
            .lineLimit(2...4)
            .padding(12)
            .background(Color(uiColor: .secondarySystemGroupedBackground), in: RoundedRectangle(cornerRadius: 12))

            TextField("Código postal (opcional en Tlapa)", text: $postalCode)
                .keyboardType(.numberPad)
                .padding(12)
                .background(Color(uiColor: .secondarySystemGroupedBackground), in: RoundedRectangle(cornerRadius: 12))
        }
        .padding(16)
        .background(Color(uiColor: .systemBackground), in: RoundedRectangle(cornerRadius: 20, style: .continuous))
    }

    private var mapSection: some View {
        VStack(alignment: .leading, spacing: 10) {
            HStack {
                Label("Pin exacto en mapa", systemImage: "map.fill")
                    .font(.subheadline.bold())
                Spacer()
                Button {
                    locationManager.requestCurrentLocation()
                } label: {
                    Label("Mi GPS", systemImage: "location.fill")
                        .font(.caption.bold())
                }
                .buttonStyle(.glass)
            }

            MapReader { proxy in
                Map(position: $cameraPosition) {
                    Marker("Punto de entrega", coordinate: pinCoord)
                        .tint(.black)
                }
                .frame(height: 200)
                .clipShape(RoundedRectangle(cornerRadius: 16, style: .continuous))
                .onTapGesture { screenPoint in
                    if let coord = proxy.convert(screenPoint, from: .local) {
                        pinCoord = coord
                        hasCustomPin = true
                    }
                }
            }

            Text(
                hasCustomPin
                    ? String(format: "Coordenadas fijadas: %.5f, %.5f", pinCoord.latitude, pinCoord.longitude)
                    : "Toca cualquier calle del mapa de Tlapa o usa tu GPS para mover el pin."
            )
            .font(.caption)
            .foregroundStyle(.secondary)

            if let msg = locationManager.statusMessage {
                Text(msg)
                    .font(.caption)
                    .foregroundStyle(.orange)
            }
        }
        .padding(16)
        .background(Color(uiColor: .systemBackground), in: RoundedRectangle(cornerRadius: 20, style: .continuous))
    }

    private var couponSection: some View {
        VStack(alignment: .leading, spacing: 10) {
            Label("Cupón de descuento", systemImage: "ticket.fill")
                .font(.subheadline.bold())

            HStack(spacing: 8) {
                TextField("Ej. BIENVENIDO10", text: $couponCode)
                    .textInputAutocapitalization(.characters)
                    .autocorrectionDisabled()
                    .disabled(appliedCoupon != nil)
                    .padding(12)
                    .background(Color(uiColor: .secondarySystemGroupedBackground), in: RoundedRectangle(cornerRadius: 12))

                if appliedCoupon != nil {
                    Button("Quitar") {
                        appliedCoupon = nil
                        couponCode = ""
                        couponFeedback = nil
                    }
                    .buttonStyle(.glass)
                    .tint(.red)
                } else {
                    Button("Aplicar") {
                        Task { await validateCoupon() }
                    }
                    .buttonStyle(.glassProminent)
                    .tint(.black)
                }
            }

            if let couponFeedback {
                Text(couponFeedback)
                    .font(.caption.weight(.medium))
                    .foregroundStyle(appliedCoupon != nil ? .green : .red)
            }
        }
        .padding(16)
        .background(Color(uiColor: .systemBackground), in: RoundedRectangle(cornerRadius: 20, style: .continuous))
    }

    private var paymentSection: some View {
        let methods: [(id: String, title: String, subtitle: String, icon: String)] = [
            ("ONLINE", "Pago en línea (TDC / Débito / SPEI)", "Stripe Test Mode o Simulador interactivo con recibo", "creditcard.fill"),
            ("CASH_ON_DELIVERY", "Efectivo al recibir", "Paga al repartidor o al recoger en tienda", "banknote.fill"),
            ("TRANSFER", "Transferencia SPEI", "Envía tu comprobante directo por WhatsApp", "arrow.left.arrow.right.circle.fill"),
            ("CARD_ON_DELIVERY", "Terminal débito al recibir", "Cobro con terminal física en tu domicilio", "wave.3.right.circle.fill"),
        ]

        return VStack(alignment: .leading, spacing: 10) {
            Label("Método de pago", systemImage: "wallet.pass.fill")
                .font(.subheadline.bold())

            ForEach(methods, id: \.id) { m in
                let selected = paymentMethod == m.id
                Button {
                    paymentMethod = m.id
                } label: {
                    HStack(spacing: 12) {
                        Image(systemName: m.icon)
                            .font(.title3)
                            .frame(width: 28)
                        VStack(alignment: .leading, spacing: 2) {
                            Text(m.title)
                                .font(.subheadline.weight(.semibold))
                            Text(m.subtitle)
                                .font(.caption)
                                .foregroundStyle(.secondary)
                        }
                        Spacer()
                        Image(systemName: selected ? "checkmark.circle.fill" : "circle")
                            .foregroundStyle(selected ? Color.primary : Color.secondary)
                    }
                    .padding(12)
                    .background(
                        selected ? Color.primary.opacity(0.08) : Color(uiColor: .secondarySystemGroupedBackground),
                        in: RoundedRectangle(cornerRadius: 14, style: .continuous)
                    )
                    .overlay(
                        RoundedRectangle(cornerRadius: 14, style: .continuous)
                            .stroke(selected ? Color.primary : Color.clear, lineWidth: 1.5)
                    )
                }
                .buttonStyle(.plain)
            }
        }
        .padding(16)
        .background(Color(uiColor: .systemBackground), in: RoundedRectangle(cornerRadius: 20, style: .continuous))
    }

    private var summarySection: some View {
        VStack(alignment: .leading, spacing: 10) {
            HStack {
                Text("Subtotal")
                Spacer()
                Text(DelfiFormat.currency(pricing.subTotal))
            }
            .font(.subheadline)

            if pricing.discount > 0 {
                HStack {
                    Text("Descuento (\(appliedCoupon?.code ?? ""))")
                    Spacer()
                    Text("-\(DelfiFormat.currency(pricing.discount))")
                }
                .font(.subheadline.bold())
                .foregroundStyle(.green)
            }

            HStack {
                Text("IVA (16%)")
                Spacer()
                Text(DelfiFormat.currency(pricing.tax))
            }
            .font(.subheadline)

            HStack {
                Text("Envío (\(selectedZone?.name ?? "Tlapa"))")
                Spacer()
                Text(pricing.delivery == 0 ? "Gratis" : DelfiFormat.currency(pricing.delivery))
            }
            .font(.subheadline)

            Divider()

            HStack {
                Text("Total a pagar")
                    .font(.headline)
                Spacer()
                Text(DelfiFormat.currency(pricing.total))
                    .font(.title3.bold())
            }

            if let errorMessage {
                Text(errorMessage)
                    .font(.caption.weight(.semibold))
                    .foregroundStyle(.red)
                    .padding(.top, 2)
            }

            Button {
                Task { await submitOrder() }
            } label: {
                if isSubmitting {
                    ProgressView()
                        .tint(.white)
                        .frame(maxWidth: .infinity, minHeight: 38)
                } else {
                    Text("Confirmar pedido")
                        .font(.subheadline.bold())
                        .frame(maxWidth: .infinity, minHeight: 38)
                }
            }
            .buttonStyle(.glassProminent)
            .tint(.black)
            .disabled(isSubmitting || store.cartItems.isEmpty)
            .padding(.top, 4)
        }
        .padding(16)
        .background(Color(uiColor: .systemBackground), in: RoundedRectangle(cornerRadius: 20, style: .continuous))
    }

    private func prefillAddress() {
        if let saved = store.savedAddress {
            if firstName.isEmpty { firstName = saved.firstName }
            if lastName.isEmpty { lastName = saved.lastName }
            if phone.isEmpty { phone = saved.phone }
            if zoneId.isEmpty { zoneId = saved.zoneId }
            if street.isEmpty { street = saved.address }
            if references.isEmpty { references = saved.address2 ?? "" }
            if postalCode.isEmpty { postalCode = saved.postalCode ?? "" }
            noStreetName = saved.noStreetName
            if let lat = saved.latitude, let lng = saved.longitude {
                pinCoord = CLLocationCoordinate2D(latitude: lat, longitude: lng)
                hasCustomPin = true
                cameraPosition = .region(
                    MKCoordinateRegion(center: pinCoord, span: MKCoordinateSpan(latitudeDelta: 0.015, longitudeDelta: 0.015))
                )
            }
        } else {
            if zoneId.isEmpty { zoneId = store.deliveryZones.first?.id ?? "" }
            if let user = store.currentUser {
                if firstName.isEmpty { firstName = user.name.components(separatedBy: " ").first ?? user.name }
                if phone.isEmpty { phone = user.phone ?? "" }
            }
        }
    }

    private func validateCoupon() async {
        couponFeedback = nil
        do {
            let res = try await store.validateCoupon(
                code: couponCode,
                deliveryFee: selectedZone?.deliveryFee ?? 0,
                isPickup: isPickup
            )
            if res.ok, let coupon = res.coupon {
                appliedCoupon = coupon
                couponFeedback = res.message
            } else {
                couponFeedback = res.message ?? "Cupón inválido"
            }
        } catch {
            couponFeedback = error.localizedDescription
        }
    }

    private func submitOrder() async {
        errorMessage = nil
        guard !zoneId.isEmpty else {
            errorMessage = "Selecciona una colonia o modalidad de entrega."
            return
        }
        isSubmitting = true
        defer { isSubmitting = false }

        var addrDict: [String: Any] = [
            "firstName": firstName,
            "lastName": lastName,
            "address": noStreetName ? (street.isEmpty ? "Calle sin nombre" : street) : street,
            "address2": references,
            "postalCode": postalCode,
            "noStreetName": noStreetName,
            "phone": phone,
            "zoneId": zoneId,
        ]
        if hasCustomPin {
            addrDict["latitude"] = pinCoord.latitude
            addrDict["longitude"] = pinCoord.longitude
        }

        do {
            _ = try? await store.saveAddress(
                firstName: firstName,
                lastName: lastName,
                address: noStreetName ? (street.isEmpty ? "Calle sin nombre" : street) : street,
                address2: references,
                postalCode: postalCode,
                noStreetName: noStreetName,
                latitude: hasCustomPin ? pinCoord.latitude : nil,
                longitude: hasCustomPin ? pinCoord.longitude : nil,
                phone: phone,
                zoneId: zoneId
            )

            let orderId = try await store.placeOrder(
                address: addrDict,
                paymentMethod: paymentMethod,
                couponCode: appliedCoupon?.code,
                expectedTotal: pricing.total,
                idempotencyKey: idempotencyKey
            )
            createdOrderId = orderId
        } catch {
            errorMessage = error.localizedDescription
        }
    }
}
