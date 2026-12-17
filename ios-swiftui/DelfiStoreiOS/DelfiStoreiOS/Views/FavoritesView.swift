import SwiftUI

struct FavoritesView: View {
    @Environment(AppStore.self) private var store

    private let columns = [
        GridItem(.flexible(), spacing: 12),
        GridItem(.flexible(), spacing: 12),
    ]

    var body: some View {
        NavigationStack {
            ScrollView {
                if store.favoriteProducts.isEmpty {
                    ContentUnavailableView(
                        "Sin favoritos aún",
                        systemImage: "heart.slash",
                        description: Text("Toca el corazón en cualquier artículo del catálogo para guardarlo aquí.")
                    )
                    .padding(.top, 48)

                    Button("Explorar tienda") {
                        store.selectedTab = .store
                    }
                    .buttonStyle(.glassProminent)
                    .padding(.top, 8)
                } else {
                    LazyVGrid(columns: columns, spacing: 12) {
                        ForEach(store.favoriteProducts) { product in
                            NavigationLink(value: product) {
                                ProductCardView(product: product)
                            }
                            .buttonStyle(.plain)
                        }
                    }
                    .padding(16)
                }
            }
            .background(Color(uiColor: .systemGroupedBackground))
            .navigationTitle("Favoritos")
            .navigationDestination(for: Product.self) { product in
                ProductDetailView(product: product)
            }
        }
    }
}
