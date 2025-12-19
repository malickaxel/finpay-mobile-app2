export default function Page() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-[#1E1E2D] via-[#2A2A3E] to-[#1E1E2D] text-white">
      <div className="container mx-auto px-4 py-16">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="text-center mb-12">
            <div className="inline-block bg-[#FF6B35] rounded-full p-6 mb-6">
              <svg className="w-16 h-16 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z"
                />
              </svg>
            </div>
            <h1 className="text-5xl font-bold mb-4">FinPay Mobile App</h1>
            <p className="text-xl text-gray-300">Application React Native de Gestion Financière</p>
          </div>

          {/* Main Info Card */}
          <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 mb-8 border border-white/20">
            <h2 className="text-2xl font-bold mb-4 text-[#FF6B35]">📱 Projet React Native</h2>
            <p className="text-gray-200 mb-6 leading-relaxed">
              Cette application est construite avec <strong>React Native</strong> et <strong>Expo</strong>. Pour la
              tester, vous devez utiliser un émulateur mobile ou l'application Expo Go sur votre téléphone.
            </p>

            <div className="bg-[#1E1E2D] rounded-lg p-6 mb-6">
              <h3 className="text-lg font-semibold mb-3 text-[#FF6B35]">🚀 Comment lancer l'application</h3>
              <ol className="space-y-3 text-gray-200">
                <li className="flex items-start">
                  <span className="inline-block w-6 h-6 bg-[#FF6B35] rounded-full text-center mr-3 flex-shrink-0">
                    1
                  </span>
                  <span>
                    Installez les dépendances :{" "}
                    <code className="bg-black/30 px-2 py-1 rounded text-sm">npm install</code>
                  </span>
                </li>
                <li className="flex items-start">
                  <span className="inline-block w-6 h-6 bg-[#FF6B35] rounded-full text-center mr-3 flex-shrink-0">
                    2
                  </span>
                  <span>
                    Lancez Expo : <code className="bg-black/30 px-2 py-1 rounded text-sm">npx expo start</code>
                  </span>
                </li>
                <li className="flex items-start">
                  <span className="inline-block w-6 h-6 bg-[#FF6B35] rounded-full text-center mr-3 flex-shrink-0">
                    3
                  </span>
                  <span>
                    Scannez le QR code avec l'app <strong>Expo Go</strong> sur votre téléphone
                  </span>
                </li>
              </ol>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div className="bg-[#1E1E2D] rounded-lg p-4">
                <h4 className="font-semibold mb-2 text-[#FF6B35]">📥 Expo Go iOS</h4>
                <a
                  href="https://apps.apple.com/app/expo-go/id982107779"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-400 hover:text-blue-300 text-sm"
                >
                  Télécharger sur App Store
                </a>
              </div>
              <div className="bg-[#1E1E2D] rounded-lg p-4">
                <h4 className="font-semibold mb-2 text-[#FF6B35]">📥 Expo Go Android</h4>
                <a
                  href="https://play.google.com/store/apps/details?id=host.exp.exponent"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-400 hover:text-blue-300 text-sm"
                >
                  Télécharger sur Play Store
                </a>
              </div>
            </div>
          </div>

          {/* Features */}
          <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 border border-white/20">
            <h2 className="text-2xl font-bold mb-6 text-[#FF6B35]">✨ Fonctionnalités</h2>
            <div className="grid md:grid-cols-2 gap-4">
              <div className="flex items-start space-x-3">
                <span className="text-2xl">🔐</span>
                <div>
                  <h3 className="font-semibold">Authentification OTP</h3>
                  <p className="text-sm text-gray-300">Connexion sécurisée par téléphone</p>
                </div>
              </div>
              <div className="flex items-start space-x-3">
                <span className="text-2xl">🤖</span>
                <div>
                  <h3 className="font-semibold">Assistant IA Fyn</h3>
                  <p className="text-sm text-gray-300">Conseils financiers personnalisés</p>
                </div>
              </div>
              <div className="flex items-start space-x-3">
                <span className="text-2xl">💰</span>
                <div>
                  <h3 className="font-semibold">Mobile Money</h3>
                  <p className="text-sm text-gray-300">Gestion des transactions FCFA</p>
                </div>
              </div>
              <div className="flex items-start space-x-3">
                <span className="text-2xl">📊</span>
                <div>
                  <h3 className="font-semibold">Budget Visuel</h3>
                  <p className="text-sm text-gray-300">Graphiques et suivi des dépenses</p>
                </div>
              </div>
              <div className="flex items-start space-x-3">
                <span className="text-2xl">📈</span>
                <div>
                  <h3 className="font-semibold">Investissement</h3>
                  <p className="text-sm text-gray-300">Bourse, FCP et crypto</p>
                </div>
              </div>
              <div className="flex items-start space-x-3">
                <span className="text-2xl">🏆</span>
                <div>
                  <h3 className="font-semibold">Gamification</h3>
                  <p className="text-sm text-gray-300">Badges et défis d'épargne</p>
                </div>
              </div>
            </div>
          </div>

          {/* Tech Stack */}
          <div className="mt-8 text-center">
            <p className="text-gray-400 text-sm">Construit avec React Native • Expo • TypeScript • React Navigation</p>
          </div>
        </div>
      </div>
    </div>
  )
}
