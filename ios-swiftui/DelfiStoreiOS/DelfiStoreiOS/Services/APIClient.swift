import Foundation

enum APIError: LocalizedError {
    case invalidURL
    case serverMessage(String)
    case unauthorized
    case decodingFailed

    var errorDescription: String? {
        switch self {
        case .invalidURL:
            return "Dirección del servidor inválida."
        case .serverMessage(let msg):
            return msg
        case .unauthorized:
            return "Tu sesión expiró. Inicia sesión nuevamente."
        case .decodingFailed:
            return "No se pudo interpretar la respuesta del servidor."
        }
    }
}

final class APIClient {
    static let shared = APIClient()
    let baseURLString = "https://delfi-store-nine.vercel.app"

    private let decoder = JSONDecoder()

    private init() {}

    func request<T: Decodable>(
        _ path: String,
        method: String = "GET",
        token: String? = nil,
        body: [String: Any]? = nil
    ) async throws -> T {
        guard let url = URL(string: "\(baseURLString)\(path)") else {
            throw APIError.invalidURL
        }

        var req = URLRequest(url: url)
        req.httpMethod = method
        req.timeoutInterval = 25
        req.setValue("application/json", forHTTPHeaderField: "Accept")
        if let token, !token.isEmpty {
            req.setValue("Bearer \(token)", forHTTPHeaderField: "Authorization")
        }
        if let body {
            req.setValue("application/json", forHTTPHeaderField: "Content-Type")
            req.httpBody = try JSONSerialization.data(withJSONObject: body)
        }

        let (data, response) = try await URLSession.shared.data(for: req)
        let http = response as? HTTPURLResponse

        if http?.statusCode == 401 {
            if let obj = try? JSONSerialization.jsonObject(with: data) as? [String: Any],
               let msg = obj["message"] as? String {
                throw APIError.serverMessage(msg)
            }
            throw APIError.unauthorized
        }

        if let http, !(200...299).contains(http.statusCode) {
            if let obj = try? JSONSerialization.jsonObject(with: data) as? [String: Any],
               let msg = obj["message"] as? String {
                throw APIError.serverMessage(msg)
            }
            throw APIError.serverMessage("Error del servidor (HTTP \(http.statusCode)).")
        }

        do {
            return try decoder.decode(T.self, from: data)
        } catch {
            throw APIError.decodingFailed
        }
    }
}
