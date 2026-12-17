import SwiftUI

struct ProfileView: View {
    @Environment(AppStore.self) private var store

    @State private var name = ""
    @State private var phone = ""
    @State private var currentPassword = ""
    @State private var newPassword = ""
    @State private var saving = false
    @State private var feedback: String? = nil

    var body: some View {
        NavigationStack {
            Group {
                if !store.isAuthenticated {
                    VStack(spacing: 16) {
                        ContentUnavailableView(
                            "Tu cuenta Delfi Store",
                            systemImage: "person.crop.circle",
                            description: Text("Inicia sesión para guardar tu dirección en Tlapa, consultar tus órdenes y editar tu perfil.")
                        )
                        Button("Iniciar sesión o registrarme") {
                            store.showAuthSheet = true
                        }
                        .buttonStyle(.glassProminent)
                        .tint(.black)
                    }
                } else {
                    Form {
                        Section("Datos de cuenta") {
                            TextField("Nombre completo", text: $name)
                            TextField("Teléfono", text: $phone)
                                .keyboardType(.phonePad)
                            HStack {
                                Text("Correo")
                                Spacer()
                                Text(store.currentUser?.email ?? "")
                                    .foregroundStyle(.secondary)
                            }
                        }

                        Section("Cambiar contraseña (opcional)") {
                            SecureField("Contraseña actual", text: $currentPassword)
                            SecureField("Nueva contraseña (mín. 6 caracteres)", text: $newPassword)
                        }

                        if let feedback {
                            Section {
                                Text(feedback)
                                    .font(.footnote.weight(.semibold))
                            }
                        }

                        Section {
                            Button {
                                Task { await saveProfile() }
                            } label: {
                                if saving {
                                    ProgressView()
                                } else {
                                    Text("Guardar cambios")
                                        .bold()
                                }
                            }
                            .disabled(saving)
                        }

                        if let addr = store.savedAddress {
                            Section("Dirección guardada en Tlapa") {
                                Text("\(addr.firstName) \(addr.lastName) · \(addr.phone)")
                                Text("\(addr.address)\(addr.deliveryZone.map { " · \($0.name)" } ?? "")")
                                    .foregroundStyle(.secondary)
                            }
                        }

                        Section {
                            Button("Cerrar sesión", role: .destructive) {
                                store.logout()
                            }
                        }
                    }
                    .onAppear {
                        name = store.currentUser?.name ?? ""
                        phone = store.currentUser?.phone ?? ""
                    }
                }
            }
            .navigationTitle("Cuenta")
        }
    }

    private func saveProfile() async {
        saving = true
        feedback = nil
        defer { saving = false }
        do {
            feedback = try await store.updateProfile(
                name: name,
                phone: phone,
                currentPassword: currentPassword,
                newPassword: newPassword
            )
            currentPassword = ""
            newPassword = ""
        } catch {
            feedback = error.localizedDescription
        }
    }
}
