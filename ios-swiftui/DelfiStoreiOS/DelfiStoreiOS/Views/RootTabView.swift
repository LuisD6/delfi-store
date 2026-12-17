import SwiftUI

struct RootTabView: View {
    @Environment(AppStore.self) private var store

    var body: some View {
        @Bindable var bindableStore = store

        ZStack(alignment: .top) {
            TabView(selection: $bindableStore.selectedTab) {
                Tab("Tienda", systemImage: "bag", value: AppTab.store) {
                    CatalogView()
                }

                Tab("Favoritos", systemImage: "heart", value: AppTab.favorites) {
                    FavoritesView()
                }
                .badge(store.favoriteSlugs.count)

                Tab("Bolsa", systemImage: "cart", value: AppTab.cart) {
                    CartView()
                }
                .badge(store.cartCount)

                Tab("Pedidos", systemImage: "shippingbox", value: AppTab.orders) {
                    OrdersListView()
                }

                Tab("Cuenta", systemImage: "person.crop.circle", value: AppTab.account) {
                    ProfileView()
                }

                Tab(value: AppTab.search, role: .search) {
                    SearchCatalogView()
                }
            }
            .tabBarMinimizeBehavior(.onScrollDown)

            GlassToastOverlay(message: store.bannerMessage)
                .zIndex(99)
        }
        .animation(.spring(response: 0.35, dampingFraction: 0.8), value: store.bannerMessage)
        .sheet(isPresented: $bindableStore.showAuthSheet) {
            AuthSheetView()
                .presentationDetents([.medium, .large])
                .presentationBackground(.ultraThinMaterial)
        }
    }
}
