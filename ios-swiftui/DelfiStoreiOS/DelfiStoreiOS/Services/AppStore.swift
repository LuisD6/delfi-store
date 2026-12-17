import Foundation
import SwiftUI

enum AppTab: Hashable {
    case store
    case favorites
    case cart
    case orders
    case account
    case search
}

enum CatalogSort: String, CaseIterable, Identifiable {
    case nameAsc = "name_asc"
    case priceAsc = "price_asc"
    case priceDesc = "price_desc"
    case stockDesc = "stock_desc"

    var id: String { rawValue }
    var title: String {
        switch self {
        case .nameAsc: return "Nombre A–Z"
        case .priceAsc: return "Menor precio"
        case .priceDesc: return "Mayor precio"
        case .stockDesc: return "Mayor disponibilidad"
        }
    }
}

@MainActor
@Observable
final class AppStore {
    // Navegación
    var selectedTab: AppTab = .store
    var navigationOrderToOpen: String?

    // Catálogo
    var categories: [MobileCategory] = []
    var deliveryZones: [DeliveryZone] = []
    var products: [Product] = []
    var freeShippingThreshold: Double = 899
    var whatsappNumber: String = "522227584482"
    var isLoadingCatalog = false
    var catalogError: String?

    // Filtros
    var selectedCategory: String? = nil
    var selectedGender: String? = nil
    var onlyInStock = false
    var sortOrder: CatalogSort = .nameAsc
    var searchText = ""

    // Persistencia local
    var favoriteSlugs: Set<String> = []
    var cartItems: [CartItem] = []

    // Sesión y cuenta
    var authToken: String? = nil
    var currentUser: UserProfile? = nil
    var savedAddress: UserAddress? = nil
    var orders: [OrderDTO] = []
    var stripeEnabled = false
    var isLoadingOrders = false
    var showAuthSheet = false
    var bannerMessage: String? = nil

    private let favKey = "delfi_favorites_ios_v1"
    private let cartKey = "delfi_cart_ios_v1"

    init() {
        loadLocalPersistence()
    }

    var isAuthenticated: Bool {
        authToken != nil && currentUser != nil
    }

    var cartCount: Int {
        cartItems.reduce(0) { $0 + $1.quantity }
    }

    var cartSubTotal: Double {
        cartItems.reduce(0) { $0 + ($1.price * Double($1.quantity)) }
    }

    var favoriteProducts: [Product] {
        products.filter { favoriteSlugs.contains($0.slug) }
    }

    var filteredProducts: [Product] {
        let q = searchText.trimmingCharacters(in: .whitespacesAndNewlines).lowercased()
        let filtered = products.filter { p in
            if let selectedCategory, p.categoryName != selectedCategory { return false }
            if let selectedGender, p.gender != selectedGender { return false }
            if onlyInStock && p.inStock <= 0 { return false }
            if !q.isEmpty {
                let matchTitle = p.title.lowercased().contains(q)
                let matchCat = p.categoryName.lowercased().contains(q)
                let matchDesc = p.description.lowercased().contains(q)
                let matchTags = p.tags.contains { $0.lowercased().contains(q) }
                if !(matchTitle || matchCat || matchDesc || matchTags) { return false }
            }
            return true
        }

        switch sortOrder {
        case .nameAsc:
            return filtered.sorted { $0.title.localizedCaseInsensitiveCompare($1.title) == .orderedAscending }
        case .priceAsc:
            return filtered.sorted { $0.price < $1.price }
        case .priceDesc:
            return filtered.sorted { $0.price > $1.price }
        case .stockDesc:
            return filtered.sorted { $0.inStock > $1.inStock }
        }
    }

    // MARK: - Ciclo inicial

    func bootstrap() async {
        await refreshCatalog()
        if let token = KeychainService.loadToken() {
            authToken = token
            await refreshMe()
            if isAuthenticated {
                await refreshOrders()
            }
        }
    }

    func refreshCatalog() async {
        isLoadingCatalog = true
        catalogError = nil
        do {
            let res: CatalogResponse = try await APIClient.shared.request("/api/mobile/catalog")
            categories = res.categories
            deliveryZones = res.deliveryZones
            products = res.products
            if let threshold = res.freeShippingThresholdMXN {
                freeShippingThreshold = threshold
            }
            if let wa = res.whatsappNumber, !wa.isEmpty {
                whatsappNumber = wa
            }
        } catch {
            catalogError = error.localizedDescription
        }
        isLoadingCatalog = false
    }

    // MARK: - Favoritos & Bolsa

    func toggleFavorite(slug: String) {
        if favoriteSlugs.contains(slug) {
            favoriteSlugs.remove(slug)
        } else {
            favoriteSlugs.insert(slug)
        }
        persistFavorites()
    }

    func addToCart(product: Product, size: String, quantity: Int = 1) {
        let available = product.stock(for: size)
        guard available > 0 else {
            showToast("Sin existencias en talla \(DelfiFormat.sizeLabel(size)).")
            return
        }

        if let idx = cartItems.firstIndex(where: { $0.productId == product.id && $0.size == size }) {
            let old = cartItems[idx]
            let newQty = min(available, old.quantity + quantity)
            cartItems[idx] = CartItem(
                productId: old.productId,
                slug: old.slug,
                title: old.title,
                price: old.price,
                quantity: newQty,
                size: old.size,
                imageURL: old.imageURL,
                maxStock: available
            )
        } else {
            cartItems.append(
                CartItem(
                    productId: product.id,
                    slug: product.slug,
                    title: product.title,
                    price: product.price,
                    quantity: min(available, quantity),
                    size: size,
                    imageURL: product.images.first ?? "",
                    maxStock: available
                )
            )
        }
        persistCart()
        showToast("Agregado a tu bolsa.")
    }

    func updateCartQuantity(item: CartItem, delta: Int) {
        guard let idx = cartItems.firstIndex(where: { $0.id == item.id }) else { return }
        let next = cartItems[idx].quantity + delta
        if next <= 0 {
            cartItems.remove(at: idx)
        } else {
            let clamped = min(cartItems[idx].maxStock, next)
            let old = cartItems[idx]
            cartItems[idx] = CartItem(
                productId: old.productId,
                slug: old.slug,
                title: old.title,
                price: old.price,
                quantity: clamped,
                size: old.size,
                imageURL: old.imageURL,
                maxStock: old.maxStock
            )
        }
        persistCart()
    }

    func clearCart() {
        cartItems = []
        persistCart()
    }

    // MARK: - Autenticación & Perfil

    func login(email: String, password: String) async throws {
        let res: AuthResponse = try await APIClient.shared.request(
            "/api/mobile/auth/login",
            method: "POST",
            body: ["email": email, "password": password]
        )
        guard res.ok, let token = res.token, let user = res.user else {
            throw APIError.serverMessage(res.message ?? "No se pudo iniciar sesión")
        }
        KeychainService.saveToken(token)
        authToken = token
        currentUser = user
        await refreshMe()
        await refreshOrders()
        showAuthSheet = false
    }

    func register(name: String, email: String, phone: String, password: String) async throws {
        let res: AuthResponse = try await APIClient.shared.request(
            "/api/mobile/auth/register",
            method: "POST",
            body: ["name": name, "email": email, "phone": phone, "password": password]
        )
        guard res.ok, let token = res.token, let user = res.user else {
            throw APIError.serverMessage(res.message ?? "No se pudo crear la cuenta")
        }
        KeychainService.saveToken(token)
        authToken = token
        currentUser = user
        await refreshMe()
        await refreshOrders()
        showAuthSheet = false
    }

    func logout() {
        KeychainService.deleteToken()
        authToken = nil
        currentUser = nil
        savedAddress = nil
        orders = []
        showToast("Sesión cerrada.")
    }

    func refreshMe() async {
        guard let token = authToken else { return }
        do {
            let res: MeResponse = try await APIClient.shared.request("/api/mobile/me", token: token)
            if res.ok {
                currentUser = res.user
                savedAddress = res.address
                if let zones = res.deliveryZones, !zones.isEmpty {
                    deliveryZones = zones
                }
            }
        } catch APIError.unauthorized {
            logout()
        } catch {
            // Silencioso si no hay red momentánea
        }
    }

    func updateProfile(name: String, phone: String, currentPassword: String, newPassword: String) async throws -> String {
        guard let token = authToken else { throw APIError.unauthorized }
        var payload: [String: Any] = ["name": name, "phone": phone]
        if !newPassword.isEmpty {
            payload["currentPassword"] = currentPassword
            payload["newPassword"] = newPassword
        }
        let res: MeResponse = try await APIClient.shared.request(
            "/api/mobile/me",
            method: "PATCH",
            token: token,
            body: payload
        )
        if let user = res.user {
            currentUser = user
        }
        return res.message ?? "Perfil actualizado"
    }

    func saveAddress(
        firstName: String,
        lastName: String,
        address: String,
        address2: String,
        postalCode: String,
        noStreetName: Bool,
        latitude: Double?,
        longitude: Double?,
        phone: String,
        zoneId: String
    ) async throws -> UserAddress {
        guard let token = authToken else { throw APIError.unauthorized }
        var body: [String: Any] = [
            "firstName": firstName,
            "lastName": lastName,
            "address": address,
            "address2": address2,
            "postalCode": postalCode,
            "noStreetName": noStreetName,
            "phone": phone,
            "zoneId": zoneId,
        ]
        if let latitude, let longitude {
            body["latitude"] = latitude
            body["longitude"] = longitude
        }
        let res: AddressSaveResponse = try await APIClient.shared.request(
            "/api/mobile/address",
            method: "PUT",
            token: token,
            body: body
        )
        guard res.ok, let saved = res.address else {
            throw APIError.serverMessage(res.message ?? "No se pudo guardar la dirección")
        }
        savedAddress = saved
        return saved
    }

    // MARK: - Checkout, Cupones, Órdenes y Pagos

    func validateCoupon(code: String, deliveryFee: Double, isPickup: Bool) async throws -> CouponValidateResponse {
        try await APIClient.shared.request(
            "/api/mobile/coupons/validate",
            method: "POST",
            body: [
                "code": code,
                "subTotal": cartSubTotal,
                "deliveryFee": deliveryFee,
                "isPickup": isPickup,
            ]
        )
    }

    func placeOrder(
        address: [String: Any],
        paymentMethod: String,
        couponCode: String?,
        expectedTotal: Double,
        idempotencyKey: String
    ) async throws -> String {
        guard let token = authToken else { throw APIError.unauthorized }
        let itemsPayload: [[String: Any]] = cartItems.map {
            [
                "productId": $0.productId,
                "quantity": $0.quantity,
                "size": $0.size,
            ]
        }
        var body: [String: Any] = [
            "orderItems": itemsPayload,
            "address": address,
            "paymentMethod": paymentMethod,
            "expectedTotal": expectedTotal,
            "idempotencyKey": idempotencyKey,
        ]
        if let couponCode, !couponCode.isEmpty {
            body["couponCode"] = couponCode
        }
        let res: CreateOrderResponse = try await APIClient.shared.request(
            "/api/mobile/orders",
            method: "POST",
            token: token,
            body: body
        )
        guard res.ok, let orderId = res.orderId else {
            throw APIError.serverMessage(res.message ?? "No se pudo confirmar el pedido")
        }
        clearCart()
        await refreshCatalog()
        await refreshOrders()
        return orderId
    }

    func refreshOrders() async {
        guard let token = authToken else { return }
        isLoadingOrders = true
        defer { isLoadingOrders = false }
        do {
            let res: OrdersListResponse = try await APIClient.shared.request("/api/mobile/orders", token: token)
            if res.ok {
                orders = res.orders ?? []
                stripeEnabled = res.stripeEnabled ?? false
            }
        } catch APIError.unauthorized {
            logout()
        } catch {
            // Ignora errores transitorios en polling
        }
    }

    func fetchOrder(id: String) async throws -> (order: OrderDTO, stripeEnabled: Bool) {
        guard let token = authToken else { throw APIError.unauthorized }
        let res: OrderDetailResponse = try await APIClient.shared.request("/api/mobile/orders/\(id)", token: token)
        guard res.ok, let ord = res.order else {
            throw APIError.serverMessage(res.message ?? "No se pudo cargar la orden")
        }
        stripeEnabled = res.stripeEnabled ?? stripeEnabled
        if let idx = orders.firstIndex(where: { $0.id == ord.id }) {
            orders[idx] = ord
        }
        return (ord, res.stripeEnabled ?? false)
    }

    func cancelOrder(id: String, reason: String = "") async throws -> String {
        guard let token = authToken else { throw APIError.unauthorized }
        let res: SimpleActionResponse = try await APIClient.shared.request(
            "/api/mobile/orders/\(id)/cancel",
            method: "POST",
            token: token,
            body: reason.isEmpty ? [:] : ["reason": reason]
        )
        await refreshCatalog()
        await refreshOrders()
        return res.message ?? "Orden cancelada"
    }

    func payWithSimulator(
        orderId: String,
        channel: String,
        outcome: String,
        cardBrand: String,
        cardLast4: String,
        failureReason: String? = nil,
        used3ds: Bool = false
    ) async throws -> SimpleActionResponse {
        guard let token = authToken else { throw APIError.unauthorized }
        var body: [String: Any] = [
            "channel": channel,
            "outcome": outcome,
            "cardBrand": cardBrand,
            "cardLast4": cardLast4,
            "used3ds": used3ds,
        ]
        if let failureReason {
            body["failureReason"] = failureReason
        }
        let res: SimpleActionResponse = try await APIClient.shared.request(
            "/api/mobile/orders/\(orderId)/pay",
            method: "POST",
            token: token,
            body: body
        )
        await refreshOrders()
        return res
    }

    func startStripeCheckout(orderId: String) async throws -> URL {
        guard let token = authToken else { throw APIError.unauthorized }
        let res: StripeSessionResponse = try await APIClient.shared.request(
            "/api/mobile/orders/\(orderId)/stripe-session",
            method: "POST",
            token: token,
            body: [:]
        )
        guard res.ok, let urlStr = res.url, let checkoutURL = URL(string: urlStr) else {
            throw APIError.serverMessage(res.message ?? "No se pudo abrir Stripe Checkout")
        }
        let callbackURL = try await StripeWebAuth.shared.openCheckout(url: checkoutURL)
        await handleIncomingURL(callbackURL)
        return callbackURL
    }

    func handleIncomingURL(_ url: URL) async {
        guard url.scheme == "delfistore", url.host == "payment-return" else { return }
        let components = URLComponents(url: url, resolvingAgainstBaseURL: false)
        let orderId = components?.queryItems?.first(where: { $0.name == "orderId" })?.value
        let status = components?.queryItems?.first(where: { $0.name == "status" })?.value

        if status == "paid" {
            showToast("¡Pago verificado con Stripe! Pedido en preparación.")
        } else if status == "cancelled" {
            showToast("Pago cancelado. Puedes reintentar cuando gustes.")
        }

        await refreshOrders()
        if let orderId, !orderId.isEmpty {
            navigationOrderToOpen = orderId
            selectedTab = .orders
        }
    }

    // MARK: - Helpers locales

    func showToast(_ message: String) {
        bannerMessage = message
        Task {
            try? await Task.sleep(for: .seconds(2.8))
            if bannerMessage == message {
                bannerMessage = nil
            }
        }
    }

    private func loadLocalPersistence() {
        if let favData = UserDefaults.standard.data(forKey: favKey),
           let decoded = try? JSONDecoder().decode([String].self, from: favData) {
            favoriteSlugs = Set(decoded)
        }
        if let cartData = UserDefaults.standard.data(forKey: cartKey),
           let decoded = try? JSONDecoder().decode([CartItem].self, from: cartData) {
            cartItems = decoded
        }
    }

    private func persistFavorites() {
        if let data = try? JSONEncoder().encode(Array(favoriteSlugs)) {
            UserDefaults.standard.set(data, forKey: favKey)
        }
    }

    private func persistCart() {
        if let data = try? JSONEncoder().encode(cartItems) {
            UserDefaults.standard.set(data, forKey: cartKey)
        }
    }
}
