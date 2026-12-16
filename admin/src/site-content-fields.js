export const contentSections = [
  { id: 'home', label: 'Home', description: 'Hero headline, introduction and buttons.', fields: [
    ['kicker','Eyebrow'], ['titleStart','Headline first line'], ['titleEnd','Headline accent line'], ['description','Introduction','textarea'], ['primaryCta','Primary button'], ['secondaryCta','Secondary button'], ['planTitle','Plans card title'], ['planSubtitle','Plans card subtitle'], ['findService','Services card title']
  ] },
  { id: 'about', label: 'About', description: 'Company profile, vision and mission.', fields: [
    ['kicker','Eyebrow'], ['title','Section title'], ['description','Company description','textarea'], ['visionTitle','Vision title'], ['visionText','Vision text','textarea'], ['missionTitle','Mission title'], ['missionText','Mission text','textarea']
  ] },
  { id: 'approach', label: 'Why choose us', description: 'Reasons and company values.', fields: [
    ['title','Section title'], ...[1,2,3,4].flatMap(n => [[`reason${n}Title`,`Reason ${n} heading`],[`reason${n}Text`,`Reason ${n} description`,'textarea']]), ['valuesTitle','Values heading'], ...[1,2,3,4,5,6].flatMap(n => [[`value${n}Title`,`Value ${n} heading`],[`value${n}Text`,`Value ${n} description`]])
  ] },
  { id: 'services', label: 'Services', description: 'Service section and all service lists.', fields: [
    ['kicker','Eyebrow'], ['title','Section title'], ['intro','Introduction','textarea'], ...[1,2,3,4,5,6].flatMap(n => [[`title${n}`,`Service ${n} title`],[`items${n}`,`Service ${n} list (one item per line)`,'list']])
  ] },
  { id: 'packages', label: 'Packages', description: 'Package section heading and custom quote card.', fields: [
    ['kicker','Eyebrow'], ['title','Section title'], ['quoteTitle','Custom development title'], ['quoteText','Custom development description','textarea'], ['quoteButton','Custom quote button']
  ] },
  { id: 'projects', label: 'Projects', description: 'Portfolio heading and all project descriptions.', fields: [
    ['kicker','Eyebrow'], ['title','Section title'], ['intro','Introduction','textarea'], ...[1,2,3].flatMap(n => [[`title${n}`,`Project ${n} name`],[`type${n}`,`Project ${n} category`],[`summary${n}`,`Project ${n} summary`,'textarea'],[`description${n}`,`Project ${n} details`,'textarea']])
  ] },
  { id: 'testimonials', label: 'Testimonials', description: 'Customer quotes, names and roles.', fields: [
    ['kicker','Eyebrow'], ['title','Section title'], ['note','Small caption'], ...[1,2,3].flatMap(n => [[`quote${n}`,`Quote ${n}`,'textarea'],[`author${n}`,`Customer ${n} name`],[`role${n}`,`Customer ${n} role`]])
  ] },
  { id: 'customers', label: 'Customers', description: 'Customer section and customer labels.', fields: [
    ['kicker','Eyebrow'], ['title','Section title'], ['intro','Introduction','textarea'], ['name1','Customer 1 name'], ['detail1','Customer 1 description'], ['name2','Customer 2 name'], ['detail2','Customer 2 description']
  ] },
  { id: 'commitment', label: 'Commitment', description: 'Commitment statement.', fields: [
    ['kicker','Eyebrow'], ['title','Section title'], ['description','Description','textarea']
  ] },
  { id: 'contact', label: 'Contact', description: 'Contact section copy and contact details.', fields: [
    ['kicker','Eyebrow'], ['title','Section title'], ['intro','Introduction','textarea'], ['phoneLabel','Phone link label'], ['phoneHref','Phone link URL'], ['whatsappLabel','WhatsApp link label'], ['whatsappHref','WhatsApp link URL'], ['email','Email address'], ['emailHref','Email link URL'], ['socialHandle','Social handle']
  ] },
  { id: 'footer', label: 'Footer', description: 'Footer message, email and copyright name.', fields: [
    ['journeyTitle','Footer heading'], ['journeyText','Footer description','textarea'], ['email','Footer email'], ['emailHref','Footer email link URL'], ['copyright','Copyright text']
  ] }
];
