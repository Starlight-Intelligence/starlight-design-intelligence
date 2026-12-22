import { Alegreya, Almendra, Anybody, Grenze_Gotisch, Hanken_Grotesk, Marcellus } from 'next/font/google'

export const marcellus = Marcellus({ subsets: ['latin'], weight: '400', variable: '--font-marcellus', display: 'swap' })
export const hanken = Hanken_Grotesk({ subsets: ['latin'], variable: '--font-hanken', display: 'swap' })
export const almendra = Almendra({ subsets: ['latin'], weight: ['400', '700'], variable: '--font-almendra', display: 'swap', preload: false })
export const alegreya = Alegreya({ subsets: ['latin'], style: ['normal', 'italic'], variable: '--font-alegreya', display: 'swap', preload: false })
export const grenze = Grenze_Gotisch({ subsets: ['latin'], variable: '--font-grenze', display: 'swap', preload: false })
export const anybody = Anybody({ subsets: ['latin'], axes: ['wdth'], variable: '--font-anybody', display: 'swap', preload: false })
export const fontVars = [marcellus, hanken, almendra, alegreya, grenze, anybody].map((f) => f.variable).join(' ')
