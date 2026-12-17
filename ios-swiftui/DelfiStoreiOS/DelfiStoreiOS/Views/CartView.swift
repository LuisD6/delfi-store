import SwiftUI

struct CartView: View {
    @Environment(AppStore.self) private var store
    @State private var goToCheckout = false

    var body: some View {
        NavigationStack {
            Group {
                if store.cartItems.isEmpty {
                    VStack(spacing: 14) {
                        ContentUnavailableView(
                            "Tu bolsa está vacía",
                            systemImage: "bag",
                            description: Text("Explora las 9 categorías de Delfi Store y agrega prendas, calzado o accesorios.")
                        )
                        Button("Ir a la tienda") {
                            store.selectedTab = .store
                        }
                        .buttonStyle(.glassProminent)
                        .tint(.black)
                    }
                } else {
                    ScrollView {
                        VStack(spacing: 14) {
                            FreeShippingProgressView(
                                subTotal: store.cartSubTotal,
                                threshold: store.freeShippingThreshold
                            )

                            ForEach(store.cartItems) { item in
                                HStack(spacing: 12) {
                                    AsyncProductImage(urlString: item.imageURL, aspectRatio: 1, cornerRadius: 12)
                                        .frame(width: 78, height: 78)

                                    VStack(alignment: .leading, spacing: 4) {
                                        Text(item.title)
                                            .font(.subheadline.weight(.semibold))
                                            .lineLimit(2)
                                        Text("Talla: \(DelfiFormat.sizeLabel(item.size)) · \(DelfiFormat.currency(item.price))")
                                            .font(.caption)
                                            .foregroundStyle(.secondary)

                                        HStack(spacing: 10) {
                                            Button {
                                                store.updateCartQuantity(item: item, delta: -1)
                                            } label: {
                                                Image(systemName: item.quantity <= 1 ? "trash" : "minus")
                                                    .frame(width: 28, height: 28)
                                            }
                                            .buttonStyle(.glass)

                                            Text("\(item.quantity)")
                                                .font(.subheadline.bold().monospacedDigit())
                                                .frame(minWidth: 20)

                                            Button {
                                                store.updateCartQuantity(item: item, delta: 1)
                                            } label: {
                                                Image(systemName: "plus")
                                                    .frame(width: 28, height: 28)
                                            }
                                            .buttonStyle(.glass)
                                            .disabled(item.quantity >= item.maxStock)

                                            Spacer()

                                            Text(DelfiFormat.currency(item.price * Double(item.quantity)))
                                                .font(.subheadline.bold())
                                        }
                                        .padding(.top, 2)
                                    }
                                }
                                .padding(12)
                                .background(Color(uiColor: .systemBackground), in: RoundedRectangle(cornerRadius: 18, style: .continuous))
                            }

                            summaryCard
                        }
                        .padding(16)
                        .padding(.bottom, 24)
                    }
                }
            }
            .background(Color(uiColor: .systemGroupedBackground))
            .navigationTitle("Bolsa (\(store.cartCount))")
            .navigationDestination(isPresented: $goToCheckout) {
                CheckoutFlowView()
            }
        }
    }

    private var summaryCard: some View {
        let subCents = Int((store.cartSubTotal * 100).rounded())
        let tax = Double(Int((Double(subCents) * 0.16).rounded())) / 100.0
        let estTotal = store.cartSubTotal + tax

        return VStack(spacing: 10) {
            HStack {
                Text("Subtotal")
                    .foregroundStyle(.secondary)
                Spacer()
                Text(DelfiFormat.currency(store.cartSubTotal))
            }
            .font(.subheadline)

            HStack {
                Text("IVA estimado (16%)")
                    .foregroundStyle(.secondary)
                Spacer()
                Text(DelfiFormat.currency(tax))
            }
            .font(.subheadline)

            Divider()

            HStack {
                Text("Total estimado")
                    .font(.headline)
                Spacer()
                Text(DelfiFormat.currency(estTotal))
                    .font(.title3.bold())
            }

            Button {
                if store.isAuthenticated {
                    goToCheckout = true
                } else {
                    store.showAuthSheet = true
                }
            } label: {
                Text(store.isAuthenticated ? "Continuar compra" : "Inicia sesión para continuar")
                    .font(.subheadline.bold())
                    .frame(maxWidth: .infinity, minHeight: 36)
            }
            .buttonStyle(.glassProminent)
            .tint(.black)
            .padding(.top, 4)
        }
        .padding(16)
        .background(Color(uiColor: .systemBackground), in: RoundedRectangle(cornerRadius: 20, style: .continuous))
    }
}
