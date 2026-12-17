import SwiftUI

struct OrdersListView: View {
    @Environment(AppStore.self) private var store
    @State private var path = NavigationPath()

    var body: some View {
        NavigationStack(path: $path) {
            Group {
                if !store.isAuthenticated {
                    VStack(spacing: 14) {
                        ContentUnavailableView(
                            "Inicia sesión para ver tus pedidos",
                            systemImage: "shippingbox",
                            description: Text("Consulta tu estado en tiempo real, PIN de entrega y recibos digitales.")
                        )
                        Button("Iniciar sesión") {
                            store.showAuthSheet = true
                        }
                        .buttonStyle(.glassProminent)
                        .tint(.black)
                    }
                } else if store.isLoadingOrders && store.orders.isEmpty {
                    ProgressView("Cargando tus pedidos...")
                } else if store.orders.isEmpty {
                    ContentUnavailableView(
                        "Aún no tienes pedidos",
                        systemImage: "bag.circle",
                        description: Text("Cuando realices una compra aparecerá aquí con seguimiento en tiempo real.")
                    )
                } else {
                    List(store.orders) { order in
                        NavigationLink(value: order.id) {
                            orderRow(order)
                        }
                    }
                    .listStyle(.insetGrouped)
                    .refreshable {
                        await store.refreshOrders()
                    }
                }
            }
            .navigationTitle("Mis Pedidos")
            .navigationDestination(for: String.self) { orderId in
                OrderDetailView(orderId: orderId)
            }
            .onChange(of: store.navigationOrderToOpen) { _, newOrderId in
                if let newOrderId, !newOrderId.isEmpty {
                    path.append(newOrderId)
                    store.navigationOrderToOpen = nil
                }
            }
        }
    }

    private func orderRow(_ order: OrderDTO) -> some View {
        let badge = DelfiFormat.statusBadge(order.status, isPaid: order.isPaid)
        return VStack(alignment: .leading, spacing: 6) {
            HStack {
                Text("Orden #\(order.shortFolio)")
                    .font(.headline.monospaced())
                Spacer()
                Text(DelfiFormat.currency(order.total))
                    .font(.subheadline.bold())
            }

            HStack(spacing: 6) {
                Label(badge.label, systemImage: badge.icon)
                    .font(.caption.bold())
                    .foregroundStyle(badge.tint)
                Spacer()
                Text(DelfiFormat.formattedDate(order.createdAt))
                    .font(.caption2)
                    .foregroundStyle(.secondary)
            }

            Text("\(order.itemsInOrder) artículo(s) · \(DelfiFormat.paymentMethodLabel(order.paymentMethod))")
                .font(.caption)
                .foregroundStyle(.secondary)
        }
        .padding(.vertical, 4)
    }
}
