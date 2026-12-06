import { Link, createFileRoute } from '@tanstack/react-router'
import { SiteHeader } from '#/components/SiteHeader'

export const Route = createFileRoute('/')({ component: HomePage })

const services = [
  {
    title: 'TARI',
    description: 'Comunichiamo il decesso al Comune e gestiamo la cessazione o la voltura della tassa sui rifiuti.',
  },
  {
    title: 'Utenze luce e gas',
    description: 'Contattiamo i fornitori per volturare o disdire i contratti intestati alla persona scomparsa.',
  },
  {
    title: 'Un unico punto di contatto',
    description: 'Segui lo stato di ogni pratica dalla tua area riservata, senza code agli sportelli.',
  },
]

const howItWorksSteps = [
  { title: 'Crea il tuo account', description: 'Bastano pochi secondi: nome, email e una password.' },
  { title: 'Inserisci i dati del defunto', description: 'Nome, data del decesso e Comune: il minimo indispensabile.' },
  { title: 'Compila le pratiche', description: 'Ci fornisci le informazioni richieste, al resto pensiamo noi.' },
]

function HomePage() {
  return (
    <>
      <SiteHeader />
      <main>
        <section className="hero">
          <div className="container hero-inner">
            <p className="eyebrow">Pratiche dopo un lutto</p>
            <h1>
              Alla burocrazia pensiamo noi.
              <br />
              <span className="accent">Tu pensa a ciò che conta.</span>
            </h1>
            <p className="lead">
              Memoriae accompagna le famiglie nelle pratiche da sbrigare dopo la scomparsa di una
              persona cara, con discrezione e senza moduli complicati.
            </p>
            <div className="hero-actions">
              <Link to="/register" className="button button-primary button-large">
                Inizia ora
              </Link>
              <Link to="/login" className="button button-ghost button-large">
                Ho già un account
              </Link>
            </div>
          </div>
        </section>

        <section className="section" aria-labelledby="services-title">
          <div className="container">
            <h2 id="services-title">Di cosa ci occupiamo</h2>
            <div className="grid-3">
              {services.map((service) => (
                <article key={service.title} className="card">
                  <h3>{service.title}</h3>
                  <p>{service.description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="section section-soft" aria-labelledby="steps-title">
          <div className="container">
            <h2 id="steps-title">Come funziona</h2>
            <ol className="grid-3 how-steps">
              {howItWorksSteps.map((step, stepIndex) => (
                <li key={step.title} className="how-step">
                  <span className="how-step-number" aria-hidden="true">
                    {stepIndex + 1}
                  </span>
                  <h3>{step.title}</h3>
                  <p>{step.description}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="section cta">
          <div className="container cta-inner">
            <h2>Siamo al tuo fianco, un passo alla volta.</h2>
            <Link to="/register" className="button button-primary button-large">
              Crea il tuo account
            </Link>
          </div>
        </section>
      </main>
      <footer className="site-footer">
        <div className="container">© {new Date().getFullYear()} Memoriae. Tutti i diritti riservati.</div>
      </footer>
    </>
  )
}
