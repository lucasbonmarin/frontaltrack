import Link from 'next/link'
import { CheckCircle, Clock, FileDown, Shield, TrendingUp, Users } from 'lucide-react'

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Navigation */}
      <nav className="border-b border-gray-100 bg-white/80 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
              <span className="text-white text-sm font-bold">FT</span>
            </div>
            <span className="font-bold text-gray-900">FrontalTrack</span>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/login" className="text-gray-600 hover:text-gray-900 text-sm">
              Connexion
            </Link>
            <Link
              href="/register"
              className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
            >
              Essai gratuit
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="max-w-6xl mx-auto px-4 pt-20 pb-16 text-center">
        <div className="inline-flex items-center gap-2 bg-blue-50 text-blue-700 px-3 py-1 rounded-full text-sm font-medium mb-6">
          <Shield className="w-4 h-4" />
          Conforme à la CDI Franco-Suisse 2026
        </div>
        <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6 leading-tight">
          Suivez les jours de télétravail<br />
          <span className="text-blue-600">de vos frontaliers français</span>
        </h1>
        <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
          Depuis le 1er janvier 2026, vous devez déclarer à l&apos;AFC le taux de télétravail
          de chaque employé domicilié en France. FrontalTrack automatise ce suivi.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            href="/register"
            className="bg-blue-600 text-white px-8 py-4 rounded-xl text-lg font-semibold hover:bg-blue-700 transition-colors shadow-lg shadow-blue-200"
          >
            Démarrer gratuitement →
          </Link>
          <Link
            href="#how-it-works"
            className="border border-gray-300 text-gray-700 px-8 py-4 rounded-xl text-lg font-semibold hover:bg-gray-50 transition-colors"
          >
            Comment ça marche
          </Link>
        </div>
        <p className="mt-4 text-sm text-gray-500">
          Première déclaration AFC : janvier 2027 pour les données 2026 — commencez le suivi maintenant
        </p>
      </section>

      {/* Key Stats */}
      <section className="bg-gray-50 py-12">
        <div className="max-w-6xl mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {[
              { value: '200k+', label: 'frontaliers français en Suisse' },
              { value: '40%', label: 'seuil maximal de télétravail' },
              { value: '10', label: 'jours de missions hors CH max' },
              { value: 'Jan 2027', label: 'première déclaration AFC' },
            ].map((stat) => (
              <div key={stat.label} className="text-center">
                <div className="text-3xl font-bold text-blue-600 mb-1">{stat.value}</div>
                <div className="text-sm text-gray-600">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* The Problem */}
      <section className="max-w-6xl mx-auto px-4 py-20">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          <div>
            <h2 className="text-3xl font-bold text-gray-900 mb-6">
              Une obligation légale que personne<br />ne gère encore vraiment
            </h2>
            <div className="space-y-4">
              {[
                'Beaucoup d&apos;entreprises utilisent encore Excel ou rien du tout',
                'Risque de dépassement du seuil 40% sans alerte préventive',
                'Le rapport AFC demande des données par employé — impossible à produire manuellement',
                'Les employés ne savent pas où ils en sont dans leur compteur',
              ].map((text) => (
                <div key={text} className="flex items-start gap-3">
                  <div className="w-5 h-5 rounded-full bg-red-100 flex items-center justify-center mt-0.5 shrink-0">
                    <span className="text-red-600 text-xs">✕</span>
                  </div>
                  <p className="text-gray-600" dangerouslySetInnerHTML={{ __html: text }} />
                </div>
              ))}
            </div>
          </div>
          <div className="bg-blue-50 rounded-2xl p-8">
            <h3 className="font-semibold text-blue-900 mb-4">Ce que dit la loi</h3>
            <blockquote className="border-l-4 border-blue-400 pl-4 text-blue-800 text-sm leading-relaxed italic">
              &ldquo;L&apos;employeur doit suivre les jours de télétravail et de missions temporaires
              effectués par chacun de ses employés domiciliés en France pour pouvoir calculer
              le taux de télétravail à transmettre à l&apos;AFC au début de l&apos;année N
              pour l&apos;année fiscale N–1.&rdquo;
            </blockquote>
            <p className="text-sm text-blue-600 mt-3 font-medium">— Canton de Genève (ge.ch), 2026</p>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="bg-gray-50 py-20">
        <div className="max-w-6xl mx-auto px-4">
          <h2 className="text-3xl font-bold text-gray-900 text-center mb-12">
            Simple pour les RH, simple pour les employés
          </h2>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                icon: Users,
                step: '1',
                title: 'Invitez vos frontaliers',
                desc: 'Créez votre compte entreprise, ajoutez vos employés frontaliers français. Ils reçoivent un lien d\'invitation.',
              },
              {
                icon: CheckCircle,
                step: '2',
                title: 'Pointage quotidien en 1 clic',
                desc: 'Chaque matin, chaque frontalier indique en 10 secondes où il travaille : France ou Suisse.',
              },
              {
                icon: FileDown,
                step: '3',
                title: 'Export AFC en janvier',
                desc: 'En janvier 2027, téléchargez le rapport CSV conforme AFC avec les taux de chaque employé.',
              },
            ].map(({ icon: Icon, step, title, desc }) => (
              <div key={step} className="bg-white rounded-2xl p-8 shadow-sm">
                <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center mb-4">
                  <Icon className="w-6 h-6 text-blue-600" />
                </div>
                <div className="text-blue-600 font-bold text-sm mb-2">Étape {step}</div>
                <h3 className="font-bold text-gray-900 mb-2">{title}</h3>
                <p className="text-gray-600 text-sm">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="max-w-6xl mx-auto px-4 py-20">
        <h2 className="text-3xl font-bold text-gray-900 text-center mb-12">
          Tout ce qu&apos;il faut pour rester conforme
        </h2>
        <div className="grid md:grid-cols-2 gap-6">
          {[
            {
              icon: TrendingUp,
              title: 'Alertes proactives',
              desc: 'Soyez alerté avant que vos frontaliers atteignent le seuil de 30%, puis 38%, puis 40%. Évitez les surprises en fin d\'année.',
            },
            {
              icon: Clock,
              title: 'Pointage rapide',
              desc: 'Interface mobile-friendly. En 10 secondes, vos employés marquent "Télétravail", "Bureau" ou "Mission". Fini le suivi manuel.',
            },
            {
              icon: FileDown,
              title: 'Export AFC-compatible',
              desc: 'Rapport CSV prêt à soumettre à l\'AFC : nom, prénom, jours télétravail, jours missions, taux final, statut.',
            },
            {
              icon: Shield,
              title: 'Règles 2026 intégrées',
              desc: 'Calcul automatique selon la CDI amendée : seuil 40%, max 10 jours de missions comptés, gestion des cas particuliers.',
            },
          ].map(({ icon: Icon, title, desc }) => (
            <div key={title} className="flex gap-4 p-6 rounded-xl border border-gray-100 hover:border-blue-200 transition-colors">
              <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center shrink-0">
                <Icon className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 mb-1">{title}</h3>
                <p className="text-gray-600 text-sm">{desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Pricing */}
      <section className="bg-blue-600 py-20">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold text-white mb-4">Tarif simple</h2>
          <p className="text-blue-100 mb-10 text-lg">
            Pas de frais cachés. Un abonnement par entreprise, illimité en employés.
          </p>
          <div className="grid md:grid-cols-2 gap-6 max-w-2xl mx-auto">
            <div className="bg-white rounded-2xl p-8">
              <div className="text-gray-500 text-sm mb-2">Startup / PME</div>
              <div className="text-4xl font-bold text-gray-900 mb-1">CHF 39</div>
              <div className="text-gray-500 text-sm mb-6">/mois • jusqu&apos;à 25 frontaliers</div>
              <ul className="text-sm text-gray-600 space-y-2 mb-6">
                {['Pointage illimité', 'Dashboard RH', 'Alertes automatiques', 'Export AFC annuel'].map(f => (
                  <li key={f} className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-green-500" />
                    {f}
                  </li>
                ))}
              </ul>
              <Link href="/register?plan=starter" className="block w-full text-center bg-blue-600 text-white py-3 rounded-xl font-semibold hover:bg-blue-700 transition-colors">
                Commencer
              </Link>
            </div>
            <div className="bg-white rounded-2xl p-8 ring-2 ring-yellow-400">
              <div className="text-yellow-600 text-sm mb-2 font-medium">Grande entreprise</div>
              <div className="text-4xl font-bold text-gray-900 mb-1">CHF 99</div>
              <div className="text-gray-500 text-sm mb-6">/mois • frontaliers illimités</div>
              <ul className="text-sm text-gray-600 space-y-2 mb-6">
                {['Tout du plan Starter', 'Rapports multi-cantons', 'Intégration SIRH', 'Support prioritaire'].map(f => (
                  <li key={f} className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-green-500" />
                    {f}
                  </li>
                ))}
              </ul>
              <Link href="/register?plan=business" className="block w-full text-center bg-yellow-500 text-white py-3 rounded-xl font-semibold hover:bg-yellow-600 transition-colors">
                Commencer
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="max-w-3xl mx-auto px-4 py-20">
        <h2 className="text-3xl font-bold text-gray-900 text-center mb-10">Questions fréquentes</h2>
        <div className="space-y-6">
          {[
            {
              q: 'Depuis quand cette obligation est-elle en vigueur ?',
              a: 'Depuis le 1er janvier 2026. France et Suisse ont ratifié l\'avenant à la CDI franco-suisse. La première déclaration à l\'AFC aura lieu en janvier 2027 pour les données de l\'année 2026.',
            },
            {
              q: 'Tous mes employés frontaliers sont-ils concernés ?',
              a: 'Oui, tous les employés domiciliés en France (frontaliers) qui font du télétravail ou des missions temporaires hors Suisse sont concernés, qu\'ils soient à temps plein ou partiel.',
            },
            {
              q: 'Que se passe-t-il si le seuil de 40% est dépassé ?',
              a: 'Les jours au-delà de 40% sont imposés en France, pas en Suisse. Cela change la fiscalité de l\'employé et peut avoir des conséquences sur ses charges sociales. FrontalTrack vous alerte avant d\'atteindre ce seuil.',
            },
            {
              q: 'Qu\'est-ce que les "10 jours de missions" ?',
              a: 'Un employé peut effectuer jusqu\'à 10 jours de missions temporaires en France (ou dans un pays tiers) par an, et ces jours sont comptés dans le seuil de 40% (pas en plus). Au-delà de 10 jours, les jours supplémentaires de missions sont imposés en France.',
            },
          ].map(({ q, a }) => (
            <div key={q} className="border border-gray-200 rounded-xl p-6">
              <h3 className="font-semibold text-gray-900 mb-2">{q}</h3>
              <p className="text-gray-600 text-sm">{a}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-100 py-10">
        <div className="max-w-6xl mx-auto px-4 flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 bg-blue-600 rounded flex items-center justify-center">
              <span className="text-white text-xs font-bold">FT</span>
            </div>
            <span className="text-sm text-gray-600">FrontalTrack © 2026</span>
          </div>
          <div className="flex gap-6 text-sm text-gray-500">
            <Link href="/legal/mentions" className="hover:text-gray-700">Mentions légales</Link>
            <Link href="/legal/privacy" className="hover:text-gray-700">Confidentialité</Link>
            <a href="mailto:contact@frontaltrack.ch" className="hover:text-gray-700">Contact</a>
          </div>
        </div>
      </footer>
    </div>
  )
}
