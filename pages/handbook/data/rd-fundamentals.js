const DEFAULT_REVIEWED_AT = '2026-08-05'

const SOURCE_LIBRARY = Object.freeze({
  iupacGoldBook: Object.freeze({
    title: 'Compendium of Chemical Terminology (the Gold Book)',
    organization: 'IUPAC',
    type: 'reference'
  }),
  sperlingPolymerScience: Object.freeze({
    title: 'Introduction to Physical Polymer Science',
    organization: 'Wiley',
    edition: '4th edition',
    year: 2006,
    type: 'book'
  }),
  rubinsteinColby: Object.freeze({
    title: 'Polymer Physics',
    organization: 'Oxford University Press',
    year: 2003,
    type: 'book'
  }),
  ferryViscoelasticity: Object.freeze({
    title: 'Viscoelastic Properties of Polymers',
    organization: 'Wiley',
    edition: '3rd edition',
    year: 1980,
    type: 'book'
  }),
  macoskoRheology: Object.freeze({
    title: 'Rheology: Principles, Measurements, and Applications',
    organization: 'Wiley-VCH',
    year: 1994,
    type: 'book'
  }),
  kinlochAdhesion: Object.freeze({
    title: 'Adhesion and Adhesives: Science and Technology',
    organization: 'Chapman and Hall',
    year: 1987,
    type: 'book'
  }),
  satasPsa: Object.freeze({
    title: 'Handbook of Pressure Sensitive Adhesive Technology',
    organization: 'Satas & Associates',
    edition: '3rd edition',
    year: 1999,
    type: 'book'
  }),
  iso6721: Object.freeze({
    title: 'Plastics - Determination of dynamic mechanical properties',
    organization: 'ISO',
    documentId: 'ISO 6721 series',
    type: 'standard'
  })
})

/**
 * Add shared review metadata without inventing article-specific conclusions.
 * Sources, applicability, limitations, and sections remain explicit inputs.
 * @param {object} input - Article fields owned by the content author.
 * @returns {object} Reviewed inline handbook article.
 */
function reviewedArticle(input = {}) {
  return {
    ...input,
    revision: input.revision === undefined ? 1 : input.revision,
    reviewStatus: 'reviewed',
    reviewedAt: input.reviewedAt || DEFAULT_REVIEWED_AT
  }
}

module.exports = {
  categories: [],
  details: {},
  reviewedArticle,
  SOURCE_LIBRARY
}
