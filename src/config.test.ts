import { describe, expect, it } from 'vitest'
import { buildRestaurant } from './config'

describe('buildRestaurant', () => {
  it('uses the built-in contact details when .env sets nothing', () => {
    const r = buildRestaurant({})
    expect(r.phone).toEqual({ display: '059 493 4134', international: '+970594934134' })
    expect(r.whatsappNumber).toBe('970594934134')
    expect(r.social.facebook).toBe('https://www.facebook.com/inoutshawarmapal')
    expect(r.address).toEqual({ text: '', city: '', mapUrl: '' })
  })

  it('reads the phone in any common format and uses it for WhatsApp too', () => {
    for (const phone of ['+970 599 123 456', '00970599123456', '0599-123-456', '970599123456']) {
      const r = buildRestaurant({ VITE_PHONE: phone })
      expect(r.phone, phone).toEqual({ display: '059 912 3456', international: '+970599123456' })
      expect(r.whatsappNumber, phone).toBe('970599123456')
    }
  })

  it('keeps a separate WhatsApp number when one is given', () => {
    expect(buildRestaurant({ VITE_PHONE: '0599123456', VITE_WHATSAPP: '+972 52 111 2222' }).whatsappNumber).toBe(
      '972521112222',
    )
  })

  it('reads the address and social links', () => {
    const r = buildRestaurant({
      VITE_ADDRESS: 'شارع عمر المختار',
      VITE_ADDRESS_CITY: 'غزة',
      VITE_MAP_URL: 'https://maps.app.goo.gl/abc',
      VITE_TIKTOK_URL: 'https://www.tiktok.com/@other',
    })
    expect(r.address).toEqual({ text: 'شارع عمر المختار', city: 'غزة', mapUrl: 'https://maps.app.goo.gl/abc' })
    expect(r.social.tiktok).toBe('https://www.tiktok.com/@other')
  })

  it('refuses a broken phone or a link that is not https, naming the setting', () => {
    expect(() => buildRestaurant({ VITE_PHONE: '12345' })).toThrow(/VITE_PHONE/)
    expect(() => buildRestaurant({ VITE_FACEBOOK_URL: 'javascript:alert(1)' })).toThrow(/VITE_FACEBOOK_URL/)
    expect(() => buildRestaurant({ VITE_MAP_URL: 'http://maps.example.com' })).toThrow(/VITE_MAP_URL/)
  })
})
