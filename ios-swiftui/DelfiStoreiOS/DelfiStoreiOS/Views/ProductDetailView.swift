import SwiftUI

struct ProductDetailView: View {
    @Environment(AppStore.self) private var store
    @Environment(\.openURL) private var openURL

    let product: Product
    @State private var selectedSize: String = ""
    @State private var quantity: Int = 1
    @State private var related: [Product] = []

    private var activeSize: String {
        if !selectedSize.isEmpty { return selectedSize }
        return product.sizes.first ?? "UNICA"
    }

    private var availableStock: Int {
        product.stock(for: activeSize)
    }

    private var isFav: Bool {
        store.favoriteSlugs.contains(product.slug)
    }

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 18) {
                galleryCarousel

                VStack(alignment: .leading, spacing: 10) {
                    HStack(alignment: .top) {
                        VStack(alignment: .leading, spacing: 4) {
                            Text(product.categoryName.uppercased())
                                .font(.caption2.bold())
                                .foregroundStyle(.secondary)
                            Text(product.title)
                                .font(.title3.bold())
                        }
                        Spacer()
                        Button {
                            withAnimation(.spring(response: 0.3, dampingFraction: 0.7)) {
                                store.toggleFavorite(slug: product.slug)
                            }
                        } label: {
                            Image(systemName: isFav ? "heart.fill" : "heart")
                                .font(.title3)
                                .foregroundStyle(isFav ? .red : .primary)
                                .frame(width: 42, height: 42)
                        }
                        .glassEffect(.regular.interactive(), in: .circle)
                    }

                    HStack(alignment: .firstTextBaseline, spacing: 12) {
                        Text(DelfiFormat.currency(product.price))
                            .font(.title2.bold())

                        Text(availableStock > 0 ? "Disponible: \(availableStock) unidades" : "Agotado")
                            .font(.caption.bold())
                            .padding(.horizontal, 10)
                            .padding(.vertical, 5)
                            .background(
                                (availableStock > 0 ? Color.green : Color.red).opacity(0.14),
                                in: Capsule()
                            )
                            .foregroundStyle(availableStock > 0 ? .green : .red)
                    }

                    if let sku = product.sku(for: activeSize) {
                        Text("SKU \(sku) · \(DelfiFormat.genderLabel(product.gender))")
                            .font(.caption.monospaced())
                            .foregroundStyle(.secondary)
                    }
                }

                // Selector de talla / presentación
                VStack(alignment: .leading, spacing: 10) {
                    Text("Selecciona talla / presentación")
                        .font(.subheadline.bold())

                    GlassEffectContainer(spacing: 8) {
                        LazyVGrid(columns: [GridItem(.adaptive(minimum: 74), spacing: 8)], spacing: 8) {
                            ForEach(product.sizes.isEmpty ? ["UNICA"] : product.sizes, id: \.self) { size in
                                let sizeStock = product.stock(for: size)
                                let selected = activeSize == size
                                Button {
                                    selectedSize = size
                                    if quantity > max(1, sizeStock) {
                                        quantity = max(1, sizeStock)
                                    }
                                } label: {
                                    VStack(spacing: 2) {
                                        Text(DelfiFormat.sizeLabel(size))
                                            .font(.caption.bold())
                                        Text(sizeStock > 0 ? "\(sizeStock) disp." : "0")
                                            .font(.system(size: 10))
                                            .opacity(0.75)
                                    }
                                    .frame(maxWidth: .infinity)
                                    .padding(.vertical, 8)
                                    .foregroundStyle(selected ? .white : (sizeStock > 0 ? .primary : .secondary))
                                }
                                .glassEffect(
                                    selected
                                        ? .regular.tint(.black.opacity(0.88)).interactive()
                                        : .regular.interactive(),
                                    in: .rect(cornerRadius: 12)
                                )
                                .disabled(sizeStock <= 0)
                            }
                        }
                    }
                }

                // Cantidad
                HStack {
                    Text("Cantidad")
                        .font(.subheadline.bold())
                    Spacer()
                    Stepper(value: $quantity, in: 1...max(1, availableStock)) {
                        Text("\(quantity)")
                            .font(.headline.monospacedDigit())
                            .frame(minWidth: 28, alignment: .trailing)
                    }
                    .labelsHidden()
                    Text("\(quantity) pza(s)")
                        .font(.subheadline.bold())
                        .frame(minWidth: 66, alignment: .trailing)
                }
                .padding(14)
                .background(Color(uiColor: .secondarySystemGroupedBackground), in: RoundedRectangle(cornerRadius: 16, style: .continuous))

                // Descripción y WhatsApp local
                VStack(alignment: .leading, spacing: 8) {
                    Text("Descripción")
                        .font(.subheadline.bold())
                    Text(product.description)
                        .font(.subheadline)
                        .foregroundStyle(.secondary)
                        .lineSpacing(3)
                }

                Button {
                    let msg = "Hola Tienda Ortiz, me interesa \(product.title) en talla \(DelfiFormat.sizeLabel(activeSize)) (\(DelfiFormat.currency(product.price)))."
                    if let encoded = msg.addingPercentEncoding(withAllowedCharacters: .urlQueryAllowed),
                       let url = URL(string: "https://wa.me/\(store.whatsappNumber)?text=\(encoded)") {
                        openURL(url)
                    }
                } label: {
                    Label("Preguntar por WhatsApp local", systemImage: "message.fill")
                        .font(.subheadline.weight(.semibold))
                        .frame(maxWidth: .infinity)
                        .padding(.vertical, 6)
                }
                .buttonStyle(.glass)
                .tint(.green)

                if !related.isEmpty {
                    VStack(alignment: .leading, spacing: 10) {
                        Text("También te puede gustar")
                            .font(.headline)
                        ScrollView(.horizontal, showsIndicators: false) {
                            HStack(spacing: 12) {
                                ForEach(related) { item in
                                    NavigationLink(value: item) {
                                        ProductCardView(product: item)
                                            .frame(width: 164)
                                    }
                                    .buttonStyle(.plain)
                                }
                            }
                        }
                    }
                }
            }
            .padding(16)
            .padding(.bottom, 92)
        }
        .background(Color(uiColor: .systemGroupedBackground))
        .navigationBarTitleDisplayMode(.inline)
        .safeAreaInset(edge: .bottom) {
            floatingBottomDock
        }
        .task(id: product.slug) {
            if selectedSize.isEmpty {
                selectedSize = product.sizes.first(where: { product.stock(for: $0) > 0 }) ?? product.sizes.first ?? "UNICA"
            }
            if let res: ProductDetailResponse = try? await APIClient.shared.request("/api/mobile/products/\(product.slug)"),
               let rel = res.related {
                related = rel
            }
        }
    }

    private var galleryCarousel: some View {
        let urls = product.images.isEmpty ? [nil as String?] : product.images.map { Optional($0) }
        return TabView {
            ForEach(Array(urls.enumerated()), id: \.offset) { _, urlStr in
                AsyncProductImage(urlString: urlStr, aspectRatio: 4.0 / 5.0, cornerRadius: 22)
                    .padding(.horizontal, 4)
            }
        }
        .tabViewStyle(.page(indexDisplayMode: urls.count > 1 ? .automatic : .never))
        .frame(height: 360)
    }

    private var floatingBottomDock: some View {
        GlassEffectContainer(spacing: 12) {
            HStack(spacing: 12) {
                VStack(alignment: .leading, spacing: 2) {
                    Text("TOTAL")
                        .font(.system(size: 10, weight: .bold))
                        .foregroundStyle(.secondary)
                    Text(DelfiFormat.currency(product.price * Double(quantity)))
                        .font(.headline.bold())
                }

                Button {
                    store.addToCart(product: product, size: activeSize, quantity: quantity)
                } label: {
                    Label(availableStock > 0 ? "Agregar a mi bolsa" : "Agotado", systemImage: "bag.badge.plus")
                        .font(.subheadline.bold())
                        .frame(maxWidth: .infinity, minHeight: 34)
                }
                .buttonStyle(.glassProminent)
                .tint(.black)
                .disabled(availableStock <= 0)
            }
            .padding(.horizontal, 16)
            .padding(.vertical, 12)
            .glassEffect(.regular, in: .rect(cornerRadius: 26))
        }
        .padding(.horizontal, 16)
        .padding(.bottom, 8)
    }
}
