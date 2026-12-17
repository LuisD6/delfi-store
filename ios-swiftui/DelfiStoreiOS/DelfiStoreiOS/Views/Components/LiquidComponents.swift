import SwiftUI

// MARK: - Imagen de producto segura sin recortes

struct AsyncProductImage: View {
    let urlString: String?
    var aspectRatio: CGFloat = 4.0 / 5.0
    var cornerRadius: CGFloat = 16

    var body: some View {
        ZStack {
            RoundedRectangle(cornerRadius: cornerRadius, style: .continuous)
                .fill(Color(uiColor: .secondarySystemGroupedBackground))

            if let urlString, let url = URL(string: urlString) {
                AsyncImage(url: url, transaction: Transaction(animation: .easeInOut(duration: 0.2))) { phase in
                    switch phase {
                    case .success(let image):
                        image
                            .resizable()
                            .scaledToFit()
                            .padding(6)
                    case .failure:
                        placeholder
                    case .empty:
                        ProgressView()
                            .controlSize(.small)
                    @unknown default:
                        placeholder
                    }
                }
            } else {
                placeholder
            }
        }
        .aspectRatio(aspectRatio, contentMode: .fit)
        .clipShape(RoundedRectangle(cornerRadius: cornerRadius, style: .continuous))
    }

    private var placeholder: some View {
        Image(systemName: "tshirt")
            .font(.title2)
            .foregroundStyle(.secondary)
    }
}

// MARK: - Tarjeta de producto estilo boutique + corazón Liquid Glass

struct ProductCardView: View {
    @Environment(AppStore.self) private var store
    let product: Product

    private var isFav: Bool {
        store.favoriteSlugs.contains(product.slug)
    }

    var body: some View {
        VStack(alignment: .leading, spacing: 8) {
            ZStack(alignment: .topTrailing) {
                AsyncProductImage(urlString: product.images.first)

                Button {
                    withAnimation(.spring(response: 0.3, dampingFraction: 0.7)) {
                        store.toggleFavorite(slug: product.slug)
                    }
                } label: {
                    Image(systemName: isFav ? "heart.fill" : "heart")
                        .font(.system(size: 14, weight: .semibold))
                        .foregroundStyle(isFav ? .red : .primary)
                        .frame(width: 34, height: 34)
                }
                .glassEffect(.clear.interactive(), in: .circle)
                .padding(8)

                if product.inStock <= 0 {
                    Text("AGOTADO")
                        .font(.system(size: 10, weight: .bold))
                        .foregroundStyle(.white)
                        .padding(.horizontal, 8)
                        .padding(.vertical, 4)
                        .background(.black.opacity(0.75), in: Capsule())
                        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .bottomLeading)
                        .padding(8)
                }
            }

            Text(product.title)
                .font(.subheadline.weight(.semibold))
                .foregroundStyle(.primary)
                .lineLimit(2)
                .multilineTextAlignment(.leading)

            HStack(alignment: .firstTextBaseline) {
                Text(DelfiFormat.currency(product.price))
                    .font(.subheadline.bold())
                    .foregroundStyle(.primary)
                Spacer()
                Text("\(max(1, product.sizes.count)) tallas")
                    .font(.caption2)
                    .foregroundStyle(.secondary)
            }
        }
        .padding(10)
        .background(Color(uiColor: .systemBackground), in: RoundedRectangle(cornerRadius: 20, style: .continuous))
        .overlay(
            RoundedRectangle(cornerRadius: 20, style: .continuous)
                .stroke(Color(uiColor: .separator).opacity(0.25), lineWidth: 0.8)
        )
    }
}

// MARK: - Barra de progreso de envío gratis

struct FreeShippingProgressView: View {
    let subTotal: Double
    let threshold: Double

    private var remaining: Double { max(0, threshold - subTotal) }
    private var progress: Double {
        guard threshold > 0 else { return 1 }
        return min(1, subTotal / threshold)
    }

    var body: some View {
        VStack(alignment: .leading, spacing: 6) {
            HStack {
                Image(systemName: remaining <= 0 ? "checkmark.seal.fill" : "box.truck.fill")
                    .foregroundStyle(remaining <= 0 ? .green : .primary)
                if remaining <= 0 {
                    Text("¡Desbloqueaste envío gratis en Tlapa!")
                        .font(.caption.bold())
                        .foregroundStyle(.green)
                } else {
                    Text("Te faltan \(DelfiFormat.currency(remaining)) para envío gratis")
                        .font(.caption.weight(.medium))
                }
                Spacer()
            }
            ProgressView(value: progress)
                .tint(remaining <= 0 ? .green : .primary)
        }
        .padding(12)
        .background(Color(uiColor: .secondarySystemGroupedBackground), in: RoundedRectangle(cornerRadius: 16, style: .continuous))
    }
}

// MARK: - Badge Liquid Glass de Toast

struct GlassToastOverlay: View {
    let message: String?

    var body: some View {
        if let message {
            Text(message)
                .font(.footnote.weight(.semibold))
                .padding(.horizontal, 16)
                .padding(.vertical, 10)
                .glassEffect(.regular.tint(.black.opacity(0.2)), in: .capsule)
                .transition(.move(edge: .top).combined(with: .opacity))
                .padding(.top, 8)
        }
    }
}
