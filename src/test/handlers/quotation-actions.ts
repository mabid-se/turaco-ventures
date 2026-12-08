import { HttpResponse } from 'msw'

import { type Answer, draftQuotation, NEW_QUOTATION_ID, recorded } from './quotations'

// The quotation page's actions (specs M4-11, M4-04, M4-05): status, Duplicate, the PDF, the share link and the
// WhatsApp text. Each handler records its requests.

/** `PATCH /admin/quotations/:id/status`: the quotation with the sent status and its date. */
export const changeStatusHandler = (
  answer: Answer = async (request) => {
    const { status } = (await request.json()) as { status: 'sent' | 'accepted' | 'rejected' }
    const dates = status === 'sent' ? { sentAt: '2026-12-09T10:00:00.000Z' } : { decidedAt: '2026-12-09T10:00:00.000Z' }
    return HttpResponse.json(draftQuotation({ status, ...dates }))
  },
) => recorded('patch', '/api/v1/admin/quotations/:id/status', answer)

/** `POST /admin/quotations/:id/duplicate`: draft QT-2026-0015, same lead, lines and prices. */
export const duplicateQuotationHandler = (
  answer: Answer = () =>
    HttpResponse.json(draftQuotation({ id: NEW_QUOTATION_ID, number: 'QT-2026-0015' }), { status: 201 }),
) => recorded('post', '/api/v1/admin/quotations/:id/duplicate', answer)

export const SHARE_URL = 'https://turacoventures.vercel.app/q/3q2Y5x0mWkzv1pQ8rT6uYb9cN4dE7fG2hJ5kL8mN0pQ'
export const NEW_SHARE_URL = 'https://turacoventures.vercel.app/q/9zY8xW7vU6tS5rQ4pO3nM2lK1jI0hG9fE8dC7bA6zYx'

/** `GET /admin/quotations/:id/pdf`: a small PDF file. */
export const quotationPdfHandler = (
  answer: Answer = () =>
    new HttpResponse(new Blob(['%PDF-1.4'], { type: 'application/pdf' }), {
      headers: { 'Content-Type': 'application/pdf' },
    }),
) => recorded('get', '/api/v1/admin/quotations/:id/pdf', answer)

/** `POST /admin/quotations/:id/share-link`: a new link each time. */
export const shareLinkHandler = (
  answer: Answer = () => HttpResponse.json({ shareUrl: NEW_SHARE_URL }, { status: 201 }),
) => recorded('post', '/api/v1/admin/quotations/:id/share-link', answer)

/** The API's English and Urdu messages for QT-2026-0014 (API M4-07 templates, shortened); the link row only with a link. */
export const whatsappText = (lang: 'en' | 'ur', shareUrl: string | null = null) => {
  const body = {
    en: 'Assalam o Alaikum Hamza Iqbal,\n\nYour quotation *QT-2026-0014*:\n💰 Total: *PKR 262,000*',
    ur: 'السلام علیکم Hamza Iqbal،\n\nآپ کی کوٹیشن *QT-2026-0014*:\n💰 کل رقم: *PKR 262,000*',
  }[lang]
  const link = { en: `View your quote: ${shareUrl}`, ur: `اپنی کوٹیشن دیکھیں: ${shareUrl}` }[lang]
  return shareUrl ? `${body}\n\n${link}` : body
}

/** `GET /admin/quotations/:id/whatsapp-text?lang=`: the message in the asked language, without a link. */
export const whatsappTextHandler = (
  answer: Answer = (request) => {
    const lang = new URL(request.url).searchParams.get('lang') === 'ur' ? 'ur' : 'en'
    return HttpResponse.json({ lang, text: whatsappText(lang) })
  },
) => recorded('get', '/api/v1/admin/quotations/:id/whatsapp-text', answer)
