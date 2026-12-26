const t = (name, label, extra = {}) => ({ name, label, ...extra });
const status = (options = ['draft', 'published', 'unpublished']) => t('status', 'Publication status', { type: 'select', options, half: true });
const faqs = t('faqs', 'FAQs', { type: 'repeater', columns: [['question', 'Question'], ['answer', 'Answer', 'textarea']] });
const metrics = (name, label) => t(name, label, { type: 'repeater', columns: [['label', 'Metric (use the same names before and after)'], ['value', 'Value']] });
const named = [t('name', 'Name', { required: true, half: true }), t('slug', 'Slug', { half: true, help: 'Generated from the name if empty.' })];

export const RESOURCES = {
  services: {
    title: 'Services', one: 'service', path: '/services/', seo: true, reorder: true,
    columns: [['title', 'Title'], ['slug', 'URL'], ['status', 'Status'], ['featured', 'Featured']],
    defaults: { status: 'draft', icon: 'Search' },
    fields: [t('title', 'Service title', { required: true, half: true }), t('slug', 'URL slug', { half: true }), t('shortDescription', 'Short description', { type: 'textarea', required: true }), t('description', 'Full description', { type: 'richtext' }),
      t('image', 'Featured image', { type: 'image', half: true }), t('icon', 'Icon', { type: 'icon', half: true }), t('benefits', 'Benefits', { type: 'list', half: true }), t('deliverables', 'Deliverables', { type: 'list', half: true }),
      t('process', 'Process', { type: 'repeater', columns: [['title', 'Step'], ['description', 'Description', 'textarea']] }), faqs, status(), t('featured', 'Featured', { type: 'checkbox', hint: 'Show on homepage (if any are featured, only those show)', half: true })],
  },
  projects: {
    title: 'Projects', one: 'project', path: '/projects/', seo: true, reorder: true,
    columns: [['title', 'Project'], ['industry', 'Industry'], ['status', 'Status'], ['featured', 'Featured']],
    defaults: { status: 'draft' },
    note: 'Publish real, client-approved results only.',
    fields: [t('title', 'Project name', { required: true, half: true }), t('slug', 'URL slug', { half: true }), t('clientName', 'Client name (optional)', { half: true }), t('industry', 'Industry', { half: true }), t('serviceCategory', 'Service category', { half: true }), t('category', 'Project category', { type: 'ref', resource: 'project-categories', half: true }),
      t('duration', 'Project duration', { half: true }), t('shortDescription', 'Short description', { type: 'textarea', required: true }), t('image', 'Featured image', { type: 'image' }), t('gallery', 'Image gallery / screenshots', { type: 'images' }),
      t('description', 'Project overview', { type: 'richtext' }), t('challenge', 'Client challenge', { type: 'richtext' }), t('strategy', 'Strategy implemented', { type: 'richtext' }), t('workCompleted', 'Work completed', { type: 'list', half: true }), t('tools', 'Tools used', { type: 'list', half: true }),
      metrics('beforeMetrics', 'Before metrics'), metrics('afterMetrics', 'After metrics'), t('results', 'Results', { type: 'richtext' }), t('outcome', 'Final outcome', { type: 'richtext' }), t('testimonial', 'Client testimonial', { type: 'ref', resource: 'testimonials' }),
      status(), t('featured', 'Featured', { type: 'checkbox', hint: 'Feature on homepage', half: true })],
  },
  blog: {
    title: 'Blog Posts', one: 'post', path: '/blog/', seo: true, preview: true, minWords: 600,
    columns: [['title', 'Title'], ['category', 'Category'], ['status', 'Status'], ['publishedAt', 'Date']],
    defaults: { status: 'draft', authorName: 'JustScale' },
    fields: [t('title', 'Article title', { required: true, half: true }), t('slug', 'Slug', { half: true }), t('excerpt', 'Excerpt', { type: 'textarea', required: true }), t('content', 'Content', { type: 'richtext' }), faqs,
      t('image', 'Featured image', { type: 'image', half: true }), t('imageAlt', 'Image alt text', { half: true }), t('authorName', 'Author', { half: true }), t('authorBio', 'Author bio', { half: true }), t('category', 'Category', { type: 'ref', resource: 'categories', half: true }), t('tags', 'Tags', { type: 'refs', resource: 'tags' }),
      status(['draft', 'published', 'scheduled', 'unpublished']), t('publishedAt', 'Publication date', { type: 'datetime', half: true, help: 'Set a future date with status “scheduled”.' }), t('featured', 'Featured', { type: 'checkbox', hint: 'Mark as featured' })],
  },
  categories: { title: 'Blog Categories', one: 'category', columns: [['name', 'Name'], ['slug', 'Slug']], defaults: {}, fields: [...named, t('description', 'Description', { type: 'textarea' })] },
  tags: { title: 'Tags', one: 'tag', columns: [['name', 'Name'], ['slug', 'Slug']], defaults: {}, fields: named },
  'project-categories': { title: 'Project Categories', one: 'category', columns: [['name', 'Name'], ['slug', 'Slug']], defaults: {}, fields: named },
  testimonials: {
    title: 'Testimonials', one: 'testimonial', columns: [['clientName', 'Client'], ['company', 'Company'], ['status', 'Status']], defaults: { status: 'draft' },
    note: 'Only add genuine testimonials you have permission to publish.',
    fields: [t('clientName', 'Client name', { required: true, half: true }), t('company', 'Company name', { half: true }), t('designation', 'Designation', { half: true }), t('rating', 'Rating (1–5)', { type: 'number', min: 1, max: 5, half: true }), t('image', 'Client image', { type: 'image' }), t('text', 'Testimonial', { type: 'textarea', required: true }), status()],
  },
  redirects: { title: 'Redirects', one: 'redirect', columns: [['from', 'Old path'], ['to', 'New destination']], defaults: {}, note: 'Permanent (301) redirects. They are added automatically when a published URL changes.', fields: [t('from', 'Old path', { required: true }), t('to', 'New path or URL', { required: true })] },
};
