import SwiftUI

struct SearchCatalogView: View {
    @Environment(AppStore.self) private var store

    private let columns = [
        GridItem(.flexible(), spacing: 12),
        GridItem(.flexible(), spacing: 12),
    ]

    var body: some View {
        @Bindable var bindableStore = store

        NavigationStack {
            ScrollView {
                if store.filteredProducts.isEmpty {
                    ContentUnavailableView(
                        "Sin resultados",
                        systemImage: "magnifyingglass",
                        description: Text("Intenta con otro término: bolsa, tenis, hoodie, gorra, cinturón...")
                    )
                    .padding(.top, 48)
                } else {
                    LazyVGrid(columns: columns, spacing: 12) {
                        ForEach(store.filteredProducts) { product in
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
            .navigationTitle("Buscar")
            .searchable(
                text: $bindableStore.searchText,
                placement: .navigationBarDrawer(displayMode: .always),
                prompt: "Buscar ropa, calzado, bolsas, accesorios..."
            )
            .navigationDestination(for: Product.self) { product in
                ProductDetailView(product: product)
            }
        }
    }
}
