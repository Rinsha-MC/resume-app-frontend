import Link from 'next/link';
import styles from './page.module.css';

export default function Home() {
  return (
    <div className={`${styles.home} animate-fade`}>
      {/* Hero Section */}
      <section className={styles.hero}>
        <div className="container">
          <div className={styles.heroLayout}>
            <div className={styles.heroText}>
              <div className="badge bg-accent color-primary mb-16">Intelligence-Driven Career Hub</div>
              <h1 className={styles.gradientText}>Elevate Your Professional Journey</h1>
              <p className={styles.heroDesc}>
                ResuMate is more than a job portal. It's a skill-centric ecosystem connecting visionaries with world-class opportunities.
                Match, apply, and thrive with AI-enhanced clarity.
              </p>
              <div className={styles.heroActions}>
                <Link href="/jobs" className="btn btn-primary btn-lg shine">
                  Explore Opportunities 🚀
                </Link>
                <Link href="/login" className="btn btn-outline btn-lg">
                  Join the Network
                </Link>
              </div>
            </div>
            <div className={styles.heroVisual}>
              <div className={styles.floatingCard}>
                <div className={styles.cardHeader}>
                  <div className={styles.dot} />
                  <div className={styles.dot} />
                  <div className={styles.dot} />
                </div>
                <div className={styles.cardContent}>
                  <div className={styles.skeletonTitle} />
                  <div className={styles.skeletonLine} />
                  <div className={styles.skeletonLine} />
                  <div className={styles.skillCloudSmall}>
                    <span className={styles.tag}>React</span>
                    <span className={styles.tag}>AI</span>
                    <span className={styles.tag}>Design</span>
                  </div>
                  <div className={styles.matchIndicator}>98% Match</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Value Propositions */}
      <section className="section bg-accent">
        <div className="container">
          <div className={styles.valueGrid}>
            <div className="card glass">
              <span className={styles.icon}>🎯</span>
              <h3>For Job Seekers</h3>
              <p>Upload your resume once, let our AI extract your professional DNA, and match you with roles that truly fit your expertise.</p>
              <Link href="/dashboard" className="link-primary">Maximize your profile →</Link>
            </div>
            <div className="card glass">
              <span className={styles.icon}>🏢</span>
              <h3>For HR Leaders</h3>
              <p>Stop filtering resumes manually. Our priority-ranking system surfaces top talent based on real skill alignment and compatibility.</p>
              <Link href="/hr/dashboard" className="link-primary">Optimize hiring →</Link>
            </div>
            <div className="card glass">
              <span className={styles.icon}>🚀</span>
              <h3>Global Scale</h3>
              <p>Join thousands of professionals and top-tier companies already using ResuMate to build the future of work.</p>
              <Link href="/login" className="link-primary">Start scaling →</Link>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Section */}
      <section className="section">
        <div className="container">
          <div className={styles.sectionHeader}>
            <h2>Premier Opportunities</h2>
            <Link href="/jobs" className="link-muted">View all openings</Link>
          </div>
          <div className={styles.jobPreviewGrid}>
            {[
              { title: 'Full Stack Engineer', company: 'NextScale', location: 'Remote', match: '95%' },
              { title: 'Product Designer', company: 'CreativeFlow', location: 'New York', match: '89%' },
              { title: 'Backend Architect', company: 'DataSphere', location: 'London', match: '92%' }
            ].map((job, i) => (
              <div key={i} className="card glass hover-up">
                <div className={styles.previewHeader}>
                  <div className={styles.miniLogo}>{job.company[0]}</div>
                  <div>
                    <h4>{job.title}</h4>
                    <p>{job.company} • {job.location}</p>
                  </div>
                </div>
                <div className={styles.previewFooter}>
                  <span className="badge bg-success">{job.match} Skill Match</span>
                  <Link href="/jobs" className="btn btn-outline btn-sm">Details</Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
