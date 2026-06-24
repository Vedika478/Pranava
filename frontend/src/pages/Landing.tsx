import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Wind, Car, Leaf, BarChart3, Shield, MapPin, Activity } from 'lucide-react';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import PranavaLogo from '@/components/ui/PranavaLogo';
import { LANDING_STATS } from '@/lib/constants';

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1 }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5 } }
};

export default function Landing() {
  const frontGlassFaceClass =
    'absolute inset-0 rounded-3xl border border-[#cfe8dc] bg-gradient-to-br from-[#f7fff9]/96 via-[#ecfaf2]/92 to-[#d9f1e5]/90 p-8 shadow-[0_24px_54px_rgba(26,74,46,0.18)] backdrop-blur-2xl';

  const backGlassFaceClass =
    'absolute inset-0 rounded-3xl border border-[#e9ddb3] bg-gradient-to-br from-[#fff8d9]/96 via-[#f9efc8]/92 to-[#eaf2cb]/90 p-8 shadow-[0_24px_54px_rgba(114,102,44,0.16)] backdrop-blur-2xl';

  const featureCards = [
    {
      title: 'Traffic Intelligence',
      description:
        'Monitor 12 major Delhi intersections with real-time vehicle counts, congestion levels, and wait time estimates using ARAI emission factors.',
      bullets: ['Live intersection monitoring', 'Vehicle type breakdown', 'Peak hour analysis', 'Idling detection'],
      backTitle: 'Traffic Insights in Seconds',
      backText:
        'Understand where congestion builds before it spreads. PRANAVĀ turns raw CCTV streams into clear decisions for city teams and everyday commuters.',
      tone: 'primary' as const,
      Icon: Car,
    },
    {
      title: 'Hyperlocal AQI',
      description:
        'Estimate street-level air quality by fusing real OpenAQ data with traffic-estimated emissions from ARAI factors.',
      bullets: ['Real OpenAQ integration', 'Traffic-based estimation', 'WHO guideline comparisons', '24-hour trends'],
      backTitle: 'Street-Level Air Clarity',
      backText:
        'Move beyond citywide averages. Compare neighborhood exposure, track fast changes, and surface hotspots where action matters most.',
      tone: 'tertiary' as const,
      Icon: Wind,
    },
    {
      title: 'Carbon Accountability',
      description:
        'Scope 3 Category 7 calculator for enterprises. Generate SEBI BRSR-compliant PDF reports for employee commute emissions.',
      bullets: ['GHG Protocol methodology', 'Multi-mode commute calc', 'Benchmark comparisons', 'PDF report generation'],
      backTitle: 'Boardroom-Ready Reporting',
      backText:
        'Convert commute data into defensible ESG reporting with transparent assumptions and export-ready documentation for audits and disclosures.',
      tone: 'secondary' as const,
      Icon: Leaf,
    },
  ];

  const partnerLogos = [
    {
      name: 'PARIVESH',
      src: 'https://parivesh.nic.in/assests/img/logo-new.svg',
      href: 'https://parivesh.nic.in',
    },
    {
      name: 'Quality Council of India',
      src: 'https://parivesh.nic.in/assests/img/qci.png',
      href: 'https://www.qcin.org',
    },
    {
      name: 'National Single Window System',
      src: 'https://parivesh.nic.in/assests/img/nsws.png',
      href: 'https://www.nsws.gov.in',
    },
    {
      name: 'PM Gati Shakti',
      src: 'https://parivesh.nic.in/assests/img/gatishakti.png',
      href: 'https://www.gatishakti.gov.in',
    },
    {
      name: 'PFMS',
      src: 'https://parivesh.nic.in/assests/img/pfms.png',
      href: 'https://pfms.nic.in',
    },
    {
      name: 'Ministry of Corporate Affairs',
      src: 'https://parivesh.nic.in/assests/img/ministryofcorporateaffairs.svg',
      href: 'https://www.mca.gov.in',
    },
  ];

  return (
    <div className="min-h-screen bg-surface">
      {/* Trust Ribbon */}
      <div className="fixed top-0 z-50 w-full border-b border-white/20 bg-gradient-to-r from-[#1d7a3c] via-[#1d7a5e] to-[#1f5b97] text-white">
        <div className="mx-auto flex h-9 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <p className="text-[13px] font-medium tracking-[0.02em] text-white/95">
            Built for Indian urban governance and ESG accountability workflows
          </p>
          <div className="hidden items-center gap-2 md:flex">
            <span className="rounded-full border border-white/30 bg-white/10 px-3 py-1 text-[12px] font-semibold uppercase tracking-[0.08em]">
              MoEFCC-aligned
            </span>
            <span className="rounded-full border border-white/30 bg-white/10 px-3 py-1 text-[12px] font-semibold uppercase tracking-[0.08em]">
              BRSR-ready
            </span>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="fixed top-9 w-full z-40 bg-white/90 backdrop-blur-glass shadow-ambient">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Link to="/" className="flex items-center">
              <PranavaLogo className="h-10 w-auto" />
            </Link>

            <div className="flex items-center gap-3">
              <Link to="/login">
                <Button variant="ghost">Sign In</Button>
              </Link>
              <Link to="/login?tab=register">
                <Button>Get Started</Button>
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-40 pb-20 px-4 sm:px-6 lg:px-8 relative overflow-hidden bg-gradient-to-br from-[#f2fcf5] to-[#d6f0dd] border-b border-[#c8e2d0]">
        {/* Background Banner Decoration */}
        <div className="absolute inset-0 z-0 pointer-events-none">
          <div className="absolute top-0 right-0 -translate-y-12 translate-x-1/3 w-[800px] h-[800px] rounded-full bg-primary/10 blur-[120px]"></div>
          <div className="absolute bottom-0 left-0 translate-y-1/3 -translate-x-1/3 w-[600px] h-[600px] rounded-full bg-tertiary/10 blur-[100px]"></div>
          
          <svg className="absolute inset-0 w-full h-full opacity-[0.05]" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#6bb315" strokeWidth="1"/>
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#grid)" />
          </svg>
        </div>

        <div className="max-w-7xl mx-auto relative z-10">
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="text-center mb-16"
          >
            <motion.div variants={itemVariants} className="inline-flex items-center gap-2 px-4 py-2 bg-[#88c928]/20 backdrop-blur-sm rounded-full mb-6 border border-[#88c928]/30">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
              </span>
              <span className="text-label-md text-[#1b3a57] font-semibold">Live Delhi Data Available</span>
            </motion.div>

            <motion.h1 variants={itemVariants} className="font-display font-extrabold text-display-lg text-[#0c2a13] mb-6">
              Urban Intelligence for
              <span className="text-primary"> Indian Cities</span>
            </motion.h1>

            <motion.p variants={itemVariants} className="text-body-lg text-[#324f42] max-w-2xl mx-auto mb-8 font-medium">
              Real-time traffic monitoring, hyperlocal air quality estimation, and corporate carbon accountability.
              Using existing CCTV infrastructure + AI to build smarter, cleaner cities.
            </motion.p>

            <motion.div variants={itemVariants} className="flex flex-wrap justify-center gap-4">
              <Link to="/login?role=citizen">
                <Button size="lg" rightIcon={<ArrowRight className="w-5 h-5" />}>
                  Citizen Mode
                </Button>
              </Link>
              <Link to="/login?role=enterprise">
                <Button variant="secondary" size="lg" rightIcon={<Shield className="w-5 h-5" />}>
                  Expert Mode
                </Button>
              </Link>
            </motion.div>
          </motion.div>

          {/* Stats Bar */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.6 }}
            className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-20"
          >
            {LANDING_STATS.map((stat, index) => (
              <Card key={index} variant="elevated" className="text-center p-6">
                <div className="flex items-baseline justify-center gap-1 mb-1">
                  <span className="text-display-md font-display font-bold text-primary">{stat.prefix}</span>
                  <span className="text-display-md font-display font-bold text-on-surface">{stat.value.toLocaleString('en-IN')}</span>
                  <span className="text-headline-sm font-display font-bold text-primary">{stat.suffix}</span>
                </div>
                <p className="text-body-sm text-on-surface-variant">{stat.label}</p>
              </Card>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Moving Tape (Marquee) - Placed below hero banner */}
      <div className="w-full bg-primary overflow-hidden py-3 shadow-md border-t border-b border-primary-light/30 group">
        <div className="flex w-max animate-[marquee_30s_linear_infinite] group-hover:[animation-play-state:paused]">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="flex whitespace-nowrap text-label-lg sm:text-body-md font-medium text-white/90" aria-hidden={i > 1}>
              <span className="mx-8 flex items-center gap-3">
                <span className="w-2.5 h-2.5 rounded-full bg-white animate-pulse shadow-[0_0_8px_rgba(255,255,255,0.8)]"></span> Live Air Quality Updates
              </span>
              <span className="mx-8 flex items-center gap-3">
                <span className="w-2.5 h-2.5 rounded-full bg-white animate-pulse shadow-[0_0_8px_rgba(255,255,255,0.8)]"></span> Monitoring 12 Major Intersections
              </span>
              <span className="mx-8 flex items-center gap-3">
                <span className="w-2.5 h-2.5 rounded-full bg-white animate-pulse shadow-[0_0_8px_rgba(255,255,255,0.8)]"></span> SEBI BRSR Format Reporting
              </span>
              <span className="mx-8 flex items-center gap-3">
                <span className="w-2.5 h-2.5 rounded-full bg-white animate-pulse shadow-[0_0_8px_rgba(255,255,255,0.8)]"></span> Real-time Environmental Intelligence
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Features Section */}
      <section className="relative overflow-hidden py-20 bg-gradient-to-br from-[#edf8f2] via-[#e1f1e8] to-[#ebf5ef]">
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute -top-24 -left-24 h-72 w-72 rounded-full bg-white/35 blur-3xl" />
          <div className="absolute -bottom-28 -right-20 h-80 w-80 rounded-full bg-primary/10 blur-3xl" />
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="font-display font-bold text-headline-lg text-on-surface mb-4">
              Closing the Urban Data Loop
            </h2>
            <p className="text-body-lg text-on-surface-variant max-w-2xl mx-auto">
              PRANAVĀ connects traffic intelligence, air quality estimation, and carbon accountability like no other platform.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {featureCards.map((card, index) => {
              const toneMap = {
                primary: {
                  iconBg: 'bg-primary-container/70',
                  iconText: 'text-primary',
                  dot: 'bg-primary',
                  glow: 'from-[#6bb315]/22',
                },
                tertiary: {
                  iconBg: 'bg-tertiary-container/75',
                  iconText: 'text-tertiary',
                  dot: 'bg-tertiary',
                  glow: 'from-[#c4941c]/22',
                },
                secondary: {
                  iconBg: 'bg-secondary-container/75',
                  iconText: 'text-secondary',
                  dot: 'bg-secondary',
                  glow: 'from-[#4d626c]/22',
                },
              } as const;

              const tone = toneMap[card.tone];

              return (
                <div key={card.title} className="group [perspective:1600px]">
                  <div className="relative min-h-[500px] [transform-style:preserve-3d] transition-transform duration-700 md:group-hover:[transform:rotateY(180deg)] md:group-focus-within:[transform:rotateY(180deg)]">
                    <Card
                      variant="elevated"
                      padding="none"
                      className={`${frontGlassFaceClass} [backface-visibility:hidden]`}
                    >
                      <div className={`absolute inset-0 rounded-3xl bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.5),transparent_58%)]`} />
                      <div className={`absolute -right-12 -bottom-16 h-44 w-44 rounded-full bg-gradient-to-tr ${tone.glow} to-transparent blur-2xl`} />
                      <motion.div
                        aria-hidden
                        className="pointer-events-none absolute inset-y-0 left-[-45%] w-[36%] bg-gradient-to-r from-transparent via-white/45 to-transparent"
                        animate={{ x: ['0%', '360%'] }}
                        transition={{ duration: 3.6, ease: 'linear', repeat: Infinity, repeatDelay: 1.2 + index * 0.2 }}
                      />

                      <div className={`relative z-10 w-12 h-12 rounded-xl ${tone.iconBg} border border-white/60 flex items-center justify-center mb-6`}>
                        <card.Icon className={`w-6 h-6 ${tone.iconText}`} />
                      </div>
                      <h3 className="relative z-10 font-display font-bold text-title-lg text-[#12271f] mb-3">
                        {card.title}
                      </h3>
                      <p className="relative z-10 text-body-md text-[#294238] mb-4">
                        {card.description}
                      </p>
                      <ul className="relative z-10 space-y-2">
                        {card.bullets.map((item) => (
                          <li key={item} className="flex items-center gap-2 text-body-sm text-[#2f473e]">
                            <div className={`w-1.5 h-1.5 rounded-full ${tone.dot}`} />
                            {item}
                          </li>
                        ))}
                      </ul>
                      <p className="relative z-10 mt-6 text-label-sm font-semibold uppercase tracking-[0.14em] text-[#1a4a2e]/60">
                        Hover to flip
                      </p>
                    </Card>

                    <Card
                      variant="elevated"
                      padding="none"
                      className={`${backGlassFaceClass} [transform:rotateY(180deg)] [backface-visibility:hidden]`}
                    >
                      <div className="absolute inset-0 rounded-3xl bg-gradient-to-br from-[#fff7cf]/72 via-[#eff6d6]/52 to-[#e7f2cc]/56" />
                      <div className="absolute inset-0 rounded-3xl bg-[radial-gradient(circle_at_top_left,rgba(255,255,255,0.62),transparent_58%)]" />

                      <div className="relative z-10 flex h-full flex-col">
                        <div className={`w-12 h-12 rounded-xl ${tone.iconBg} border border-[#1a4a2e]/10 flex items-center justify-center mb-6`}>
                          <card.Icon className={`w-6 h-6 ${tone.iconText}`} />
                        </div>
                        <h3 className="font-display font-bold text-title-lg text-[#23422f] mb-3">{card.backTitle}</h3>
                        <p className="text-body-md leading-relaxed text-[#2d4b3d]">{card.backText}</p>
                        <div className="mt-auto pt-8">
                          <div className="rounded-2xl border border-[#1a4a2e]/15 bg-white/45 px-4 py-3 text-body-sm text-[#244638] backdrop-blur-md">
                            Designed for fast decisions, not dense dashboards.
                          </div>
                        </div>
                      </div>
                    </Card>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="font-display font-bold text-headline-lg text-on-surface mb-4">
              Zero New Hardware Required
            </h2>
            <p className="text-body-lg text-on-surface-variant max-w-2xl mx-auto">
              PRANAVĀ leverages existing infrastructure - 13+ lakh CCTV cameras already deployed across Delhi NCR.
            </p>
          </div>

          <div className="grid md:grid-cols-4 gap-8">
            {[
              { icon: MapPin, title: 'CCTV Feeds', desc: 'Existing camera infrastructure already in place' },
              { icon: Activity, title: 'AI Analysis', desc: 'Vehicle counting and classification' },
              { icon: Wind, title: 'Emission Model', desc: 'ARAI factors for pollution estimation' },
              { icon: BarChart3, title: 'Live Dashboard', desc: 'Real-time insights for decision makers' },
            ].map((step, index) => (
              <div key={index} className="text-center">
                <div className="w-16 h-16 rounded-full bg-primary-container flex items-center justify-center mx-auto mb-4 relative">
                  <step.icon className="w-7 h-7 text-primary" />
                  <span className="absolute -top-2 -right-2 w-6 h-6 bg-primary text-on-primary rounded-full flex items-center justify-center text-label-sm font-bold">
                    {index + 1}
                  </span>
                </div>
                <h3 className="font-display font-bold text-title-md text-on-surface mb-2">{step.title}</h3>
                <p className="text-body-sm text-on-surface-variant">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 bg-gradient-to-br from-[#f2fcf5] via-[#e8f6e9] to-[#ffffff] relative overflow-hidden border-t border-[#c8e2d0]">
        <div className="absolute inset-0 z-0 opacity-10">
          <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <pattern id="ctaGrid" width="60" height="60" patternUnits="userSpaceOnUse">
                <circle cx="2" cy="2" r="1.5" fill="#6bb315" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#ctaGrid)" />
          </svg>
        </div>
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          <h2 className="font-display font-bold text-headline-lg text-[#0c2a13] mb-4">
            Ready to Build Smarter Cities?
          </h2>
          <p className="text-body-lg text-[#1b3a57] mb-8">
            Join the movement towards data-driven urban planning and environmental accountability.
          </p>
          <div className="flex flex-wrap justify-center gap-6">
            <Link to="/login">
              <Button size="lg" className="shadow-lg shadow-primary/20">
                Get Started Free
              </Button>
            </Link>
            <Link to="/login?role=enterprise">
              <Button variant="outline" size="lg" className="border-primary/30 text-primary hover:bg-primary/5">
                Enterprise Demo
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Institutional Partners */}
      <section className="relative overflow-hidden border-t border-[#c8e2d0] bg-gradient-to-br from-[#e8f4ea] via-[#deeee3] to-[#e4f0e8] py-12">
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute -top-16 left-12 h-40 w-40 rounded-full bg-white/40 blur-3xl" />
          <div className="absolute -bottom-20 right-12 h-52 w-52 rounded-full bg-primary/10 blur-3xl" />
        </div>
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-8 text-center">
            <h3 className="font-display font-bold text-title-lg text-[#163625]">Institutional Partners</h3>
            <p className="mt-2 text-body-sm text-[#355447]">In collaboration with national programs and government platforms</p>
          </div>

          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
            {partnerLogos.map((logo) => (
              <a
                key={logo.name}
                href={logo.href}
                target="_blank"
                rel="noreferrer"
                className="group rounded-2xl border border-white/70 bg-white/60 p-4 backdrop-blur-xl shadow-[0_8px_24px_rgba(22,54,37,0.08)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-white/75"
                aria-label={logo.name}
              >
                <div className="flex h-16 items-center justify-center">
                  <img
                    src={logo.src}
                    alt={logo.name}
                    loading="lazy"
                    className="max-h-14 w-auto object-contain transition-transform duration-300 group-hover:scale-105"
                  />
                </div>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-16 bg-[#eef6ec] border-t border-[#c8e2d0] relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
            
            {/* Column 1 */}
            <div>
              <h4 className="font-display font-bold text-title-md text-[#0c2a13] mb-6">Company</h4>
              <ul className="space-y-3">
                <li><Link to="#" className="text-body-sm text-[#324f42] hover:text-primary transition-colors">About PRANAVĀ</Link></li>
                <li><Link to="#" className="text-body-sm text-[#324f42] hover:text-primary transition-colors">Our Mission</Link></li>
                <li><Link to="#" className="text-body-sm text-[#324f42] hover:text-primary transition-colors">ESG Reporting</Link></li>
                <li><Link to="#" className="text-body-sm text-[#324f42] hover:text-primary transition-colors">Careers</Link></li>
              </ul>
            </div>

            {/* Column 2 */}
            <div>
              <h4 className="font-display font-bold text-title-md text-[#0c2a13] mb-6">Resources</h4>
              <ul className="space-y-3">
                <li><Link to="#" className="text-body-sm text-[#324f42] hover:text-primary transition-colors">API Documentation</Link></li>
                <li><Link to="#" className="text-body-sm text-[#324f42] hover:text-primary transition-colors">Data Privacy</Link></li>
                <li><Link to="#" className="text-body-sm text-[#324f42] hover:text-primary transition-colors">Help Center</Link></li>
                <li><Link to="#" className="text-body-sm text-[#324f42] hover:text-primary transition-colors">Contact Support</Link></li>
              </ul>
            </div>

            {/* Column 3 & 4 */}
            <div className="md:col-span-2">
              <h4 className="font-display font-bold text-title-md text-[#0c2a13] mb-6">Join the Initiative</h4>
              <p className="text-body-sm text-[#324f42] max-w-sm mb-6">
                Be part of the movement towards data-driven environmental accountability in Indian cities.
              </p>
              
              <div className="flex items-center gap-4">
                <Link to="/login">
                  <Button size="md">Start Monitoring</Button>
                </Link>
              </div>
            </div>
          </div>
          
          <div className="pt-8 border-t border-[#c8e2d0] flex flex-col md:flex-row justify-between items-center gap-4 text-center">
            <div className="flex items-center gap-2">
              <PranavaLogo className="w-6 h-6 text-primary" />
              <span className="font-display font-bold text-label-sm text-[#0c2a13] tracking-wider">PRANAVĀ</span>
            </div>
            <p className="text-label-sm text-[#324f42]">
              © {new Date().getFullYear()} PRANAVĀ. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
