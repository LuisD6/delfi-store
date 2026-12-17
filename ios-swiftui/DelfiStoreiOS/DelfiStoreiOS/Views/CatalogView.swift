import SwiftUI

struct CatalogView: View {
    @Environment(AppStore.self) private var store
    @Namespace private var categoryGlassNS

    private let columns = [
        GridItem(.flexible(), spacing: 12),
        GridItem(.flexible(), spacing: 12),
    ]

    var body: some View {
        @Bindable var bindableStore = store

        NavigationStack {
            ScrollView {
                LazyVStack(alignment: .leading, spacing: 16) {
                    heroCard

                    categoryGlassBar

                    controlsRow

                    if store.isLoadingCatalog && store.products.isEmpty {
                        ProgressView("Cargando catálogo de Tlapa...")
                            .frame(maxWidth: .infinity, minHeight: 220)
                    } else if let error = store.catalogError, store.products.isEmpty {
                        VStack(spacing: 12) {
                            Image(systemName: "wifi.exclamationmark")
                                .font(.largeTitle)
                                .foregroundStyle(.secondary)
                            Text(error)
                                .font(.subheadline)
                                .multilineTextAlignment(.center)
                            Button("Reintentar") {
                                Task { await store.refreshCatalog() }
                            }
                            .buttonStyle(.glassProminent)
                        }
                        .frame(maxWidth: .infinity, minHeight: 220)
                        .padding()
                    } else if store.filteredProducts.isEmpty {
                        ContentUnavailableView(
                            "Sin coincidencias",
                            systemImage: "magnifyingglass",
                            description: Text("Prueba otra categoría o limpia los filtros activos.")
                        )
                        .padding(.top, 24)
                    } else {
                        Text("Mostrando \(store.filteredProducts.count) artículos")
                            .font(.caption.weight(.medium))
                            .foregroundStyle(.secondary)
                            .padding(.horizontal, 4)

                        LazyVGrid(columns: columns, spacing: 12) {
                            ForEach(store.filteredProducts) { product in
                                NavigationLink(value: product) {
                                    ProductCardView(product: product)
                                }
                                .buttonStyle(.plain)
                            }
                        }
                    }
                }
                .padding(.horizontal, 16)
                .padding(.top, 8)
                .padding(.bottom, 24)
            }
            .background(Color(uiColor: .systemGroupedBackground))
            .navigationTitle("DELFI STORE")
            .toolbar {
                ToolbarItem(placement: .topBarLeading) {
                    Menu {
                        Button("Todos los géneros") { store.selectedGender = nil }
                        Button("Hombres") { store.selectedGender = "men" }
                        Button("Mujeres") { store.selectedGender = "women" }
                        Button("Niños") { store.selectedGender = "kid" }
                        Button("Unisex") { store.selectedGender = "unisex" }
                    } label: {
                        Label(
                            store.selectedGender.map(DelfiFormat.genderLabel) ?? "Género",
                            systemImage: "line.3.horizontal.decrease.circle"
                        )
                    }
                }

                ToolbarItem(placement: .topBarTrailing) {
                    Button {
                        if store.isAuthenticated {
                            store.selectedTab = .account
                        } else {
                            store.showAuthSheet = true
                        }
                    } label: {
                        Image(systemName: store.isAuthenticated ? "person.crop.circle.fill" : "person.crop.circle")
                    }
                }
            }
            .refreshable {
                await store.refreshCatalog()
            }
            .navigationDestination(for: Product.self) { product in
                ProductDetailView(product: product)
            }
        }
    }

    private var heroCard: some View {
        VStack(alignment: .leading, spacing: 6) {
            Text("TLAPA DE COMONFORT · ENTREGA LOCAL")
                .font(.system(size: 10, weight: .bold))
                .tracking(1.1)
                .foregroundStyle(.white.opacity(0.72))

            Text("Moda, calzado y accesorios listos hoy")
                .font(.title3.bold())
                .foregroundStyle(.white)

            Text("Paga al recibir, transferencia SPEI, Stripe o Simulador · Envío gratis desde \(DelfiFormat.currency(store.freeShippingThreshold))")
                .font(.caption)
                .foregroundStyle(.white.opacity(0.85))
        }
        .frame(maxWidth: .infinity, alignment: .leading)
        .padding(16)
        .background(
            LinearGradient(
                colors: [Color(red: 0.08, green: 0.08, blue: 0.1), Color(red: 0.18, green: 0.18, blue: 0.22)],
                startPoint: .topLeading,
                endPoint: .bottomTrailing
            ),
            in: RoundedRectangle(cornerRadius: 22, style: .continuous)
        )
    }

    private var categoryGlassBar: some View {
        ScrollView(.horizontal, showsIndicators: false) {
            GlassEffectContainer(spacing: 8) {
                HStack(spacing: 8) {
                    categoryChip(title: "Todo", isSelected: store.selectedCategory == nil) {
                        store.selectedCategory = nil
                    }

                    ForEach(store.categories) { cat in
                        categoryChip(title: cat.name, isSelected: store.selectedCategory == cat.name) {
                            store.selectedCategory = store.selectedCategory == cat.name ? nil : cat.name
                        }
                    }
                }
                .padding(.vertical, 4)
            }
        }
    }

    @ViewBuilder
    private func categoryChip(title: String, isSelected: Bool, action: @escaping () -> Void) -> some View {
        Button(action: action) {
            Text(title)
                .font(.caption.weight(.semibold))
                .foregroundStyle(isSelected ? .white : .primary)
                .padding(.horizontal, 14)
                .padding(.vertical, 8)
        }
        .glassEffect(
            isSelected
                ? .regular.tint(.black.opacity(0.85)).interactive()
                : .regular.interactive(),
            in: .capsule
        )
        .glassEffectID(title, in: categoryGlassNS)
    }

    private var controlsRow: some View {
        @Bindable var bindableStore = store
        return HStack(spacing: 10) {
            Toggle(isOn: $bindableStore.onlyInStock) {
                Text("Solo disponibles")
                    .font(.caption.weight(.semibold))
            }
            .toggleStyle(.button)
            .buttonStyle(.glass)

            Spacer()

            Picker("Ordenar", selection: $bindableStore.sortOrder) {
                ForEach(CatalogSort.allCases) { option in
                    Text(option.title).tag(option)
                }
            }
            .pickerStyle(.menu)
            .buttonStyle(.glass)
        }
    }
}
