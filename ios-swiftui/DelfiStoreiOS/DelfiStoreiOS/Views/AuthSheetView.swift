import SwiftUI

struct AuthSheetView: View {
    @Environment(AppStore.self) private var store
    @Environment(\.dismiss) private var dismiss

    @State private var mode = 0 // 0 Iniciar sesión, 1 Crear cuenta
    @State private var name = ""
    @State private var phone = ""
    @State private var email = ""
    @State private var password = ""
    @State private var isBusy = false
    @State private var errorMsg: String? = nil

    var body: some View {
        NavigationStack {
            VStack(spacing: 16) {
                Picker("Modo", selection: $mode) {
                    Text("Iniciar sesión").tag(0)
                    Text("Crear cuenta").tag(1)
                }
                .pickerStyle(.segmented)

                VStack(spacing: 12) {
                    if mode == 1 {
                        TextField("Nombre completo", text: $name)
                            .textContentType(.name)
                            .padding(12)
                            .background(Color(uiColor: .secondarySystemGroupedBackground), in: RoundedRectangle(cornerRadius: 12))

                        TextField("Teléfono WhatsApp (opcional)", text: $phone)
                            .keyboardType(.phonePad)
                            .padding(12)
                            .background(Color(uiColor: .secondarySystemGroupedBackground), in: RoundedRectangle(cornerRadius: 12))
                    }

                    TextField("Correo electrónico", text: $email)
                        .keyboardType(.emailAddress)
                        .textInputAutocapitalization(.never)
                        .autocorrectionDisabled()
                        .padding(12)
                        .background(Color(uiColor: .secondarySystemGroupedBackground), in: RoundedRectangle(cornerRadius: 12))

                    SecureField("Contraseña", text: $password)
                        .padding(12)
                        .background(Color(uiColor: .secondarySystemGroupedBackground), in: RoundedRectangle(cornerRadius: 12))
                }

                if let errorMsg {
                    Text(errorMsg)
                        .font(.caption.weight(.semibold))
                        .foregroundStyle(.red)
                        .frame(maxWidth: .infinity, alignment: .leading)
                }

                Button {
                    Task { await submit() }
                } label: {
                    if isBusy {
                        ProgressView()
                            .tint(.white)
                            .frame(maxWidth: .infinity, minHeight: 36)
                    } else {
                        Text(mode == 0 ? "Entrar a Delfi Store" : "Crear mi cuenta")
                            .font(.subheadline.bold())
                            .frame(maxWidth: .infinity, minHeight: 36)
                    }
                }
                .buttonStyle(.glassProminent)
                .tint(.black)
                .disabled(isBusy)

                Spacer()
            }
            .padding(20)
            .navigationTitle(mode == 0 ? "Bienvenido" : "Nueva cuenta")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .cancellationAction) {
                    Button("Cerrar") { dismiss() }
                }
            }
        }
    }

    private func submit() async {
        errorMsg = nil
        isBusy = true
        defer { isBusy = false }
        do {
            if mode == 0 {
                try await store.login(email: email, password: password)
            } else {
                try await store.register(name: name, email: email, phone: phone, password: password)
            }
            dismiss()
        } catch {
            errorMsg = error.localizedDescription
        }
    }
}
