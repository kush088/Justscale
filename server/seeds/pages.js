const faqs = [
  { question: 'How long does SEO take to show results?', answer: 'It depends on your website, competition and starting point. Some technical fixes are picked up within weeks, while building organic visibility usually takes several months. No one can honestly guarantee a ranking or a date.' },
  { question: 'What is the difference between SEO, AEO and GEO?', answer: 'SEO improves visibility in search results. AEO structures content so it can answer questions directly. GEO helps generative AI tools understand and accurately reference your business. They share the same foundation of useful, crawlable content.' },
  { question: 'Is the initial SEO audit really free?', answer: 'Yes. The initial audit is a free first look at your website with the main opportunities we find. Any further work is quoted separately and only starts if you agree.' },
];
const legal = (parts) => parts.map(([h, p]) => `<h2>${h}</h2><p>${p}</p>`).join('');

export const pages = [
  ['home', 'Home page', {
    hero: { label: 'SEO • AEO • GEO • Digital Growth', headline1: 'Grow Your Business.', headline2: 'Own Your Search Presence.', highlight: 'Grow, Search Presence', description: 'JustScale helps businesses improve their search visibility, attract qualified traffic, and achieve sustainable growth through modern SEO and AI-powered search strategies.', primaryLabel: 'Get a Free SEO Audit', primaryUrl: '/free-seo-audit', secondaryLabel: 'Explore Services', secondaryUrl: '/services' },
    banner: { enabled: false, text: '', url: '' },
    sections: ['services', 'why', 'projects', 'process', 'testimonials', 'faqs', 'blog', 'cta'].map((key) => ({ key, enabled: true })),
    servicesHeading: 'Everything You Need to Scale',
    servicesIntro: 'From technical foundations to AI search readiness, choose what your business needs.',
    why: { heading: 'Beyond Rankings. Focused on Growth.', items: [
      { title: 'Data-Driven Strategies', description: 'Priorities come from your search data and analytics, not guesswork.', icon: 'BarChart3' },
      { title: 'Personalized SEO Plans', description: 'A plan shaped around your business, market and budget.', icon: 'Target' },
      { title: 'AI Search Optimization', description: 'Clear, structured content that answer engines and AI tools can understand.', icon: 'Sparkles' },
      { title: 'Transparent Reporting', description: 'Plain-language updates on what was done and what changed.', icon: 'FileText' },
      { title: 'Sustainable Organic Growth', description: 'Methods that follow search engine guidelines and build over time.', icon: 'TrendingUp' },
      { title: 'Flexible Freelance Services', description: 'Work directly with the person doing the work, project by project or ongoing.', icon: 'Handshake' },
    ] },
    projectsHeading: 'Selected Projects',
    process: { heading: 'Our Process', steps: [
      { title: 'Discover & Audit', description: 'Understand your goals and find what is holding your website back.', icon: 'Search' },
      { title: 'Strategy & Research', description: 'Research keywords, competitors and questions, then set priorities.', icon: 'Lightbulb' },
      { title: 'Optimize & Execute', description: 'Fix technical issues, improve pages and publish useful content.', icon: 'Wrench' },
      { title: 'Track & Scale', description: 'Measure results, report clearly and build on what works.', icon: 'TrendingUp' },
    ] },
    faqs,
  }, {}],
  ['cta', 'Call-to-action block', { heading: 'Ready to Scale Your Online Presence?', description: "Get a free initial SEO audit and discover opportunities to improve your website's search visibility.", buttonLabel: 'Get My Free Audit', buttonUrl: '/free-seo-audit' }, {}],
  ['about', 'About page', {
    heading: 'Meet JustScale',
    description: 'JustScale is an independent digital marketing brand focused on helping businesses grow through modern search strategies. From traditional SEO to AI-powered search optimization, our goal is to turn online visibility into meaningful business growth.',
    intro: '<p>JustScale works with startups, local businesses, e-commerce brands and small to medium-sized companies that want to be found by the right people.</p>',
    mission: 'Make effective, honest search marketing accessible to growing businesses.',
    vision: 'A web where useful businesses are easy to find, whether people search, ask or chat.',
    values: [{ title: 'Honesty', description: 'No guaranteed rankings and no invented numbers.' }, { title: 'Clarity', description: 'You always know what is being done and why.' }, { title: 'Craft', description: 'Careful work on the details that matter.' }, { title: 'Growth', description: 'We judge work by its value to your business.' }],
    skills: ['Technical SEO', 'Content strategy', 'Local SEO', 'Answer engine optimization', 'Generative engine optimization', 'Analytics and reporting'],
    tools: ['Google Search Console', 'Google Analytics 4', 'Google Business Profile', 'PageSpeed Insights', 'Lighthouse', 'Schema Markup Validator'],
    approach: '<p>We begin with an audit, agree on priorities, carry out the work in clear stages and report on what changed.</p>',
  }, {}],
  ['services', 'Services page', { heading: 'Our Services', description: 'Search and digital marketing services for startups, local businesses and growing brands.' }, {}],
  ['projects', 'Projects page', { heading: 'Selected Projects', description: 'Case studies of real work. New projects are added as they are approved for publication.' }, {}],
  ['blog', 'Blog page', { heading: 'Insights on Search and Growth', description: 'Practical guides on SEO, AEO, GEO and digital marketing.' }, {}],
  ['contact', 'Contact page', { heading: "Let's Talk About Your Growth", description: 'Tell us about your business and what you want to achieve.' }, {}],
  ['free-seo-audit', 'Free SEO audit page', { heading: 'Free SEO Audit', description: "Share your website and we'll take a first look at what may be limiting its search visibility.", points: ['Indexing and crawlability check', 'On-page and content observations', 'Speed and mobile usability notes', 'Suggested next priorities'], faqs: [faqs[2]] }, {}],
  ['privacy-policy', 'Privacy policy', { heading: 'Privacy Policy', content: legal([
    ['What we collect', 'When you use our contact or audit forms we collect the details you enter, such as your name, email address, phone number, website and message.'],
    ['How we use it', 'We use these details to reply to you and to prepare the audit or proposal you asked for. We do not sell your personal information.'],
    ['Cookies and analytics', 'If analytics is enabled, third-party tools such as Google Analytics may set cookies to measure how the site is used.'],
    ['Storage and retention', 'Submissions are stored in our database and kept only as long as needed for the purpose above or as required by law.'],
    ['Your choices', 'You can ask us to access, correct or delete your information by using the contact page.'],
  ]) }, {}],
  ['terms-and-conditions', 'Terms and conditions', { heading: 'Terms and Conditions', content: legal([
    ['Using this website', 'Content on this website is general information and may change without notice.'],
    ['Services', 'The scope, fees and timelines of any engagement are agreed separately in writing.'],
    ['No guaranteed results', 'Search engines and AI platforms control their own results. We do not guarantee rankings, traffic or inclusion in AI-generated answers.'],
    ['Intellectual property', 'The content and design of this website belong to JustScale unless stated otherwise.'],
    ['Contact', 'Questions about these terms can be sent through the contact page.'],
  ]) }, {}],
];
