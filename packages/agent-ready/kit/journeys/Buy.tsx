'use client'
import { NumberInput, NumberInputControl, NumberInputDecrement, NumberInputGroup, NumberInputIncrement } from '@ui-sdk/react/number-input'
import { SegmentedControl, SegmentedControlItem } from '@ui-sdk/react/segmented-control'
import { Switch, SwitchThumb } from '@ui-sdk/react/switch'
import { type ReactNode, useState } from 'react'
import { formatMoney, type Intent } from '../core/intent'
import { ActionBar } from '../react/ActionBar'
import { ReceiptCard } from '../react/ReceiptCard'
import { type Complete, useJourney } from '../react/use-journey'

export type Product = {
  sku: string
  name: string
  about: string
  price: number
  currency: string
  options: { value: string; label: string }[]
  optionName: string
  giftWrap: number
  stock: number
}

/** `children` go above the total, for anything of your own, such as a delivery note. */
export function Buy({ product, onComplete, picture, children }: { product: Product; onComplete: Complete; picture?: (option: string) => ReactNode; children?: ReactNode }) {
  const [quantity, setQuantity] = useState(1)
  const [option, setOption] = useState(product.options[0]?.value ?? '')
  const [gift, setGift] = useState(false)
  const label = product.options.find((o) => o.value === option)?.label ?? option
  const intent: Intent = {
    journey: 'buy',
    action: 'Place order',
    lines: [
      { label: product.name, value: `${quantity} × ${formatMoney({ amount: product.price, currency: product.currency })}` },
      { label: product.optionName, value: label },
      { label: 'Gift wrap', value: gift ? formatMoney({ amount: product.giftWrap, currency: product.currency }) : 'No' },
    ],
    total: { amount: quantity * product.price + (gift ? product.giftWrap : 0), currency: product.currency },
    data: { sku: product.sku, quantity, option, giftWrap: gift },
  }
  const soldOut = product.stock < 1
  const journey = useJourney(intent, onComplete, !soldOut)

  return (
    <section className="ar" aria-label={`Buy ${product.name}`}>
      {picture ? <div className="ar-stage">{picture(String(journey.receipt?.intent.data.option ?? option))}</div> : null}
      <div className="ar-panel">
        {journey.receipt ? (
          <ReceiptCard receipt={journey.receipt} title="Order placed" again="Order another" onAgain={journey.reset} />
        ) : (
          <>
            <header><h1>{product.name}</h1><p>{product.about}</p></header>
            <div className="ar-row">
              <span id="ar-qty">Quantity</span>
              <NumberInput value={quantity} min={1} max={Math.max(product.stock, 1)} disabled={soldOut} onValueChange={(v) => setQuantity(v ?? 1)}>
                <NumberInputGroup className="ar-stepper">
                  <NumberInputDecrement aria-label="One fewer">−</NumberInputDecrement>
                  <NumberInputControl aria-label="Quantity" />
                  <NumberInputIncrement aria-label="One more">+</NumberInputIncrement>
                </NumberInputGroup>
              </NumberInput>
            </div>
            <div className="ar-row">
              <span>{product.optionName}</span>
              <SegmentedControl className="ar-segments" aria-label={product.optionName} value={option} disabled={soldOut} onValueChange={(v) => v && setOption(v)}>
                {product.options.map((o) => <SegmentedControlItem key={o.value} value={o.value}>{o.label}</SegmentedControlItem>)}
              </SegmentedControl>
            </div>
            <div className="ar-row">
              <span>Gift wrap, {formatMoney({ amount: product.giftWrap, currency: product.currency })}</span>
              <Switch className="ar-switch" aria-label="Gift wrap" checked={gift} disabled={soldOut} onCheckedChange={setGift}><SwitchThumb /></Switch>
            </div>
            {children}
            <ActionBar journey={journey} intent={intent} ask="place this order" ready={!soldOut} blocked="Sold out for now." />
          </>
        )}
      </div>
    </section>
  )
}
