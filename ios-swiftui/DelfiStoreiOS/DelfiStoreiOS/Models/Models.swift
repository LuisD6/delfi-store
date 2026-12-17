import Foundation
import SwiftUI

// MARK: - Catálogo y Productos

struct MobileCategory: Codable, Identifiable, Hashable {
    let id: String
    let name: String
}

struct DeliveryZone: Codable, Identifiable, Hashable {
    let id: String
    let name: String
    let deliveryFee: Double
}

struct ProductVariant: Codable, Identifiable, Hashable {
    let id: String
    let size: String
    let sku: String
    let stock: Int
}

struct Product: Codable, Identifiable, Hashable {
    let id: String
    let title: String
    let description: String
    let price: Double
    let inStock: Int
    let sizes: [String]
    let slug: String
    let tags: [String]
    let gender: String
    let categoryId: String
    let categoryName: String
    let images: [String]
    let variants: [ProductVariant]

    var primaryImageURL: URL? {
        guard let first = images.first else { return nil }
        return URL(string: first)
    }

    func stock(for size: String) -> Int {
        if let v = variants.first(where: { $0.size == size }) {
            return v.stock
        }
        return inStock
    }

    func sku(for size: String) -> String? {
        variants.first(where: { $0.size == size })?.sku
    }
}

struct CatalogResponse: Codable {
    let ok: Bool
    let freeShippingThresholdMXN: Double?
    let whatsappNumber: String?
    let categories: [MobileCategory]
    let deliveryZones: [DeliveryZone]
    let products: [Product]
}

struct ProductDetailResponse: Codable {
    let ok: Bool
    let product: Product?
    let related: [Product]?
    let message: String?
}

// MARK: - Carrito Local

struct CartItem: Codable, Identifiable, Hashable {
    var id: String { "\(productId)_\(size)" }
    let productId: String
    let slug: String
    let title: String
    let price: Double
    let quantity: Int
    let size: String
    let imageURL: String
    let maxStock: Int
}

// MARK: - Autenticación, Perfil y Dirección

struct UserProfile: Codable, Equatable {
    let id: String
    let name: String
    let email: String
    let phone: String?
    let role: String
}

struct UserAddress: Codable, Equatable {
    let id: String?
    let firstName: String
    let lastName: String
    let address: String
    let address2: String?
    let postalCode: String?
    let noStreetName: Bool
    let latitude: Double?
    let longitude: Double?
    let phone: String
    let zoneId: String
    let city: String?
    let state: String?
    let deliveryZone: DeliveryZone?
}

struct AuthResponse: Codable {
    let ok: Bool
    let token: String?
    let user: UserProfile?
    let message: String?
}

struct MeResponse: Codable {
    let ok: Bool
    let user: UserProfile?
    let address: UserAddress?
    let deliveryZones: [DeliveryZone]?
    let message: String?
}

struct AddressSaveResponse: Codable {
    let ok: Bool
    let address: UserAddress?
    let message: String?
}

// MARK: - Cupones y Totales

struct AppliedCoupon: Codable, Equatable {
    let code: String
    let type: String
    let value: Double
    let minOrderAmount: Double
    let description: String
}

struct OrderPricingSummary: Codable {
    let subTotalCents: Int
    let discountCents: Int
    let taxableSubTotalCents: Int
    let taxCents: Int
    let deliveryFeeCents: Int
    let totalCents: Int
    let subTotal: Double
    let discountAmount: Double
    let tax: Double
    let deliveryFee: Double
    let total: Double
    let qualifiesFreeShipping: Bool
    let amountForFreeShippingCents: Int
}

struct CouponValidateResponse: Codable {
    let ok: Bool
    let coupon: AppliedCoupon?
    let pricing: OrderPricingSummary?
    let message: String?
}

// MARK: - Órdenes y Pagos

struct OrderItemDTO: Codable, Identifiable, Hashable {
    let id: String
    let productId: String
    let title: String
    let slug: String
    let quantity: Int
    let price: Double
    let size: String
    let sku: String?
    let image: String
}

struct InvoiceSummaryDTO: Codable, Hashable {
    let folioFiscal: String
}

struct OrderDTO: Codable, Identifiable, Hashable {
    let id: String
    let subTotal: Double
    let discountAmount: Double
    let couponCode: String?
    let tax: Double
    let deliveryFee: Double
    let total: Double
    let itemsInOrder: Int
    let isPaid: Bool
    let paidAt: String?
    let deliveredAt: String?
    let shippedAt: String?
    let cancelledAt: String?
    let cancellationReason: String?
    let deliveryMethod: String
    let paymentMethod: String
    let status: String
    let channel: String?
    let deliveryPin: String?
    let carrierName: String?
    let trackingNumber: String?
    let paymentProvider: String?
    let transactionId: String?
    let cardBrand: String?
    let cardLast4: String?
    let paymentFailureReason: String?
    let receiptNumber: String?
    let createdAt: String
    let OrderAddress: UserAddress?
    let OrderItem: [OrderItemDTO]
    let InvoiceRequest: InvoiceSummaryDTO?

    var shortFolio: String {
        id.split(separator: "-").first.map(String.init)?.uppercased() ?? id
    }
}

struct OrdersListResponse: Codable {
    let ok: Bool
    let stripeEnabled: Bool?
    let orders: [OrderDTO]?
    let message: String?
}

struct OrderDetailResponse: Codable {
    let ok: Bool
    let stripeEnabled: Bool?
    let order: OrderDTO?
    let message: String?
}

struct CreateOrderResponse: Codable {
    let ok: Bool
    let orderId: String?
    let idempotentReplay: Bool?
    let message: String?
}

struct SimpleActionResponse: Codable {
    let ok: Bool
    let message: String?
    let declined: Bool?
    let receiptNumber: String?
    let transactionId: String?
    let cardBrand: String?
    let cardLast4: String?
}

struct StripeSessionResponse: Codable {
    let ok: Bool
    let url: String?
    let sessionId: String?
    let amountTotal: Int?
    let message: String?
}

// MARK: - Helpers de Formato y Tarjetas

enum DelfiFormat {
    static let mxnFormatter: NumberFormatter = {
        let f = NumberFormatter()
        f.numberStyle = .currency
        f.locale = Locale(identifier: "es_MX")
        f.currencyCode = "MXN"
        return f
    }()

    static func currency(_ amount: Double) -> String {
        mxnFormatter.string(from: NSNumber(value: amount)) ?? String(format: "$%.2f MXN", amount)
    }

    static func sizeLabel(_ raw: String) -> String {
        if raw == "UNICA" { return "Única" }
        if raw.hasPrefix("MX_") { return raw.replacingOccurrences(of: "MX_", with: "") + " MX" }
        return raw
    }

    static func genderLabel(_ raw: String) -> String {
        switch raw {
        case "men": return "Hombres"
        case "women": return "Mujeres"
        case "kid": return "Niños"
        default: return "Unisex"
        }
    }

    static func paymentMethodLabel(_ raw: String) -> String {
        switch raw {
        case "CASH_ON_DELIVERY": return "Efectivo al recibir"
        case "TRANSFER": return "Transferencia SPEI"
        case "CARD_ON_DELIVERY": return "Terminal débito/crédito al recibir"
        case "ONLINE": return "Pago en línea (TDC / Débito / SPEI)"
        default: return raw
        }
    }

    static func statusBadge(_ status: String, isPaid: Bool) -> (label: String, tint: Color, icon: String) {
        switch status {
        case "PENDING_PAYMENT":
            return ("Recibido · Pendiente", .orange, "clock.badge.exclamationmark")
        case "PREPARING":
            return (isPaid ? "Pagado · En preparación" : "En preparación", .blue, "shippingbox.fill")
        case "SHIPPED":
            return ("En camino", .indigo, "box.truck.fill")
        case "DELIVERED":
            return ("Entregado y cobrado", .green, "checkmark.seal.fill")
        case "PAID":
            return ("Pagado", .green, "checkmark.circle.fill")
        case "CANCELLED":
            return ("Cancelado", .red, "xmark.octagon.fill")
        default:
            return (status, .secondary, "bag")
        }
    }

    static func formattedDate(_ iso: String?) -> String {
        guard let iso, !iso.isEmpty else { return "" }
        let parser = ISO8601DateFormatter()
        parser.formatOptions = [.withInternetDateTime, .withFractionalSeconds]
        var date = parser.date(from: iso)
        if date == nil {
            parser.formatOptions = [.withInternetDateTime]
            date = parser.date(from: iso)
        }
        guard let parsed = date else { return iso }
        let out = DateFormatter()
        out.locale = Locale(identifier: "es_MX")
        out.timeZone = TimeZone(identifier: "America/Mexico_City")
        out.dateFormat = "dd/MM/yyyy, HH:mm"
        return out.string(from: parsed)
    }

    // Validación Luhn y detección de marca de tarjeta (solo memoria en dispositivo)
    static func onlyDigits(_ s: String) -> String {
        s.filter(\.isNumber)
    }

    static func detectCardBrand(_ raw: String) -> String {
        let d = onlyDigits(raw)
        if d.hasPrefix("4") { return "visa" }
        if d.hasPrefix("34") || d.hasPrefix("37") { return "amex" }
        if let first2 = Int(d.prefix(2)), (51...55).contains(first2) { return "mastercard" }
        if let first4 = Int(d.prefix(4)), (2221...2720).contains(first4) { return "mastercard" }
        return "unknown"
    }

    static func isValidLuhn(_ raw: String) -> Bool {
        let d = onlyDigits(raw)
        guard (13...19).contains(d.count) else { return false }
        var sum = 0
        for (idx, ch) in d.reversed().enumerated() {
            guard let digit = Int(String(ch)) else { return false }
            if idx % 2 == 1 {
                let doubled = digit * 2
                sum += doubled > 9 ? doubled - 9 : doubled
            } else {
                sum += digit
            }
        }
        return sum % 10 == 0
    }

    static func brandTitle(_ brand: String?) -> String {
        switch (brand ?? "").lowercased() {
        case "visa": return "Visa"
        case "mastercard": return "Mastercard"
        case "amex": return "American Express"
        case "spei": return "Transferencia SPEI"
        default: return "Tarjeta"
        }
    }
}
